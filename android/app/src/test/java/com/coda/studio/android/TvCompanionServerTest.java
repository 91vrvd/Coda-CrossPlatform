// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import org.junit.Test;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public class TvCompanionServerTest {

    @Test
    public void selectOrderedLanIpsFiltersVirtualP2pHotspotAndPrioritizesActiveLan() {
        List<TvCompanionServer.NetworkCandidate> candidates = Arrays.asList(
                new TvCompanionServer.NetworkCandidate("p2p0", "192.168.49.1", false),
                new TvCompanionServer.NetworkCandidate("ap0", "192.168.43.1", false),
                new TvCompanionServer.NetworkCandidate("tun0", "10.8.0.2", false),
                new TvCompanionServer.NetworkCandidate("rmnet0", "10.120.5.4", false),
                new TvCompanionServer.NetworkCandidate("docker0", "172.17.0.1", false),
                new TvCompanionServer.NetworkCandidate("lo", "127.0.0.1", false),
                new TvCompanionServer.NetworkCandidate("wlan0", "169.254.12.3", false),
                new TvCompanionServer.NetworkCandidate("wlan0", "192.168.1.88", false),
                new TvCompanionServer.NetworkCandidate("eth0", "192.168.1.22", true)
        );

        List<String> ordered = TvCompanionServer.selectOrderedLanIps(candidates);
        assertEquals(Arrays.asList("192.168.1.22", "192.168.1.88"), ordered);
    }

    @Test
    public void selectOrderedLanIpsReturnsEmptyWhenOnlyLoopbackOrP2pExist() {
        List<TvCompanionServer.NetworkCandidate> candidates = Arrays.asList(
                new TvCompanionServer.NetworkCandidate("p2p-wlan0-0", "192.168.49.1", false),
                new TvCompanionServer.NetworkCandidate("softap0", "192.168.43.1", false),
                new TvCompanionServer.NetworkCandidate("lo", "127.0.0.1", false)
        );
        assertTrue(TvCompanionServer.selectOrderedLanIps(candidates).isEmpty());
    }

    @Test
    public void liveLoopbackHttpServesUiPingAndAuthGate() throws Exception {
        final TvCompanionServer[] holder = new TvCompanionServer[1];
        TvCompanionServer server = new TvCompanionServer(null, (reqId, method, path, query, body) -> {
            holder[0].completeRequest(reqId, 200, "application/json; charset=utf-8", "{\"ok\":true,\"path\":\"" + path + "\"}");
        });
        holder[0] = server;

        try {
            server.start(0);
            assertTrue(server.isServerRunning());
            int port = server.getBoundPort();
            String token = server.getActiveToken();
            assertTrue(port > 0);
            assertEquals(6, token.length());

            // GET / -> 200 HTML with manual token fallback
            HttpURLConnection root = (HttpURLConnection) new URL("http://127.0.0.1:" + port + "/").openConnection();
            assertEquals(200, root.getResponseCode());
            String html = readText(root.getInputStream());
            assertTrue(html.contains("Coda TV 手机助手"));
            assertTrue(html.contains("manualToken"));
            root.disconnect();

            // HEAD / -> 200
            HttpURLConnection head = (HttpURLConnection) new URL("http://127.0.0.1:" + port + "/").openConnection();
            head.setRequestMethod("HEAD");
            assertEquals(200, head.getResponseCode());
            head.disconnect();

            // GET /favicon.ico -> 204
            HttpURLConnection fav = (HttpURLConnection) new URL("http://127.0.0.1:" + port + "/favicon.ico").openConnection();
            assertEquals(204, fav.getResponseCode());
            fav.disconnect();

            // GET /ping -> 200 reachability probe
            HttpURLConnection ping = (HttpURLConnection) new URL("http://127.0.0.1:" + port + "/ping").openConnection();
            assertEquals(200, ping.getResponseCode());
            assertTrue(readText(ping.getInputStream()).contains("coda-tv-companion"));
            ping.disconnect();

            // GET /api/ping without token -> 401
            HttpURLConnection unauth = (HttpURLConnection) new URL("http://127.0.0.1:" + port + "/api/ping").openConnection();
            assertEquals(401, unauth.getResponseCode());
            unauth.disconnect();

            // GET /api/ping with valid token -> 200
            HttpURLConnection authPing = (HttpURLConnection) new URL("http://127.0.0.1:" + port + "/api/ping?token=" + token).openConnection();
            assertEquals(200, authPing.getResponseCode());
            assertTrue(readText(authPing.getInputStream()).contains("\"ok\":true"));
            authPing.disconnect();

            // GET /api/state with X-Coda-Token header -> dispatches RPC & returns 200
            HttpURLConnection rpc = (HttpURLConnection) new URL("http://127.0.0.1:" + port + "/api/state").openConnection();
            rpc.setRequestProperty("X-Coda-Token", token);
            assertEquals(200, rpc.getResponseCode());
            assertTrue(readText(rpc.getInputStream()).contains("/api/state"));
            rpc.disconnect();
        } finally {
            server.stop();
            assertFalse(server.isServerRunning());
        }
    }

    private static String readText(InputStream in) throws Exception {
        if (in == null) return "";
        try (BufferedReader br = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line).append('\n');
            return sb.toString();
        }
    }
}
