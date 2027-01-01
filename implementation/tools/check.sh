#!/bin/sh
# Everything that can be checked, side by side, in about a minute: sh tools/check.sh [rules|page]
# The page trials need the game at http://localhost:5317 (npm start) and a Chromium browser.
cd "$(dirname "$0")/.."; T=$(mktemp -d); what=${1:-all}
if [ "$what" != page ]; then
  (npm test > "$T/tests" 2>&1; grep -E '^✖|^ℹ (tests|fail)' "$T/tests" | sort -u) &
  n=0; for a in "yard" "yard free" "fair free" "inn free" "ice free" "fair" "lodge" "weigh free"; do n=$((n+1)); (nice node tools/monkey.ts 99 $((${SEED:-30}+n)) $a seconds=35 2>&1 | cut -c1-600 | sed "s/^problems/random play, $a: problems/" | grep -v '^{') & done
  # The computer players only have to start and finish. What they achieve is measured separately.
  for a in "rational.ts 1 201 map=yard team=3 plans=1" "crowd.ts 1 1 help"; do (nice node tools/$a > "$T/tool-${a%%.*}" 2>&1 && echo "${a%%.*}: fine" || { echo "${a%%.*}: BAD"; tail -4 "$T/tool-${a%%.*}"; }) & done
  wait
fi
if [ "$what" != rules ]; then
  cd tools/page
  for a in "camp" "yard 1,2,3" "yard 4,5" "fair" "inn" "ice" "weigh" "lodge"; do (timeout 85 node uicheck.mjs $a 2>&1 | tail -4 | cut -c1-200) & done; wait
  node ../build.mjs > /dev/null 2>&1; echo "in one file:"; timeout 60 node packed.mjs 2>&1 | tail -3
  for f in uimenu uiinv uinew uihit uiko uiarms uimusic uititle; do echo "$f: $(timeout 60 node $f.mjs 2>&1 | grep -E 'BAD|FAIL|all fine|Error' | head -4 | tr '\n' ' ')"; done
fi
rm -rf "$T"
