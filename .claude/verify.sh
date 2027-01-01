#!/usr/bin/env bash
# Быстрая проверка перед «готово» и в CI: страницы собраны, скрипты целы, ссылки и разметка живые.
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/build.mjs --check
for f in film.js site.js stats.js; do node --check "$f"; done
node tools/check.mjs
