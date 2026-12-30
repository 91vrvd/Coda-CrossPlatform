// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.LinkAddress;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

/**
 * Pure-Java LAN Companion HTTP Server for Android TV mode (zero external Gradle dependencies).
 * Serves a responsive mobile dark-glass Web UI at GET / and bridges /api/* RPC requests
 * to the JS layer via CodaNativePlugin with session-token auth and strict body bounds.
 */
public class TvCompanionServer {
    public static final int DEFAULT_PORT = 18421;
    private static final int MAX_HEADER_BYTES = 16 * 1024;
    private static final int MAX_JS_SOURCE_BYTES = 2 * 1024 * 1024;
    private static final int MAX_BODY_BYTES = 8 * 1024 * 1024;
    private static final int RPC_TIMEOUT_SECONDS = 15;
    private static final String TOKEN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    public static final class RpcResponse {
        public final int status;
        public final String contentType;
        public final String body;

        public RpcResponse(int status, String contentType, String body) {
            this.status = status;
            this.contentType = contentType != null && !contentType.isEmpty()
                    ? contentType
                    : "application/json; charset=utf-8";
            this.body = body != null ? body : "{}";
        }
    }

    public interface RpcDispatcher {
        void dispatch(String requestId, String method, String path, String query, String body);
    }

    public static final class NetworkCandidate {
        public final String interfaceName;
        public final String ip;
        public final boolean activeNetwork;

        public NetworkCandidate(String interfaceName, String ip, boolean activeNetwork) {
            this.interfaceName = interfaceName != null ? interfaceName.toLowerCase(Locale.US) : "";
            this.ip = ip != null ? ip.trim() : "";
            this.activeNetwork = activeNetwork;
        }
    }

    private final Context appContext;
    private final RpcDispatcher dispatcher;
    private final ConcurrentHashMap<String, CompletableFuture<RpcResponse>> pending = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();
    private volatile ServerSocket serverSocket;
    private volatile ExecutorService pool;
    private volatile boolean running = false;
    private volatile int port = 0;
    private volatile String token = "";
    private volatile String lanIp = "127.0.0.1";
    private volatile boolean hasLanIp = false;
    private volatile List<String> lanIps = Collections.emptyList();

    public TvCompanionServer(RpcDispatcher dispatcher) {
        this(null, dispatcher);
    }

    public TvCompanionServer(Context appContext, RpcDispatcher dispatcher) {
        this.appContext = appContext != null ? appContext.getApplicationContext() : null;
        this.dispatcher = dispatcher;
    }

    public synchronized JSONObject start(int preferredPort) throws IOException {
        if (running && serverSocket != null && !serverSocket.isClosed()) {
            refreshLanIps();
            return getStatus();
        }
        token = generateToken(6);
        refreshLanIps();

        int basePort = preferredPort > 0 ? preferredPort : DEFAULT_PORT;
        ServerSocket ss = bindServerSocket(basePort);
        serverSocket = ss;
        port = ss.getLocalPort();
        running = true;
        pool = Executors.newCachedThreadPool();
        pool.execute(this::acceptLoop);
        return getStatus();
    }

    private static ServerSocket bindServerSocket(int preferredPort) throws IOException {
        IOException lastErr = null;
        int attempts = preferredPort == DEFAULT_PORT ? 10 : 1;
        for (int i = 0; i < attempts; i++) {
            int candidate = preferredPort + i;
            ServerSocket ss = new ServerSocket();
            try {
                ss.setReuseAddress(true);
                // Bind wildcard address (dual-stack / all local interfaces) so Ethernet & Wi-Fi clients can always reach it.
                ss.bind(new InetSocketAddress((InetAddress) null, candidate), 50);
                return ss;
            } catch (IOException err) {
                lastErr = err;
                try { ss.close(); } catch (IOException ignored) {}
            }
        }
        ServerSocket fallback = new ServerSocket();
        try {
            fallback.setReuseAddress(true);
            fallback.bind(new InetSocketAddress((InetAddress) null, 0), 50);
            return fallback;
        } catch (IOException err) {
            try { fallback.close(); } catch (IOException ignored) {}
            throw lastErr != null ? lastErr : err;
        }
    }

    public synchronized void stop() {
        running = false;
        ServerSocket ss = serverSocket;
        serverSocket = null;
        if (ss != null) {
            try { ss.close(); } catch (IOException ignored) {}
        }
        for (Map.Entry<String, CompletableFuture<RpcResponse>> e : pending.entrySet()) {
            e.getValue().complete(new RpcResponse(503, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"Server stopped\"}"));
        }
        pending.clear();
        ExecutorService ex = pool;
        pool = null;
        if (ex != null) {
            ex.shutdownNow();
        }
        port = 0;
    }

    public boolean completeRequest(String requestId, int status, String contentType, String body) {
        if (requestId == null || requestId.isEmpty()) return false;
        CompletableFuture<RpcResponse> fut = pending.remove(requestId);
        if (fut == null) return false;
        fut.complete(new RpcResponse(status > 0 ? status : 200, contentType, body));
        return true;
    }

    int getBoundPort() {
        return port;
    }

    String getActiveToken() {
        return token;
    }

    boolean isServerRunning() {
        return running;
    }

    public JSONObject getStatus() {
        JSONObject obj = new JSONObject();
        try {
            obj.put("running", running);
            obj.put("port", port);
            obj.put("lanIp", lanIp);
            obj.put("hasLanIp", hasLanIp);
            obj.put("token", token);
            String primaryUrl = running ? ("http://" + lanIp + ":" + port + "/?token=" + token) : "";
            obj.put("url", primaryUrl);
            JSONArray ipsArr = new JSONArray();
            JSONArray urls = new JSONArray();
            if (running) {
                for (String ip : lanIps) {
                    ipsArr.put(ip);
                    urls.put("http://" + ip + ":" + port + "/?token=" + token);
                }
                if (urls.length() == 0) urls.put(primaryUrl);
            }
            obj.put("lanIps", ipsArr);
            obj.put("urls", urls);
        } catch (Exception ignored) {}
        return obj;
    }

