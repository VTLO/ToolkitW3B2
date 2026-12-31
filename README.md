<p align="center"><img src="assets/banner.svg" alt="VTLO ToolkitW3B2 — L3akIX Edition" width="100%"></p>

# ∇TLO ToolkitW3B2 — L3akIX Edition

An **unofficial, independent** autorunner and client for the public **[LeakIX](https://leakix.net)** search API — in the same spirit as [`VTLO/Toolkit_W3B1`](https://github.com/VTLO/Toolkit_W3B1): one app, four modules, a one-target autorunner, a downloadable report.

> This project is **not affiliated with, endorsed by, or built from LeakIX's own source**. It wraps the public API documented at [leakix.net/api-documentation](https://leakix.net/api-documentation). "LeakIX" is a trademark of its respective owners; the visual identity here (mark, colours, copy) is VTLO's own, inspired by LeakIX's dark/gold interface — no LeakIX logo, asset or source is reproduced.

| Module | What it does |
|---|---|
| **Search** | LeakIX field syntax (`plugin:`, `ip:`, `geoip.country_name:`, `network.organization_name:`, `certificate.domains:`, `software.name:`…), `service` and `leak` scope, export JSON / Markdown. |
| **Host** | `GET /host/{ip}` — every service and leak LeakIX has on file for one address. |
| **Catalogue** | Curated starting queries — verified plugin ids from LeakIX's public [`l9plugins`](https://github.com/LeakIX/l9plugins) repository (open `.env`/`config.json`/`.git`-config leaks, Apache status pages, Metabase, open MySQL/MongoDB…) plus field-based queries (by software, country, organisation). Scope any entry to one target with one click. |
| **Autorunner** | Give it one IP or domain **you are authorized to assess**; it runs the host lookup, then every catalogue query across both scopes, live, with a pipeline view — and ends with a downloadable `.zip` (Markdown report + JSON). |
| **Downloads** | In-app downloader (**Menu → Downloads**, or `#/downloads`) for the prebuilt APK, PC bundle and checksums straight from this repo — no need to leave the app. |

## Design & onboarding

The scroll-driven FX engine (`web/js/fx.js`), the hero radar canvas and the ripple click feedback are reshaped from [`VTLO/Toolkit_W3B1`](https://github.com/VTLO/Toolkit_W3B1)'s own FX engine for this app's layout and gold/dark palette — procedural SVG art only, no image assets, nothing from LeakIX's own interface. The in-app guide (**Menu → Launch guide**, or first run) is a bilingual (FR/EN) multi-slide walkthrough of every module and of the network-bridge modes below, with a language toggle that's remembered locally.

## Downloads

| File | For |
|---|---|
| [**ToolkitW3B2.apk**](https://github.com/VTLO/ToolkitW3B2/raw/main/dist/ToolkitW3B2.apk) | Android 7.0+ — WebView shell with a native Java bridge (no CORS restriction, see below) |
| [**ToolkitW3B2-web.zip**](https://github.com/VTLO/ToolkitW3B2/raw/main/dist/ToolkitW3B2-web.zip) | Any OS — the web app, the Node bridge server, and `start.sh` / `start.cmd` launchers |
| [**SHA256SUMS.txt**](https://github.com/VTLO/ToolkitW3B2/raw/main/dist/SHA256SUMS.txt) | Checksums for both files above |

<p align="center"><img src="assets/downloads-banner.svg" alt="Downloads — APK, PC bundle, single file, source" width="100%"></p>

Each tagged release (`.github/workflows/release.yml`) rebuilds all three from source and attaches them to that release. The same list is one tap away inside the app itself (**Menu → Downloads**).

## ▶ Autorunner

<p align="center"><img src="assets/flow-banner.svg" alt="Autorunner — one target through the whole catalogue" width="100%"></p>

**Menu → Autorunner** takes one IP address or domain and walks it through everything:

| Stage | What happens |
|---|---|
| Host lookup | Only for an IP target — live `GET /host/{ip}` |
| Catalogue sweep | Every catalogued query, scoped to the target, run in both `service` and `leak` scope — a live hit count per query, not full dumps |
| Report | A ranked list of which catalogued queries actually hit, then a `.zip` with a Markdown report and the raw JSON |

E-mail addresses and phone numbers are refused here: chaining lookups on a person builds a profile of them, which this app will not help with.

## API key

A free LeakIX **researcher key** (from [leakix.net/plans](https://leakix.net/plans)) unlocks the whole index. Add it in **Settings** — it's kept in this browser's local storage only, sent as the `api-key` header straight to `leakix.net` (or, if you set a local server below, forwarded by that server and never written to disk). It is **never** committed to this repository, hard-coded, or baked into any build.

## Network modes

**`leakix.net` sends no `Access-Control-Allow-Origin` header** (checked directly against the live API) — a browser calling it from any origin other than `leakix.net` itself is blocked by CORS before this app's code ever runs. So:

- **Android** — the APK's own Java bridge (`android/`) makes the HTTP request from plain Java, not from the WebView's JS engine. CORS is a browser/JS-engine rule, not an OS one, so it's simply unaffected — no local server needed on the device.
- **Local server (required everywhere else in a browser)** — `node server/server.js` serves the app and proxies every LeakIX call, so the browser's CORS block doesn't apply, and the key never shows up in your browser's network tab.
- **Direct** — only works if this app is itself hosted on `leakix.net` (e.g. a browser extension or same-origin deployment). The app detects this and tells you plainly when it can't reach the API directly.

## Build

```sh
python3 tools/build_web.py   # dist/ToolkitW3B2-web.zip
./android/build.sh           # dist/ToolkitW3B2.apk (needs ANDROID_SDK_ROOT: platform-tools, platforms;android-33, build-tools;33.0.2)
```

The APK builds without Gradle: `aapt2` + `javac` + `d8` + `zipalign` + `apksigner` from the standard Android command-line tools. It's signed with `android/vtlo-debug.keystore` (a public debug key, password `android`, alias `vtlo`, generated once for this app) so updates install over earlier builds. Use your own key for a private release.

To just run the web app: `./start.sh` (or `start.cmd` on Windows, or directly `node server/server.js`) → `http://localhost:8787` — then set that address in Settings. Both launchers and the server ship inside `ToolkitW3B2-web.zip`.

No build step for the web app itself, no dependencies, no framework — vanilla JS, same approach as `Toolkit_W3B1`.

## Layout

```
web/        app (vanilla JS PWA, no build step)
server/     optional Node bridge server (zero dependencies)
android/    WebView shell + Java bridge (no Gradle)
tools/      build scripts
assets/     banners
dist/       prebuilt downloads
start.sh    PC/Mac/Linux launcher for the local bridge server
start.cmd   Windows launcher for the local bridge server
```

## Responsible use

LeakIX indexes misconfigurations and exposed services **already** on the public Internet. This app only queries that index through your own API key, for **targets you own or are explicitly authorized to assess** (bug bounty scope, signed pentest, your own infrastructure). Scanning, probing or profiling systems or people without permission may be illegal. You are responsible for how you use this toolkit.

## Credits & licence

© VTLO — released under the **MIT licence** ([LICENSE](LICENSE)). Built against the public LeakIX API and the LeakIX `l9plugins` catalogue (both © their respective authors) — no LeakIX code is vendored here.
