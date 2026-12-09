"""Split draft records that hold two or more register entries, after assembly, without re-assembling.

Usage: SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/split_entries.py <model> [--write]
           [--decisions FILE] [--report FILE]

assemble_drafts.py leaves some records with several entries in them (an entry start it did not
recognise, e.g. "Тылсяча Восемготъ"). Every other file of a published book is keyed by row_id
(translations, margin readings, tagger spans), so the drafts are not re-assembled: this script works
on the committed year_draft_<year>_<model>.json files.

For each record it finds the record's own lines again (the lines of its page side whose joined text
is exactly the record's text, column by column), looks for entry openings among the baptism lines
after the first ("Тысяча восемьсотъ" read loosely: the first word within two letters of "тысяча",
or the second line's "восемьсотъ" under a garbled first), and cuts the three columns there: the
parents and godparents columns at their own opening line nearest the baptism opening (within NEAR
px), else at the baptism opening's height.

The first part keeps the row_id. Each further part becomes a pseudo-row with the next free letter
of its layout row ("0017_L2b" split in two gives "0017_L2b" and "0017_L2c" if that is free),
`split_from` the layout row, `focal_y[0]` 8 px above its opening line (what build_book.py's
derive_geometry() cuts at), and `split_of` the record it was cut from. The parts of each column
joined again give the original text; a record where they do not, or whose lines cannot be found,
is left alone and reported.

--decisions FILE: {"<row_id>": {"skip": true} | {"cuts": [y, ...]}} to leave a record whole (twins
entered as one entry with two openings do not occur in the baptism column, but a repeated year
formula inside one entry does) or to cut at given baptism line tops instead of the detected ones.
Without --write nothing is changed; the report (default: stdout summary only) lists every split.
"""
import csv
import json
import os
import re
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assemble_drafts import CELLS, baptism_finished, can_continue, is_column_start, is_entry_start, line_y, opens_with_year  # noqa: E402
from parse_entries import approx_find, lev  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / os.environ.get('SAMOGITIA_BOOK', 'data/plunge-1886-1890')
MIN_LINES = 5  # baptism lines an opening needs under it to count as an entry of its own
NEAR = 150     # px: a parents/godparents opening this near a baptism opening belongs to the same entry


def letters(t):
    return re.sub(r'[\W\d_]', '', (t or '').lower())


def loose_entry_start(text, nxt=''):
    """An entry opening the assembler's is_entry_start() may have missed."""
    if is_entry_start(text):
        return True
    words = (text or '').split()
    w = letters(words[0]) if words else ''
    if 5 <= len(w) <= 8 and lev(w.replace('и', 'ы'), 'тысяча') <= 2:
        return True
    # "... Восемсотъ" as the line's second word, or opening the next line under a short garbled first line
    rest = letters(' '.join(words[1:]))[:12]
    if 4 <= len(w) <= 9 and rest and approx_find(rest, 'восемсот', max_ratio=0.3) and lev(w[-3:], 'яча') <= 1:
        return True
    return False


def year_words(text):
    """The year formula without a readable "Тысяча": "восемьсотъ" / "девятьсотъ" near the start, or a
    decade word and "года" ("пять десятъ третяго года"). Only looked for under a finished baptism."""
    head = letters(text)
    if approx_find(head[:30], 'восемсот', max_ratio=0.3) or approx_find(head[:30], 'девятьсот', max_ratio=0.3):
        return True
    return bool((approx_find(head[:16], 'десятъ', max_ratio=0.25) or approx_find(head[:12], 'сорокъ', max_ratio=0.25)
                 or approx_find(head[:16], 'девяност', max_ratio=0.25)) and approx_find(head[:45], 'года', max_ratio=0.25))


def load_lines(book):
    """All line proposals of the book by id (the v2 file's boxes where there is one)."""
    props = {}
    for name in ('line_proposals.json', 'line_proposals_years.json', 'line_proposals_extra.json',
                 'line_proposals_v2.json', 'line_proposals_years_v2.json', 'line_proposals_extra_v2.json'):
        f = book / 'training' / name
        if f.exists():
            for p in json.loads(f.read_text()):
                props[p['id']] = p
    return props


