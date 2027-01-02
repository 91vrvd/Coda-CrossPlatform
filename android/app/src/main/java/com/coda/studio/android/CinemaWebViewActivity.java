// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;

import java.lang.ref.WeakReference;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Fullscreen top-level Android WebView host for online 7obo Cinema (https://vrvd.cc.cd/).
 * - Top-level origin preserves HttpOnly SameSite=Lax sync sessions (7obo_sync_sid), 6-digit PIN & 120s pairing.
 * - Zero local web bundle; server updates roll out instantly without reinstalling APK.
 * - Full native fullscreen + landscape rotation lock + immersive system bars + hardware Back support.
 */
public class CinemaWebViewActivity extends AppCompatActivity {
    public static final String DEFAULT_CINEMA_URL = "https://vrvd.cc.cd/";
    public static final String EXTRA_URL = "cinema_url";
    public static final String EXTRA_THEME = "cinema_theme";
    public static final String EXTRA_IS_TV = "cinema_is_tv";

    static final Set<String> ALLOWED_IN_APP_HOSTS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
            "vrvd.cc.cd",
            "nl.tobus.cyou",
            "tobus.cyou",
            "tobu.us.ci"
    )));

    static final Set<String> DOCUMENT_START_ORIGINS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
            "https://vrvd.cc.cd",
            "https://nl.tobus.cyou",
            "https://tobus.cyou",
            "https://tobu.us.ci"
    )));

    static final String BRIDGE_SHIM_JS =
            "(function(){"
            + "if(window.__CODA_ANDROID_CINEMA_SHIM__)return;"
            + "window.__CODA_ANDROID_CINEMA_SHIM__=true;"
            + "window.__CODA_CINEMA__=true;"
            + "window.__CODA_PLATFORM__='android';"
            + "window.webkit=window.webkit||{};"
            + "window.webkit.messageHandlers=window.webkit.messageHandlers||{};"
            + "window.webkit.messageHandlers.codaCinema={"
            + "  postMessage:function(msg){"
            + "    try{"
            + "      if(window.CodaAndroidCinema&&window.CodaAndroidCinema.postMessage){"
            + "        window.CodaAndroidCinema.postMessage(JSON.stringify(msg||{}));"
            + "      }"
            + "    }catch(e){}"
            + "  }"
            + "};"
            + "})();";

    public interface EventListener {
        void onCinemaEvent(String type, JSONObject payload);
    }

    private static volatile EventListener eventListener;
    private static WeakReference<CinemaWebViewActivity> activeInstance = new WeakReference<>(null);

    private FrameLayout rootLayout;
    private FrameLayout webContainer;
    private FrameLayout fullscreenContainer;
    private LinearLayout errorOverlay;
    private TextView errorMessageView;
    private WebView webView;
    private View customFullscreenView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private boolean jsFullscreenActive = false;
    private boolean isTvMode = false;
    private boolean isLightTheme = false;
    private String currentUrl = DEFAULT_CINEMA_URL;
    private Insets latestSystemInsets = Insets.NONE;

    public static void setEventListener(EventListener listener) {
        eventListener = listener;
    }

    public static void closeActiveIfOpen() {
        CinemaWebViewActivity act = activeInstance.get();
        if (act != null && !act.isFinishing() && !act.isDestroyed()) {
            act.runOnUiThread(act::finish);
        }
    }

    public static boolean isOpen() {
        CinemaWebViewActivity act = activeInstance.get();
        return act != null && !act.isFinishing() && !act.isDestroyed();
    }

    public static String normalizeCinemaUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.trim().isEmpty()) {
            return DEFAULT_CINEMA_URL;
        }
        String trimmed = rawUrl.trim();
        try {
            Uri uri = Uri.parse(trimmed);
            String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.US) : "";
            String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.US) : "";
            if ("https".equals(scheme) && ALLOWED_IN_APP_HOSTS.contains(host)) {
                return trimmed;
            }
        } catch (Exception ignored) {
            // Fall through to default safe URL
        }
        return DEFAULT_CINEMA_URL;
    }

    public static boolean isAllowedInAppHost(String host) {
        if (host == null) return false;
        return ALLOWED_IN_APP_HOSTS.contains(host.toLowerCase(Locale.US));
    }

    public static void clearCinemaWebData(Context context) {
        try {
            CookieManager cm = CookieManager.getInstance();
            if (cm != null) {
                for (String origin : DOCUMENT_START_ORIGINS) {
                    String existing = cm.getCookie(origin);
                    if (existing != null && !existing.isEmpty()) {
                        String[] pairs = existing.split(";");
                        for (String p : pairs) {
                            int eq = p.indexOf('=');
                            String name = (eq > 0 ? p.substring(0, eq) : p).trim();
                            if (!name.isEmpty()) {
                                cm.setCookie(origin, name + "=; Max-Age=0; Path=/");
                            }
                        }
                    }
                }
                cm.flush();
            }
        } catch (Exception ignored) {}
        try {
            WebStorage storage = WebStorage.getInstance();
            if (storage != null) {
                for (String origin : DOCUMENT_START_ORIGINS) {
                    storage.deleteOrigin(origin);
                }
            }
        } catch (Exception ignored) {}
    }

    private static void emitEvent(String type, JSONObject payload) {
        EventListener l = eventListener;
        if (l != null) {
            try {
                l.onCinemaEvent(type, payload);
            } catch (Exception ignored) {}
        }
    }

    private final class AndroidCinemaJsBridge {
        @JavascriptInterface
        public void postMessage(String rawJson) {
            try {
                JSONObject obj = rawJson != null && !rawJson.isEmpty() ? new JSONObject(rawJson) : new JSONObject();
                String type = obj.optString("type", "");
                JSONObject payload = obj.optJSONObject("payload");
                if ("close".equals(type)) {
                    runOnUiThread(() -> finish());
                } else if ("videoPlay".equals(type)) {
                    emitEvent("videoPlay", payload);
                } else if ("fullscreen".equals(type)) {
                    boolean enter = payload != null && payload.optBoolean("enter", false);
                    runOnUiThread(() -> {
                        jsFullscreenActive = enter;
                        applyFullscreenState(enter || customFullscreenView != null);
                    });
                } else if ("saveState".equals(type)) {
                    try {
                        CookieManager.getInstance().flush();
                    } catch (Exception ignored) {}
                }
            } catch (Exception ignored) {}
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        activeInstance = new WeakReference<>(this);

        Intent intent = getIntent();
        currentUrl = normalizeCinemaUrl(intent != null ? intent.getStringExtra(EXTRA_URL) : null);
        String theme = intent != null ? intent.getStringExtra(EXTRA_THEME) : "dark";
        isLightTheme = "light".equalsIgnoreCase(theme);
        isTvMode = (intent != null && intent.getBooleanExtra(EXTRA_IS_TV, false))
                || MainActivity.tvModeActive
                || TvDeviceDetector.detect(this).isTv;

        if (isTvMode) {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }

        int bgColor = isLightTheme ? Color.parseColor("#F5F5F7") : Color.parseColor("#0E1015");
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(bgColor);
        getWindow().setNavigationBarColor(bgColor);
        applySystemBarAppearance(!isLightTheme);

        rootLayout = new FrameLayout(this);
        rootLayout.setBackgroundColor(bgColor);

        webContainer = new FrameLayout(this);
        webContainer.setBackgroundColor(bgColor);
        rootLayout.addView(webContainer, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        webView = new WebView(this);
        webView.setBackgroundColor(bgColor);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        webContainer.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        fullscreenContainer = new FrameLayout(this);
        fullscreenContainer.setBackgroundColor(Color.BLACK);
        fullscreenContainer.setVisibility(View.GONE);
        rootLayout.addView(fullscreenContainer, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        buildErrorOverlay(bgColor);
        rootLayout.addView(errorOverlay, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        setContentView(rootLayout);

        ViewCompat.setOnApplyWindowInsetsListener(rootLayout, (v, insets) -> {
            latestSystemInsets = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            applyContainerInsets();
            return insets;
        });

        configureWebView();
        setupBackNavigation();
        emitEvent("opened", null);
        webView.loadUrl(currentUrl);
    }

    private void buildErrorOverlay(int bgColor) {
        errorOverlay = new LinearLayout(this);
        errorOverlay.setOrientation(LinearLayout.VERTICAL);
        errorOverlay.setGravity(Gravity.CENTER);
        errorOverlay.setBackgroundColor(bgColor);
        errorOverlay.setPadding(64, 64, 64, 64);
        errorOverlay.setVisibility(View.GONE);

        TextView title = new TextView(this);
        title.setText("7obo 影视暂未连接");
        title.setTextSize(19f);
        title.setTextColor(isLightTheme ? Color.parseColor("#111827") : Color.WHITE);
        title.setGravity(Gravity.CENTER);
        errorOverlay.addView(title);

        errorMessageView = new TextView(this);
        errorMessageView.setText("请检查网络后重试，或返回 Coda 音乐。");
        errorMessageView.setTextSize(13.5f);
        errorMessageView.setTextColor(isLightTheme ? Color.parseColor("#4B5563") : Color.parseColor("#A1A1AA"));
        errorMessageView.setGravity(Gravity.CENTER);
        errorMessageView.setPadding(0, 20, 0, 40);
        errorOverlay.addView(errorMessageView);

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER);

        Button retryBtn = new Button(this);
        retryBtn.setText("重试连接");
        retryBtn.setOnClickListener(v -> {
            errorOverlay.setVisibility(View.GONE);
            webView.loadUrl(currentUrl);
        });
        row.addView(retryBtn);

        Button backBtn = new Button(this);
        backBtn.setText("返回 Coda");
        backBtn.setOnClickListener(v -> finish());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.leftMargin = 24;
        row.addView(backBtn, lp);

        errorOverlay.addView(row);
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        String ua = settings.getUserAgentString();
        if (ua != null) {
            // Strip "; wv" token so video players & danmaku APIs treat this as standard Chrome mobile
            settings.setUserAgentString(ua.replace("; wv)", ")"));
        }

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new AndroidCinemaJsBridge(), "CodaAndroidCinema");

        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(webView, BRIDGE_SHIM_JS, DOCUMENT_START_ORIGINS);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) return false;
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.US) : "";
                if (!"http".equals(scheme) && !"https".equals(scheme)) {
                    return true;
                }
                String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.US) : "";
                if (isAllowedInAppHost(host)) {
                    return false;
                }
                try {
                    Intent ext = new Intent(Intent.ACTION_VIEW, uri);
                    startActivity(ext);
                } catch (Exception ignored) {}
                return true;
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                errorOverlay.setVisibility(View.GONE);
                view.evaluateJavascript(BRIDGE_SHIM_JS, null);
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                super.onPageCommitVisible(view, url);
                view.evaluateJavascript(BRIDGE_SHIM_JS, null);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                view.evaluateJavascript(BRIDGE_SHIM_JS, null);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request != null && request.isForMainFrame()) {
                    CharSequence desc = Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && error != null
                            ? error.getDescription()
                            : "网络加载失败";
                    runOnUiThread(() -> {
                        errorMessageView.setText("无法连接 7obo 影视：" + desc + "\n请检查网络后重试。");
                        errorOverlay.setVisibility(View.VISIBLE);
                    });
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customFullscreenView != null) {
                    if (callback != null) callback.onCustomViewHidden();
                    return;
                }
                customFullscreenView = view;
                customViewCallback = callback;
                fullscreenContainer.removeAllViews();
                fullscreenContainer.addView(view, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                fullscreenContainer.setVisibility(View.VISIBLE);
                webContainer.setVisibility(View.GONE);
                applyFullscreenState(true);
            }

            @Override
            public void onHideCustomView() {
                exitCustomFullscreen();
            }
        });
    }

    private void exitCustomFullscreen() {
        if (customFullscreenView != null) {
            fullscreenContainer.removeAllViews();
            fullscreenContainer.setVisibility(View.GONE);
            customFullscreenView = null;
        }
        if (customViewCallback != null) {
            try {
                customViewCallback.onCustomViewHidden();
            } catch (Exception ignored) {}
            customViewCallback = null;
        }
        webContainer.setVisibility(View.VISIBLE);
        applyFullscreenState(jsFullscreenActive);
    }

    private void applyFullscreenState(boolean fullscreen) {
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (fullscreen) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsetsCompat.Type.systemBars());
            }
        } else {
            if (!isTvMode) {
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
            } else {
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            }
            if (controller != null) {
                controller.show(WindowInsetsCompat.Type.systemBars());
            }
            applySystemBarAppearance(!isLightTheme);
        }
        applyContainerInsets();
    }

    private void applySystemBarAppearance(boolean darkBg) {
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(!darkBg);
            controller.setAppearanceLightNavigationBars(!darkBg);
        }
    }

    private void applyContainerInsets() {
        if (webContainer == null) return;
        boolean inFullscreen = jsFullscreenActive || customFullscreenView != null;
        if (inFullscreen) {
            webContainer.setPadding(0, 0, 0, 0);
        } else {
            webContainer.setPadding(
                    latestSystemInsets.left,
                    latestSystemInsets.top,
                    latestSystemInsets.right,
                    latestSystemInsets.bottom
            );
        }
    }

    private void setupBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (customFullscreenView != null) {
                    exitCustomFullscreen();
                    return;
                }
                if (jsFullscreenActive) {
                    jsFullscreenActive = false;
                    applyFullscreenState(false);
                    if (webView != null) {
                        webView.evaluateJavascript(
                                "(function(){try{if(document.fullscreenElement)document.exitFullscreen();var b=document.querySelector('.fs-exit-btn,[data-action=\"exit-fullscreen\"],.btn-fullscreen-exit');if(b)b.click();}catch(e){}})();",
                                null
                        );
                    }
                    return;
                }
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                    return;
                }
                finish();
            }
        });
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_ESCAPE && (customFullscreenView != null || jsFullscreenActive)) {
            getOnBackPressedDispatcher().onBackPressed();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onPause() {
        super.onPause();
        try {
            CookieManager.getInstance().flush();
        } catch (Exception ignored) {}
    }

    @Override
    protected void onDestroy() {
        try {
            CookieManager.getInstance().flush();
        } catch (Exception ignored) {}
        if (webView != null) {
            try {
                webContainer.removeView(webView);
                webView.stopLoading();
                webView.loadUrl("about:blank");
                webView.removeAllViews();
                webView.destroy();
            } catch (Exception ignored) {}
            webView = null;
        }
        if (activeInstance.get() == this) {
            activeInstance = new WeakReference<>(null);
        }
        emitEvent("closed", null);
        super.onDestroy();
    }
}
