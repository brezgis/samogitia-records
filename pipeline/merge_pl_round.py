"""Merge the Polish round's out_NNN.json files (processed/translations/round_pl/) into a translations file.

Usage: SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/merge_pl_round.py TRANSLATIONS.json [--write]
Sets baptism_pl, parents_pl, godparents_pl, issues_pl, child_pl, surname_pl, names_pl and
pl_translated_by for every returned entry whose row_id is in the file; nothing else is touched.
Reports chunks without output, entries missing, and sentences holding Cyrillic or Lithuanian letters.
"""
import json, os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / os.environ['SAMOGITIA_BOOK']
FIELDS = ('baptism_pl', 'parents_pl', 'godparents_pl', 'issues_pl', 'child_pl', 'surname_pl', 'names_pl')
BAD = re.compile('[Ѐ-ӿčšžėūįųČŠŽĖŪĮŲ]')


def main():
    path = BOOK / 'processed/translations' / sys.argv[1]
    data = json.loads(path.read_text())
    index = {t['row_id']: t for t in data}
    rd = BOOK / 'processed/translations/round_pl'
    rep = {'book': BOOK.name, 'chunks': 0, 'no_output': [], 'bad_json': [], 'missing': [], 'unknown': [], 'bad_letters': [], 'set': 0}
    for ch in sorted(rd.glob('chunk_*.json')):
        rep['chunks'] += 1
        want = [e['row_id'] for e in json.loads(ch.read_text())['entries']]
        out = rd / ch.name.replace('chunk_', 'out_')
        if not out.exists():
            rep['no_output'].append(ch.name)
            continue
        try:
            got = {x['row_id']: x for x in json.loads(out.read_text())}
        except Exception as err:
            rep['bad_json'].append(f'{out.name}: {err}')
            continue
        rep['unknown'] += [r for r in got if r not in want]
        for rid in want:
            x = got.get(rid)
            if not x or not any(x.get(k) for k in FIELDS[:3]):
                rep['missing'].append(rid)
                continue
            if any(BAD.search(x.get(k) or '') for k in FIELDS[:3]):
                rep['bad_letters'].append(rid)
            t = index[rid]
            for k in FIELDS:
                t[k] = x.get(k, [] if k == 'names_pl' else '')
            t['pl_translated_by'] = f'Claude Opus (round_pl {out.name}, 2026-12), docs/PL_GLOSSARY.md'
            rep['set'] += 1
    if '--write' in sys.argv:
        path.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    for k in ('missing', 'unknown', 'bad_letters'):
        rep[k + '_n'] = len(rep[k]); rep[k] = rep[k][:8]
    print(json.dumps(rep, ensure_ascii=False))


if __name__ == '__main__':
    main()