def text_sources(book):
    ann = {a['id']: a['text'] for a in json.loads((book / 'training/annotations.json').read_text())
           if a.get('text') and a['status'] in ('image_checked', 'independently_checked')}
    rejected = {a['id'] for a in json.loads((book / 'training/annotations.json').read_text()) if a['status'] == 'rejected_crop'}
    runs = {}
    for d in sorted((book / 'training/predictions').iterdir()):
        if (d / 'predictions.json').exists() and (d / 'run.json').exists():
            runs[d.name] = d
    return ann, rejected, runs


def find_run(draft, runs):
    mp = (draft.get('model') or {})
    for name, d in runs.items():
        if json.loads((d / 'run.json').read_text()) == mp:
            return d
    return None


def norm(t):
    return re.sub(r'[\W_]', '', t or '')


def member_lines(rec, cell, side_lines, text_of):
    """The run of the page side's lines in `cell` that make up the record's text. Compared on letters
    and digits only: the drafts were joined by more than one version of join_lines()."""
    want = norm(rec.get(cell))
    if not want:
        return []
    L = [p for p in side_lines if norm(text_of(p))]
    texts = [norm(text_of(p)) for p in L]
    for i in range(len(L)):
        if not want.startswith(texts[i]):
            continue
        got = ''
        for j in range(i, len(L)):
            got += texts[j]
            if got == want:
                return L[i:j + 1]
            if not want.startswith(got):
                break
    return None


def cut_text(text, lines, starts, text_of):
    """`text` cut before the first letter of each line lines[k], k in starts: the pieces, in order."""
    offs, pos, k = [], 0, 0
    marks = {s: None for s in starts}
    for i, p in enumerate(lines + [None]):
        if i in marks:
            while pos < len(text) and not (text[pos].isalnum()):
                pos += 1
            marks[i] = pos
        if p is None:
            break
        for ch in norm(text_of(p)):
            while text[pos] != ch:
                pos += 1
            pos += 1
    cuts = [0] + [marks[s] if marks[s] is not None else len(text) for s in starts] + [len(text)]
    return [text[cuts[j]:cuts[j + 1]].strip() for j in range(len(cuts) - 1)]


def split_record(rec, lines, text_of, cuts=None):
    """Parts of one record: [(opening_line | None, {cell: [lines]})], or None if it holds one entry."""
    b = lines['baptism']
    tail = False
    if cuts is None:
        first = loose_entry_start(text_of(b[0])) if b else False
        # an opening is a line read as "Тысяча ...", or the first line of text under a baptism's closing
        # formula ("... со всѣми обрядами Таинства") when another "окрещенъ" follows it
        texts = [text_of(p) for p in b]
        def closes(k):       # "Альтаристомъ" resembles "таинств": the formula only counts after "окрещенъ"
            t = letters(texts[k])
            if not (approx_find(t, 'таинств', max_ratio=0.3) or approx_find(t, 'обрядами', max_ratio=0.3)):
                return False
            if approx_find(t, 'тарист', max_ratio=0.2) and not approx_find(t, 'обряд', max_ratio=0.25):
                return False
            if approx_find(t, 'таинств', max_ratio=0.15):
                return True
            before = letters(' '.join(texts[max(0, k - 9):k + 1]))
            return bool(approx_find(before, 'окрещен', max_ratio=0.25) or approx_find(before, 'именемъ', max_ratio=0.25)
                        or approx_find(t, 'обрядами', max_ratio=0.25))
        closing = [closes(k) for k in range(len(b))]
        for k in range(1, len(b)):          # short remnants of the formula under it ("ства.", "тва.-")
            if closing[k - 1] and not closing[k] and len(letters(texts[k])) <= 8 and not loose_entry_start(texts[k]):
                closing[k] = True
        opens = []
        for k in range(1, len(b)):
            if loose_entry_start(texts[k]) and not closing[k]:
                opens.append(k)
            elif closing[k - 1] and not closing[k] and len(letters(texts[k])) >= 3 \
                    and approx_find(letters(' '.join(texts[k:])), 'окрещен', max_ratio=0.25):
                opens.append(k)
        # an opening on the 2nd/3rd line under a first line that is itself an opening is the same entry's
        opens = [k for k in opens if k >= 3 or not first]
        # an opening with fewer than MIN_LINES lines under it is the head of the next entry (the row
        # boundary fell below its first lines) or a misreading: it stays where it is
        ends = opens[1:] + [len(b)]
        opens = [k for k, e in zip(opens, ends) if e - k >= MIN_LINES]
        if opens and not first and not opens_with_year(' '.join(text_of(p) for p in b[:opens[0]])):
            tail = True      # the lines before the first opening are the end of the entry above
    else:
        opens = [k for k in range(1, len(b)) if b[k]['bbox'][1] in cuts]
    if not opens:
        return None
    parts = [('tail' if tail else None, {c: [] for c in CELLS})] + [(b[k], {c: [] for c in CELLS}) for k in opens]
    bounds = [b[k] for k in opens]
    for c in CELLS:
        col = lines[c]
        if c == 'baptism':
            starts = opens
        else:
            starts = []
            col_open = [k for k in range(len(col)) if is_column_start(c, text_of(col[k]))]
            for o in bounds:
                near = [k for k in col_open if abs(line_y(col[k]) - line_y(o)) <= NEAR and k not in starts]
                if near:
                    k = min(near, key=lambda k: abs(line_y(col[k]) - line_y(o)))
                else:
                    k = next((k for k in range(len(col)) if line_y(col[k]) >= line_y(o) - 12), len(col))
                starts.append(k)
            starts = [max(s, starts[i - 1]) if i else s for i, s in enumerate(starts)]
        edges = [0] + list(starts) + [len(col)]
        pieces = cut_text(rec.get(c) or '', col, list(starts), text_of)
        for j in range(len(parts)):
            parts[j][1][c] = (col[edges[j]:edges[j + 1]], pieces[j])
    return parts


