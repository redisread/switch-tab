#!/usr/bin/env bash
set -euo pipefail
version=$(node -p "require('./extension/manifest.json').version")
asset="switch-tab-$version-chromium.zip"
tag="v$version"
mkdir -p release-artifact
gh release download "$tag" --pattern "$asset" --dir release-artifact
digest=$(gh release view "$tag" --json assets | jq -er --arg name "$asset" '.assets[] | select(.name == $name) | .digest | select(test("^sha256:[a-f0-9]{64}$"))')
echo "${digest#sha256:}  release-artifact/$asset" | sha256sum --check
bash scripts/verify-package.sh release-artifact
