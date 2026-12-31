package io.github.vtlo.w3b2;

import android.util.Base64;
import android.webkit.JavascriptInterface;

/** JS-facing bridge: L9Native.call(id, "http", base64(JSON.stringify({url, headers}))) */
public class Bridge {
    private final MainActivity act;

    Bridge(MainActivity act) { this.act = act; }

    @JavascriptInterface
    public void call(String id, String method, String argsB64) {
        new Thread(new HttpWorker(act, id, method, argsB64)).start();
    }
}
