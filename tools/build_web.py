#!/usr/bin/env python3
"""Zips web/ into dist/ToolkitW3B2-web.zip — the PC/any-browser bundle.
Run `node server/server.js` from inside the unzipped folder (bridge required — see README)."""
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
SERVER = ROOT / "server" / "server.js"
PKG = ROOT / "package.json"
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

out = DIST / "ToolkitW3B2-web.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(WEB.rglob("*")):
        if f.is_file():
            z.write(f, pathlib.Path("web") / f.relative_to(WEB))
    z.write(SERVER, pathlib.Path("server") / "server.js")
    z.write(PKG, "package.json")

print(f"Built: {out.relative_to(ROOT)} ({out.stat().st_size} bytes)")
