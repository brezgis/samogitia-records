"""After re-parsing a book whose drafts were changed in a few rows (pipeline/split_entries.py): put back
the committed fields and tagger spans of every row whose draft record is unchanged.

Usage: SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/keep_untouched.py <model> [git-rev]

The field tagger gives confidences that differ in the fourth decimal between a GPU and a CPU run, so
re-parsing a year rewrites hundreds of entries that did not change. For each year this compares the
draft with the one at git-rev (default HEAD) and, for rows whose record is identical there, restores
that revision's entry in entries_<year>_<model>.json and tagger_spans_<year>_<model>.json.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / os.environ.get('SAMOGITIA_BOOK', 'data/plunge-1886-1890')


def at(rev, path):
    r = subprocess.run(['git', 'show', f'{rev}:{path.relative_to(ROOT)}'], capture_output=True, text=True, cwd=ROOT)
    return json.loads(r.stdout) if r.returncode == 0 else None


def main():
    model, rev = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'HEAD')
    P = BOOK / 'processed'
    kept = changed = 0
    for draft in sorted(P.glob(f'year_draft_*_{model}.json')):
        old_draft = at(rev, draft)
        if old_draft is None:
            continue
        old = {e['row_id']: e for e in old_draft['entries']}
        same = {e['row_id'] for e in json.loads(draft.read_text())['entries'] if old.get(e['row_id']) == e}
        for name in (draft.name.replace('year_draft_', 'entries_'), draft.name.replace('year_draft_', 'tagger_spans_')):
            f = P / name
            prev = at(rev, f)
            if prev is None or not f.exists():
                continue
            before = {e['row_id']: e for e in prev['entries']}
            doc = json.loads(f.read_text())
            raw = f.read_text()
            doc['entries'] = [before[e['row_id']] if e['row_id'] in same and e['row_id'] in before else e for e in doc['entries']]
            if name.startswith('entries_'):
                kept += sum(e['row_id'] in same for e in doc['entries'])
                changed += sum(e['row_id'] not in same for e in doc['entries'])
            # the same layout as the file had (parse_entries.py and apply.py write differently)
            indent = 1 if raw.startswith('{\n "') else (2 if raw.startswith('{\n  "') else None)
            f.write_text(json.dumps(doc, ensure_ascii=False, indent=indent) + ('\n' if raw.endswith('\n') else ''))
    print(json.dumps({'entries_kept_from': rev, 'kept': kept, 'new_or_changed': changed}))


if __name__ == '__main__':
    main()