def main():
    model = sys.argv[1]
    write = '--write' in sys.argv
    opt = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
    decisions = json.loads(Path(opt('--decisions')).read_text()) if opt('--decisions') else {}
    P = BOOK / 'processed'
    props = load_lines(BOOK)
    ann, rejected, runs = text_sources(BOOK)
    by_side = defaultdict(lambda: defaultdict(list))
    for p in props.values():
        by_side[(p['scan'], p['row_id'].split('_')[1][0])][p['cell']].append(p)
    for cells in by_side.values():
        for c in cells:
            cells[c].sort(key=line_y)
    files = sorted(P.glob(f'year_draft_*_{model}.json')) or [P / f'year_draft_{model}.json']
    drafts = {f: json.loads(f.read_text()) for f in files}
    taken = {e['row_id'] for d in drafts.values() for e in d['entries']} | {p['row_id'] for p in props.values()}
    report = {'book': BOOK.name, 'model': model, 'splits': [], 'not_found': [], 'mismatch': [], 'skipped': [], 'tail_then_entry': [], 'tails_moved': []}
    n_rec = 0
    for f, d in drafts.items():
        run = find_run(d, runs)
        if run is None:
            sys.exit(f'{f.name}: no predictions run matches the draft\'s model record')
        preds = {p['id']: p['text'] for p in json.loads((run / 'predictions.json').read_text())}
        text_of = lambda p: '' if p['id'] in rejected else ann.get(p['id'], preds.get(p['id'], ''))
        out = []
        for rec in d['entries']:
            n_rec += 1
            out.append(rec)
            dec = decisions.get(rec['row_id'], {})
            if dec.get('skip'):
                report['skipped'].append(rec['row_id'])
                continue
            side = by_side[(rec['scan'], rec['page'])]
            lines = {c: member_lines(rec, c, side.get(c, []), text_of) for c in CELLS}
            if any(v is None for v in lines.values()):
                # only worth reporting if the text itself shows a second opening
                if len(re.findall(r'яча\s*[Вв]ос|[Тт]ыс\w*\s+[Вв]ос', rec.get('baptism') or '')) > 1:
                    report['not_found'].append(rec['row_id'])
                continue
            parts = split_record(rec, lines, text_of, dec.get('cuts'))
            if not parts:
                continue
            if any(' '.join(part[c][1] for _, part in parts).split() != (rec.get(c) or '').split()
                   and ''.join(part[c][1] for _, part in parts).replace(' ', '') != (rec.get(c) or '').replace(' ', '')
                   for c in CELLS):
                report['mismatch'].append(rec['row_id'])
                continue
            if parts[0][0] == 'tail':
                # the end of the entry above: moved onto that entry if it is on this page side and unfinished,
                # otherwise it stays at the head of this row's own entry
                tail_part = parts[0][1]
                prev = next((e for e in reversed(out[:-1]) if (e['scan'], e['page']) == (rec['scan'], rec['page'])), None)
                rest = parts[1:]
                if prev is not None and out[-2] is prev and can_continue(prev.get('baptism'), tail_part['baptism'][1]) \
                        and not dec.get('keep_tail'):
                    for c in CELLS:
                        if tail_part[c][1]:
                            prev[c] = (prev.get(c) or '').rstrip() + ' ' + tail_part[c][1] if prev.get(c) else tail_part[c][1]
                    prev['tail_from'] = rec['row_id']
                    prev['lines'] = prev.get('lines', 0) + sum(len(tail_part[c][0]) for c in CELLS)
                    prev['lines_model'] = prev.get('lines_model', 0) + sum(len(tail_part[c][0]) for c in CELLS)
                    rec['tail_to'] = prev['row_id']
                    # for the page geometry (site/book/build_book.py): where this row's own entry begins in each
                    # column, and the extent of the lines that went to the entry above
                    rec['own_from'] = {c: (rest[0][1][c][0][0]['bbox'][1] if rest[0][1][c][0] else None) for c in CELLS}
                    prev['tail_lines'] = {c: [min(p['bbox'][1] for p in tail_part[c][0]), max(p['bbox'][3] for p in tail_part[c][0])]
                                          for c in CELLS if tail_part[c][0]}
                    report['tails_moved'].append({'row': rec['row_id'], 'to': prev['row_id'],
                                                  **{c: tail_part[c][1] for c in CELLS}})
                    parts = [(None, rest[0][1])] + rest[1:]
                else:
                    report['tail_then_entry'].append(rec['row_id'])
                    merged = {c: (tail_part[c][0] + rest[0][1][c][0], (tail_part[c][1] + ' ' + rest[0][1][c][1]).strip())
                              for c in CELLS}
                    parts = [(None, merged)] + rest[1:]
                    if len(parts) == 1:
                        continue
            base = rec.get('split_from') or rec['row_id']
            new_ids = []
            item = {'row': rec['row_id'], 'file': f.name, 'tail_to': rec.get('tail_to'), 'parts': []}
            for j, (o, part) in enumerate(parts):
                texts = {c: part[c][1] for c in CELLS}
                n_lines = sum(len(part[c][0]) for c in CELLS)
                if j == 0:
                    new = rec
                    if len(parts) > 1:
                        rec['split_into'] = new_ids
                else:
                    for ch in 'bcdefghijk':
                        if base + ch not in taken:
                            break
                    rid = base + ch
                    taken.add(rid)
                    new_ids.append(rid)
                    new = {**rec, 'row_id': rid, 'split_from': base, 'split_of': rec['row_id'],
                           'focal_y': [o['bbox'][1] - 8, o['bbox'][1] + 1], 'heading': None, 'heading_month': None,
                           'boundary_snapped': None, 'continued_on': None}
                    for k in ('split_into', 'tail_to', 'tail_from', 'own_from', 'tail_lines'):
                        new.pop(k, None)
                    out.append(new)
                for c in CELLS:
                    new[c] = texts[c]
                new['lines'] = new['lines_model'] = n_lines
                if rec.get('lines_checked'):
                    new['lines_checked'] = sum(1 for c in CELLS for p in part[c][0] if p['id'] in ann)
                    new['lines_model'] = n_lines - new['lines_checked']
                new['boundary_warning'] = None
                item['parts'].append({'row': new['row_id'], 'y': o['bbox'][1] if o else None,
                                      'opening': text_of(o) if o else None, **{c: texts[c] for c in CELLS}})
            report['splits'].append(item)
        d['entries'] = out
    print(json.dumps({'records': n_rec, 'split': len(report['splits']),
                      'new_entries': sum(len(s['parts']) - 1 for s in report['splits']), 'split_only_by_tail': sum(len(s['parts']) == 1 for s in report['splits']),
                      'lines_not_found_with_second_opening': len(report['not_found']),
                      'mismatch': len(report['mismatch']), 'tail_then_entry_left': len(report['tail_then_entry']), 'tails_moved': len(report['tails_moved']), 'skipped': len(report['skipped'])}))
    if opt('--report'):
        Path(opt('--report')).write_text(json.dumps(report, ensure_ascii=False, indent=1))
    if write:
        for f, d in drafts.items():
            f.write_text(json.dumps(d, ensure_ascii=False, indent=1))
            keys = []
            for e in d['entries']:
                keys += [k for k in e if k not in keys and k != 'image']
            with open(f.with_suffix('.csv'), 'w', newline='') as fh:
                w = csv.DictWriter(fh, fieldnames=keys + ['image'])
                w.writeheader()
                w.writerows(d['entries'])


if __name__ == '__main__':
    main()
