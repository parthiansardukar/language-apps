#!/usr/bin/env bash
# Puts the app together in _site/. Needs npm and rsvg-convert.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf _site && mkdir -p _site/icons _site/lib/flashraw
cat app/index.part-*.html > _site/index.html
# FlashRaw, the camera RAW decoder (MIT licence), the exact version the editor was built with
tmp=$(mktemp -d); (cd "$tmp" && npm pack flashraw@0.5.3 --silent >/dev/null && tar xzf flashraw-0.5.3.tgz)
for f in browser.js core.js errors.js flashraw.wasm flashraw_bindgen.js flashraw_simd.wasm threads.js worker-entry.browser.js worker-protocol.js worker.browser.js; do cp "$tmp/package/dist/$f" _site/lib/flashraw/; done
cp "$tmp/package/LICENSE-MIT" _site/lib/flashraw/LICENSE-MIT.txt
echo "0d4f2777ac0587336e24046a63bd1c459e6125e841dc0c8ce240ea0bdbd36b43  _site/lib/flashraw/flashraw_simd.wasm" | sha256sum -c -
cp manifest.webmanifest _site/
for s in 192:icon-192 512:icon-512 180:apple-touch-icon; do rsvg-convert -w "${s%%:*}" -h "${s%%:*}" icons/vignette.svg -o "_site/icons/${s##*:}.png"; done
v=$(cat _site/index.html _site/manifest.webmanifest sw.js icons/vignette.svg | sha256sum | cut -c1-12)
sed "s/@@VERSION@@/$v/" sw.js > _site/sw.js
