#!/usr/bin/env bash
# Tarayıcı önbelleğini kırmak için tüm JS/CSS bağlantılarına yeni bir ?v= sürümü yazar.
# Her yayından önce çalıştır:  ./scripts/bump-version.sh
set -euo pipefail
cd "$(dirname "$0")/.."
V="$(date +%Y%m%d%H%M%S)"
sed -i -E "s#(href=\"style\.css)(\?v=[0-9]+)?\"#\1?v=$V\"#; s#(src=\"app\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#" index.html
sed -i -E "s#(from \"\./[a-z-]+\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#g" app.js ai-studio.js
echo "Sürüm: $V"
