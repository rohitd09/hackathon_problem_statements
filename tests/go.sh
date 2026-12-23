#!/bin/sh
# Unit tests, build, then playtests for the named problems: sh tests/go.sh <problem>...
npx vitest run > shots/unit.log 2>&1; u=$?; grep -E "Tests|FAIL|Error|expected" shots/unit.log
npm run build > shots/build.log 2>&1; b=$?; grep -E "error" shots/build.log
[ $u -eq 0 ] && [ $b -eq 0 ] || { echo "STOPPED unit=$u build=$b"; exit 1; }
for p in "$@"; do sh tests/play.sh $p; done
