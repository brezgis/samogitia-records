#!/bin/bash
# Process one downloaded register book up to machine drafts (no agents).
# Usage: pipeline/run_book.sh data/<book> MODEL_DIR_NAME [SIDE_MODE]
#   e.g. pipeline/run_book.sh data/plunge-1827-1-25 plunge-v4 wide
# Steps: layout -> queue -> line split -> refine -> GPU draft -> year inference ->
#        per-year assembly + field extraction -> side-column sheets.
# Writes progress to stdout; prints the detected years at the end.
#
# Optional, off by default: LAYOUT_TEMPLATE=1 runs pipeline/layout_template.py after the layout (text cells
# from the book's own column template, for forms where a rule is missed on many pages).
# Optional, off by default: FIELD_TAGGER=1 adds the neural field tagger to the field extraction.
#   FIELD_TAGGER=1 pipeline/run_book.sh data/<book> crnn-ru-v3
# Per year, pipeline/neural_parser/apply.py (HTR environment; GPU if free, else CPU, seconds per
# year) writes processed/tagger_spans_<year>_<model>.json, and parse_entries.py is run with --tagger,
# which chooses each field between the rules and the tagger (see neural_parser/combine.py) and adds
# `by` / `conf` / `alt` and the fields maiden_name, family_surname, godfather, godmother,
# godmother_status to processed/entries_<year>_<model>.json. Weights: $FIELD_TAGGER_MODEL, default
# /mnt/ssd240gb/anna/samogitia-htr/models/field-tagger-v1/char__none__s1.pt. Without FIELD_TAGGER=1
# nothing changes.
set -euo pipefail
cd "$(dirname "$0")/.."
BOOK=$1; MODEL=$2; SIDE=${3:-wide}
export SAMOGITIA_BOOK=$BOOK
export TMPDIR=${TMPDIR:-/tmp}
N=$(ls "$BOOK"/pages/*.jpg | wc -l)
echo "== $BOOK: $N scans"
nice .venv/bin/python -I pipeline/layout.py "$BOOK/pages" "$BOOK" 1 "$N" | tail -1
if [[ "${LAYOUT_TEMPLATE:-0}" == 1 ]]; then   # fill missed column rules from the book's own template
  nice .venv/bin/python -I pipeline/layout_template.py | cut -c1-400
fi
if grep -q '"spread"' "$BOOK/form.json" 2>/dev/null; then   # one entry spans both pages (e.g. 1827/1/20)
  rm -rf "$BOOK/layout_pages"
  .venv/bin/python -I pipeline/layout_spread.py "$BOOK"
fi
nice .venv/bin/python -I pipeline/prepare_years.py --scans "1-$N"
nice .venv/bin/python -I pipeline/segment_lines.py --queue processed/queue_years.json --all-rows \
  --scans $(seq -s ' ' 1 "$N") --out-json training/line_proposals_years.json --out-dir training/proposals_years \
  | tail -1 | cut -c1-120
nice .venv/bin/python -I pipeline/refine_lines.py --in-json training/line_proposals_years.json \
  --out-json training/line_proposals_years_v2.json --out-dir training/proposals_years_v2
rm -rf "$BOOK/training/proposals_years" "$BOOK/debug"   # first-stage crops/overlays: regenerable, large
mkdir -p "$BOOK/training" "$BOOK/processed"
[ -f "$BOOK/training/annotations.json" ] || echo "[]" > "$BOOK/training/annotations.json"   # a new book has no labels yet
if [[ "$MODEL" == crnn-* ]]; then   # CRNN recognizer (pipeline/predict_crnn.py): one process, a few minutes per book
  PRED=$(flock "${GPU_LOCK:-/tmp/samogitia-gpu.lock}" .venv-htr/bin/python pipeline/predict_crnn.py --model "/mnt/ssd240gb/anna/samogitia-htr/models/$MODEL/best_model.pt" --ids-from years_v2 | tail -1)
else
  PRED=$(pipeline/draft_shards.sh "/mnt/ssd240gb/anna/samogitia-htr/models/$MODEL/model.safetensors" years_v2 6 | tail -1)
  rm -rf "$BOOK"/training/predictions/*shard*
fi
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
SHEETS=${SIDE_SHEETS:-$TMPDIR/side_$(basename "$BOOK")}
rm -rf "$SHEETS"
SIDE_MODE=$SIDE SIDE_PER_SHEET=2 nice .venv/bin/python -I pipeline/side_strips.py "$SHEETS" \
  $(for Y in $YEARS; do echo "processed/year_draft_${Y}_${MODEL}.json"; done)
echo "side sheets: $SHEETS"
echo "YEARS=$YEARS"
