#!/usr/bin/env bash
# Builds dist/ToolkitW3B2.apk with no Gradle: just aapt2, javac, d8, zipalign, apksigner from
# the standard Android command-line tools (ANDROID_SDK_ROOT). Same approach as Toolkit_W3B1.
set -euo pipefail
cd "$(dirname "$0")"

: "${ANDROID_SDK_ROOT:?Set ANDROID_SDK_ROOT to your Android SDK path (platform-tools, platforms, build-tools installed)}"
BT_VER="${BUILD_TOOLS_VERSION:-$(ls "$ANDROID_SDK_ROOT/build-tools" | sort -V | tail -1)}"
BT="$ANDROID_SDK_ROOT/build-tools/$BT_VER"
PLATFORM_VER="${PLATFORM_VERSION:-$(ls "$ANDROID_SDK_ROOT/platforms" | sort -V | tail -1)}"
ANDROID_JAR="$ANDROID_SDK_ROOT/platforms/$PLATFORM_VER/android.jar"
KEYSTORE="vtlo-debug.keystore"
PKG_PATH="io/github/vtlo/w3b2"

echo "build-tools: $BT_VER  platform: $PLATFORM_VER"
rm -rf build && mkdir -p build/gen build/obj build/dex build/res_compiled ../dist

if [ ! -f "$KEYSTORE" ]; then
  echo "Generating a public debug keystore (password: android, alias: vtlo) — see README for details."
  keytool -genkeypair -v -keystore "$KEYSTORE" -storepass android -keypass android -alias vtlo \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=VTLO, OU=ToolkitW3B2, O=VTLO, L=Grenoble, ST=Auvergne-Rhone-Alpes, C=FR"
fi

"$BT/aapt2" compile --dir res -o build/res_compiled.zip

"$BT/aapt2" link -o build/base.apk \
  -I "$ANDROID_JAR" \
  --manifest AndroidManifest.xml \
  -A ../web \
  --java build/gen \
  --auto-add-overlay \
  build/res_compiled.zip

javac -encoding UTF-8 -source 8 -target 8 -nowarn -Xlint:-options -classpath "$ANDROID_JAR" -d build/obj \
  build/gen/$PKG_PATH/R.java src/$PKG_PATH/*.java

"$BT/d8" --release --output build/dex --lib "$ANDROID_JAR" $(find build/obj -name '*.class')

cp build/base.apk build/aligned_src.apk
cd build/dex && zip -q -X ../aligned_src.apk classes.dex && cd ../..

"$BT/zipalign" -f -p 4 build/aligned_src.apk build/aligned.apk
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass pass:android --key-pass pass:android \
  --out ../dist/ToolkitW3B2.apk build/aligned.apk

echo "Built: dist/ToolkitW3B2.apk"
