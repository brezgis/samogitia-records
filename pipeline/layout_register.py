"""Stage 1, by registration: find the text columns and entry rows from the printed heading.

Usage: .venv/bin/python -I pipeline/layout_register.py data/<book> OUT_DIR [--scans 1-50 60] [--jobs 4] [--overlays]

Writes OUT_DIR/NNNN.json (never into the book). See the notes at the end of this docstring for the
schema. For forms where layout.py + layout_template.py pick wrong columns: page edges at the outer
margin look like rules, faint printed rules are missed, lines of writing look like row rules.

1. Heading. Every page carries the same printed heading. The heading block of the first two text
   cells of one reference page (REFS) is searched on every side by normalised correlation over small
   rotations and scales, then fitted with an affine transform. A side without the heading (cover,
   inserted sheet, blank) gets ok=false.
2. Columns. The heading fixes where the printed rules start. They are followed down the page in
   bands: first all rules together (one common drift), then each rule by itself close to that path.
   A rule that is invisible in a band stays on the common path.
3. Rows. The text area is straightened along the tracked rules, and a row rule counts only when
   it runs across the text cells as a continuous thin line. The heading is never a row; a stretch
   without writing is not a row; the last row ends below its last line of writing.

Schema: as layout.py, plus per page `text_cols` (four x at mid-table, as layout_template.py writes),
`text_cols_found` (rules supported by visible evidence), `heading_score`; and per row `text_cols`
(the same four x at the middle of that row: on tilted pages the rules drift by up to 100 px from top
to bottom, so prefer these).
"""
import argparse
import json
import sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
cv2.setNumThreads(1)

# One hand-checked reference heading per book: scan, side, the four rules of the three text cells and
# the narrow rules left of them (x at mid-heading), and the heading's top and bottom rule (y).
REFS = {
    'kantauciai-1825-1-23': {'scan': 20, 'side': 'L', 'text': (491, 1128, 1774, 2079), 'narrow': (371, 428), 'y': (392, 803)},
    'rietavas-1828-1-12': {'scan': 20, 'side': 'R', 'text': (2527, 3042, 3545, 3818), 'narrow': (2434, 2483), 'y': (280, 607)},
    'salantai-1517-1-15': {'scan': 60, 'side': 'R', 'text': (1703, 2205, 2638, 2856), 'narrow': (1663,), 'y': (183, 472)},
    'salantai-1517-1-5': {'scan': 60, 'side': 'R', 'text': (1752, 2195, 2645, 2855), 'narrow': (1673, 1711), 'y': (163, 447)},
}
S = 0.25            # scale of the heading search
MIN_HEADING = 0.55  # headings score 0.67-0.96, everything else below 0.45
MIN_START = -.2     # score from which a gap without a recognised rule is taken as the start of an entry
MAX_ENTRY = 2.2     # a stretch without rules taller than this many usual entries may be an index or a certificate
TALL_START = 0.0    # and is kept only if its guessed entry starts score this much on average
BAND = 60           # px, height of a band when following a rule


def shrink(gray):
    g = cv2.resize(gray, None, fx=S, fy=S, interpolation=cv2.INTER_AREA).astype(np.float32)
    return np.clip(cv2.GaussianBlur(g, (0, 0), 12) - g, 0, 60)


def load_ref(book):
    r = REFS[book.name]
    g = shrink(cv2.imread(str(book / f"pages/{r['scan']:04}.jpg"), 0))
    x0, x1 = int(r['text'][0] * S) + 3, int(r['text'][2] * S) - 3
    y0, y1 = int(r['y'][0] * S) + 3, int(r['y'][1] * S) - 3
    return {**r, 'img': g[y0:y1, x0:x1], 'org': (x0, y0)}


