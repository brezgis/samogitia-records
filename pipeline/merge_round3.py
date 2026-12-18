"""Merge a three-language round (EN + LT + PL in one pass) into one translations file.

Usage: python3 -I pipeline/merge_round3.py data/<book> ROUND_NAME MODEL OUT_NAME [--write]
Reads processed/translations/ROUND_NAME/chunk_NNN.json and out_NNN.json; writes
processed/translations/OUT_NAME: one record per chunk entry that has an output, in chunk order,
with source_text (the draft the translator read), translated_by and pl_translated_by, and copies the
chunk inputs to processed/translations/sources/. Reports chunks without output, missing or unknown
row ids, unparsable files, and translated sentences holding Cyrillic (or Lithuanian letters in the
Polish). Entries missing from an output are reported, not invented.
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CYR, LTL = re.compile('[Ѐ-ӿ]'), re.compile('[čšžėūįųČŠŽĖŪĮŲ]')
SENT = [f'{c}_{l}' for l in ('en', 'lt', 'pl') for c in ('baptism', 'parents', 'godparents')]


def main():
    book, rnd, model, out_name = ROOT / sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    T = book / 'processed/translations'
    rd = T / rnd
    rep = {'book': book.name, 'chunks': 0, 'no_output': [], 'bad_json': [], 'missing': [], 'unknown': [], 'cyrillic': [], 'lt_letters_in_pl': [], 'no_polish': [], 'entries': 0}
    out = []
    for ch in sorted(rd.glob('chunk_*.json')):
        rep['chunks'] += 1
        src = json.loads(ch.read_text())
        of = rd / ch.name.replace('chunk_', 'out_')
        if not of.exists():
            rep['no_output'].append(ch.name); continue
        try:
            res = json.loads(of.read_text())
            idx = {r['row_id']: r for r in res}
        except Exception:
            rep['bad_json'].append(of.name); continue
        want = {e['row_id'] for e in src}
        rep['unknown'] += [f'{of.name}:{r}' for r in idx if r not in want]
        for e in src:
            r = idx.get(e['row_id'])
            if r is None:
                rep['missing'].append(f"{of.name}:{e['row_id']}"); continue
            for k in SENT:
                v = r.get(k)
                if not isinstance(v, str):
                    if k.endswith('_pl'): rep['no_polish'].append(e['row_id'])
                    r[k] = '' if v is None else str(v)
                elif CYR.search(v): rep['cyrillic'].append(f"{e['row_id']}:{k}")
                elif k.endswith('_pl') and LTL.search(v): rep['lt_letters_in_pl'].append(f"{e['row_id']}:{k}")
            out.append({**r, 'source_text': {k: e[k] for k in ('baptism', 'parents', 'godparents')},
                        'translated_by': f'Claude Opus ({rnd} {of.name}), from the {model} draft, docs/LT_GLOSSARY.md',
                        'pl_translated_by': 'Claude Opus (same pass), docs/PL_GLOSSARY.md'})
    rep['entries'] = len(out)
    rep['no_polish'] = sorted(set(rep['no_polish']))
    if '--write' in sys.argv:
        (T / out_name).write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
        (T / 'sources').mkdir(exist_ok=True)
        for ch in rd.glob('chunk_*.json'):
            shutil.copy(ch, T / 'sources' / f'{rnd}_{ch.name}')
    print(json.dumps({k: (v if not isinstance(v, list) or len(v) <= 12 else v[:12] + [f'... {len(v)} in all']) for k, v in rep.items()}, ensure_ascii=False))


if __name__ == '__main__':
    main()