    private void acceptLoop() {
        while (running) {
            ServerSocket ss = serverSocket;
            if (ss == null || ss.isClosed()) break;
            try {
                Socket socket = ss.accept();
                ExecutorService ex = pool;
                if (ex != null && !ex.isShutdown()) {
                    ex.execute(() -> handleClient(socket));
                } else {
                    socket.close();
                }
            } catch (IOException e) {
                if (!running) break;
            }
        }
    }

    private void handleClient(Socket socket) {
        try (Socket s = socket) {
            s.setSoTimeout(20000);
            BufferedInputStream in = new BufferedInputStream(s.getInputStream());
            OutputStream out = s.getOutputStream();

            String requestLine = readAsciiLine(in, MAX_HEADER_BYTES);
            if (requestLine == null || requestLine.isEmpty()) return;
            String[] parts = requestLine.split(" ");
            if (parts.length < 2) {
                sendResponse(out, 400, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"Bad request\"}");
                return;
            }
            String method = parts[0].trim().toUpperCase(Locale.US);
            String rawTarget = parts[1].trim();

            Map<String, String> headers = new HashMap<>();
            int headerBytes = requestLine.length();
            while (true) {
                String line = readAsciiLine(in, MAX_HEADER_BYTES);
                if (line == null || line.isEmpty()) break;
                headerBytes += line.length() + 2;
                if (headerBytes > MAX_HEADER_BYTES) {
                    sendResponse(out, 431, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"Headers too large\"}");
                    return;
                }
                int idx = line.indexOf(':');
                if (idx > 0) {
                    headers.put(line.substring(0, idx).trim().toLowerCase(Locale.US), line.substring(idx + 1).trim());
                }
            }

            String path = rawTarget;
            String query = "";
            int qIdx = rawTarget.indexOf('?');
            if (qIdx >= 0) {
                path = rawTarget.substring(0, qIdx);
                query = rawTarget.substring(qIdx + 1);
            }

            if ("OPTIONS".equals(method)) {
                sendResponse(out, 405, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"Method not allowed\"}");
                return;
            }

            if (("GET".equals(method) || "HEAD".equals(method)) && ("/".equals(path) || "/index.html".equals(path))) {
                sendResponse(out, 200, "text/html; charset=utf-8", "HEAD".equals(method) ? "" : buildWebUiHtml());
                return;
            }

            if ("GET".equals(method) && "/favicon.ico".equals(path)) {
                sendResponse(out, 204, "image/x-icon", "");
                return;
            }

            if (("GET".equals(method) || "HEAD".equals(method)) && "/ping".equals(path)) {
                sendResponse(out, 200, "application/json; charset=utf-8", "HEAD".equals(method) ? "" : "{\"ok\":true,\"service\":\"coda-tv-companion\"}");
                return;
            }

            if (!path.startsWith("/api/")) {
                sendResponse(out, 404, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"Not found\"}");
                return;
            }

            // Token authentication for all /api/* endpoints (constant-time compare)
            String presentedToken = headers.get("x-coda-token");
            if (presentedToken == null || presentedToken.isEmpty()) {
                presentedToken = getQueryParam(query, "token");
            }
            if (!tokensEqual(token, presentedToken)) {
                sendResponse(out, 401, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"配对令牌无效，请重新扫码\"}");
                return;
            }

            // Strictly bound body sizes (2 MB for LX JS sources, 8 MB for backups/plugins)
            int maxAllowed = path.startsWith("/api/lx/") ? MAX_JS_SOURCE_BYTES : MAX_BODY_BYTES;
            String body = "";
            if ("POST".equals(method) || "PUT".equals(method) || "PATCH".equals(method)) {
                byte[] bodyBytes = readBody(in, headers, maxAllowed);
                if (bodyBytes == null) {
                    sendResponse(out, 413, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"文件或请求体过大\"}");
                    return;
                }
                body = new String(bodyBytes, StandardCharsets.UTF_8);
            }

            if ("GET".equals(method) && "/api/ping".equals(path)) {
                sendResponse(out, 200, "application/json; charset=utf-8", "{\"ok\":true}");
                return;
            }

            String reqId = UUID.randomUUID().toString();
            CompletableFuture<RpcResponse> fut = new CompletableFuture<>();
            pending.put(reqId, fut);
            try {
                if (dispatcher != null) {
                    dispatcher.dispatch(reqId, method, path, query, body);
                } else {
                    fut.complete(new RpcResponse(503, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"Bridge unavailable\"}"));
                }
                RpcResponse resp = fut.get(RPC_TIMEOUT_SECONDS, TimeUnit.SECONDS);
                sendResponse(out, resp.status, resp.contentType, resp.body);
            } catch (TimeoutException te) {
                pending.remove(reqId);
                sendResponse(out, 504, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"电视端响应超时，请稍后重试\"}");
            } catch (Exception e) {
                pending.remove(reqId);
                sendResponse(out, 500, "application/json; charset=utf-8", "{\"ok\":false,\"error\":\"Internal server error\"}");
            }
        } catch (SocketTimeoutException ignored) {
        } catch (IOException ignored) {
        }
    }

