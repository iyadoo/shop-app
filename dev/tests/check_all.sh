#!/bin/bash
# كل الفحوصات على مرة وحدة. تشغيل: bash check_all.sh <مجلد النسخة الجديدة> <مجلد النسخة المرجع> <نسخة البيانات.json>
# بيحتاج: python3 + playwright + chromium، و node.
NEW=$1; BASE=$2; DATA=$3; T=$(cd "$(dirname "$0")" && pwd)
for f in "$NEW"/js-*.js; do node --check "$f" || { echo "SYNTAX FAIL $f"; exit 1; }; done
(cd "$NEW" && node dev/lint.mjs | tail -1)
[ -f "$NEW/dev/tools/load_order.mjs" ] && node "$NEW/dev/tools/load_order.mjs" "$BASE" "$NEW" | tail -1
python3 "$T/run_tests.py" "$NEW/sales.html" | tail -1
python3 "$T/screens.py" check "$NEW/sales.html" "$DATA" | tail -12
python3 "$T/restore_test.py" "$NEW/sales.html" "$DATA" | grep -E "RESULT|page errors"
python3 "$T/diff_test.py" "$BASE/sales.html" "$NEW/sales.html" "$DATA" | grep -E "^DIFF|identical"
