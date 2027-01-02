// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ActivityInfo;
import android.database.Cursor;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Native Capacitor Plugin powering Coda Studio on Android:
 * - CORS-free HTTP bridge for Coda Plugin SDK v1, LX 2.0 custom sources & LAN Sync v1
 * - Local HTTP audio streaming proxy (127.0.0.1) for WebAudio DSP & local MediaStore tracks
 * - Foreground MediaSession Service for background & lock-screen playback
 * - Android MediaStore local music scanner & Scoped Storage audio downloads
 */
@CapacitorPlugin(
        name = "CodaNative",
        permissions = {
                @Permission(strings = { Manifest.permission.READ_MEDIA_AUDIO }, alias = "audio"),
                @Permission(strings = { Manifest.permission.READ_EXTERNAL_STORAGE }, alias = "legacyStorage")
        }
)
public class CodaNativePlugin extends Plugin {
    private static final String ACTION_VOLUME_CHANGED = "android.media.VOLUME_CHANGED_ACTION";
    private final ExecutorService ioPool = Executors.newCachedThreadPool();
    private LocalAudioProxyServer proxyServer;
    private TvCompanionServer companionServer;
    private AudioManager audioManager;
    private boolean volumeReceiverRegistered = false;

    private final BroadcastReceiver volumeReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (!ACTION_VOLUME_CHANGED.equals(intent.getAction())) return;
            JSObject payload = readSystemVolumeState();
            notifyListeners("codaSystemVolumeChanged", payload);
        }
    };

    private JSObject readSystemVolumeState() {
        JSObject ret = new JSObject();
        if (audioManager == null) {
            audioManager = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        }
        if (audioManager == null) {
            ret.put("volume", 1.0);
            ret.put("isVolumeFixed", false);
            return ret;
        }
        int current = audioManager.getStreamVolume(AudioManager.STREAM_MUSIC);
        int max = Math.max(1, audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        ret.put("volume", Math.min(1.0, Math.max(0.0, (double) current / max)));
        ret.put("current", current);
        ret.put("max", max);
        ret.put("isVolumeFixed", audioManager.isVolumeFixed());
        return ret;
    }

    @Override
    public void load() {
        super.load();
        audioManager = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        CodaMediaForegroundService.setControlListener((action, value) -> {
            JSObject ev = new JSObject();
            ev.put("action", action);
            if (value != null) ev.put("value", value);
            notifyListeners("codaMediaControl", ev);
        });
        CinemaWebViewActivity.setEventListener((type, payload) -> {
            JSObject ev = new JSObject();
            ev.put("type", type);
            if (payload != null) {
                ev.put("payload", toCapacitorObject(payload));
            }
            notifyListeners("codaCinemaEvent", ev);
        });
        if (!volumeReceiverRegistered) {
            try {
                ContextCompat.registerReceiver(
                        getContext(),
                        volumeReceiver,
                        new IntentFilter(ACTION_VOLUME_CHANGED),
                        ContextCompat.RECEIVER_NOT_EXPORTED
                );
                volumeReceiverRegistered = true;
            } catch (Exception ignored) {}
        }
    }

    @Override
    protected void handleOnDestroy() {
        CodaMediaForegroundService.setControlListener(null);
        CinemaWebViewActivity.setEventListener(null);
        if (volumeReceiverRegistered) {
            try { getContext().unregisterReceiver(volumeReceiver); } catch (Exception ignored) {}
            volumeReceiverRegistered = false;
        }
        if (proxyServer != null) {
            proxyServer.stop();
            proxyServer = null;
        }
        if (companionServer != null) {
            companionServer.stop();
            companionServer = null;
        }
        ioPool.shutdownNow();
        super.handleOnDestroy();
    }

    @PluginMethod
    public void getSystemVolume(PluginCall call) {
        call.resolve(readSystemVolumeState());
    }

    @PluginMethod
    public void setSystemVolume(PluginCall call) {
        if (audioManager == null) {
            audioManager = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        }
        if (audioManager == null) {
            call.reject("AudioManager unavailable");
            return;
        }
        if (audioManager.isVolumeFixed()) {
            call.resolve(readSystemVolumeState());
            return;
        }
        double requested = call.getDouble("volume", 1.0);
        double clamped = Math.min(1.0, Math.max(0.0, requested));
        int max = Math.max(1, audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        int target = (int) Math.round(clamped * max);
        audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, target, 0);
        call.resolve(readSystemVolumeState());
    }

    @PluginMethod
    public void startProxy(PluginCall call) {
        ioPool.execute(() -> {
            try {
                if (proxyServer == null) {
                    proxyServer = new LocalAudioProxyServer(getContext());
                }
                String baseUrl = proxyServer.start();
                JSObject ret = new JSObject();
                ret.put("baseUrl", baseUrl);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Failed to start local audio proxy: " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void registerProxyUrl(PluginCall call) {
        String rawUrl = call.getString("url", "");
        if (rawUrl == null || rawUrl.isEmpty()) {
            call.reject("Missing url");
            return;
        }
        JSObject headersObj = call.getObject("headers", new JSObject());
        Map<String, String> headers = new HashMap<>();
        Iterator<String> keys = headersObj.keys();
        while (keys.hasNext()) {
            String k = keys.next();
            String v = headersObj.getString(k);
            if (v != null) headers.put(k, v);
        }
        ioPool.execute(() -> {
            try {
                if (proxyServer == null) {
                    proxyServer = new LocalAudioProxyServer(getContext());
                }
                proxyServer.start();
                String proxyUrl = proxyServer.register(rawUrl, headers);
                JSObject ret = new JSObject();
                ret.put("proxyUrl", proxyUrl);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Failed to register proxy url: " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void httpRequest(PluginCall call) {
        String rawUrl = call.getString("url", "");
        String method = call.getString("method", "GET").toUpperCase(Locale.US);
        JSObject headersObj = call.getObject("headers", new JSObject());
        String bodyStr = call.getString("body", "");
        boolean bodyIsBase64 = Boolean.TRUE.equals(call.getBoolean("bodyIsBase64", false));
        int timeoutMs = call.getInt("timeoutMs", 15000);
        boolean binary = Boolean.TRUE.equals(call.getBoolean("binary", false));

        if (rawUrl == null || (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://"))) {
            call.reject("Only http/https URLs are permitted");
            return;
        }

        ioPool.execute(() -> {
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(rawUrl).openConnection();
                conn.setRequestMethod(method);
                conn.setConnectTimeout(timeoutMs);
                conn.setReadTimeout(timeoutMs);
                conn.setInstanceFollowRedirects(true);

                Iterator<String> it = headersObj.keys();
                boolean hasUa = false;
                while (it.hasNext()) {
                    String k = it.next();
                    String v = headersObj.getString(k);
                    if (v != null) {
                        if ("user-agent".equalsIgnoreCase(k)) hasUa = true;
                        conn.setRequestProperty(k, v);
                    }
                }
                if (!hasUa) {
                    conn.setRequestProperty("User-Agent", "Coda-7obu-Android/1.6.0");
                }

                if (!"GET".equals(method) && !"HEAD".equals(method) && bodyStr != null && !bodyStr.isEmpty()) {
                    conn.setDoOutput(true);
                    byte[] payload = bodyIsBase64
                            ? Base64.decode(bodyStr, Base64.DEFAULT)
                            : bodyStr.getBytes(StandardCharsets.UTF_8);
                    try (OutputStream os = conn.getOutputStream()) {
                        os.write(payload);
                        os.flush();
                    }
                }

                int status = conn.getResponseCode();
                InputStream stream = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
                byte[] bytes = readAllBytes(stream);

                JSObject respHeaders = new JSObject();
                Map<String, List<String>> hdrMap = conn.getHeaderFields();
                if (hdrMap != null) {
                    for (Map.Entry<String, List<String>> e : hdrMap.entrySet()) {
                        if (e.getKey() != null && e.getValue() != null && !e.getValue().isEmpty()) {
                            respHeaders.put(e.getKey().toLowerCase(Locale.US), String.join(", ", e.getValue()));
                        }
                    }
                }

                JSObject ret = new JSObject();
                ret.put("status", status);
                ret.put("headers", respHeaders);
                if (binary) {
                    ret.put("bodyBase64", Base64.encodeToString(bytes, Base64.NO_WRAP));
                } else {
                    ret.put("body", new String(bytes, StandardCharsets.UTF_8));
                }
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("HTTP request failed: " + e.getMessage(), e);
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    @PluginMethod
    public void updateMediaState(PluginCall call) {
        Context ctx = getContext();
        Intent i = new Intent(ctx, CodaMediaForegroundService.class);
        i.setAction(CodaMediaForegroundService.ACTION_UPDATE);
        if (call.hasOption("title")) i.putExtra("title", call.getString("title", "Coda Studio"));
        if (call.hasOption("artist")) i.putExtra("artist", call.getString("artist", ""));
        if (call.hasOption("album")) i.putExtra("album", call.getString("album", ""));
        if (call.hasOption("artwork")) i.putExtra("artwork", call.getString("artwork", ""));
        if (call.hasOption("isPlaying")) i.putExtra("isPlaying", Boolean.TRUE.equals(call.getBoolean("isPlaying", false)));
        if (call.hasOption("positionMs")) i.putExtra("positionMs", call.getInt("positionMs", 0).longValue());
        if (call.hasOption("durationMs")) i.putExtra("durationMs", call.getInt("durationMs", 0).longValue());
        try {
            ContextCompat.startForegroundService(ctx, i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Failed to update media service: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void stopMediaService(PluginCall call) {
        Intent i = new Intent(getContext(), CodaMediaForegroundService.class);
        i.setAction(CodaMediaForegroundService.ACTION_STOP);
        getContext().startService(i);
        call.resolve();
    }

    @PluginMethod
    public void scanLocalAudio(PluginCall call) {
        String alias = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ? "audio" : "legacyStorage";
        if (getPermissionState(alias) != PermissionState.GRANTED) {
            requestPermissionForAlias(alias, call, "scanLocalAudioAfterPerm");
            return;
        }
        performLocalAudioScan(call);
    }

    @PermissionCallback
    private void scanLocalAudioAfterPerm(PluginCall call) {
        String alias = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ? "audio" : "legacyStorage";
        if (getPermissionState(alias) == PermissionState.GRANTED) {
            performLocalAudioScan(call);
        } else {
            JSObject ret = new JSObject();
            ret.put("tracks", new JSArray());
            call.resolve(ret);
        }
    }

    private void performLocalAudioScan(PluginCall call) {
        ioPool.execute(() -> {
            JSArray tracks = new JSArray();
            ContentResolver cr = getContext().getContentResolver();
            String[] projection = new String[]{
                    MediaStore.Audio.Media._ID,
                    MediaStore.Audio.Media.TITLE,
                    MediaStore.Audio.Media.ARTIST,
                    MediaStore.Audio.Media.ALBUM,
                    MediaStore.Audio.Media.ALBUM_ID,
                    MediaStore.Audio.Media.DURATION
            };
            String selection = MediaStore.Audio.Media.IS_MUSIC + " != 0 AND " + MediaStore.Audio.Media.DURATION + " >= 5000";
            try (Cursor cursor = cr.query(
                    MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                    projection,
                    selection,
                    null,
                    MediaStore.Audio.Media.DATE_ADDED + " DESC"
            )) {
                if (cursor != null) {
                    int idCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media._ID);
                    int titleCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE);
                    int artistCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST);
                    int albumCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM);
                    int albumIdCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM_ID);
                    int durCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION);
                    Uri artBase = Uri.parse("content://media/external/audio/albumart");

                    while (cursor.moveToNext()) {
                        long id = cursor.getLong(idCol);
                        Uri contentUri = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id);
                        long albumId = cursor.getLong(albumIdCol);
                        Uri artUri = ContentUris.withAppendedId(artBase, albumId);

                        JSObject tr = new JSObject();
                        tr.put("source", "local");
                        tr.put("id", "local_android_" + id);
                        tr.put("title", cursor.getString(titleCol));
                        tr.put("artists", cursor.getString(artistCol));
                        tr.put("album", cursor.getString(albumCol));
                        tr.put("durationMs", cursor.getLong(durCol));
                        tr.put("localPath", contentUri.toString());
                        tr.put("coverUrl", artUri.toString());
                        tracks.put(tr);
                    }
                }
            } catch (Exception e) {
                call.reject("MediaStore scan failed: " + e.getMessage(), e);
                return;
            }
            JSObject ret = new JSObject();
            ret.put("tracks", tracks);
            call.resolve(ret);
        });
    }

    @PluginMethod
    public void downloadAudio(PluginCall call) {
        String rawUrl = call.getString("url", "");
        String title = sanitizeFilename(call.getString("title", "track"));
        String artist = sanitizeFilename(call.getString("artist", ""));
        if (rawUrl == null || (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://"))) {
            call.reject("Invalid download url");
            return;
        }
        ioPool.execute(() -> {
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(rawUrl).openConnection();
                conn.setConnectTimeout(15000);
                conn.setReadTimeout(30000);
                conn.setInstanceFollowRedirects(true);
                String mime = conn.getContentType();
                String ext = (mime != null && mime.contains("flac")) ? ".flac"
                        : (mime != null && (mime.contains("mp4") || mime.contains("m4a"))) ? ".m4a"
                        : ".mp3";
                String fileName = (artist.isEmpty() ? title : artist + " - " + title) + ext;

                String savedLocation;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Audio.Media.DISPLAY_NAME, fileName);
                    values.put(MediaStore.Audio.Media.MIME_TYPE, mime != null ? mime : "audio/mpeg");
                    values.put(MediaStore.Audio.Media.RELATIVE_PATH, Environment.DIRECTORY_MUSIC + "/Coda Studio");
                    Uri uri = getContext().getContentResolver().insert(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) throw new IllegalStateException("Failed to create MediaStore entry");
                    try (InputStream in = conn.getInputStream();
                         OutputStream out = getContext().getContentResolver().openOutputStream(uri)) {
                        copyStream(in, out);
                    }
                    savedLocation = uri.toString();
                } else {
                    File dir = new File(getContext().getExternalFilesDir(Environment.DIRECTORY_MUSIC), "Coda Studio");
                    if (!dir.exists()) dir.mkdirs();
                    File outFile = new File(dir, fileName);
                    try (InputStream in = conn.getInputStream();
                         OutputStream out = new FileOutputStream(outFile)) {
                        copyStream(in, out);
                    }
                    savedLocation = outFile.getAbsolutePath();
                }

                JSObject ret = new JSObject();
                ret.put("ok", true);
                ret.put("filePath", savedLocation);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Audio download failed: " + e.getMessage(), e);
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    @PluginMethod
    public void getDeviceProfile(PluginCall call) {
        call.resolve(TvDeviceDetector.detect(getContext()).toJSObject());
    }

    @PluginMethod
    public void setTvDisplayMode(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        MainActivity.tvModeActive = enabled;
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> {
                if (enabled) {
                    getActivity().setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                    getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    getActivity().setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                    getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
        JSObject ret = new JSObject();
        ret.put("enabled", enabled);
        call.resolve(ret);
    }

    @PluginMethod
    public void setTvRuntimeState(PluginCall call) {
        if (call.hasOption("ready")) {
            MainActivity.tvJsReady = Boolean.TRUE.equals(call.getBoolean("ready", false));
        }
        if (call.hasOption("textInputFocused")) {
            MainActivity.tvTextInputFocused = Boolean.TRUE.equals(call.getBoolean("textInputFocused", false));
        }
        if (call.hasOption("tvModeActive")) {
            MainActivity.tvModeActive = Boolean.TRUE.equals(call.getBoolean("tvModeActive", false));
        }
        JSObject ret = new JSObject();
        ret.put("ready", MainActivity.tvJsReady);
        ret.put("textInputFocused", MainActivity.tvTextInputFocused);
        ret.put("tvModeActive", MainActivity.tvModeActive);
        call.resolve(ret);
    }

    @PluginMethod
    public void saveImageBase64(PluginCall call) {
        String dataUrl = call.getString("dataUrl", "");
        String rawName = sanitizeFilename(call.getString("filename", "coda-lyric-card.png"));
        if (rawName.isEmpty()) rawName = "coda-lyric-card.png";
        if (!rawName.toLowerCase(Locale.US).endsWith(".png")) rawName = rawName + ".png";
        if (dataUrl == null || dataUrl.isEmpty()) {
            call.reject("Image data is empty");
            return;
        }
        final String fileName = rawName;
        ioPool.execute(() -> {
            try {
                String cleanB64 = dataUrl.contains(",") ? dataUrl.substring(dataUrl.indexOf(',') + 1) : dataUrl;
                byte[] bytes = Base64.decode(cleanB64, Base64.DEFAULT);
                if (bytes == null || bytes.length == 0) {
                    call.reject("Decoded image is empty");
                    return;
                }
                String savedLocation;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Images.Media.DISPLAY_NAME, fileName);
                    values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                    values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Coda Studio");
                    Uri uri = getContext().getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) throw new IllegalStateException("Failed to create MediaStore image entry");
                    try (OutputStream out = getContext().getContentResolver().openOutputStream(uri)) {
                        if (out == null) throw new IllegalStateException("OutputStream unavailable");
                        out.write(bytes);
                        out.flush();
                    }
                    savedLocation = uri.toString();
                } else {
                    File dir = new File(getContext().getExternalFilesDir(Environment.DIRECTORY_PICTURES), "Coda Studio");
                    if (!dir.exists()) dir.mkdirs();
                    File outFile = new File(dir, fileName);
                    try (OutputStream out = new FileOutputStream(outFile)) {
                        out.write(bytes);
                        out.flush();
                    }
                    savedLocation = outFile.getAbsolutePath();
                }
                JSObject ret = new JSObject();
                ret.put("ok", true);
                ret.put("filePath", savedLocation);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Failed to save image: " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void deleteLocalFile(PluginCall call) {
        String rawPath = call.getString("path", "");
        if (rawPath == null || rawPath.trim().isEmpty()) {
            JSObject ret = new JSObject();
            ret.put("deleted", false);
            call.resolve(ret);
            return;
        }
        ioPool.execute(() -> {
            boolean deleted = false;
            try {
                if (rawPath.startsWith("content://")) {
                    int rows = getContext().getContentResolver().delete(Uri.parse(rawPath), null, null);
                    deleted = rows > 0;
                } else {
                    String fpath = rawPath.startsWith("file://") ? Uri.parse(rawPath).getPath() : rawPath;
                    if (fpath != null) {
                        File f = new File(fpath);
                        if (f.exists()) deleted = f.delete();
                    }
                }
            } catch (Exception ignored) {}
            JSObject ret = new JSObject();
            ret.put("deleted", deleted);
            call.resolve(ret);
        });
    }

    private synchronized TvCompanionServer ensureCompanionServer() {
        if (companionServer == null) {
            companionServer = new TvCompanionServer(getContext(), (requestId, method, path, query, body) -> {
                JSObject ev = new JSObject();
                ev.put("requestId", requestId);
                ev.put("method", method);
                ev.put("path", path);
                ev.put("query", query);
                ev.put("body", body);
                notifyListeners("codaTvCompanionRequest", ev);
            });
        }
        return companionServer;
    }

    private static JSObject toCapacitorObject(org.json.JSONObject src) {
        JSObject out = new JSObject();
        if (src == null) return out;
        Iterator<String> keys = src.keys();
        while (keys.hasNext()) {
            String k = keys.next();
            Object v = src.opt(k);
            if (v instanceof org.json.JSONArray) {
                org.json.JSONArray arr = (org.json.JSONArray) v;
                JSArray jsArr = new JSArray();
                for (int i = 0; i < arr.length(); i++) {
                    jsArr.put(arr.opt(i));
                }
                out.put(k, jsArr);
            } else if (v instanceof org.json.JSONObject) {
                out.put(k, toCapacitorObject((org.json.JSONObject) v));
            } else {
                out.put(k, v);
            }
        }
        return out;
    }

    @PluginMethod
    public void startTvCompanion(PluginCall call) {
        int preferredPort = call.getInt("port", TvCompanionServer.DEFAULT_PORT);
        ioPool.execute(() -> {
            try {
                TvCompanionServer srv = ensureCompanionServer();
                org.json.JSONObject status = srv.start(preferredPort);
                call.resolve(toCapacitorObject(status));
            } catch (Exception e) {
                call.reject("Failed to start TV companion server: " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void stopTvCompanion(PluginCall call) {
        if (companionServer != null) {
            companionServer.stop();
        }
        JSObject ret = new JSObject();
        ret.put("running", false);
        call.resolve(ret);
    }

    @PluginMethod
    public void getTvCompanionStatus(PluginCall call) {
        if (companionServer == null) {
            JSObject ret = new JSObject();
            ret.put("running", false);
            ret.put("port", 0);
            ret.put("url", "");
            call.resolve(ret);
            return;
        }
        call.resolve(toCapacitorObject(companionServer.getStatus()));
    }

    @PluginMethod
    public void replyTvCompanionRequest(PluginCall call) {
        String requestId = call.getString("requestId", "");
        int status = call.getInt("status", 200);
        String contentType = call.getString("contentType", "application/json; charset=utf-8");
        String body = call.getString("body", "{}");
        boolean ok = companionServer != null && companionServer.completeRequest(requestId, status, contentType, body);
        JSObject ret = new JSObject();
        ret.put("ok", ok);
        call.resolve(ret);
    }

    @PluginMethod
    public void openCinema(PluginCall call) {
        String url = CinemaWebViewActivity.normalizeCinemaUrl(call.getString("url", CinemaWebViewActivity.DEFAULT_CINEMA_URL));
        String theme = call.getString("theme", "dark");
        boolean isTv = Boolean.TRUE.equals(call.getBoolean("isTv", MainActivity.tvModeActive));
        try {
            Intent intent = new Intent(getContext(), CinemaWebViewActivity.class);
            intent.putExtra(CinemaWebViewActivity.EXTRA_URL, url);
            intent.putExtra(CinemaWebViewActivity.EXTRA_THEME, theme);
            intent.putExtra(CinemaWebViewActivity.EXTRA_IS_TV, isTv);
            if (getActivity() != null) {
                getActivity().startActivity(intent);
            } else {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
            }
            JSObject ret = new JSObject();
            ret.put("ok", true);
            ret.put("url", url);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Failed to open 7obo Cinema: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void closeCinema(PluginCall call) {
        CinemaWebViewActivity.closeActiveIfOpen();
        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void clearCinemaData(PluginCall call) {
        CinemaWebViewActivity.closeActiveIfOpen();
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> {
                CinemaWebViewActivity.clearCinemaWebData(getContext());
                JSObject ret = new JSObject();
                ret.put("ok", true);
                call.resolve(ret);
            });
        } else {
            CinemaWebViewActivity.clearCinemaWebData(getContext());
            JSObject ret = new JSObject();
            ret.put("ok", true);
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void openExternal(PluginCall call) {
        String rawUrl = call.getString("url", "");
        if (rawUrl == null || (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://"))) {
            call.reject("Invalid external URL");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(rawUrl));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve();
    }

    private static byte[] readAllBytes(InputStream in) throws Exception {
        if (in == null) return new byte[0];
        try (InputStream src = in; ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = src.read(buf)) != -1) bos.write(buf, 0, n);
            return bos.toByteArray();
        }
    }

    private static void copyStream(InputStream in, OutputStream out) throws Exception {
        byte[] buf = new byte[32768];
        int n;
        while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
        out.flush();
    }

    private static String sanitizeFilename(String raw) {
        if (raw == null) return "";
        return raw.replaceAll("[\\\\/:*?\"<>|]", "_").trim();
    }
}
