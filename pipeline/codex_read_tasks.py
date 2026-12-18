"""Make reading tasks for Codex: one directory per register entry (row image + its line crops).

Usage: python3 -I pipeline/codex_read_tasks.py data/<book> OUT_ROOT QUEUE.txt [--rows FILE | --every N | --all]
                                               [--scans A-B] [--limit N]
For each chosen row of the book a directory OUT_ROOT/<book>/<row_id>/ is written with
  row.jpg      the whole row (processed/rows/<row_id>.jpg)
  lines/*.png  the line crops of the row (training/line_proposals_years_v2.json, else _v2)
  lines.json   [{id, cell, image}] in reading order
  TASK.md      the instructions (blind diplomatic reading, one text per line id)
and a line "DIR<TAB>readings.json" is appended to QUEUE.txt (for pipeline/codex_pool.py).
The directory holds copies and names no project path: the reader is not shown the recognizer's
draft, a translation or a label. Rows already in OUT_ROOT are left alone and not queued again.

--rows FILE   row ids, one per line          --every N   every Nth row of the book in page order
--all         every row                      --scans A-B only rows of these scans
Rows whose lines are all in the test split of training/annotations.json are never written
(test lines stay unseen by any reader whose output may become training data).
Collect the results with pipeline/codex_read_collect.py.
"""
import argparse
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORDER = {'baptism': 0, 'parents': 1, 'godparents': 2}

TASK = '''# Reading task: one baptism register entry

You are reading handwriting. `row.jpg` in this directory is the photograph of ONE entry (one row) of a Roman Catholic baptism register from Samogitia (Lithuania), written in Russian in pre-1918 spelling, 1850s-1900s. The row has three handwritten text columns (baptism, parents, godparents), sometimes with narrow number columns and a margin on the left.

`lines/` holds one small image per handwritten line of this row, cut from the same photograph, and `lines.json` lists them in reading order with their column (`cell`). Look at row.jpg first for context, then read every line image (open the images and look at them; do not use OCR software or any script to read them, and do not search the disk or the web for transcriptions). The crops were cut by a program: a crop may hold the end of the row above or the start of the row below; read the text line the crop is centred on.

Other readers work on other entries on this machine at the same time, and their files can carry the same names as yours. If you make enlarged or cropped copies of the images, save them only inside this directory (for example in `./work/`), never in /tmp or anywhere else, and open no image outside this directory.

For each line give the exact text visible in that line image (diplomatic transcription):
- Pre-1918 letters exactly as written: ъ, ѣ, і. Do not modernise, do not add a letter the clerk omitted, do not complete a word from the formula.
- Line-end hyphens as written (`-` or `=`), capitals and punctuation as written, superscripts inline (`12го`), single spaces.
- A whole stray glyph from a neighbouring column that is visible in the crop is transcribed; specks and flourishes are not.
- Where you are not sure of a letter or word, still give your best reading and set "sure" to false.
- If the image holds no text line (only rules or flourishes), give "" and sure false.

The usual formula, for orientation only (the clerk's wording varies; transcribe what is written, never what the formula predicts):
Baptism: "Тысяча восемьсотъ восемьдесятъ восьмаго года [month] [day] дня, въ [X]скомъ Р.К. Приходскомъ Костелѣ Викарнымъ Кс: [priest] окрещенъ младенецъ именемъ [NAME] со всѣми обрядами Таинства."
Parents: "Крестьянъ [township] волости [father] и [mother] изъ [maiden surname] [surname] законныхъ супруговъ сынъ/дочь родившійся/родившаяся 1888 года [month] [day] дня въ деревнѣ [village] сего Прихода."
Godparents: "Воспріемниками были [name surname] съ [name surname] [status]."

Also read the narrow columns and the margin at the left of the row in row.jpg, where the row has them: the entry number, the day of birth and the day of baptism (small numbers), and the family surname written sideways or small in the margin.

Write your result to `readings.json` in this directory: a JSON object
{"lines": [{"id": "...", "text": "...", "sure": true/false}, ...],   one per entry of lines.json, in the same order
 "side": {"entry_no": "", "birth_day": "", "baptism_day": "", "margin_surname": "", "sure": true/false},   "" for what the row does not show
 "note": "anything unusual: two entries in the row, a crop that cuts a line, a later annotation, damage; else empty"}
Check that the file parses and has every id. Then reply with one or two sentences on how legible the hand was.
'''


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('book')
    ap.add_argument('out_root')
    ap.add_argument('queue')
    ap.add_argument('--rows')
    ap.add_argument('--every', type=int)
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--scans')
    ap.add_argument('--limit', type=int)
    a = ap.parse_args()
    book = (ROOT / a.book).resolve()
    T = book / 'training'
    props = []
    for name in ('line_proposals_years_v2.json', 'line_proposals_v2.json'):
        if (T / name).exists():
            seen = {p['id'] for p in props}
            props += [p for p in json.loads((T / name).read_text()) if p['id'] not in seen]
    by_row = {}
    for p in props:
        by_row.setdefault(p['row_id'], []).append(p)
    test_rows = set()
    if (T / 'annotations.json').exists():
        split = {}
        for l in json.loads((T / 'annotations.json').read_text()):
            split.setdefault(l['row_id'], set()).add(l.get('split'))
        test_rows = {r for r, s in split.items() if 'test' in s}
    rows = sorted(r for r in by_row if (book / 'processed/rows' / f'{r}.jpg').exists())
    if a.scans:
        lo, hi = (int(x) for x in a.scans.split('-'))
        rows = [r for r in rows if lo <= int(r[:4]) <= hi]
    if a.rows:
        want = [x.strip() for x in Path(a.rows).read_text().split() if x.strip()]
        rows = [r for r in want if r in by_row and (book / 'processed/rows' / f'{r}.jpg').exists()]
    elif a.every:
        rows = rows[a.every // 2::a.every]
    elif not a.all:
        ap.error('one of --rows, --every, --all')
    out_root = Path(a.out_root) / book.name
    made = skipped = test = 0
    with open(a.queue, 'a') as q:
        for r in rows:
            if a.limit and made >= a.limit:
                break
            if r in test_rows:
                test += 1
                continue
            d = out_root / r
            if d.exists():
                skipped += 1
                continue
            L = sorted(by_row[r], key=lambda p: (ORDER.get(p['cell'], 9), [int(x) for x in re.findall(r'\d+', p['id'].split('_', 2)[-1])]))
            L = [p for p in L if (ROOT / p['image']).exists()]
            if not L:
                continue
            (d / 'lines').mkdir(parents=True)
            shutil.copy(book / 'processed/rows' / f'{r}.jpg', d / 'row.jpg')
            lst = []
            for p in L:
                src = ROOT / p['image']
                shutil.copy(src, d / 'lines' / src.name)
                lst.append({'id': p['id'], 'cell': p['cell'], 'image': 'lines/' + src.name})
            (d / 'lines.json').write_text(json.dumps(lst, indent=1))
            (d / 'TASK.md').write_text(TASK)
            q.write(f'{d}\treadings.json\n')
            made += 1
    print(json.dumps({'book': book.name, 'tasks_written': made, 'already_there': skipped, 'test_rows_left_out': test}))


if __name__ == '__main__':
    main()
