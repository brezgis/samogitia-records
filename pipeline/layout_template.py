"""Stage 1b: the book's own column template. Fill in the text-cell rules the layout missed.

Usage: SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/layout_template.py [--dry]

layout.py finds the ruled columns page by page; a faint printed rule is missed on many pages
(Rietavas 1828/1/12: the rule between the first two text columns on most sides), and
segment_lines.py then falls back to fixed page fractions. All pages of a book are the same
printed form at the same scale, so this script (1) lines up the rules of every left side, and
of every right side, by the shift on which most rules agree, (2) keeps the positions that most
sides share as that side's template, (3) takes the three text cells as the widest run of three
neighbouring template columns, and (4) writes for every side `text_cols`: the four rules that
bound the three text cells, each one the page's own detected rule where it has one within 25 px
of the template and the template's position otherwise (`text_cols_found` says how many were the
page's own). A side that agrees with the template on fewer than four rules gets no text_cols.
segment_lines.py uses text_cols when a side has them.
"""
import json
import os
import sys
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / os.environ.get('SAMOGITIA_BOOK', 'data/plunge-1886-1890')
TOL = 25


def best_shift(cols, ref):
    """The shift of `cols` onto `ref` on which most rules agree (within TOL), refined to the
    median offset of the agreeing rules, and that count."""
    best = (0, 0.0)
    for c in cols:
        for r in ref:
            s = r - c
            n = sum(1 for x in cols if min(abs(x + s - t) for t in ref) <= TOL)
            if n > best[0]:
                best = (n, s)
    n, s = best
    off = [min(ref, key=lambda t: abs(x + s - t)) - x for x in cols]
    off = [o for o in off if abs(o - s) <= TOL]
    return n, (median(off) if off else s)


def template(pages):
    """Rule positions shared by at least 40% of the lined-up sides, in the frame of a reference side."""
    sample = pages[::max(1, len(pages) // 40)]
    ref = max(sample, key=lambda c: sum(best_shift(o, c)[0] for o in sample))   # the side most others agree with
    for _ in range(3):
        pos, used = [], 0
        for cols in pages:
            n, s = best_shift(cols, ref)
            if n >= min(4, len(ref)):
                pos += [c + s for c in cols]; used += 1
        if not pos:
            return []
        lo = int(min(pos)) - 20
        hist = [0] * (int(max(pos)) - lo + 41)
        for x in pos:
            for d in range(-8, 9):
                hist[int(round(x)) - lo + d] += 1
        peaks = []
        for i in sorted(range(len(hist)), key=lambda i: -hist[i]):
            if hist[i] < 0.4 * used:
                break
            if all(abs(i - j) > 2 * TOL for j in peaks):
                peaks.append(i)
        ref = sorted(median([x for x in pos if abs(x - (i + lo)) <= 12]) for i in peaks)
    return ref


def text_run(tpl):
    spans = list(zip(tpl[:-1], tpl[1:]))
    runs = [spans[i:i + 3] for i in range(len(spans) - 2) if all(b - a >= 200 for a, b in spans[i:i + 3])]
    if not runs:
        return None
    r = max(runs, key=lambda r: r[2][1] - r[0][0])
    return [r[0][0], r[1][0], r[2][0], r[2][1]]


def main():
    dry = '--dry' in sys.argv
    files = sorted((BOOK / 'layout').glob('*.json'))
    lay = {f: json.loads(f.read_text()) for f in files}
    report = {'book': BOOK.name}
    sides, tpl, text = {}, {}, {}
    for side in 'LR':
        sides[side] = [(f, pg) for f, d in lay.items() for pg in d.get('pages', []) if pg.get('page') == side and pg.get('ok') and len(pg.get('cols', [])) >= 5]
        tpl[side] = template([sorted(pg['cols']) for _, pg in sides[side]]) if len(sides[side]) >= 10 else []
        text[side] = text_run(tpl[side]) if tpl[side] else None
    for side, other in ('LR', 'RL'):
        # Both pages are the same printed form. Where one side's template has no run of three text
        # cells because a rule is missed on most of its sides, the first two cells are one wide
        # column there: divide it in the proportion of the other side's first two cells.
        if tpl[side] and not text[side] and text[other]:
            w1, w2 = text[other][1] - text[other][0], text[other][2] - text[other][1]
            for a, b in zip(tpl[side][:-1], tpl[side][1:]):
                if abs((b - a) - (w1 + w2)) <= 0.04 * (w1 + w2):
                    tpl[side] = sorted(tpl[side] + [a + (b - a) * w1 / (w1 + w2)])
                    text[side] = text_run(tpl[side])
                    report[side + '_rule_from_other_side'] = round(a + (b - a) * w1 / (w1 + w2))
                    break
            else:
                # or the rule that ends the third cell is the missed one: two cells of the other
                # side's widths with nothing after them get the other side's third width
                w3, t = text[other][3] - text[other][2], tpl[side]
                for a, b, c in zip(t[:-2], t[1:-1], t[2:]):
                    if abs((b - a) - w1) <= 0.04 * w1 and abs((c - b) - w2) <= 0.04 * w2 and not any(c < x <= c + w3 + TOL for x in t):
                        tpl[side] = sorted(t + [c + w3])
                        text[side] = text_run(tpl[side])
                        report[side + '_rule_from_other_side'] = round(c + w3)
                        break
    for side in 'LR':
        if not tpl[side]:
            report[side] = 'too few sides'
            continue
        t4 = text[side]
        report[side] = {'sides': len(sides[side]), 'template': [round(x) for x in tpl[side]], 'text_cells': t4 and [round(b - a) for a, b in zip(t4[:-1], t4[1:])]}
        if not t4:
            continue
        done = own = 0
        for f, pg in sides[side]:
            cols = sorted(pg['cols'])
            n, s = best_shift(cols, tpl[side])
            if n < 4:
                pg.pop('text_cols', None)
                continue
            out, found = [], 0
            for t in t4:
                near = [c for c in cols if abs(c + s - t) <= TOL]
                if near:
                    out.append(int(min(near, key=lambda c: abs(c + s - t)))); found += 1
                else:
                    out.append(int(round(t - s)))
            pg['text_cols'], pg['text_cols_found'] = out, found
            done += 1; own += found == 4
        report[side].update(with_text_cols=done, all_four_detected=own)
    if not dry:
        for f, d in lay.items():
            f.write_text(json.dumps(d, indent=1))
    print(json.dumps(report))


if __name__ == '__main__':
    main()
