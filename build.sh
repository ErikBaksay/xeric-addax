#!/bin/sh
# Joins the source files into one page and checks the script for syntax errors.
set -e
cd "$(dirname "$0")/src"
cat 1.html 2.js 3.js cars.js boss.js 4.js 5.js looks.js audio.js ui.js base.js save.js jump.js 6.js 7.html > ../index.html
wc -c ../index.html
if command -v node >/dev/null; then
  t=$(mktemp -d); sed '1,/<script>/d;/<\/script>/,$d' ../index.html > "$t/check.js"; node --check "$t/check.js"; rm -r "$t"
fi
