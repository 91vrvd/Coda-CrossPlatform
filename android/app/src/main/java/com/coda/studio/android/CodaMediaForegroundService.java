// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;
import android.util.Log;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.media.app.NotificationCompat.MediaStyle;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Android Foreground MediaSession Service for Coda Studio.
 * Keeps audio playback alive in background & lock-screen, renders lock-screen media controls,
 * handles Bluetooth/AVRCP buttons, manages AudioFocus, and pauses on headphone disconnect.
 */
public class CodaMediaForegroundService extends Service {
    private static final String TAG = "CodaMediaService";
    public static final String CHANNEL_ID = "coda_studio_playback";
    public static final int NOTIF_ID = 45873;

    public static final String ACTION_UPDATE = "com.coda.studio.android.ACTION_UPDATE";
    public static final String ACTION_PLAY_PAUSE = "com.coda.studio.android.ACTION_PLAY_PAUSE";
    public static final String ACTION_PREV = "com.coda.studio.android.ACTION_PREV";
    public static final String ACTION_NEXT = "com.coda.studio.android.ACTION_NEXT";
    public static final String ACTION_STOP = "com.coda.studio.android.ACTION_STOP";

    public interface ControlListener {
        void onControl(String action, @Nullable Object value);
    }

    private static volatile ControlListener controlListener;

    public static void setControlListener(@Nullable ControlListener listener) {
        controlListener = listener;
    }

    private MediaSessionCompat mediaSession;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private PowerManager.WakeLock wakeLock;
    private WifiManager.WifiLock wifiLock;
    private final ExecutorService artExecutor = Executors.newSingleThreadExecutor();

    private String currentTitle = "Coda Studio";
    private String currentArtist = "";
    private String currentAlbum = "";
    private String currentArtUrl = "";
    private Bitmap currentArtBitmap = null;
    private boolean currentPlaying = false;
    private long currentPositionMs = 0;
    private long currentDurationMs = 0;
    private boolean noisyRegistered = false;
    private boolean pausedByTransientFocusLoss = false;
    private boolean isDucked = false;
    private AudioDeviceCallback audioDeviceCallback;

