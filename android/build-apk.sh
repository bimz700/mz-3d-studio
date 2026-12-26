#!/usr/bin/env bash
# Build APK Mz 3D Studio 1.0.0 tanpa Gradle: aapt2 + javac + d8 + zipalign + apksigner.
# Kunci rilis privat TIDAK ikut repo ini. Atur MZ3D_PRIVATE_DIR ke folder privatmu.
set -euo pipefail
: "${ANDROID_HOME:?Atur ANDROID_HOME ke Android SDK kamu}"
ROOT="$(cd "$(dirname "$0")" && pwd)"
EDITOR="$ROOT/../editor/index.html"
LOGO="${MZ3D_LOGO:-$ROOT/../logo.webp}"
PRIV="${MZ3D_PRIVATE_DIR:?Atur MZ3D_PRIVATE_DIR ke folder privat berisi release.keystore}"
OUT="${MZ3D_OUT:-$ROOT/../Mz-3D-Studio-1.0.0.apk}"
BT="$ANDROID_HOME/build-tools/36.1.0"
PLATFORM="$ANDROID_HOME/platforms/android-34/android.jar"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# 1. Aset editor + shim APK
python3 - "$EDITOR" "$ROOT/shim.js" "$ROOT/app/src/main/assets/index.html" <<'PY'
import sys
html = open(sys.argv[1], encoding="utf-8").read()
shim = open(sys.argv[2], encoding="utf-8").read()
assert "MzAndroid" not in html
tag = "<script>\n" + shim + "\n</script>\n"
html = html.replace("</body>", tag + "</body>", 1) if "</body>" in html else html + tag
open(sys.argv[3], "w", encoding="utf-8").write(html)
print("asset index.html", len(html), "bytes")
PY

# 1b. Anti-modif: minify/obfuscate kode editor di dalam APK
TOOLS="${XDG_CACHE_HOME:-$HOME/.cache}/mz3d-build-tools"
if [ ! -d "$TOOLS/node_modules/terser" ]; then
  npm install --prefix "$TOOLS" --no-save terser clean-css >/dev/null
fi
NODE_PATH="$TOOLS/node_modules" node "$ROOT/minify-asset.js" \
  "$ROOT/app/src/main/assets/index.html"
ASSET_HASH="$(sha256sum "$ROOT/app/src/main/assets/index.html" | cut -d' ' -f1)"
echo "asset sha256 $ASSET_HASH"

# 2. Ikon dari logo final
python3 - "$LOGO" "$ROOT/app/src/main/res" <<'PY'
import sys, os
from PIL import Image
img = Image.open(sys.argv[1]).convert("RGBA")
# latar hitam elegan, logo di tengah dengan margin aman ikon
for name, size in [("mipmap-mdpi",48),("mipmap-hdpi",72),("mipmap-xhdpi",96),
                   ("mipmap-xxhdpi",144),("mipmap-xxxhdpi",192)]:
    canvas = Image.new("RGBA", (size, size), (10,10,12,255))
    inner = int(size*0.86)
    logo = img.copy(); logo.thumbnail((inner, inner))
    canvas.alpha_composite(logo, ((size-logo.width)//2, (size-logo.height)//2))
    d = os.path.join(sys.argv[2], name); os.makedirs(d, exist_ok=True)
    canvas.save(os.path.join(d, "ic_launcher.png"))
print("icons ok", img.size)
PY

# 3. Compile resources + manifest
"$BT/aapt2" compile --dir "$ROOT/app/src/main/res" -o "$WORK/res.zip"
"$BT/aapt2" link -o "$WORK/unsigned.apk" -I "$PLATFORM" \
  --manifest "$ROOT/app/src/main/AndroidManifest.xml" \
  -A "$ROOT/app/src/main/assets" "$WORK/res.zip"

# 4. Compile Java -> dex
mkdir -p "$WORK/classes" "$WORK/dex"
mkdir -p "$WORK/java/com/mz/studio"
sed "s/__ASSET_SHA256__/$ASSET_HASH/" \
  "$ROOT/app/src/main/java/com/mz/studio/MainActivity.java" \
  > "$WORK/java/com/mz/studio/MainActivity.java"
javac -source 17 -target 17 -cp "$PLATFORM" -d "$WORK/classes" \
  "$WORK/java/com/mz/studio/MainActivity.java"
"$BT/d8" --lib "$PLATFORM" --min-api 26 --output "$WORK/dex" \
  $(find "$WORK/classes" -name '*.class')
cd "$WORK/dex" && zip -q "$WORK/unsigned.apk" classes.dex

# 5. Kunci rilis privat (dibuat sekali, dipakai semua versi berikutnya)
mkdir -p "$PRIV"; chmod 700 "$PRIV"
if [ ! -f "$PRIV/release.keystore" ]; then
  PASS="$(python3 -c 'import secrets; print(secrets.token_urlsafe(24))')"
  printf '%s' "$PASS" > "$PRIV/keystore-password.txt"; chmod 600 "$PRIV/keystore-password.txt"
  keytool -genkeypair -keystore "$PRIV/release.keystore" -alias mz3dstudio \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$PASS" -keypass "$PASS" \
    -dname "CN=Bima Aldyansyah, O=Bimz, C=ID" >/dev/null
  chmod 600 "$PRIV/release.keystore"
  echo "keystore baru dibuat di $PRIV/release.keystore"
fi
PASS="$(cat "$PRIV/keystore-password.txt")"

# 6. Align + sign
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
"$BT/apksigner" sign --ks "$PRIV/release.keystore" --ks-key-alias mz3dstudio \
  --ks-pass "pass:$PASS" --key-pass "pass:$PASS" \
  --out "$OUT" "$WORK/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT" | sed -n "1,5p"
"$BT/aapt2" dump badging "$OUT" | sed -n "1,8p"
ls -lh "$OUT"
