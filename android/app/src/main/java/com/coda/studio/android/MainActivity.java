// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    public static volatile boolean tvModeActive = false;
    private TvDeviceDetector.Profile deviceProfile;

    private final class DeviceProfileBridge {
        @JavascriptInterface
        public String getJson() {
            return deviceProfile != null ? deviceProfile.toJSObject().toString() : "{}";
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(CodaNativePlugin.class);
        deviceProfile = TvDeviceDetector.detect(this);
        if (deviceProfile.isTv) {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
        super.onCreate(savedInstanceState);

        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            WebSettings settings = webView.getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
            settings.setDomStorageEnabled(true);
            webView.addJavascriptInterface(new DeviceProfileBridge(), "__CodaAndroidDeviceBridge");
            if (deviceProfile.isTv) {
                webView.setFocusable(true);
                webView.setFocusableInTouchMode(true);
                webView.requestFocus();
            }
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        if (event != null && event.getAction() == KeyEvent.ACTION_DOWN) {
            String tvKey = mapTvKeyCode(event.getKeyCode());
            if (tvKey != null) {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                boolean isMediaOrMenu = tvKey.startsWith("MEDIA_") || tvKey.startsWith("CHANNEL_") || "MENU".equals(tvKey);
                boolean isDpad = tvKey.startsWith("DPAD_") || "ENTER".equals(tvKey);
                boolean isTvNow = (deviceProfile != null && deviceProfile.isTv) || tvModeActive;
                // Always forward media/menu keys; forward D-Pad/Enter on TV devices or when TV mode is active in JS
                if (webView != null && (isMediaOrMenu || (isDpad && isTvNow))) {
                    final String js = "window.__codaHandleNativeTvKey && window.__codaHandleNativeTvKey('" + tvKey + "');";
                    webView.post(() -> webView.evaluateJavascript(js, null));
                    if (isMediaOrMenu) {
                        return true;
                    }
                    // For D-Pad/Enter on TV, let our JS spatial engine handle focus cleanly without WebView double-firing
                    return true;
                }
            }
        }
        return super.dispatchKeyEvent(event);
    }

    private static String mapTvKeyCode(int keyCode) {
        switch (keyCode) {
            case KeyEvent.KEYCODE_DPAD_UP:
                return "DPAD_UP";
            case KeyEvent.KEYCODE_DPAD_DOWN:
                return "DPAD_DOWN";
            case KeyEvent.KEYCODE_DPAD_LEFT:
                return "DPAD_LEFT";
            case KeyEvent.KEYCODE_DPAD_RIGHT:
                return "DPAD_RIGHT";
            case KeyEvent.KEYCODE_DPAD_CENTER:
                return "DPAD_CENTER";
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER:
                return "ENTER";
            case KeyEvent.KEYCODE_MENU:
            case KeyEvent.KEYCODE_INFO:
            case KeyEvent.KEYCODE_GUIDE:
            case KeyEvent.KEYCODE_BOOKMARK:
                return "MENU";
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
                return "MEDIA_PLAY_PAUSE";
            case KeyEvent.KEYCODE_MEDIA_PLAY:
                return "MEDIA_PLAY";
            case KeyEvent.KEYCODE_MEDIA_PAUSE:
                return "MEDIA_PAUSE";
            case KeyEvent.KEYCODE_MEDIA_NEXT:
                return "MEDIA_NEXT";
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS:
                return "MEDIA_PREVIOUS";
            case KeyEvent.KEYCODE_MEDIA_STOP:
                return "MEDIA_STOP";
            case KeyEvent.KEYCODE_CHANNEL_UP:
                return "CHANNEL_UP";
            case KeyEvent.KEYCODE_CHANNEL_DOWN:
                return "CHANNEL_DOWN";
            default:
                return null;
        }
    }
}
