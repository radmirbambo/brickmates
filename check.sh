#!/bin/sh
set -eu
cd "$(dirname "$0")"
for source in src/*.js tools/*.mjs tests/*.js tests/*.mjs; do
  node --check "$source"
done
node --test tests/*.test.js
node tools/build.mjs
if [ -e node_modules/playwright-core/index.mjs ]; then
  node tests/components.mjs
  node tests/browser.mjs
  node tests/browser.mjs --phone
else
  printf '%s\n' 'To run the browser suite, install the development packages with npm ci and Chrome.'
fi
