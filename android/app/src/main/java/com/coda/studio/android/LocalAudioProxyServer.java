// SPDX-License-Identifier: AGPL-3.0-or-later
package com.coda.studio.android;

import android.content.Context;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.util.Log;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Lightweight local HTTP/1.1 streaming proxy on 127.0.0.1 for Coda Studio Android.
 * Eliminates WebView CORS errors, injects custom upstream Referer/User-Agent/Cookie headers,
 * preserves Range seeking, and streams local MediaStore content:// URIs for AudioWorklet DSP.
 */
public class LocalAudioProxyServer {
    private static final String TAG = "CodaAudioProxy";
    private static final int MAX_TARGETS = 256;

    public static final class ProxyTarget {
        public final String url;
        public final Map<String, String> headers;

        public ProxyTarget(String url, Map<String, String> headers) {
            this.url = url;
            this.headers = headers != null ? headers : Collections.emptyMap();
        }
    }

    private final Context appContext;
    private final Map<String, ProxyTarget> targets = Collections.synchronizedMap(
            new LinkedHashMap<String, ProxyTarget>(64, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, ProxyTarget> eldest) {
                    return size() > MAX_TARGETS;
                }
            }
    );
    private ServerSocket serverSocket;
    private ExecutorService pool;
    private volatile boolean running = false;
    private volatile int port = 0;

    public LocalAudioProxyServer(Context context) {
        this.appContext = context.getApplicationContext();
    }

    public synchronized String start() throws IOException {
        if (running && port > 0) {
            return getBaseUrl();
        }
        serverSocket = new ServerSocket(0, 32, InetAddress.getByName("127.0.0.1"));
        port = serverSocket.getLocalPort();
        running = true;
        pool = Executors.newCachedThreadPool();
        Thread acceptThread = new Thread(this::acceptLoop, "coda-audio-proxy-accept");
        acceptThread.setDaemon(true);
        acceptThread.start();
        Log.i(TAG, "Started LocalAudioProxyServer on " + getBaseUrl());
        return getBaseUrl();
    }

    public String getBaseUrl() {
        return port > 0 ? "http://127.0.0.1:" + port : "";
    }

    public String register(String rawUrl, Map<String, String> headers) {
        String token = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        targets.put(token, new ProxyTarget(rawUrl, headers));
        return getBaseUrl() + "/stream/" + token;
    }

    public synchronized void stop() {
        running = false;
        if (serverSocket != null) {
            try { serverSocket.close(); } catch (IOException ignored) {}
            serverSocket = null;
        }
        if (pool != null) {
            pool.shutdownNow();
            pool = null;
        }
        port = 0;
    }

    private void acceptLoop() {
        while (running && serverSocket != null && !serverSocket.isClosed()) {
            try {
                Socket client = serverSocket.accept();
                if (pool != null && !pool.isShutdown()) {
                    pool.execute(() -> handleClient(client));
                } else {
                    client.close();
                }
            } catch (IOException e) {
                if (running) Log.w(TAG, "Accept error: " + e.getMessage());
            }
        }
    }

    private void handleClient(Socket socket) {
        try (Socket s = socket) {
            s.setSoTimeout(30000);
            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(s.getInputStream(), StandardCharsets.ISO_8859_1));
            OutputStream out = new BufferedOutputStream(s.getOutputStream(), 32768);

            String requestLine = reader.readLine();
            if (requestLine == null || requestLine.isEmpty()) return;
            String[] parts = requestLine.split(" ");
            if (parts.length < 2) return;
            String method = parts[0].toUpperCase(Locale.US);
            String path = parts[1];

            Map<String, String> reqHeaders = new HashMap<>();
            String line;
            while ((line = reader.readLine()) != null && !line.isEmpty()) {
                int idx = line.indexOf(':');
                if (idx > 0) {
                    reqHeaders.put(line.substring(0, idx).trim().toLowerCase(Locale.US),
                            line.substring(idx + 1).trim());
                }
            }

            if ("OPTIONS".equals(method)) {
                writeCorsHeaders(out, 204, "No Content", null, 0, null);
                out.flush();
                return;
            }

            if (!path.startsWith("/stream/")) {
                writeSimpleError(out, 404, "Not Found");
                return;
            }
            String token = path.substring("/stream/".length());
            int qIdx = token.indexOf('?');
            if (qIdx >= 0) token = token.substring(0, qIdx);

            ProxyTarget target = targets.get(token);
            if (target == null || target.url == null || target.url.isEmpty()) {
                writeSimpleError(out, 404, "Unknown stream token");
                return;
            }

            String rangeHeader = reqHeaders.get("range");
            if (target.url.startsWith("content://")) {
                streamContentUri(out, method, Uri.parse(target.url), rangeHeader);
            } else if (target.url.startsWith("file://") || target.url.startsWith("/")) {
                String fpath = target.url.startsWith("file://") ? Uri.parse(target.url).getPath() : target.url;
                streamLocalFile(out, method, new File(fpath), rangeHeader);
            } else {
                streamRemoteHttp(out, method, target, rangeHeader);
            }
        } catch (Exception e) {
            Log.d(TAG, "Client stream closed: " + e.getMessage());
        }
    }

    private void streamRemoteHttp(OutputStream out, String method, ProxyTarget target, String rangeHeader) throws IOException {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(target.url);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("HEAD".equals(method) ? "HEAD" : "GET");
            conn.setConnectTimeout(12000);
            conn.setReadTimeout(30000);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36");
            for (Map.Entry<String, String> entry : target.headers.entrySet()) {
                if (entry.getKey() != null && entry.getValue() != null) {
                    conn.setRequestProperty(entry.getKey(), entry.getValue());
                }
            }
            if (rangeHeader != null && !rangeHeader.isEmpty()) {
                conn.setRequestProperty("Range", rangeHeader);
            }

            int code = conn.getResponseCode();
            String msg = conn.getResponseMessage();
            String contentType = conn.getContentType();
            if (contentType == null || contentType.isEmpty() || contentType.toLowerCase(Locale.US).startsWith("application/octet-stream")) {
                contentType = guessRemoteMime(target.url);
            }
            long contentLength = conn.getContentLengthLong();
            String contentRange = conn.getHeaderField("Content-Range");

            writeCorsHeaders(out, code, msg != null ? msg : "OK", contentType, contentLength, contentRange);
            out.flush();

            if (!"HEAD".equals(method) && code >= 200 && code < 400) {
                try (InputStream in = new BufferedInputStream(conn.getInputStream(), 32768)) {
                    byte[] buf = new byte[32768];
                    int read;
                    while ((read = in.read(buf)) != -1) {
                        out.write(buf, 0, read);
                    }
                    out.flush();
                }
            }
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private void streamLocalFile(OutputStream out, String method, File file, String rangeHeader) throws IOException {
        if (!file.exists() || !file.isFile()) {
            writeSimpleError(out, 404, "Local file missing");
            return;
        }
        long fileLen = file.length();
        long[] range = parseRange(rangeHeader, fileLen);
        long start = range[0];
        long end = range[1];
        long length = end - start + 1;
        boolean partial = rangeHeader != null && !rangeHeader.isEmpty();
        String mime = guessMime(file.getName());
        String contentRange = partial ? ("bytes " + start + "-" + end + "/" + fileLen) : null;
        writeCorsHeaders(out, partial ? 206 : 200, partial ? "Partial Content" : "OK", mime, length, contentRange);
        out.flush();
        if ("HEAD".equals(method)) return;

        try (RandomAccessFile raf = new RandomAccessFile(file, "r")) {
            raf.seek(start);
            byte[] buf = new byte[32768];
            long remaining = length;
            while (remaining > 0) {
                int toRead = (int) Math.min(buf.length, remaining);
                int read = raf.read(buf, 0, toRead);
                if (read <= 0) break;
                out.write(buf, 0, read);
                remaining -= read;
            }
            out.flush();
        }
    }

    private void streamContentUri(OutputStream out, String method, Uri uri, String rangeHeader) throws IOException {
        String mime = appContext.getContentResolver().getType(uri);
        if (mime == null || mime.isEmpty()) mime = "audio/mpeg";

        long totalLen = -1;
        try (ParcelFileDescriptor pfd = appContext.getContentResolver().openFileDescriptor(uri, "r")) {
            if (pfd != null) totalLen = pfd.getStatSize();
        } catch (Exception ignored) {}

        if (totalLen <= 0) {
            writeCorsHeaders(out, 200, "OK", mime, -1, null);
            out.flush();
            if ("HEAD".equals(method)) return;
            try (InputStream in = appContext.getContentResolver().openInputStream(uri)) {
                if (in == null) return;
                byte[] buf = new byte[32768];
                int read;
                while ((read = in.read(buf)) != -1) out.write(buf, 0, read);
                out.flush();
            }
            return;
        }

        long[] range = parseRange(rangeHeader, totalLen);
        long start = range[0];
        long end = range[1];
        long length = end - start + 1;
        boolean partial = rangeHeader != null && !rangeHeader.isEmpty();
        String contentRange = partial ? ("bytes " + start + "-" + end + "/" + totalLen) : null;
        writeCorsHeaders(out, partial ? 206 : 200, partial ? "Partial Content" : "OK", mime, length, contentRange);
        out.flush();
        if ("HEAD".equals(method)) return;

        try (ParcelFileDescriptor pfd = appContext.getContentResolver().openFileDescriptor(uri, "r")) {
            if (pfd == null) return;
            try (FileInputStream fis = new FileInputStream(pfd.getFileDescriptor())) {
                if (start > 0) fis.getChannel().position(start);
                byte[] buf = new byte[32768];
                long remaining = length;
                while (remaining > 0) {
                    int read = fis.read(buf, 0, (int) Math.min(buf.length, remaining));
                    if (read <= 0) break;
                    out.write(buf, 0, read);
                    remaining -= read;
                }
                out.flush();
            }
        }
    }

    private static long[] parseRange(String rangeHeader, long total) {
        long start = 0;
        long end = Math.max(0, total - 1);
        if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
            String spec = rangeHeader.substring(6).split(",")[0].trim();
            int dash = spec.indexOf('-');
            if (dash >= 0) {
                String sStr = spec.substring(0, dash).trim();
                String eStr = spec.substring(dash + 1).trim();
                try {
                    if (!sStr.isEmpty()) start = Long.parseLong(sStr);
                    if (!eStr.isEmpty()) end = Long.parseLong(eStr);
                } catch (NumberFormatException ignored) {}
            }
        }
        start = Math.max(0, Math.min(start, Math.max(0, total - 1)));
        end = Math.max(start, Math.min(end, Math.max(0, total - 1)));
        return new long[]{start, end};
    }

    private static String guessRemoteMime(String rawUrl) {
        String clean = rawUrl == null ? "" : rawUrl.toLowerCase(Locale.US);
        int q = clean.indexOf('?');
        if (q >= 0) clean = clean.substring(0, q);
        if (clean.endsWith(".mp4") || clean.endsWith(".m4v")) return "video/mp4";
        if (clean.endsWith(".webm")) return "video/webm";
        return guessMime(clean);
    }

    private static String guessMime(String name) {
        String lower = name.toLowerCase(Locale.US);
        if (lower.endsWith(".flac")) return "audio/flac";
        if (lower.endsWith(".wav")) return "audio/wav";
        if (lower.endsWith(".m4v")) return "video/mp4";
        if (lower.endsWith(".m4a") || lower.endsWith(".mp4")) return "audio/mp4";
        if (lower.endsWith(".ogg") || lower.endsWith(".opus")) return "audio/ogg";
        if (lower.endsWith(".aac")) return "audio/aac";
        return "audio/mpeg";
    }

    private static void writeCorsHeaders(OutputStream out, int status, String reason,
                                         String contentType, long contentLength, String contentRange) throws IOException {
        StringBuilder sb = new StringBuilder();
        sb.append("HTTP/1.1 ").append(status).append(' ').append(reason).append("\r\n");
        sb.append("Access-Control-Allow-Origin: *\r\n");
        sb.append("Access-Control-Allow-Methods: GET, HEAD, OPTIONS\r\n");
        sb.append("Access-Control-Allow-Headers: Range, Content-Type\r\n");
        sb.append("Access-Control-Expose-Headers: Content-Length, Content-Range, Accept-Ranges\r\n");
        sb.append("Accept-Ranges: bytes\r\n");
        sb.append("Connection: close\r\n");
        if (contentType != null) sb.append("Content-Type: ").append(contentType).append("\r\n");
        if (contentLength >= 0) sb.append("Content-Length: ").append(contentLength).append("\r\n");
        if (contentRange != null) sb.append("Content-Range: ").append(contentRange).append("\r\n");
        sb.append("\r\n");
        out.write(sb.toString().getBytes(StandardCharsets.ISO_8859_1));
    }

    private static void writeSimpleError(OutputStream out, int code, String text) throws IOException {
        byte[] body = text.getBytes(StandardCharsets.UTF_8);
        writeCorsHeaders(out, code, text, "text/plain; charset=utf-8", body.length, null);
        out.write(body);
        out.flush();
    }
}
