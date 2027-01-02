// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public class CinemaBridgeContractTest {
    @Test
    public void defaultUrlAndHostAllowlistAreStrict() {
        assertEquals("https://vrvd.cc.cd/", CinemaWebViewActivity.DEFAULT_CINEMA_URL);
        assertTrue(CinemaWebViewActivity.isAllowedInAppHost("vrvd.cc.cd"));
        assertTrue(CinemaWebViewActivity.isAllowedInAppHost("VRVD.CC.CD"));
        assertTrue(CinemaWebViewActivity.isAllowedInAppHost("nl.tobus.cyou"));
        assertFalse(CinemaWebViewActivity.isAllowedInAppHost("evil.example.com"));
        assertFalse(CinemaWebViewActivity.isAllowedInAppHost(null));
    }

    @Test
    public void bridgeShimExposesUnifiedCodaContract() {
        String js = CinemaWebViewActivity.BRIDGE_SHIM_JS;
        assertTrue(js.contains("window.__CODA_CINEMA__=true"));
        assertTrue(js.contains("window.webkit.messageHandlers.codaCinema"));
        assertTrue(js.contains("window.CodaAndroidCinema.postMessage"));
    }
}
