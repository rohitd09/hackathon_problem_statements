#!/bin/sh
# Desktop and mobile playtests side by side, then contact sheets: sh tests/play.sh <problem>
for k in desktop mobile; do (timeout 170 node tests/playtest.mjs $1 $k > shots/$1-$k.log 2>&1) & done; wait
cut -c1-700 shots/$1-desktop.log shots/$1-mobile.log; python tests/sheet.py $1
