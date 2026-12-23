#!/bin/bash
# 게임 파일을 앱 안으로 복사하고 Xcode 프로젝트를 만든다
set -e
cd "$(dirname "$0")"
rm -rf web && mkdir web
cp -R ../surf/. web/
rm -f web/sw.js web/icon-512.png
command -v xcodegen >/dev/null || brew install xcodegen
xcodegen generate
