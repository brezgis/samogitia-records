"""Set up a re-laid copy of a book from a layout_register.py run, beside the original.

Usage: python3 -I pipeline/relay_book.py data/<book> LAYOUT_DIR STORE_DIR
Row numbers change with a new layout, and the original's line crops are training labels, so nothing is
written into the original: STORE_DIR/<book>-relaid gets the new layout and a link to the original pages, and
data/<book>-relaid links to it. The register finds the text cells only; the narrow columns left of them and
the signature column are placed at the printed form's fixed distances (NARROW, px at this book's scale) so
that the reading page can place its column headings (`cols_from_form`).
"""
import json, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NARROW = {'kantauciai-1825-1-23': ([-332, -230, -120, -63], 151), 'rietavas-1828-1-12': ([-272, -175, -98, -50], 130)}


def main():
    book, lay, store = ROOT / sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
    new = store / f'{book.name}-relaid'; link = ROOT / 'data' / new.name
    for d in ('layout', 'training', 'processed'):
        (new / d).mkdir(parents=True, exist_ok=True)
    if not link.exists(): link.symlink_to(new)
    if not (new / 'pages').exists(): (new / 'pages').symlink_to(book / 'pages')
    for f in ('record.json', 'page_urls.txt'):
        if (book / f).exists(): shutil.copy(book / f, new / f)
    n = 0
    for f in sorted(lay.glob('[0-9]*.json')):
        d = json.loads(f.read_text())
        for p in d['pages']:
            t = p.get('text_cols') or []
            if book.name in NARROW and len(t) == 4:
                left, right = NARROW[book.name]
                p['cols'] = [t[0] + x for x in left] + t + [t[3] + right]; p['cols_from_form'] = True
            n += len(p.get('rows') or [])
        (new / 'layout' / f.name).write_text(json.dumps(d, indent=1))
    print(json.dumps({'book': new.name, 'rows': n}))


if __name__ == '__main__':
    main()
