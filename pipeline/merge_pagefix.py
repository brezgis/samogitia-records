"""Merge a correction round (pagefix_chunks.py; docs/PAGEFIX_INSTRUCTIONS.md) into a book's translations file.

Usage: python3 -I pipeline/merge_pagefix.py data/<book> ROUND_NAME [--write]
For every out_NNN.json entry with "changed": true whose row_id is in its chunk and in the translations
file: the nine sentences, the notes, names, names_pl, child_pl and surname_pl are replaced, and
`page_revision` is set to {round, file, surname_page, surname_sure, changes, before: {the replaced values
that differ}}. Entries with changed false, or whose changes begin "NOT CORRECTED", are left alone (counted).
An entry already carrying a page_revision of this round is skipped, so the merge can be repeated as more
out files arrive. A sentence holding Cyrillic (or Lithuanian letters in the Polish) blocks that entry.
The first --write copies the translations file to <name>.before_pagefix-<ROUND_NAME>.json.
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SENT = [f'{c}_{l}' for l in ('en', 'lt', 'pl') for c in ('baptism', 'parents', 'godparents')]
FIELDS = SENT + ['issues', 'issues_lt', 'issues_pl', 'names', 'names_pl', 'child_pl', 'surname_pl']
CYR, LTL = re.compile('[Ѐ-ӿ]'), re.compile('[čšžėūįųČŠŽĖŪĮŲ]')


def main():
    book, rnd = ROOT / sys.argv[1], sys.argv[2]
    T = book / 'processed/translations'
    f = [x for x in T.glob('translations_*.json') if 'before' not in x.name]
    assert len(f) == 1, f
    data = json.loads(f[0].read_text())
    idx = {t['row_id']: t for t in data}
    rep = {'book': book.name, 'out_files': 0, 'no_output': [], 'bad_json': [], 'unknown': [], 'missing': [], 'blocked': [],
           'unchanged': 0, 'not_corrected': 0, 'already': 0, 'merged': 0, 'surname_changed': 0, 'surname_sure': 0}
    for ch in sorted((T / rnd).glob('chunk_*.json')):
        of = T / rnd / ch.name.replace('chunk_', 'out_')
        if not of.exists():
            rep['no_output'].append(ch.name); continue
        try:
            res = {r['row_id']: r for r in json.loads(of.read_text())}
        except Exception:
            rep['bad_json'].append(of.name); continue
        rep['out_files'] += 1
        want = [e['row_id'] for e in json.loads(ch.read_text())]
        rep['unknown'] += [f'{of.name}:{r}' for r in res if r not in want]
        for rid in want:
            r, t = res.get(rid), idx.get(rid)
            if r is None or t is None:
                rep['missing'].append(f'{of.name}:{rid}'); continue
            if (t.get('page_revision') or {}).get('round') == rnd:
                rep['already'] += 1; continue
            ch_notes = r.get('changes') or []
            if isinstance(ch_notes, str): ch_notes = [ch_notes]
            if any(str(c).startswith('NOT CORRECTED') for c in ch_notes):
                rep['not_corrected'] += 1; continue
            if not r.get('changed'):
                rep['unchanged'] += 1; continue
            if any(not isinstance(r.get(k), str) or CYR.search(r[k]) or (k.endswith('_pl') and LTL.search(r[k])) for k in SENT) \
                    or CYR.search(str(r.get('surname_pl', ''))) or CYR.search(str(r.get('child_pl', ''))):
                rep['blocked'].append(f'{of.name}:{rid}'); continue
            before = {k: t.get(k) for k in FIELDS if k in r and t.get(k) != r[k]}
            if not before:
                rep['unchanged'] += 1; continue
            for k in FIELDS:
                if k in r: t[k] = r[k]
            t['page_revision'] = {'round': rnd, 'file': of.name, 'by': 'Claude Opus, from a single reader\'s transcription of the page',
                                  'surname_page': r.get('surname_page', ''), 'surname_sure': bool(r.get('surname_sure')),
                                  'changes': ch_notes, 'before': before}
            rep['merged'] += 1
            if 'surname_pl' in before:
                rep['surname_changed'] += 1
                rep['surname_sure'] += bool(r.get('surname_sure'))
    if '--write' in sys.argv:
        bak = f[0].with_name(f[0].stem + f'.before_pagefix-{rnd}.json')
        if not bak.exists(): shutil.copy(f[0], bak)
        f[0].write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    print(json.dumps({k: (v if not isinstance(v, list) or len(v) <= 10 else v[:10] + [f'... {len(v)}']) for k, v in rep.items()}, ensure_ascii=False))


if __name__ == '__main__':
    main()
