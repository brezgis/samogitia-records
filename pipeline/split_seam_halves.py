"""Two-page register forms: on a scan whose two pages come from different openings (leaves missing
between them), cut each row into two half-entries.

Usage: SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/split_seam_halves.py MODEL TRANSLATIONS [--write]

In a book whose entries span the opening (form.json "spread": Salantai 1517/1/1), the left page holds
the margin columns and the baptism, the right page the parents and godparents. On the scans listed
in processed/seam_scans.json the two pages are not one opening, so a row there reads as one entry
made of two: a baptism, and the parents and godparents of a different child. This script leaves the
row its baptism (`half`: "left", it keeps the margin reading, which is on the same page) and makes
a second record "<row>r" with the parents and godparents (`half`: "right", `half_of`: the row). Rows
that already hold one page only are marked the same way and not cut. The translations file is cut
the same way, column by column (the columns of a seam row were translated separately already), and
`names` lines go to the half whose text uses them. site/book/build_book.py places a half-entry on
its own page only. Nothing is re-read or re-translated.
"""
import csv
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from split_translations import own_names  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / os.environ.get('SAMOGITIA_BOOK', 'data/salantai-1517-1-1')
NOTE = {'left': {'en': 'Left-hand page only: the facing page of this scan is from another opening (leaves are missing here), '
                       'so this baptism has no parents or godparents in the scans.',
                 'lt': 'Tik kairysis puslapis: šios skaitmeninės kopijos dešinysis puslapis yra iš kito atvarto (čia trūksta lapų), '
                       'todėl šio krikšto tėvų ir krikštatėvių kopijose nėra.'},
        'right': {'en': 'Right-hand page only: the facing page of this scan is from another opening (leaves are missing here), '
                        'so these parents and godparents have no baptism entry in the scans.',
                  'lt': 'Tik dešinysis puslapis: šios skaitmeninės kopijos kairysis puslapis yra iš kito atvarto (čia trūksta lapų), '
                        'todėl šių tėvų ir krikštatėvių krikšto įrašo kopijose nėra.'}}


def main():
    model, tname, write = sys.argv[1], sys.argv[2], '--write' in sys.argv
    P = BOOK / 'processed'
    seams = set(json.loads((P / 'seam_scans.json').read_text())['scans'])
    side = json.loads((P / 'side_columns.json').read_text())
    tp = P / 'translations' / tname
    tr_list = json.loads(tp.read_text())
    tr = {e['row_id']: e for e in tr_list}
    cut, marked, new_tr = [], [], {}
    files = sorted(P.glob(f'year_draft_*_{model}.json'))
    for f in files:
        d = json.loads(f.read_text())
        out = []
        for e in d['entries']:
            out.append(e)
            if e['scan'] not in seams or e.get('half') or (side.get(e['row_id']) or {}).get('not_an_entry'):
                continue
            has_l = bool((e.get('baptism') or '').strip())
            has_r = bool((e.get('parents') or '').strip() or (e.get('godparents') or '').strip())
            if has_l != has_r:
                e['half'] = 'left' if has_l else 'right'
                marked.append(e['row_id'])
                continue
            if not has_l:
                continue
            rid = e['row_id'] + 'r'
            right = {**e, 'row_id': rid, 'baptism': '', 'half': 'right', 'half_of': e['row_id'], 'heading': None,
                     'heading_month': None, 'expected_entry_no': None, 'boundary_warning': None}
            e.update({'parents': '', 'godparents': '', 'half': 'left'})
            out.append(right)
            cut.append(e['row_id'])
            t = tr.get(e['row_id'])
            if t:
                langs = [k[len('baptism_'):] for k in t if k.startswith('baptism_')]
                lt = {**t}
                rt = {**t, 'row_id': rid}
                for l in langs:
                    rt['baptism_' + l] = ''
                    lt['parents_' + l] = lt['godparents_' + l] = ''
                names = t.get('names') or []
                ln = own_names(names, [lt.get('baptism_' + l) or '' for l in langs])
                rn = own_names(names, [rt.get(c + '_' + l) or '' for l in langs for c in ('parents', 'godparents')])
                rest = [n for n in names if n not in ln and n not in rn]      # e.g. the margin surname line
                lt['names'], rt['names'] = ln + rest, rn
                for rec, h in ((lt, 'left'), (rt, 'right')):
                    for key, lang in (('issues', 'en'), ('issues_lt', 'lt')):
                        rec[key] = (NOTE[h][lang] + ' ' + (t.get(key) or '')).strip()
                    rec['half'] = h
                    rec['half_note'] = f"cut on 2026-11-20 from the translation of row {e['row_id']}, column by column"
                    if 'source_text' in rec:
                        src = e if h == 'left' else right
                        rec['source_text'] = {c: src.get(c) or '' for c in ('baptism', 'parents', 'godparents')}
                new_tr[e['row_id']], new_tr[rid] = lt, rt
        d['entries'] = out
        if write:
            f.write_text(json.dumps(d, ensure_ascii=False, indent=1))
            keys = []
            for e in out:
                keys += [k for k in e if k not in keys and k != 'image']
            with open(f.with_suffix('.csv'), 'w', newline='') as fh:
                w = csv.DictWriter(fh, fieldnames=keys + ['image'])
                w.writeheader()
                w.writerows(out)
    if write and new_tr:
        backup = tp.with_name(tp.stem + '.before_halves.json')
        if not backup.exists():
            backup.write_text(tp.read_text())
        seq = []
        for t in tr_list:
            seq.append(new_tr.get(t['row_id'], t))
            if t['row_id'] + 'r' in new_tr:
                seq.append(new_tr[t['row_id'] + 'r'])
        tp.write_text(json.dumps(seq, ensure_ascii=False, indent=1))
    print(json.dumps({'book': BOOK.name, 'seam_scans': sorted(seams), 'rows_cut_in_two': len(cut), 'rows_marked_as_one_half': marked,
                      'translations_cut': len(new_tr) // 2, 'written': write}))


if __name__ == '__main__':
    main()
