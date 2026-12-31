package io.github.vtlo.w3b2;

import android.util.Base64;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;

/** Runs one native HTTP GET off the UI thread and hands the result back to MainActivity. */
public class HttpWorker implements Runnable {
    private final MainActivity act;
    private final String id, method, argsB64;

    HttpWorker(MainActivity act, String id, String method, String argsB64) {
        this.act = act; this.id = id; this.method = method; this.argsB64 = argsB64;
    }

    @Override
    public void run() {
        String resultB64;
        try {
            resultB64 = "http".equals(method) ? doHttp(argsB64) : err("unknown method: " + method);
        } catch (Exception e) {
            resultB64 = err(e.getMessage() == null ? e.toString() : e.getMessage());
        }
        act.deliver(id, resultB64);
    }

    private String doHttp(String argsB64) throws Exception {
        JSONObject args = new JSONObject(new String(Base64.decode(argsB64, Base64.DEFAULT), StandardCharsets.UTF_8));
        URL url = new URL(args.getString("url"));
        HttpURLConnection c = (HttpURLConnection) url.openConnection();
        c.setRequestMethod("GET");
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setRequestProperty("Accept", "application/json");
        if (args.has("headers")) {
            JSONObject h = args.getJSONObject("headers");
            Iterator<String> keys = h.keys();
            while (keys.hasNext()) { String k = keys.next(); c.setRequestProperty(k, h.getString(k)); }
        }
        int status = c.getResponseCode();
        String ct = c.getContentType() == null ? "" : c.getContentType();
        InputStream is = status >= 200 && status < 400 ? c.getInputStream() : c.getErrorStream();
        String body = readAll(is);
        JSONObject out = new JSONObject();
        out.put("status", status); out.put("contentType", ct); out.put("body", body);
        return b64(out.toString());
    }

    private String readAll(InputStream is) throws Exception {
        if (is == null) return "";
        StringBuilder sb = new StringBuilder();
        BufferedReader r = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
        String line;
        while ((line = r.readLine()) != null) sb.append(line).append('\n');
        r.close();
        return sb.toString();
    }

    private String err(String msg) {
        try { JSONObject o = new JSONObject(); o.put("error", msg); return b64(o.toString()); }
        catch (Exception e) { return b64("{\"error\":\"native error\"}"); }
    }

    private String b64(String s) { return Base64.encodeToString(s.getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP); }
}