    private static byte[] readBody(BufferedInputStream in, Map<String, String> headers, int maxBytes) throws IOException {
        String te = headers.get("transfer-encoding");
        if (te != null && te.toLowerCase(Locale.US).contains("chunked")) {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            while (true) {
                String szLine = readAsciiLine(in, 256);
                if (szLine == null) break;
                int semi = szLine.indexOf(';');
                if (semi >= 0) szLine = szLine.substring(0, semi);
                int chunkLen;
                try {
                    chunkLen = Integer.parseInt(szLine.trim(), 16);
                } catch (NumberFormatException e) {
                    break;
                }
                if (chunkLen <= 0) {
                    readAsciiLine(in, 256);
                    break;
                }
                if (bos.size() + chunkLen > maxBytes) return null;
                byte[] buf = new byte[Math.min(chunkLen, 8192)];
                int remaining = chunkLen;
                while (remaining > 0) {
                    int n = in.read(buf, 0, Math.min(buf.length, remaining));
                    if (n < 0) break;
                    bos.write(buf, 0, n);
                    remaining -= n;
                }
                readAsciiLine(in, 256);
            }
            return bos.toByteArray();
        }
        String clStr = headers.get("content-length");
        if (clStr == null || clStr.isEmpty()) return new byte[0];
        long cl;
        try {
            cl = Long.parseLong(clStr.trim());
        } catch (NumberFormatException e) {
            return new byte[0];
        }
        if (cl <= 0) return new byte[0];
        if (cl > maxBytes) return null;
        int total = (int) cl;
        byte[] data = new byte[total];
        int offset = 0;
        while (offset < total) {
            int n = in.read(data, offset, total - offset);
            if (n < 0) break;
            offset += n;
        }
        if (offset < total) {
            byte[] trimmed = new byte[offset];
            System.arraycopy(data, 0, trimmed, 0, offset);
            return trimmed;
        }
        return data;
    }