def find_heading(gray, side, ref, whole=False):
    """Affine 2x3 matrix from reference-page pixels to this page's pixels, and the match score."""
    H, W = gray.shape
    ox = 0 if side == 'L' or whole else max(0, W // 2 - 60)
    part = shrink(gray[:int(H * .45)] if whole else gray[:int(H * .45), :W // 2 + 60] if side == 'L' else gray[:int(H * .45), ox:])
    t = ref['img']
    h, w = t.shape
    if part.shape[0] < h or part.shape[1] < w:
        return None, 0.0
    best = (-1, None)
    for rot in np.arange(-4, 4.1, 1):
        for sc in (.94, .97, 1, 1.03, 1.06):
            M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, sc)
            m = cv2.matchTemplate(part, cv2.warpAffine(t, M, (w, h)), cv2.TM_CCOEFF_NORMED)
            _, v, _, loc = cv2.minMaxLoc(m)
            if v > best[0]:
                A = M.copy(); A[:, 2] += loc
                best = (v, A)
    score, A = best
    if score < MIN_HEADING:
        return None, float(score)
    try:
        cc, B = cv2.findTransformECC(t, part, A.astype(np.float32), cv2.MOTION_AFFINE,
                                     (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-4), None, 5)
        if np.abs(B - A)[:, 2].max() < 15 and np.abs(B - A)[:, :2].max() < .08:
            A, score = B, max(score, cc)
    except cv2.error:
        pass
    # reference px -> template px -> this side's shrunken px -> page px
    L = A[:, :2]
    off = A[:, 2] - L @ np.array(ref['org'], float)
    return np.hstack([L, (off / S + [ox, 0])[:, None]]), float(score)


def rule_evidence(gray, axis):
    """0..1 per pixel: darker than the paper on both sides, across a thin line. axis 1: vertical rules."""
    k = (1, 21) if axis == 1 else (21, 1)          # (width, height): smooth along the rule
    g = cv2.blur(gray, k).astype(np.float32)
    d = 7
    a, b = np.roll(g, d, axis=axis), np.roll(g, -d, axis=axis)
    return np.clip((np.minimum(a, b) - g) / 18, 0, 1)


def smooth(p, r=4):
    return np.convolve(p, np.ones(2 * r + 1) / (2 * r + 1), 'same')


def dp_path(E, step=5, smooth=.02, pull=0.0):
    """Best path through E (bands x offsets), moving at most `step` offsets per band."""
    n, m = E.shape
    pen = pull * np.abs(np.arange(m) - m // 2)
    C, back = E[0] - pen, []
    for i in range(1, n):
        opts = np.full((2 * step + 1, m), -1e9)
        for j, s in enumerate(range(-step, step + 1)):
            if s >= 0: opts[j, s:] = C[:m - s] - smooth * s
            else: opts[j, :s] = C[-s:] + smooth * s
        k = opts.argmax(0); back.append(np.arange(m) - (k - step))
        C = opts.max(0) + E[i] - pen
    p = [int(C.argmax())]
    for b in back[::-1]:
        p.append(int(b[p[-1]]))
    return np.array(p[::-1])


def follow_rules(gray, A, ref):
    """x of each text rule in bands down the page: (band centre ys, xs [4 x bands], support [4])."""
    H, W = gray.shape
    ev = rule_evidence(gray, 1)
    ym = sum(ref['y']) / 2
    pts = [A @ (x, ym, 1) for x in (*ref['text'], *ref['narrow'])]
    slope = -A[1, 0] / A[0, 0]                      # vertical rules of a page turned by the heading's angle
    slope = .5 * (slope + A[0, 1] / A[1, 1])
    y0 = int(np.mean([(A @ (x, ref['y'][0], 1))[1] for x in ref['text'][:3]]))
    ys = np.arange(max(y0, 0) + BAND // 2, H - BAND // 2, BAND)
    R = 70
    P = np.zeros((len(pts), len(ys), 2 * R + 1), np.float32)
    for k, (px, py) in enumerate(pts):
        for i, y in enumerate(ys):
            cx = px + slope * (y - py)
            for yy in range(y - BAND // 2, y + BAND // 2, 6):     # sheared sum along the expected slope
                c = int(round(cx + slope * (yy - y)))
                a, b = max(0, c - R), min(W, c + R + 1)
                if b - a > 5: P[k, i, a - c + R:b - c + R] += ev[yy, a:b] / (BAND // 6)
    soft = cv2.dilate(P.reshape(-1, 2 * R + 1), np.ones((1, 5), np.uint8)).reshape(P.shape)
    common = dp_path(soft.mean(0), step=5, smooth=.01, pull=.0005) - R
    xs, support = np.zeros((4, len(ys))), []
    for k in range(4):
        r = 22
        E = np.zeros((len(ys), 2 * r + 1), np.float32)
        for i, d in enumerate(common):
            a, b = max(-R, d - r), min(R, d + r)
            E[i, a - d + r:b - d + r + 1] = P[k, i, a + R:b + R + 1]
        own = dp_path(E, step=3, smooth=.03, pull=.003) - r
        px, py = pts[k]
        xs[k] = px + slope * (ys - py) + common + own
        support.append(float(np.mean(E[np.arange(len(ys)), own + r] > .3)))
    return ys, xs, support, slope


def gutter(gray):
    H, W = gray.shape
    a, b = int(W * .44), int(W * .56)
    p = cv2.GaussianBlur(gray[int(H * .2):int(H * .8), a:b].mean(0).astype(np.float32)[None], (0, 0), 4)[0]
    return a + int(p.argmin())


def straighten(gray, ys, xs, right, tilt):
    """The text area with the tracked rules made vertical and the heading level.
    Row index = page y at the middle of the text area."""
    H, W = gray.shape
    U = 1000
    y = np.arange(H, dtype=np.float32)
    lines = [np.interp(y, ys, x) for x in xs[:right + 1]]
    knots = np.linspace(0, U, right + 1) if right else None
    base = np.array([np.mean(x) for x in xs[:right + 1]])
    knots = (base - base[0]) / (base[-1] - base[0]) * U
    u = np.arange(U, dtype=np.float32)
    mid = (base[0] + base[-1]) / 2
    X0 = np.interp(u, knots, base)
    dy = tilt * (X0 - mid)
    my = (y[:, None] + dy[None, :]).astype(np.float32)
    L = np.stack(lines)                              # right+1 x H
    mx = np.zeros((H, U), np.float32)
    for j in range(right):
        s = (u >= knots[j]) & (u <= knots[j + 1])
        f = ((u[s] - knots[j]) / (knots[j + 1] - knots[j]))[None, :]
        mx[:, s] = L[j][:, None] * (1 - f) + L[j + 1][:, None] * f
    yi = np.clip(my, 0, H - 1)
    return cv2.remap(gray, mx, yi, cv2.INTER_LINEAR), mid


N_STRIPS = 20


def row_rules(flat, right, y_from, y_to):
    """Lines that run across the text cells: [(y at the middle, coverage 0..1, writing)], plus the ink
    of writing per page y. Each strip of the width says where it is crossed by a thin level line; a
    path through the strips may bend a little, as rules drawn by hand and pages near the binding do.
    `writing` is the ink of letters along the path relative to a full line of writing: a true row
    rule is crossed by little, a line of writing that passes for a rule has it on top of itself."""
    H, U = flat.shape
    w = U // N_STRIPS
    on = cv2.dilate((rule_evidence(flat, 0) > .28).astype(np.uint8), np.ones((3, 1), np.uint8))
    on = cv2.morphologyEx(on, cv2.MORPH_OPEN, np.ones((1, 45), np.uint8)).astype(np.float32)
    C = np.stack([on[:, i * w:(i + 1) * w].mean(1) for i in range(N_STRIPS)])        # strips x H
    C = cv2.dilate(C, np.ones((1, 3), np.uint8))
    C = np.clip((C - .5) / .45, 0, 1)                             # a strip counts when it is (nearly) crossed

    ink = letters(flat)
    use = N_STRIPS if right == 2 else 16                          # the first two text cells
    I = np.stack([smooth(ink[:, i * w:(i + 1) * w].sum(1).astype(np.float32)) for i in range(use)])
    total = I.sum(0)
    third = ink[:, use * w + 15:985].sum(1).astype(np.float32) / (1000 - use * w) if right == 3 else None
    full = float(np.percentile(total[y_from:max(y_to, y_from + 1)], 85)) + 1

    def sweep(order):                                             # best path ending at y in the last strip
        T = C[order[0]].copy(); back = []
        steps = range(-4, 5)
        for i in order[1:]:
            O = np.stack([np.roll(T, s) - .06 * abs(s) for s in steps])
            k = O.argmax(0); back.append(k - 4)
            T = O.max(0) + C[i]
        return T / N_STRIPS, back
    T, back = sweep(range(N_STRIPS))
    T[:max(0, y_from - 60)] = 0; T[y_to + 60:] = 0
    out = []
    while T.max() > .5:
        m = float(T.max()); y = e = int(T.argmax())
        while e + 1 < H and T[e + 1] == m: e += 1
        y = (y + e) // 2
        path = [y]
        for b in back[::-1]:
            path.append(int(np.clip(path[-1] - b[path[-1]], 0, H - 1)))
        path = np.array(path[::-1])
        ym = int(round(path.mean()))
        if y_from <= ym <= y_to:
            on_line = min(sum(I[i, min(H - 1, max(0, path[i] + o))] for i in range(use)) for o in range(-6, 7))
            out.append((ym, m, float(on_line / full)))
        T[max(0, y - 40):y + 41] = 0
    return sorted(out), total, full, third


def letters(img):
    """Ink of letters: the adaptive threshold with long level and upright strokes taken out."""
    ink = (cv2.adaptiveThreshold(cv2.GaussianBlur(img, (3, 3), 0), 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 41, 12) > 0).astype(np.uint8)
    rules = cv2.morphologyEx(cv2.dilate(ink, np.ones((3, 1), np.uint8)), cv2.MORPH_OPEN, np.ones((1, 80), np.uint8))
    rules |= cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((70, 1), np.uint8))
    ink[cv2.dilate(rules, np.ones((5, 5), np.uint8)) > 0] = 0
    return ink


def date_ink(gray, ys, xs, width, gut, side, tilt, mid):
    """Ink per page y in the number/date columns, just left of the first text cell. An entry writes
    there on its first line only, so this shows where entries begin when no rule is drawn."""
    H, W = gray.shape
    y = np.arange(H, dtype=np.float32)
    x0 = np.interp(y, ys, xs[0])
    n = int(width)
    if side == 'R': n = int(min(n, max(0, np.median(x0) - gut - 8)))
    if n < 20: return None
    off = np.arange(-n, -6, dtype=np.float32)
    mx = (x0[:, None] + off[None]).astype(np.float32)
    my = np.clip(y[:, None] + tilt * (mx - mid), 0, H - 1).astype(np.float32)
    return smooth(letters(cv2.remap(gray, mx, my, cv2.INTER_LINEAR)).sum(1).astype(np.float32), 6)


def analyse_side(gray, side, ref, whole=False):
    """Everything measured on one side; the choice of rows is made in choose_rows, once the whole
    book's usual entry height is known."""
    H, W = gray.shape
    A, score = find_heading(gray, side, ref, whole)
    if A is None:
        return {'page': side, 'ok': False, 'heading_score': round(score, 3)}
    ys, xs, support, _ = follow_rules(gray, A, ref)
    G = gutter(gray)
    if whole: G = 0
    elif side == 'L': xs = np.minimum(xs, G)
    else: xs = np.maximum(xs, G)
    xs = np.clip(xs, 0, W - 1)
    right = 3 if np.mean(xs[3] - xs[2]) > 60 else 2
    tilt = float(A[1, 0] / A[0, 0])
    flat, mid = straighten(gray, ys, xs, right, tilt)
    xm = (ref['text'][0] + ref['text'][2]) / 2
    top, head = [float((A @ (xm, y, 1))[1]) for y in ref['y']]
    shift = tilt * (mid - float((A @ (xm, ref['y'][1], 1))[0]))
    page = cv2.morphologyEx((cv2.resize(gray, None, fx=.25, fy=.25) > 90).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    lo, hi = int(xs[0].mean() / 4), int(xs[2].mean() / 4)
    on = np.where(page[:, lo:hi].mean(1) > .7)[0]
    end = int(on[-1] * 4) if len(on) else H
    cand, ink, full, third = row_rules(flat, right, int(head + shift) + 100, end - 30)
    return {'page': side, 'ok': True, 'heading_score': round(score, 3), 'top': top + shift, 'head': head + shift,
            'tilt': tilt, 'mid': float(mid), 'ys': ys, 'xs': xs, 'support': support, 'cand': cand, 'ink': ink,
            'dates': date_ink(gray, ys, xs, (ref['text'][0] - min(ref['narrow'])) * A[0, 0], G, side, tilt, mid), 'full': full, 'third': third,
            'page_end': end, 'right': right, 'gutter': G}


def strong(c):
    return (c[1] >= .8 and c[2] < .3) or (c[1] >= .97 and c[2] < .6)


def usual_height(sides):
    gaps = []
    for s in sides:
        if s['ok']:
            ys = [s['head']] + [c[0] for c in s['cand'] if strong(c)]
            gaps += [d for d in np.diff(ys) if d > 200]
    return float(np.median(gaps)) if gaps else 600.0


def entry_start(s, a, b, med):
    """Where a new entry begins inside a..b although no rule was recognised there: (y, score). Looks at
    the gaps between lines for one with writing in the date columns just below and not above, a short
    line above, clear paper, and any partial rule. Tried on true rules hidden from it, it puts the
    cut in the right gap in 94% (Rietavas 12), 83% and 87% (Salantai 15, 5) of the cases."""
    D, ink = s['dates'], smooth(s['ink'], 6)
    lo, hi = int(a + .5 * med), int(b - .4 * med)
    if hi - lo < 30: return None
    seg = ink[lo:hi]
    ys = [i + lo for i in range(12, len(seg) - 12) if seg[i] == seg[i - 12:i + 13].min()]
    full = np.percentile(D[int(s['head']):s['page_end']], 95) + 1 if D is not None else 1
    best = None
    for y in ys:
        below = min(1, D[y + 8:y + 75].max() / full) if D is not None else .5
        above = min(1, D[y - 70:y - 8].max() / full) if D is not None else .5
        q = below - .5 * above - min(1, ink[y - 55:y].max() / s['full']) - min(1, ink[y] / s['full'])
        q += max([.8 * (c[1] - c[2]) for c in s['cand'] if abs(c[0] - y) < 25] + [0])
        if best is None or q > best[1]: best = (y, float(q))
    return best


def choose_rows(s, med):
    """Entry rows, stretches dropped (empty, or an index / certificate), and guessed starts."""
    cand, ink, full = s['cand'], s['ink'], s['full']
    busy = ink > .15 * full
    head = int(round(s['head']))
    clear = [c for c in cand if strong(c)]
    i = 1
    while i < len(clear):                           # two rules a line apart: one is a line of writing taken for a
        if clear[i][0] - clear[i - 1][0] < 110:     # rule, or the clerk's double stroke; keep the better one
            u, v = clear[i - 1], clear[i]
            clear.remove(v if u[1] - u[2] > v[1] - v[2] + .03 else u)
        else:
            i += 1
    cuts = [head] + [c[0] for c in clear]
    weak = [c for c in cand if not strong(c) and (c[2] < .3 or (c[1] >= .8 and c[2] < .5))]

    def foot(a):                                    # last line of writing below `a`, stopping at a wide gap
        last = None
        for y in np.where(busy[a + 12:s['page_end'] - 25])[0] + a + 12:
            if y - (last or a) > 190: break
            last = int(y)
        return last

    end = foot(cuts[-1])
    bounds = list(zip(cuts[:-1], cuts[1:]))
    if end: bounds.append((cuts[-1], min(end + 18, s['page_end'])))

    def godparents(a, b):
        """Writing in the third cell relative to the first two: 0.58-0.95 in entries, less in an index."""
        if s['third'] is None: return None
        return float(s['third'][a + 15:b - 10].mean() / (ink[a + 15:b - 10].mean() / 780 + 1e-6))

    def split(a, b):
        """Divide an overlong stretch at a weaker rule, or else where an entry seems to start."""
        if b - a <= 1.45 * med: return [], []
        opts = [c for c in weak if c[0] - a > .55 * med and b - c[0] > .4 * med]
        if opts:
            y, q = max(opts, key=lambda c: c[1] - c[2])[0], None
        else:
            new = entry_start(s, a, b, med) if b - a > 1.5 * med else None
            if not new or new[1] <= (MIN_START if b - a < 1.8 * med else MIN_START - .25): return [], []
            y, q = new
        (y1, q1), (y2, q2) = split(a, y), split(y, b)
        return y1 + [y] + y2, q1 + [q] + q2

    rows, dropped, guessed = [], [], []
    for a, b in bounds:
        ys, qs = split(a, b)
        parts = list(zip([a] + ys, ys + [b]))
        blind = [q for q in qs if q is not None]
        if b - a > MAX_ENTRY * med:
            # so long without a clear rule: entries only if it falls into parts of the usual height
            # at starts that are well marked; else an index, a certificate or a pasted sheet
            regular = all(y - x <= 1.7 * med for x, y in parts) and (not blind or np.mean(blind) >= TALL_START)
            g = godparents(a, b)
            # (or a few entries whose rules are hard to see, on a side with other entries)
            few = len(bounds) > 1 and (g is None or (b - a < 3.0 * med and g > .48) or (b - a < 3.6 * med and g > .62))
            if (g is not None and g < .4) or not (regular or few):
                dropped.append([a, b]); continue
        for x, y in parts:
            n = int(busy[x + 12:y - 8].sum())
            (rows if n >= 110 and y - x >= 150 else dropped).append([x, y])
        guessed += [y for y, q in zip(ys, qs) if q is not None]
    return rows, dropped, guessed


def book_scale(sides):
    """The usual entry height. Also keeps a nearly blank side from counting show-through as writing."""
    fulls = [s['full'] for s in sides if s['ok']]
    floor = .6 * float(np.median(fulls)) if fulls else 0
    for s in sides:
        if s['ok']: s['full'] = max(s['full'], floor)
    return usual_height(sides)


def finish(s, med):
    """The page record in the layout schema."""
    if not s['ok']:
        return {k: s[k] for k in ('page', 'ok', 'heading_score')}
    rows, dropped, guessed = choose_rows(s, med)

    def at(y): return [int(round(np.interp(y, s['ys'], x))) for x in s['xs']]
    out = []
    for a, b in rows:
        out.append({'y0': int(a), 'y1': int(b), 'suspect': bool(b - a > 1.6 * med or b - a < .5 * med), 'text_cols': at((a + b) / 2),
                    **({'start_guessed': True} if a in guessed else {})})
    y0, y1 = (out[0]['y0'], out[-1]['y1']) if out else (int(s['head']), s['page_end'])
    tc = at((y0 + y1) / 2)
    return {'page': s['page'], 'ok': True, 'heading_score': s['heading_score'], 'x0': tc[0], 'x1': tc[3],
            'top': int(s['top']), 'bottom': int(y1), 'header_end': int(s['head']), 'tilt': round(s['tilt'], 4),
            'cols': tc, 'hlines': sorted({int(s['top']), int(s['head']), *[r['y0'] for r in out], *[r['y1'] for r in out]}),
            'rows': out, 'dropped': dropped, 'text_cols': tc,
            'text_cols_found': int(sum(v >= .5 for v in s['support'])), 'support': [round(v, 2) for v in s['support']]}


def measure(job):
    book, n, ref = job
    gray = cv2.imread(str(book / f'pages/{n:04}.jpg'), 0)
    if gray.shape[1] < gray.shape[0]:              # one page scanned by itself, not a spread: it is given as page R
        return n, gray.shape, [{'page': 'L', 'ok': False, 'heading_score': 0.0}, analyse_side(gray, 'R', ref, whole=True)]
    return n, gray.shape, [analyse_side(gray, side, ref) for side in 'LR']


def overlay(book, rec, path):
    img = cv2.imread(str(book / f"pages/{rec['scan']:04}.jpg"))
    for p in rec['pages']:
        for i, r in enumerate(p.get('rows', []), 1):
            t = r['text_cols']
            for x in t: cv2.line(img, (x, r['y0']), (x, r['y1']), (0, 170, 0), 7)
            cv2.rectangle(img, (t[0], r['y0']), (t[3], r['y1']), (0, 0, 255), 5)
            cv2.putText(img, f"{p['page']}{i}" + ('?' if r.get('start_guessed') else ''), (t[0] + 10, r['y0'] + 90), 0, 3, (0, 0, 255), 8)
    f = 1500 / img.shape[1]
    cv2.imwrite(str(path), cv2.resize(img, None, fx=f, fy=f, interpolation=cv2.INTER_AREA))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('book', type=Path)
    ap.add_argument('out', type=Path)
    ap.add_argument('--scans', nargs='+', help='write only these (the whole book is still measured, for its usual entry height)')
    ap.add_argument('--jobs', type=int, default=4)
    ap.add_argument('--overlays', action='store_true', help='also write OUT_DIR/overlays/NNNN.jpg')
    args = ap.parse_args()
    book = args.book.resolve()
    if book.name not in REFS:
        sys.exit(f'{book.name}: no reference heading; add one to REFS')
    if args.out.resolve().is_relative_to(ROOT / 'data'):
        sys.exit('refusing to write under data/')
    args.out.mkdir(parents=True, exist_ok=True)
    ref = load_ref(book)
    scans = sorted(int(p.stem) for p in (book / 'pages').glob('*.jpg'))
    with Pool(args.jobs) as pool:
        found = pool.map(measure, [(book, n, ref) for n in scans], 4)
    med = book_scale([s for _, _, S in found for s in S])
    keep = set(scans)
    if args.scans:
        keep = {n for t in args.scans for a, _, b in [t.partition('-')] for n in range(int(a), int(b or a) + 1)}
    tally = {'sides': 0, 'no_heading': [], 'no_rows': [], 'rows': 0, 'suspect': 0, 'start_guessed': 0}
    for n, (h, w), S in found:
        if n not in keep: continue
        rec = {'scan': n, 'size': [w, h], 'pages': [finish(s, med) for s in S]}
        (args.out / f'{n:04}.json').write_text(json.dumps(rec, indent=1))
        for p in rec['pages']:
            tally['sides'] += 1
            if not p['ok']: tally['no_heading'].append(f"{n}{p['page']}"); continue
            if not p['rows']: tally['no_rows'].append(f"{n}{p['page']}")
            tally['rows'] += len(p['rows'])
            tally['suspect'] += sum(r['suspect'] for r in p['rows'])
            tally['start_guessed'] += sum(r.get('start_guessed', False) for r in p['rows'])
        if args.overlays:
            (args.out / 'overlays').mkdir(exist_ok=True)
            overlay(book, rec, args.out / f'overlays/{n:04}.jpg')
    print(json.dumps({'book': book.name, 'usual_entry_height': round(med), **tally}))


if __name__ == '__main__':
    main()
