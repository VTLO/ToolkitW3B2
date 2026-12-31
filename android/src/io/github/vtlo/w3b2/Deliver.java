package io.github.vtlo.w3b2;

import android.webkit.WebView;

import org.json.JSONObject;

/** Posts a native bridge result back into the page's JS on the UI thread. */
public class Deliver implements Runnable {
    private final WebView web;
    private final String id, payloadB64;

    Deliver(WebView web, String id, String payloadB64) { this.web = web; this.id = id; this.payloadB64 = payloadB64; }

    @Override
    public void run() {
        web.evaluateJavascript("window.__l9Native && window.__l9Native(" + JSONObject.quote(id) + "," + JSONObject.quote(payloadB64) + ")", null);
    }
}