    private final BroadcastReceiver becomingNoisyReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction()) && currentPlaying) {
                pausedByTransientFocusLoss = false;
                emitControl("pause", null);
            }
        }
    };

    private final AudioManager.OnAudioFocusChangeListener focusListener = focusChange -> {
        switch (focusChange) {
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK:
                if (currentPlaying && !isDucked) {
                    isDucked = true;
                    emitControl("duck", 0.25);
                }
                break;
            case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT:
                if (currentPlaying) {
                    pausedByTransientFocusLoss = true;
                    emitControl("pause", null);
                }
                break;
            case AudioManager.AUDIOFOCUS_GAIN:
                if (isDucked) {
                    isDucked = false;
                    emitControl("unduck", 1.0);
                }
                if (pausedByTransientFocusLoss) {
                    pausedByTransientFocusLoss = false;
                    emitControl("resumeAfterInterruption", null);
                }
                break;
            case AudioManager.AUDIOFOCUS_LOSS:
                isDucked = false;
                pausedByTransientFocusLoss = false;
                if (currentPlaying) emitControl("pause", null);
                break;
            default:
                break;
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);

        mediaSession = new MediaSessionCompat(this, "CodaStudioSession");
        mediaSession.setCallback(new MediaSessionCompat.Callback() {
            @Override public void onPlay() { emitControl("play", null); }
            @Override public void onPause() { emitControl("pause", null); }
            @Override public void onSkipToNext() { emitControl("next", null); }
            @Override public void onSkipToPrevious() { emitControl("prev", null); }
            @Override public void onSeekTo(long pos) { emitControl("seek", pos / 1000.0); }
        });
        mediaSession.setActive(true);

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CodaStudio::PlaybackWakeLock");
            wakeLock.setReferenceCounted(false);
        }
        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (wm != null) {
            int mode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                    ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                    : WifiManager.WIFI_MODE_FULL_HIGH_PERF;
            wifiLock = wm.createWifiLock(mode, "CodaStudio::PlaybackWifiLock");
            wifiLock.setReferenceCounted(false);
        }
        if (audioManager != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            audioDeviceCallback = new AudioDeviceCallback() {
                @Override
                public void onAudioDevicesAdded(AudioDeviceInfo[] addedDevices) {
                    updateMediaSessionAndNotification();
                    emitControl("routeChanged", "added");
                }

                @Override
                public void onAudioDevicesRemoved(AudioDeviceInfo[] removedDevices) {
                    updateMediaSessionAndNotification();
                    emitControl("routeChanged", "removed");
                }
            };
            audioManager.registerAudioDeviceCallback(audioDeviceCallback, new Handler(Looper.getMainLooper()));
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) return START_STICKY;
        String action = intent.getAction();
        if (ACTION_PLAY_PAUSE.equals(action)) {
            emitControl("toggle", null);
            return START_STICKY;
        }
        if (ACTION_PREV.equals(action)) {
            emitControl("prev", null);
            return START_STICKY;
        }
        if (ACTION_NEXT.equals(action)) {
            emitControl("next", null);
            return START_STICKY;
        }
        if (ACTION_STOP.equals(action)) {
            releaseLocks();
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            return START_NOT_STICKY;
        }

        if (intent.hasExtra("title")) currentTitle = nonNull(intent.getStringExtra("title"), "Coda Studio");
        if (intent.hasExtra("artist")) currentArtist = nonNull(intent.getStringExtra("artist"), "");
        if (intent.hasExtra("album")) currentAlbum = nonNull(intent.getStringExtra("album"), "");
        if (intent.hasExtra("isPlaying")) currentPlaying = intent.getBooleanExtra("isPlaying", false);
        if (intent.hasExtra("positionMs")) currentPositionMs = intent.getLongExtra("positionMs", 0L);
        if (intent.hasExtra("durationMs")) currentDurationMs = intent.getLongExtra("durationMs", 0L);

        String artUrl = intent.getStringExtra("artwork");
        if (artUrl != null && !artUrl.equals(currentArtUrl)) {
            currentArtUrl = artUrl;
            loadArtworkAsync(artUrl);
        }

        updateAudioFocusAndLocks(currentPlaying);
        updateMediaSessionAndNotification();
        return START_STICKY;
    }

    private void updateAudioFocusAndLocks(boolean playing) {
        if (playing) {
            requestAudioFocus();
            if (!noisyRegistered) {
                ContextCompat.registerReceiver(
                        this,
                        becomingNoisyReceiver,
                        new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
                        ContextCompat.RECEIVER_NOT_EXPORTED
                );
                noisyRegistered = true;
            }
            if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(4 * 60 * 60 * 1000L);
            if (wifiLock != null && !wifiLock.isHeld()) wifiLock.acquire();
        } else {
            releaseLocks();
            if (!pausedByTransientFocusLoss) {
                abandonAudioFocus();
            }
        }
    }

    private void abandonAudioFocus() {
        if (audioManager != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
            try { audioManager.abandonAudioFocusRequest(focusRequest); } catch (Exception ignored) {}
        }
    }

    private void requestAudioFocus() {
        if (audioManager == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (focusRequest == null) {
                AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build();
                focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(attrs)
                        .setOnAudioFocusChangeListener(focusListener)
                        .build();
            }
            audioManager.requestAudioFocus(focusRequest);
        }
    }

    private void releaseLocks() {
        if (noisyRegistered) {
            try { unregisterReceiver(becomingNoisyReceiver); } catch (Exception ignored) {}
            noisyRegistered = false;
        }
        if (wakeLock != null && wakeLock.isHeld()) {
            try { wakeLock.release(); } catch (Exception ignored) {}
        }
        if (wifiLock != null && wifiLock.isHeld()) {
            try { wifiLock.release(); } catch (Exception ignored) {}
        }
    }

    private void loadArtworkAsync(String urlStr) {
        if (urlStr == null || !urlStr.startsWith("http")) {
            currentArtBitmap = null;
            return;
        }
        artExecutor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(urlStr).openConnection();
                conn.setConnectTimeout(6000);
                conn.setReadTimeout(8000);
                try (InputStream in = conn.getInputStream()) {
                    Bitmap bmp = BitmapFactory.decodeStream(in);
                    if (bmp != null && urlStr.equals(currentArtUrl)) {
                        currentArtBitmap = bmp;
                        updateMediaSessionAndNotification();
                    }
                }
            } catch (Exception e) {
                Log.d(TAG, "Artwork fetch skipped: " + e.getMessage());
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    private void updateMediaSessionAndNotification() {
        MediaMetadataCompat.Builder meta = new MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, currentTitle)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, currentArtist)
                .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, currentAlbum)
                .putLong(MediaMetadataCompat.METADATA_KEY_DURATION, currentDurationMs);
        if (currentArtBitmap != null) {
            meta.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, currentArtBitmap);
        }
        mediaSession.setMetadata(meta.build());

        long actions = PlaybackStateCompat.ACTION_PLAY
                | PlaybackStateCompat.ACTION_PAUSE
                | PlaybackStateCompat.ACTION_PLAY_PAUSE
                | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS
                | PlaybackStateCompat.ACTION_SKIP_TO_NEXT
                | PlaybackStateCompat.ACTION_SEEK_TO;
        int state = currentPlaying ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED;
        mediaSession.setPlaybackState(new PlaybackStateCompat.Builder()
                .setActions(actions)
                .setState(state, currentPositionMs, currentPlaying ? 1.0f : 0.0f)
                .build());

        Notification notification = buildNotification();
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NOTIF_ID, notification);
            }
        } catch (Exception e) {
            Log.w(TAG, "startForeground failed: " + e.getMessage());
        }
    }

    private Notification buildNotification() {
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentPending = PendingIntent.getActivity(
                this, 0, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        PendingIntent prevPi = serviceActionPi(ACTION_PREV, 1);
        PendingIntent togglePi = serviceActionPi(ACTION_PLAY_PAUSE, 2);
        PendingIntent nextPi = serviceActionPi(ACTION_NEXT, 3);

        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(currentTitle)
                .setContentText(currentArtist)
                .setSubText(currentAlbum)
                .setContentIntent(contentPending)
                .setOngoing(currentPlaying)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .addAction(android.R.drawable.ic_media_previous, "上一首", prevPi)
                .addAction(currentPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                        currentPlaying ? "暂停" : "播放", togglePi)
                .addAction(android.R.drawable.ic_media_next, "下一首", nextPi)
                .setStyle(new MediaStyle()
                        .setMediaSession(mediaSession.getSessionToken())
                        .setShowActionsInCompactView(0, 1, 2));
        if (currentArtBitmap != null) {
            b.setLargeIcon(currentArtBitmap);
        }
        return b.build();
    }

    private PendingIntent serviceActionPi(String action, int reqCode) {
        Intent i = new Intent(this, CodaMediaForegroundService.class);
        i.setAction(action);
        return PendingIntent.getService(
                this, reqCode, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID, "Coda Studio 音乐播放", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("后台播放与锁屏媒体控制");
            ch.setShowBadge(false);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    private static void emitControl(String action, @Nullable Object value) {
        ControlListener l = controlListener;
        if (l != null) l.onControl(action, value);
    }

    private static String nonNull(String s, String def) {
        return s != null ? s : def;
    }

    @Override
    public void onDestroy() {
        releaseLocks();
        if (audioManager != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && audioDeviceCallback != null) {
            try { audioManager.unregisterAudioDeviceCallback(audioDeviceCallback); } catch (Exception ignored) {}
            audioDeviceCallback = null;
        }
        abandonAudioFocus();
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
        }
        artExecutor.shutdownNow();
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
