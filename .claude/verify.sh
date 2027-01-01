#!/usr/bin/env bash
# Быстрая проверка перед «готово» и в CI: типы, сборка, ссылки и разметка.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm ci
npm run check
