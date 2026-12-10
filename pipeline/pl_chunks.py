"""Cut a finished (English + Lithuanian) translations file into chunks for a Polish round.

Usage: SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/pl_chunks.py TRANSLATIONS.json MODEL [SIZE]
Writes processed/translations/round_pl/chunk_NNN.json: {book, entries: [{row_id, year, source:
{baptism, parents, godparents}, margin_surname, en: {...}, names, issues}]}. Entries
that already have Polish, or have no finished translation, are left out. The Russian text is the
translation's own source_text where it has one, else the entries file of MODEL.
"""
import glob, json, os, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / os.environ['SAMOGITIA_BOOK']
CELLS = ('baptism', 'parents', 'godparents')


def main():
    name, model = sys.argv[1], sys.argv[2]
    size = int(sys.argv[3]) if len(sys.argv) > 3 else 50
    data = json.loads((BOOK / 'processed/translations' / name).read_text())
    ent = {}
    for f in sorted(glob.glob(str(BOOK / f'processed/entries_*_{model}.json'))):
        for e in json.loads(Path(f).read_text())['entries']:
            ent[e['row_id']] = e
    todo = []
    for t in data:
        if t.get('baptism_pl') or not (t.get('baptism_en') or t.get('parents_en')) or not t.get('baptism_lt'):
            continue
        e = ent.get(t['row_id'], {})
        src = t.get('source_text') or e.get('text') or {}
        side = e.get('side') or {}
        todo.append({'row_id': t['row_id'], 'year': e.get('register_year'),
                     'source': {c: src.get(c) or '' for c in CELLS},
                     'margin_surname': side.get('margin_surname') or e.get('margin_surname') or '',
                     'en': {c: t.get(c + '_en') or '' for c in CELLS},
                     'names': t.get('names') or [], 'issues': t.get('issues') or ''})
    out = BOOK / 'processed/translations/round_pl'
    out.mkdir(exist_ok=True)
    for old in out.glob('chunk_*.json'):
        old.unlink()
    n = 0
    for i in range(0, len(todo), size):
        n += 1
        (out / f'chunk_{n:03d}.json').write_text(json.dumps({'book': BOOK.name, 'entries': todo[i:i + size]}, ensure_ascii=False, indent=0))
    nosrc = sum(1 for x in todo if not any(x['source'].values()))
    print(json.dumps({'book': BOOK.name, 'entries': len(data), 'to_translate': len(todo), 'chunks': n, 'without_source': nosrc}))


if __name__ == '__main__':
    main()
