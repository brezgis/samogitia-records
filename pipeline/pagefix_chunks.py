"""Chunks for a correction round: finished translations beside a reader's transcription of the page.

Usage: python3 -I pipeline/pagefix_chunks.py READ_ROOT ROUND_NAME [PER] [--skip-done]
READ_ROOT/<book>/<row_id>/readings.json are whole-entry readings (codex_read_tasks.py task folders, read
by Codex or by Opus). For every book that has readings and one translations_*.json, writes
data/<book>/processed/translations/ROUND_NAME/chunk_NNN.json: a list of
  {row_id, current: {the nine sentences, issues, issues_lt, issues_pl, names, names_pl, child_pl, surname_pl},
   page: {baptism: [{text, sure}], parents: [...], godparents: [...], margin_surname, entry_no, birth_day,
          baptism_day, side_sure, note}}
Rows already placed in a chunk of the round are left where they are (--skip-done: chunk numbering continues).
Prints {book: {chunks, entries, first_new}}.
"""
import glob, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KEEP = [f'{c}_{l}' for l in ('en', 'lt', 'pl') for c in ('baptism', 'parents', 'godparents')] + \
       ['issues', 'issues_lt', 'issues_pl', 'names', 'names_pl', 'child_pl', 'surname_pl']


def main():
    root, rnd = Path(sys.argv[1]), sys.argv[2]
    per = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 30
    rep = {}
    for bd in sorted(root.iterdir()):
        T = ROOT / 'data' / bd.name / 'processed/translations'
        files = [f for f in T.glob('translations_*.json') if 'before' not in f.name]
        if len(files) != 1:
            continue
        tr = {t['row_id']: t for t in json.loads(files[0].read_text())}
        out = T / rnd
        out.mkdir(exist_ok=True)
        done, last = set(), 0
        for ch in sorted(out.glob('chunk_*.json')):
            done |= {e['row_id'] for e in json.loads(ch.read_text())}
            last = max(last, int(ch.stem.split('_')[1]))
        rows = []
        for f in sorted(glob.glob(str(bd / '*/readings.json'))):
            rid = Path(f).parent.name
            if rid in done or rid not in tr:
                continue
            try:
                r = json.loads(Path(f).read_text())
                cells = {x['id']: x['cell'] for x in json.loads((Path(f).parent / 'lines.json').read_text())}
            except Exception:
                continue
            page = {'baptism': [], 'parents': [], 'godparents': []}
            for l in r.get('lines', []):
                c = cells.get(l.get('id'))
                if c in page and l.get('text'):
                    page[c].append({'text': l['text'], 'sure': bool(l.get('sure'))})
            s = r.get('side') or {}
            page.update(margin_surname=s.get('margin_surname', ''), entry_no=s.get('entry_no', ''), birth_day=s.get('birth_day', ''),
                        baptism_day=s.get('baptism_day', ''), side_sure=bool(s.get('sure')), note=r.get('note', ''))
            rows.append({'row_id': rid, 'current': {k: tr[rid].get(k, '') for k in KEEP}, 'page': page})
        for i in range(0, len(rows), per):
            last += 1
            (out / f'chunk_{last:03}.json').write_text(json.dumps(rows[i:i + per], ensure_ascii=False, indent=1))
        rep[bd.name] = {'chunks': last, 'new_entries': len(rows), 'first_new': last - (len(rows) + per - 1) // per + 1}
    print(json.dumps(rep))


if __name__ == '__main__':
    main()
