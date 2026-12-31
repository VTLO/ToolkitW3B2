#!/usr/bin/env python3
"""Zips web/ into dist/ToolkitW3B2-web.zip — the PC/any-browser bundle.
Run `node server/server.js` from inside the unzipped folder (bridge required — see README)."""
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
SERVER = ROOT / "server" / "server.js"
PKG = ROOT / "package.json"
START_SH = ROOT / "start.sh"
START_CMD = ROOT / "start.cmd"
README = ROOT / "README.md"
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

out = DIST / "ToolkitW3B2-web.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(WEB.rglob("*")):
        if f.is_file():
            z.write(f, pathlib.Path("web") / f.relative_to(WEB))
    z.write(SERVER, pathlib.Path("server") / "server.js")
    z.write(PKG, "package.json")
    # start.sh needs its executable bit to survive the zip (unix mode in the upper 16 bits
    # of external_attr) so `./start.sh` works right after unzip, with no `chmod +x` step.
    sh_info = zipfile.ZipInfo("start.sh")
    sh_info.external_attr = 0o755 << 16
    z.writestr(sh_info, START_SH.read_text())
    z.write(START_CMD, "start.cmd")
    if README.exists():
        z.write(README, "README.md")

print(f"Built: {out.relative_to(ROOT)} ({out.stat().st_size} bytes)")
