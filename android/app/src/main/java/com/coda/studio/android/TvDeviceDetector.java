// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import android.app.UiModeManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Build;

import com.getcapacitor.JSObject;

import java.util.Locale;

/**
 * Mainstream Android TV / TV Box / Smart Projector detector.
 * Covers Google TV / Android TV (Sony, TCL, FFALCON, Philips, Sharp, Panasonic, Nvidia Shield,
 * Chromecast, Onn), Amazon Fire TV, Xiaomi/Redmi MiTV & MiBox, Hisense/VIDAA, Skyworth/Coocaa,
 * Changhong, Konka, Haier, Dangbei, XGIMI, JMGO, Fengmi/Formovie, Zidoo, Himedia, and
 * Huawei/Honor Harmony TV Android layers while avoiding false positives on smartphones.
 */
public final class TvDeviceDetector {
    public static final class Profile {
        public final boolean isTv;
        public final boolean isLeanback;
        public final boolean hasTouchscreen;
        public final String brandLabel;
        public final String manufacturer;
        public final String model;
        public final String reason;
        public final int sdkInt;

        public Profile(
                boolean isTv,
                boolean isLeanback,
                boolean hasTouchscreen,
                String brandLabel,
                String manufacturer,
                String model,
                String reason,
                int sdkInt
        ) {
            this.isTv = isTv;
            this.isLeanback = isLeanback;
            this.hasTouchscreen = hasTouchscreen;
            this.brandLabel = brandLabel;
            this.manufacturer = manufacturer;
            this.model = model;
            this.reason = reason;
            this.sdkInt = sdkInt;
        }

        public JSObject toJSObject() {
            JSObject obj = new JSObject();
            obj.put("isTv", isTv);
            obj.put("isLeanback", isLeanback);
            obj.put("hasTouchscreen", hasTouchscreen);
            obj.put("brandLabel", brandLabel);
            obj.put("manufacturer", manufacturer);
            obj.put("model", model);
            obj.put("reason", reason);
            obj.put("sdkInt", sdkInt);
            return obj;
        }
    }

    private static final String[] EXPLICIT_TV_MODEL_TOKENS = new String[]{
            "mitv", "mibox", "mi box", "redmitv", "xiaomitv", "xiaomi tv",
            "bravia", "shield android tv", "shield tv", "darcy", "foster", "mdarcy",
            "chromecast", "sabrina", "boreal", "google tv", "android tv",
            "aftb", "aftm", "afts", "aftt", "aftn", "aftmm", "aftka", "aftkm", "aftss", "aftkrt", "fire tv",
            "ffalcon", "tcl tv", "tcl_tv", "beyondtv",
            "vidaa", "hisense tv", "hitv",
            "coocaa", "skyworth",
            "dangbei", "xgimi", "jmgo", "fengmi", "formovie", "zidoo", "himedia",
            "changhong", "konka", "haier tv", "smarttv", "tvbox", "tv box", "ottbox",
            "harmony tv", "vision tv", "huawei vision"
    };

    private TvDeviceDetector() {}

    @SuppressWarnings("deprecation")
    public static Profile detect(Context context) {
        PackageManager pm = context.getPackageManager();
        UiModeManager uiModeManager = (UiModeManager) context.getSystemService(Context.UI_MODE_SERVICE);

        boolean uiModeTv = uiModeManager != null
                && uiModeManager.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION;
        boolean hasLeanback = pm != null && (
                pm.hasSystemFeature(PackageManager.FEATURE_LEANBACK)
                        || pm.hasSystemFeature(PackageManager.FEATURE_TELEVISION)
        );
        boolean hasTouchscreen = pm == null || pm.hasSystemFeature(PackageManager.FEATURE_TOUCHSCREEN);

        String manufacturer = safeStr(Build.MANUFACTURER);
        String brand = safeStr(Build.BRAND);
        String model = safeStr(Build.MODEL);
        String device = safeStr(Build.DEVICE);
        String product = safeStr(Build.PRODUCT);
        String combined = (manufacturer + " " + brand + " " + model + " " + device + " " + product)
                .toLowerCase(Locale.US);

        boolean explicitModelTv = false;
        for (String token : EXPLICIT_TV_MODEL_TOKENS) {
            if (combined.contains(token)) {
                explicitModelTv = true;
                break;
            }
        }

        // Domestic AOSP TV boxes / projectors often omit FEATURE_LEANBACK & UI_MODE_TYPE_TELEVISION
        // but ship without a touchscreen on a large/landscape screen.
        boolean noTouchDevice = !hasTouchscreen;
        boolean isTv = uiModeTv || hasLeanback || explicitModelTv || noTouchDevice;

        String reason = uiModeTv ? "ui_mode_television"
                : hasLeanback ? "feature_leanback"
                : explicitModelTv ? "mainstream_tv_model"
                : noTouchDevice ? "no_touchscreen"
                : "handheld";

        String brandLabel = resolveBrandLabel(combined, isTv);
        return new Profile(
                isTv,
                hasLeanback || uiModeTv,
                hasTouchscreen,
                brandLabel,
                manufacturer,
                model,
                reason,
                Build.VERSION.SDK_INT
        );
    }

    private static String resolveBrandLabel(String combined, boolean isTv) {
        if (!isTv) return "Android";
        if (combined.contains("sony") || combined.contains("bravia")) return "Sony BRAVIA";
        if (combined.contains("ffalcon") || combined.contains("雷鸟")) return "雷鸟 FFALCON";
        if (combined.contains("tcl")) return "TCL 电视";
        if (combined.contains("redmi")) return "Redmi 电视";
        if (combined.contains("xiaomi") || combined.contains("mitv") || combined.contains("mibox")) return "小米电视 / 盒子";
        if (combined.contains("hisense") || combined.contains("vidaa")) return "海信 / Vidda";
        if (combined.contains("skyworth") || combined.contains("coocaa")) return "创维 / 酷开";
        if (combined.contains("dangbei")) return "当贝";
        if (combined.contains("xgimi")) return "极米投影";
        if (combined.contains("jmgo")) return "坚果投影";
        if (combined.contains("fengmi") || combined.contains("formovie")) return "峰米投影";
        if (combined.contains("zidoo")) return "芝杜";
        if (combined.contains("himedia")) return "海美迪";
        if (combined.contains("nvidia") || combined.contains("shield")) return "NVIDIA SHIELD";
        if (combined.contains("amazon") || combined.contains("aft")) return "Fire TV";
        if (combined.contains("chromecast") || combined.contains("google")) return "Google TV";
        if (combined.contains("huawei") || combined.contains("honor")) return "华为 / 荣耀智慧屏";
        if (combined.contains("changhong")) return "长虹电视";
        if (combined.contains("konka")) return "康佳电视";
        if (combined.contains("haier")) return "海尔电视";
        if (combined.contains("philips")) return "飞利浦电视";
        if (combined.contains("sharp")) return "夏普电视";
        if (combined.contains("panasonic")) return "松下电视";
        return "Android TV";
    }

    private static String safeStr(String s) {
        return s == null ? "" : s.trim();
    }
}