    private static String readAsciiLine(InputStream in, int maxLen) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        int prev = -1;
        while (true) {
            int b = in.read();
            if (b == -1) {
                if (bos.size() == 0) return null;
                break;
            }
            if (b == '\n') break;
            if (b != '\r') {
                if (bos.size() >= maxLen) throw new IOException("Line too long");
                bos.write(b);
            }
            prev = b;
            if (prev == '\n') break;
        }
        return new String(bos.toByteArray(), StandardCharsets.ISO_8859_1);
    }

    private static void sendResponse(OutputStream out, int status, String contentType, String body) throws IOException {
        byte[] bodyBytes = (body != null ? body : "").getBytes(StandardCharsets.UTF_8);
        String reason = reasonPhrase(status);
        StringBuilder sb = new StringBuilder();
        sb.append("HTTP/1.1 ").append(status).append(' ').append(reason).append("\r\n");
        sb.append("Content-Type: ").append(contentType).append("\r\n");
        sb.append("Content-Length: ").append(bodyBytes.length).append("\r\n");
        sb.append("X-Content-Type-Options: nosniff\r\n");
        sb.append("Cache-Control: no-store\r\n");
        sb.append("Connection: close\r\n\r\n");
        out.write(sb.toString().getBytes(StandardCharsets.ISO_8859_1));
        out.write(bodyBytes);
        out.flush();
    }

    private static String reasonPhrase(int status) {
        switch (status) {
            case 200: return "OK";
            case 201: return "Created";
            case 204: return "No Content";
            case 400: return "Bad Request";
            case 401: return "Unauthorized";
            case 403: return "Forbidden";
            case 404: return "Not Found";
            case 405: return "Method Not Allowed";
            case 413: return "Payload Too Large";
            case 431: return "Request Header Fields Too Large";
            case 503: return "Service Unavailable";
            case 504: return "Gateway Timeout";
            default: return status >= 500 ? "Internal Server Error" : "OK";
        }
    }

    private static String getQueryParam(String query, String key) {
        if (query == null || query.isEmpty()) return "";
        String[] pairs = query.split("&");
        for (String pair : pairs) {
            int eq = pair.indexOf('=');
            String k = eq >= 0 ? pair.substring(0, eq) : pair;
            try {
                if (key.equals(URLDecoder.decode(k, "UTF-8"))) {
                    return eq >= 0 ? URLDecoder.decode(pair.substring(eq + 1), "UTF-8") : "";
                }
            } catch (Exception ignored) {}
        }
        return "";
    }

    private static boolean tokensEqual(String expected, String provided) {
        if (expected == null || expected.isEmpty() || provided == null || provided.isEmpty()) return false;
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                provided.trim().getBytes(StandardCharsets.UTF_8)
        );
    }

    private String generateToken(int len) {
        StringBuilder sb = new StringBuilder(len);
        for (int i = 0; i < len; i++) {
            sb.append(TOKEN_ALPHABET.charAt(random.nextInt(TOKEN_ALPHABET.length())));
        }
        return sb.toString();
    }

    static boolean isExcludedInterfaceName(String rawName) {
        if (rawName == null || rawName.isEmpty()) return false;
        String name = rawName.toLowerCase(Locale.US);
        String[] blockedPrefixes = {
                "lo", "p2p", "ap", "softap", "swlan", "rmnet", "ccmni", "tun", "tap",
                "ppp", "utun", "wg", "docker", "veth", "br-", "virbr", "dummy",
                "ipsec", "clat", "v4-", "sit", "ip6tnl", "gre"
        };
        for (String prefix : blockedPrefixes) {
            if (name.startsWith(prefix)) return true;
        }
        return name.contains("p2p") || name.contains("tun") || name.contains("tap")
                || name.contains("ppp") || name.contains("docker") || name.contains("dummy");
    }

    static boolean isExcludedLanIp(String ip) {
        if (ip == null || ip.isEmpty()) return true;
        // Loopback, link-local (APIPA), Android Wi-Fi Direct (192.168.49.x), Android tether/hotspot (192.168.43.x / 192.168.42.x)
        return ip.startsWith("127.")
                || ip.startsWith("169.254.")
                || ip.startsWith("192.168.49.")
                || ip.startsWith("192.168.43.")
                || ip.startsWith("192.168.42.")
                || "0.0.0.0".equals(ip);
    }

    static int scoreLanCandidate(NetworkCandidate c) {
        int score = 0;
        if (c.activeNetwork) score += 1000;
        String name = c.interfaceName;
        if (name.startsWith("eth") || name.startsWith("wlan") || name.startsWith("en")) score += 200;
        if (c.ip.startsWith("192.168.")) score += 120;
        else if (c.ip.startsWith("10.")) score += 90;
        else if (c.ip.matches("^172\\.(1[6-9]|2[0-9]|3[0-1])\\..*")) score += 80;
        else score += 20;
        return score;
    }

    /**
     * Pure, unit-testable LAN IP selector for Android TV devices that often expose
     * Wi-Fi Direct (p2p0 / 192.168.49.1), hotspot (ap0 / 192.168.43.1), VPN (tun0),
     * and cellular/virtual interfaces alongside real Ethernet/Wi-Fi.
     */
    public static List<String> selectOrderedLanIps(List<NetworkCandidate> candidates) {
        if (candidates == null || candidates.isEmpty()) return Collections.emptyList();
        List<NetworkCandidate> valid = new ArrayList<>();
        for (NetworkCandidate c : candidates) {
            if (c == null || isExcludedLanIp(c.ip)) continue;
            if (!c.activeNetwork && isExcludedInterfaceName(c.interfaceName)) continue;
            valid.add(c);
        }
        Collections.sort(valid, new Comparator<NetworkCandidate>() {
            @Override
            public int compare(NetworkCandidate a, NetworkCandidate b) {
                return Integer.compare(scoreLanCandidate(b), scoreLanCandidate(a));
            }
        });
        Set<String> deduped = new LinkedHashSet<>();
        for (NetworkCandidate c : valid) {
            deduped.add(c.ip);
        }
        return new ArrayList<>(deduped);
    }

    private void refreshLanIps() {
        List<NetworkCandidate> candidates = new ArrayList<>();
        // 1. Prefer Android ConnectivityManager active Wi-Fi / Ethernet network (API 23+)
        if (appContext != null) {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    ConnectivityManager cm = (ConnectivityManager) appContext.getSystemService(Context.CONNECTIVITY_SERVICE);
                    if (cm != null) {
                        Network active = cm.getActiveNetwork();
                        if (active != null) {
                            NetworkCapabilities caps = cm.getNetworkCapabilities(active);
                            boolean isLanTransport = caps == null
                                    || caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                                    || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET);
                            LinkProperties lp = cm.getLinkProperties(active);
                            if (isLanTransport && lp != null) {
                                String ifName = lp.getInterfaceName() != null ? lp.getInterfaceName() : "";
                                for (LinkAddress la : lp.getLinkAddresses()) {
                                    InetAddress addr = la.getAddress();
                                    if (addr instanceof Inet4Address && !addr.isLoopbackAddress() && !addr.isLinkLocalAddress()) {
                                        candidates.add(new NetworkCandidate(ifName, addr.getHostAddress(), true));
                                    }
                                }
                            }
                        }
                    }
                }
            } catch (Throwable ignored) {}
        }
        // 2. Enumerate active physical interfaces as secondary candidates / multi-NIC fallback
        try {
            Enumeration<NetworkInterface> ifaces = NetworkInterface.getNetworkInterfaces();
            while (ifaces != null && ifaces.hasMoreElements()) {
                NetworkInterface nif = ifaces.nextElement();
                if (!nif.isUp() || nif.isLoopback() || nif.isVirtual()) continue;
                String name = nif.getName() != null ? nif.getName().toLowerCase(Locale.US) : "";
                Enumeration<InetAddress> addrs = nif.getInetAddresses();
                while (addrs.hasMoreElements()) {
                    InetAddress addr = addrs.nextElement();
                    if (!(addr instanceof Inet4Address) || addr.isLoopbackAddress() || addr.isLinkLocalAddress()) continue;
                    String ip = addr.getHostAddress();
                    if (ip != null && !ip.isEmpty()) {
                        candidates.add(new NetworkCandidate(name, ip, false));
                    }
                }
            }
        } catch (Exception ignored) {}
        List<String> ordered = selectOrderedLanIps(candidates);
        lanIps = ordered;
        hasLanIp = !ordered.isEmpty();
        lanIp = ordered.isEmpty() ? "127.0.0.1" : ordered.get(0);
    }

    private static String buildWebUiHtml() {
        return "<!doctype html>\n"
                + "<html lang=\"zh-CN\">\n"
                + "<head>\n"
                + "<meta charset=\"utf-8\">\n"
                + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no\">\n"
                + "<title>Coda TV 手机遥控助手</title>\n"
                + "<style>\n"
                + ":root{--bg:#0d0e14;--card:rgba(255,255,255,.065);--border:rgba(255,255,255,.11);--text:#f5f6fa;--muted:#9ea6b8;--cyan:#e5e7eb;--accent:#fa243c}\n"
                + "*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\n"
                + "body{margin:0;background:radial-gradient(circle at top,#1c1e2a 0%,#0d0e14 62%);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Segoe UI',sans-serif;min-height:100vh;padding:14px 14px 86px}\n"
                + ".hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}\n"
                + ".brand{font-size:17px;font-weight:800;display:flex;align-items:center;gap:8px}\n"
                + ".dot{width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 12px rgba(250,36,60,.7)}\n"
                + ".pill{font-size:11.5px;padding:4px 11px;border-radius:99px;background:rgba(255,255,255,.1);color:#f5f6fa;border:1px solid rgba(255,255,255,.18)}\n"
                + ".card{background:var(--card);border:1px solid var(--border);border-radius:18px;padding:14px;margin-bottom:12px;backdrop-filter:blur(16px)}\n"
                + ".np{display:flex;gap:12px;align-items:center}\n"
                + ".np img,.ph{width:60px;height:60px;border-radius:12px;object-fit:cover;background:#1c2233;flex-shrink:0;display:grid;place-items:center;font-size:24px}\n"
                + ".np-t{font-size:15.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n"
                + ".np-a{font-size:12.5px;color:var(--muted);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n"
                + ".ctrls{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}\n"
                + "button,label.btn{border:1px solid var(--border);background:rgba(255,255,255,.085);color:var(--text);border-radius:12px;padding:10px 8px;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;text-align:center}\n"
                + "button.pri,label.btn.pri{background:var(--accent);border-color:var(--accent);color:#fff}\n"
                + "button.cy{background:rgba(255,255,255,.15);border-color:rgba(255,255,255,.28);color:#fff}\n"
                + "button:active{transform:scale(.96)}\n"
                + "input[type=text],input[type=url],select,textarea{width:100%;border:1px solid var(--border);background:rgba(0,0,0,.38);color:var(--text);border-radius:12px;padding:11px 12px;font-size:14px;outline:none}\n"
                + "input:focus,textarea:focus,select:focus{border-color:rgba(255,255,255,.55)}\n"
                + "input[type=range]{width:100%;accent-color:var(--accent)}\n"
                + ".row{display:flex;gap:8px;align-items:center}\n"
                + ".list{display:flex;flex-direction:column;gap:8px;margin-top:10px}\n"
                + ".item{display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07)}\n"
                + ".item-meta{flex:1;min-width:0}\n"
                + ".item-t{font-size:13.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n"
                + ".item-s{font-size:11.5px;color:var(--muted);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n"
                + ".sec{font-size:13px;font-weight:700;margin:0 0 8px;color:#dfe5f2}\n"
                + ".grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}\n"
                + ".dpad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:250px;margin:10px auto 12px}\n"
                + ".dpad button{height:52px;font-size:16px;font-weight:800;border-radius:14px}\n"
                + ".dpad .ok{background:var(--accent);border-color:var(--accent);color:#fff}\n"
                + ".chips{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}\n"
                + ".chips button{padding:8px 6px;font-size:12px}\n"
                + ".chips button.on{background:rgba(250,36,60,.24);border-color:var(--accent);color:#fff}\n"
                + ".tabs{position:fixed;left:10px;right:10px;bottom:10px;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px;border-radius:18px;background:rgba(15,18,28,.95);border:1px solid var(--border);backdrop-filter:blur(18px)}\n"
                + ".tab{border:none;background:transparent;color:var(--muted);padding:9px 4px;border-radius:12px;font-size:11.5px;font-weight:700;flex-direction:column}\n"
                + ".tab.on{background:rgba(250,36,60,.2);color:#fff}\n"
                + ".pane{display:none}.pane.on{display:block}\n"
                + ".toast{position:fixed;top:14px;left:50%;transform:translateX(-50%);background:#171a24;border:1px solid rgba(255,255,255,.26);color:#fff;padding:9px 16px;border-radius:99px;font-size:13px;z-index:999;display:none;box-shadow:0 8px 28px rgba(0,0,0,.5)}\n"
                + ".toast.on{display:block}\n"
                + ".hide{display:none}\n"
                + "</style>\n"
                + "</head>\n"
                + "<body>\n"
                + "<div class=\"hdr\"><div class=\"brand\"><span class=\"dot\"></span>Coda TV 手机助手</div><span id=\"statusPill\" class=\"pill\">连接中…</span></div>\n"
                + "<div id=\"tokenBanner\" class=\"card hide\"><div class=\"sec\">手动输入电视屏幕上的 6 位配对令牌</div><div class=\"row\"><input id=\"manualToken\" type=\"text\" maxlength=\"12\" placeholder=\"例如 AB3K9P\"><button class=\"pri\" style=\"flex-shrink:0\" onclick=\"applyManualToken()\">连接</button></div></div>\n"
                + "<div id=\"toast\" class=\"toast\"></div>\n"
                + "<div id=\"pane-input\" class=\"pane on\">\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\" id=\"inputLabel\">远程手机键盘（直传电视当前输入框）</div>\n"
                + "    <textarea id=\"remoteText\" rows=\"4\" placeholder=\"输入歌名、搜索词、.js 音源链接或插件地址…\"></textarea>\n"
                + "    <div class=\"grid2\">\n"
                + "      <button class=\"cy\" onclick=\"sendInput('fill')\">填入电视输入框</button>\n"
                + "      <button class=\"pri\" onclick=\"sendInput('search')\">发送到电视搜索</button>\n"
                + "      <button onclick=\"importLxFromText()\">导入音源网址 (.js)</button>\n"
                + "      <button onclick=\"importPluginFromText()\">导入插件网址</button>\n"
                + "    </div>\n"
                + "  </div>\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\">手机虚拟遥控器（直控电视焦点与播放）</div>\n"
                + "    <div class=\"dpad\">\n"
                + "      <div></div><button onclick=\"rkey('up')\">▲</button><div></div>\n"
                + "      <button onclick=\"rkey('left')\">◀</button><button class=\"ok\" onclick=\"rkey('select')\">OK</button><button onclick=\"rkey('right')\">▶</button>\n"
                + "      <button onclick=\"rkey('back')\">↩</button><button onclick=\"rkey('down')\">▼</button><button onclick=\"rkey('menu')\">☰</button>\n"
                + "    </div>\n"
                + "    <div class=\"grid2\">\n"
                + "      <button onclick=\"rkey('home')\">⌂ 回到首页</button>\n"
                + "      <button class=\"cy\" onclick=\"rkey('stage')\">🎬 切换大屏舞台</button>\n"
                + "      <button onclick=\"rkey('folia')\">✨ Folia 19 开关</button>\n"
                + "      <button onclick=\"ctrl('playPause')\">⏯ 播放 / 暂停</button>\n"
                + "    </div>\n"
                + "  </div>\n"
                + "</div>\n"
                + "<div id=\"pane-play\" class=\"pane\">\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"np\"><div id=\"npCover\" class=\"ph\">♫</div><div style=\"flex:1;min-width:0\"><div id=\"npTitle\" class=\"np-t\">等待连接电视…</div><div id=\"npArtist\" class=\"np-a\">点歌 / 切歌 / 调音量实时同步</div></div></div>\n"
                + "    <div class=\"ctrls\">\n"
                + "      <button onclick=\"ctrl('prev')\">⏮ 上首</button>\n"
                + "      <button class=\"pri\" id=\"playBtn\" onclick=\"ctrl('playPause')\">▶ 播放</button>\n"
                + "      <button onclick=\"ctrl('next')\">⏭ 下首</button>\n"
                + "      <button onclick=\"ctrl('playMode')\" id=\"modeBtn\">🔁 模式</button>\n"
                + "    </div>\n"
                + "    <div class=\"row\" style=\"margin-top:10px\"><span style=\"font-size:12px;color:var(--muted);width:36px\">进度</span><input id=\"seekBar\" type=\"range\" min=\"0\" max=\"100\" value=\"0\" onchange=\"ctrl('seek',{position:Number(this.value)})\"></div>\n"
                + "    <div class=\"row\" style=\"margin-top:8px\"><span style=\"font-size:12px;color:var(--muted);width:36px\">音量</span><input id=\"vol\" type=\"range\" min=\"0\" max=\"100\" value=\"80\" onchange=\"ctrl('volume',{value:this.value/100})\"></div>\n"
                + "  </div>\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\">远程切换电视 Folia 19 动态歌词舞台 & 6 套背景</div>\n"
                + "    <div id=\"foliaStages\" class=\"chips\"></div>\n"
                + "    <div class=\"sec\" style=\"margin-top:12px\">背景模式</div>\n"
                + "    <div id=\"foliaBgs\" class=\"chips\"></div>\n"
                + "  </div>\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\">搜歌点播</div>\n"
                + "    <div class=\"row\"><input id=\"sq\" type=\"text\" placeholder=\"输入歌名 / 歌手…\" onkeydown=\"if(event.key==='Enter')doSearch()\"><button class=\"cy\" style=\"flex-shrink:0\" onclick=\"doSearch()\">搜索</button></div>\n"
                + "    <div id=\"searchList\" class=\"list\"></div>\n"
                + "  </div>\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\">电视当前队列（<span id=\"qCount\">0</span>）</div>\n"
                + "    <div id=\"queueList\" class=\"list\"></div>\n"
                + "  </div>\n"
                + "</div>\n"
                + "<div id=\"pane-set\" class=\"pane\">\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\">导入 LX 自定义音源（.js，上限 2 MB）</div>\n"
                + "    <div class=\"row\" style=\"margin-bottom:8px\"><input id=\"lxUrl\" type=\"url\" placeholder=\"粘贴在线 .js 音源网址\"><button class=\"cy\" style=\"flex-shrink:0\" onclick=\"importLxUrl()\">导入</button></div>\n"
                + "    <div class=\"grid2\"><label class=\"btn pri\">上传 .js 文件<input type=\"file\" accept=\".js,.txt\" class=\"hide\" onchange=\"uploadLxFile(this)\"></label><button onclick=\"benchLx()\">测速所有音源</button></div>\n"
                + "  </div>\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\">导入插件（.codaplugin / .zip，上限 8 MB）或备份（.codabackup）</div>\n"
                + "    <div class=\"row\" style=\"margin-bottom:8px\"><input id=\"plUrl\" type=\"url\" placeholder=\"粘贴在线插件网址\"><button class=\"cy\" style=\"flex-shrink:0\" onclick=\"importPlUrl()\">安装</button></div>\n"
                + "    <div class=\"grid2\">\n"
                + "      <label class=\"btn\">上传插件包<input type=\"file\" accept=\".codaplugin,.zip\" class=\"hide\" onchange=\"uploadPluginFile(this)\"></label>\n"
                + "      <label class=\"btn\">导入 .codabackup<input type=\"file\" accept=\".codabackup,.json\" class=\"hide\" onchange=\"uploadBackupFile(this)\"></label>\n"
                + "    </div>\n"
                + "  </div>\n"
                + "  <div class=\"card\"><div class=\"sec\">已安装音源</div><div id=\"lxList\" class=\"list\"></div></div>\n"
                + "  <div class=\"card\"><div class=\"sec\">已安装插件</div><div id=\"plList\" class=\"list\"></div></div>\n"
                + "</div>\n"
                + "<div id=\"pane-acct\" class=\"pane\">\n"
                + "  <div class=\"card\">\n"
                + "    <div class=\"sec\">免打字快传平台 Cookie 到电视</div>\n"
                + "    <div style=\"margin-bottom:8px\"><select id=\"ckSrc\"></select></div>\n"
                + "    <textarea id=\"ckVal\" rows=\"5\" placeholder=\"粘贴该平台的登录 Cookie（仅通过局域网直传给本台电视，不经过第三方）…\"></textarea>\n"
                + "    <button class=\"pri\" style=\"width:100%;margin-top:10px\" onclick=\"pushCookie()\">发送到电视并恢复登录</button>\n"
                + "  </div>\n"
                + "  <div class=\"card\"><div class=\"sec\">电视端账号状态</div><div id=\"acctList\" class=\"list\"></div></div>\n"
                + "</div>\n"
                + "<div class=\"tabs\">\n"
                + "  <button class=\"tab on\" data-tab=\"input\" onclick=\"sw('input')\">⌨️<span>键盘遥控</span></button>\n"
                + "  <button class=\"tab\" data-tab=\"play\" onclick=\"sw('play')\">🎵<span>点歌舞台</span></button>\n"
                + "  <button class=\"tab\" data-tab=\"set\" onclick=\"sw('set')\">📦<span>音源插件</span></button>\n"
                + "  <button class=\"tab\" data-tab=\"acct\" onclick=\"sw('acct')\">👤<span>账号登录</span></button>\n"
                + "</div>\n"
                + "<script>\n"
                + "let TOKEN=(new URLSearchParams(location.search).get('token')||localStorage.getItem('coda_tv_token')||'').trim().toUpperCase();\n"
                + "if(TOKEN){try{localStorage.setItem('coda_tv_token',TOKEN)}catch{}}else{document.getElementById('tokenBanner').classList.remove('hide')}\n"
                + "function applyManualToken(){const v=(document.getElementById('manualToken').value||'').trim().toUpperCase();if(!v)return tip('请输入电视屏幕上的 6 位配对令牌');TOKEN=v;try{localStorage.setItem('coda_tv_token',TOKEN)}catch{};document.getElementById('tokenBanner').classList.add('hide');refresh();refreshInputCtx();}\n"
                + "const esc=s=>String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\n"
                + "let toastTimer;\n"
                + "function tip(m){const el=document.getElementById('toast');el.textContent=m;el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),2600)}\n"
                + "async function api(path,opt={}){const headers=Object.assign({'X-Coda-Token':TOKEN},opt.headers||{});if(opt.body&&typeof opt.body==='object'){headers['Content-Type']='application/json';opt.body=JSON.stringify(opt.body)}const r=await fetch(path,{method:opt.method||'GET',headers,body:opt.body});const t=await r.text();let j={};try{j=JSON.parse(t)}catch{j={ok:r.ok,raw:t}}if(r.status===401){document.getElementById('tokenBanner').classList.remove('hide')}if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return j}\n"
                + "function sw(id){document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='pane-'+id));document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===id));if(id==='set')loadAddons();if(id==='play')loadFolia();if(id==='acct')loadAccounts()}\n"
                + "async function rkey(key){try{await api('/api/remote-key',{method:'POST',body:{key}});setTimeout(refreshInputCtx,250)}catch(e){tip(e.message)}}\n"
                + "async function refreshInputCtx(){try{const c=await api('/api/input-context');document.getElementById('inputLabel').textContent=c.active?('电视输入框：'+c.label):'远程手机键盘（发送或直传电视）'}catch{}}\n"
                + "async function refresh(){try{const s=await api('/api/state');document.getElementById('statusPill').textContent='已连接';const tr=s.track;document.getElementById('npTitle').textContent=tr?tr.title:'电视尚未播放';document.getElementById('npArtist').textContent=tr?(tr.artists||''):'使用下方搜歌点播';const cv=document.getElementById('npCover');cv.outerHTML=tr&&tr.coverUrl?'<img id=\"npCover\" src=\"'+esc(tr.coverUrl)+'\">':'<div id=\"npCover\" class=\"ph\">♫</div>';document.getElementById('playBtn').textContent=s.isPlaying?'⏸ 暂停':'▶ 播放';document.getElementById('modeBtn').textContent=s.playModeLabel||'模式';const sk=document.getElementById('seekBar');sk.max=Math.max(1,Math.round(s.duration||0));sk.value=Math.round(s.currentTime||0);if(typeof s.volume==='number')document.getElementById('vol').value=Math.round(s.volume*100);const q=Array.isArray(s.queue)?s.queue:[];document.getElementById('qCount').textContent=q.length;document.getElementById('queueList').innerHTML=q.slice(0,40).map((it,i)=>'<div class=\"item\"><div class=\"item-meta\" onclick=\"ctrl(\\'playQueueIndex\\',{index:'+i+'})\"><div class=\"item-t\">'+(i===s.queueIndex?'▶ ':'')+esc(it.title)+'</div><div class=\"item-s\">'+esc(it.artists||'')+'</div></div><button onclick=\"ctrl(\\'removeQueueIndex\\',{index:'+i+'})\">移除</button></div>').join('')||'<div class=\"item-s\">队列为空</div>'}catch(e){document.getElementById('statusPill').textContent='未连接'}}\n"
                + "async function loadFolia(){try{const f=await api('/api/folia');document.getElementById('foliaStages').innerHTML=(f.stages||[]).map(m=>'<button class=\"'+(m.id===f.stageMode?'on':'')+'\" onclick=\"setFoliaStage(\\''+esc(m.id)+'\\')\">'+esc(m.badge+' '+m.shortName)+'</button>').join('');document.getElementById('foliaBgs').innerHTML=(f.backgrounds||[]).map(b=>'<button class=\"'+(b.id===f.backgroundMode?'on':'')+'\" onclick=\"setFoliaBg(\\''+esc(b.id)+'\\')\">'+esc(b.shortName)+'</button>').join('')}catch{}}\n"
                + "async function setFoliaStage(id){try{await api('/api/folia',{method:'POST',body:{visualMode:'folia',stageMode:id}});tip('已切换 Folia 舞台');loadFolia()}catch(e){tip(e.message)}}\n"
                + "async function setFoliaBg(id){try{await api('/api/folia',{method:'POST',body:{backgroundMode:id}});tip('已切换舞台背景');loadFolia()}catch(e){tip(e.message)}}\n"
                + "async function ctrl(action,extra){try{await api('/api/control',{method:'POST',body:Object.assign({action},extra||{})});setTimeout(refresh,150)}catch(e){tip(e.message)}}\n"
                + "let lastResults=[];\n"
                + "async function doSearch(){const q=document.getElementById('sq').value.trim();if(!q)return;tip('搜索中…');try{const r=await api('/api/search?q='+encodeURIComponent(q));lastResults=r.items||[];document.getElementById('searchList').innerHTML=lastResults.map((it,i)=>'<div class=\"item\"><div class=\"item-meta\"><div class=\"item-t\">'+esc(it.title)+'</div><div class=\"item-s\">'+esc(it.artists||'')+' · '+esc(it.source||'')+'</div></div><button class=\"pri\" onclick=\"playHit('+i+')\">播放</button><button onclick=\"addHit('+i+')\">队列</button></div>').join('')||'<div class=\"item-s\">未找到匹配歌曲</div>'}catch(e){tip(e.message)}}\n"
                + "function playHit(i){if(lastResults[i])ctrl('playTrack',{track:lastResults[i]})}\n"
                + "function addHit(i){if(lastResults[i]){ctrl('addToQueue',{track:lastResults[i]});tip('已加入电视队列')}}\n"
                + "async function sendInput(mode){const text=document.getElementById('remoteText').value;if(!text.trim())return tip('请先输入内容');try{await api('/api/input',{method:'POST',body:{text,mode}});tip(mode==='search'?'已发送到电视搜索':'已填入电视输入框')}catch(e){tip(e.message)}}\n"
                + "async function importLxFromText(){const url=document.getElementById('remoteText').value.trim();if(!url)return;document.getElementById('lxUrl').value=url;await importLxUrl()}\n"
                + "async function importPluginFromText(){const url=document.getElementById('remoteText').value.trim();if(!url)return;document.getElementById('plUrl').value=url;await importPlUrl()}\n"
                + "async function importLxUrl(){const url=document.getElementById('lxUrl').value.trim();if(!url)return tip('请输入音源网址');try{await api('/api/lx/import-url',{method:'POST',body:{url}});tip('音源已导入');document.getElementById('lxUrl').value='';loadAddons()}catch(e){tip(e.message)}}\n"
                + "async function benchLx(){tip('正在测速…');try{await api('/api/lx/benchmark',{method:'POST'});tip('测速完成');loadAddons()}catch(e){tip(e.message)}}\n"
                + "async function uploadLxFile(inp){const f=inp.files&&inp.files[0];if(!f)return;if(f.size>2*1024*1024){inp.value='';return tip('音源文件不能超过 2 MB')}try{const code=await f.text();await api('/api/lx/import-text',{method:'POST',body:{filename:f.name,code}});tip('音源已上传：'+f.name);loadAddons()}catch(e){tip(e.message)}finally{inp.value=''}}\n"
                + "async function importPlUrl(){const url=document.getElementById('plUrl').value.trim();if(!url)return tip('请输入插件网址');try{await api('/api/plugin/import-url',{method:'POST',body:{url}});tip('插件已安装');document.getElementById('plUrl').value='';loadAddons()}catch(e){tip(e.message)}}\n"
                + "function bufToB64(buf){const bytes=new Uint8Array(buf);let bin='';for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));return btoa(bin)}\n"
                + "async function uploadPluginFile(inp){const f=inp.files&&inp.files[0];if(!f)return;if(f.size>8*1024*1024){inp.value='';return tip('插件包不能超过 8 MB')}try{const dataBase64=bufToB64(await f.arrayBuffer());await api('/api/plugin/import-zip',{method:'POST',body:{filename:f.name,dataBase64}});tip('插件已安装：'+f.name);loadAddons()}catch(e){tip(e.message)}finally{inp.value=''}}\n"
                + "async function uploadBackupFile(inp){const f=inp.files&&inp.files[0];if(!f)return;if(f.size>8*1024*1024){inp.value='';return tip('备份文件不能超过 8 MB')}try{const json=await f.text();await api('/api/backup/import',{method:'POST',body:{json}});tip('备份已恢复到电视');refresh()}catch(e){tip(e.message)}finally{inp.value=''}}\n"
                + "async function loadAddons(){try{const r=await api('/api/addons');const lx=r.lxSources||[];const pl=r.plugins||[];document.getElementById('lxList').innerHTML=lx.map(s=>'<div class=\"item\"><div class=\"item-meta\"><div class=\"item-t\">'+esc(s.name)+'</div><div class=\"item-s\">'+(s.enabled?'已启用':'已停用')+'</div></div><button onclick=\"toggleLx(\\''+esc(s.id)+'\\','+(!s.enabled)+')\">'+(s.enabled?'停用':'启用')+'</button><button onclick=\"rmLx(\\''+esc(s.id)+'\\')\">删除</button></div>').join('')||'<div class=\"item-s\">暂无音源</div>';document.getElementById('plList').innerHTML=pl.map(p=>'<div class=\"item\"><div class=\"item-meta\"><div class=\"item-t\">'+esc(p.manifest&&p.manifest.name||p.id)+'</div><div class=\"item-s\">'+(p.enabled?'运行中':'已停用')+'</div></div><button onclick=\"togglePl(\\''+esc(p.id)+'\\','+(!p.enabled)+')\">'+(p.enabled?'停用':'启用')+'</button><button onclick=\"rmPl(\\''+esc(p.id)+'\\')\">删除</button></div>').join('')||'<div class=\"item-s\">暂无插件</div>'}catch(e){tip(e.message)}}\n"
                + "async function toggleLx(id,enabled){await api('/api/lx/toggle',{method:'POST',body:{id,enabled}});loadAddons()}\n"
                + "async function rmLx(id){await api('/api/lx/remove',{method:'POST',body:{id}});loadAddons()}\n"
                + "async function togglePl(id,enabled){await api('/api/plugin/toggle',{method:'POST',body:{id,enabled}});loadAddons()}\n"
                + "async function rmPl(id){await api('/api/plugin/remove',{method:'POST',body:{id}});loadAddons()}\n"
                + "async function loadAccounts(){try{const r=await api('/api/account/cookie');const arr=r.accounts||[];document.getElementById('ckSrc').innerHTML=arr.map(a=>'<option value=\"'+esc(a.id)+'\">'+esc(a.name)+'</option>').join('')||'<option value=\"netease\">网易云音乐</option>';document.getElementById('acctList').innerHTML=arr.map(a=>'<div class=\"item\"><div class=\"item-meta\"><div class=\"item-t\">'+esc(a.name)+'</div><div class=\"item-s\">'+(a.loggedIn?('已登录'+(a.nickname?' · '+esc(a.nickname):'')):'未登录')+'</div></div></div>').join('')||'<div class=\"item-s\">尚未安装平台插件</div>'}catch{}}\n"
                + "async function pushCookie(){const sourceId=document.getElementById('ckSrc').value;const cookie=document.getElementById('ckVal').value.trim();if(!sourceId||!cookie)return tip('请选择平台并粘贴 Cookie');try{await api('/api/account/cookie',{method:'POST',body:{sourceId,cookie}});document.getElementById('ckVal').value='';tip('已同步 Cookie 到电视');loadAccounts()}catch(e){tip(e.message)}}\n"
                + "refresh();refreshInputCtx();setInterval(refresh,3500);setInterval(refreshInputCtx,3000);\n"
                + "</script>\n"
                + "</body>\n"
                + "</html>";
    }
}
