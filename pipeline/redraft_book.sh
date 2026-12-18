#!/bin/bash
# Redraft a book that run_book.sh has already laid out and cut into lines, with another recognizer:
# GPU draft -> year inference -> per-year assembly + field extraction. Layout, queue and line crops
# are left as they are (they do not depend on the recognizer).
# Usage: [FIELD_TAGGER=1] pipeline/redraft_book.sh data/<book> crnn-ru-vN
set -euo pipefail
cd "$(dirname "$0")/.."
BOOK=$1; MODEL=$2
export SAMOGITIA_BOOK=$BOOK
PRED=$(flock "${GPU_LOCK:-/tmp/samogitia-gpu.lock}" .venv-htr/bin/python pipeline/predict_crnn.py --model "/mnt/ssd240gb/anna/samogitia-htr/models/$MODEL/best_model.pt" --ids-from years_v2 | tail -1)
echo "drafts: $PRED"
echo "$PRED" > "$BOOK/processed/latest_predictions.txt"
.venv/bin/python -I pipeline/infer_years.py "$PRED" > "$BOOK/processed/years_pass1.json"
YEARS=$(.venv/bin/python -I -c "
import json,collections
q=json.load(open('$BOOK/processed/queue_years.json'))
c=collections.Counter(x['register_year'] for x in q if x['register_year'])
print(' '.join(str(y) for y,n in sorted(c.items()) if n>=20))")
echo "years: $YEARS"
for Y in $YEARS; do
  .venv/bin/python -I pipeline/assemble_drafts.py "$PRED" --queue processed/queue_years.json \
    --proposals training/line_proposals_years_v2.json --year "$Y" | cut -c1-80
  if [[ "${FIELD_TAGGER:-0}" == 1 ]]; then
    nice .venv-htr/bin/python pipeline/neural_parser/apply.py "$BOOK/processed/year_draft_${Y}_${MODEL}.json" | cut -c1-200
    .venv/bin/python -I pipeline/parse_entries.py "processed/year_draft_${Y}_${MODEL}.json" --tagger | cut -c1-260
  else
    .venv/bin/python -I pipeline/parse_entries.py "processed/year_draft_${Y}_${MODEL}.json" | cut -c1-160
  fi
done
echo "YEARS=$YEARS"
