#!/bin/sh
# Everything, one browser job at a time so timings stay honest. Needs "npm run preview" running. About 15 minutes.
npx vitest run 2>&1 | grep -E "Tests|FAIL"
for p in grievance support early placement panchayat welfare farmer ngo; do sh tests/play.sh $p | grep -vE "^PASS"; done
for k in keyboard touch desktop mobile; do timeout 200 node tests/check-rti.mjs $k 2>&1 | grep -E "FAIL|PASS.*(complete|round|finish)|ALL|Error" ; done
for k in keyboard touch fallback memory quality; do timeout 200 node tests/check.mjs $k 2>&1 | grep -E "FAIL|PASS|Error"; done
timeout 100 node tests/check-text.mjs
for k in axe idle quiet memory fps phonefps; do timeout 230 node tests/all.mjs $k; done
echo DONE
