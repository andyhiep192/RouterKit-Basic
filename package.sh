#!/bin/sh
set -eu
node test.cjs
node test3.cjs
node test-nav.cjs
node test-ros6.cjs
node test-dray.cjs
node test-dray-advanced.cjs
node test-cfg-lab.cjs
python3 test-cfg-capture.py
for js in dist/*.js; do node --check "$js"; done
rm -f dist/RouterKit-OS7.zip
zip -q dist/RouterKit-OS7.zip README.md DRAYTEK-CFG-LAB.md PHOTOS.md NHAT-KY-BAN-GIAO.md index.html .nojekyll dist/routers/*.webp test.cjs test3.cjs test-nav.cjs test-ros6.cjs test-dray.cjs test-dray-advanced.cjs test-dray-dom.cjs test-cfg-lab.cjs test-cfg-lab-dom.cjs test-cfg-capture.py tools/cfg-capture.py dist/cfg-lab.html dist/index.html dist/*.css dist/logo.svg dist/*.js dist/chr-lab.py dist/vendor/qrcode.js dist/vendor/LICENSE.txt package.sh
unzip -t dist/RouterKit-OS7.zip
