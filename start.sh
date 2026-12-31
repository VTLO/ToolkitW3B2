#!/bin/sh
# VTLO ToolkitW3B2 — L3akIX Edition — local bridge server (Node, zero deps)
# Proxies /bridge/leakix/* to leakix.net so the browser's CORS block doesn't apply,
# and so your API key never shows up in a shared machine's network tab.
# Usage: ./start.sh [--port 8787]
cd "$(dirname "$0")" && exec node server/server.js "$@"
