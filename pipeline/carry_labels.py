"""Carry a book's checked line labels over to a new cutting of its lines.

Usage: python3 -I pipeline/carry_labels.py data/<from> data/<to> NEW_PROPOSALS.json [--write]
Line ids change when rows or lines are cut again, and drafts take a label's text by id. Each label goes to the
new line that lies in the same place on the same page: same cell, letter bodies within 12 px of each other in
height, both ends of the crop within 25 px, top and bottom within 15 (a crop that
held two lines is not the line now cut from it). The label keeps the crop image it was read from (`image`, `bbox`,
`line`), so its text stays exactly what that image shows; `id_before` records the old id. A label without such a
line keeps its text for training under "<old id>_oldcut", which no draft line has.
<from> and <to> may be the same book. Without --write only the counts are printed.
"""
import collections, json, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def middle(r):
    line = r.get('line')
    return sum(line['core']) / 2 if line else (r['bbox'][1] + r['bbox'][3]) / 2


def carry(labels, lines):
    """New label records (ids of `lines` where one matches) and the count of each outcome."""
    at = collections.defaultdict(list)
    for r in lines:
        at[r['scan'], r['cell']].append(r)
    out, used, n = [], set(), collections.Counter()
    for a in sorted(labels, key=lambda a: a['status'] != 'image_checked'):      # checked labels choose first
        b = a['bbox']
        near = [r for r in at[a['scan'], a['cell']] if abs(middle(r) - middle(a)) <= 12
                and abs(r['bbox'][0] - b[0]) <= 25 and abs(r['bbox'][2] - b[2]) <= 25
                and abs(r['bbox'][1] - b[1]) <= 15 and abs(r['bbox'][3] - b[3]) <= 15 and r['id'] not in used]
        new = min(near, key=lambda r: abs(middle(r) - middle(a)), default=None)
        old = a.get('id_before', a['id'])
        if new:
            used.add(new['id'])
            assert new['split'] == a['split'], a['id']
            out.append({**a, 'id': new['id'], 'row_id': new['row_id'], 'id_before': old})
        else:
            out.append({**a, 'id': old + '_oldcut', 'id_before': old})
        n[a['status'], 'carried' if new else 'old cut'] += 1
    return sorted(out, key=lambda a: a['id']), n


def main():
    src, dst = ROOT / sys.argv[1], ROOT / sys.argv[2]
    labels = json.loads((src / 'training/annotations.json').read_text())
    out, n = carry(labels, json.loads(Path(sys.argv[3]).read_text()))
    assert len({a['id'] for a in out}) == len(out) == len(labels)
    print(dst.name, {' / '.join(k): v for k, v in sorted(n.items())})
    if '--write' in sys.argv:
        f = dst / 'training/annotations.json'
        if f.exists() and json.loads(f.read_text()):
            shutil.copy(f, f.with_name('annotations.before_recut.json'))
        f.write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
