#!/bin/sh
# Assembles mobile/www — the static bundle Capacitor wraps into the APK.
# Everything the SPA needs at runtime: html, css, js, data, assets, vendored wasm.
set -eu
cd "$(dirname "$0")/.."

rm -rf www
mkdir -p www
for item in index.html css js data assets vendor; do
  cp -R "$item" www/
done
echo "www: $(du -sh www | cut -f1), $(find www -type f | wc -l | tr -d ' ') files"
