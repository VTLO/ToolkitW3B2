package io.github.vtlo.w3b2;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;

/**
 * ToolkitW3B2 — Android shell.
 * The web app (web/) ships as assets and runs in a plain WebView. LeakIX's API sends no
 * Access-Control-Allow-Origin header, so an in-WebView fetch() is blocked by CORS exactly like
 * in a desktop browser. The Bridge class issues the HTTP request from plain Java instead — CORS
 * is a browser/JS-engine rule, not an OS one, so a native request to leakix.net is unaffected.
 * No raw sockets, no bundled server: just HttpURLConnection with the api-key header the page
 * supplies at call time. Nothing is cached or written to disk here.
 *
 * Kept deliberately flat (no nested anonymous classes): every worker is its own top-level,
 * named static class, for a build toolchain (javac -source 8 / d8) that has shown itself
 * fragile with deeply nested anonymous inner classes.
 */
public class MainActivity extends Activity {
    WebView web;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new Bridge(this), "L9Native");
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    void deliver(String id, String payloadB64) {
        web.post(new Deliver(web, id, payloadB64));
    }
}
