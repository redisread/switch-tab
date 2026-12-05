#!/usr/bin/env bash
set -eu
version=$(node -p "require('./extension/manifest.json').version")
zip="$1/switch-tab-$version-chromium.zip"
unzip -tq "$zip"
unpacked=$(mktemp -d)
trap 'rm -r "$unpacked"' EXIT
unzip -q "$zip" -d "$unpacked"
diff -qr extension "$unpacked"
