"""Bring a book's translations into line after pipeline/split_entries.py cut records into entries.

Usage: SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/split_translations.py plan  MODEL TRANSLATIONS ROUND_DIR [PER]
       SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/split_translations.py merge MODEL TRANSLATIONS ROUND_DIR

plan   reads processed/split_report_2026-11-20.json and the translations file (TRANSLATIONS, a name
       under processed/translations/). A record whose every translated column, in every language,
       falls into exactly as many marked pieces as the record was cut into ("(1) ... (2) ...",
       "First: ... Second: ...", or one sentence opening per entry) is cut mechanically: each part
       gets its own translation record (`split_of`, `split_note`). Every other affected entry (the
       parts of the remaining records, and the entries that received the end of their text from the
       row below) goes into ROUND_DIR/chunk_NNN.json for translators, with the earlier translations
       of the rows it came from. Writes the translations file (a copy of the old one is kept beside
       it as *.before_split.json) and prints the counts. Stale translations of rows waiting for the
       round are removed from the file, so the site shows Russian only there until `merge`.
merge  takes ROUND_DIR/out_NNN.json (lists of translation records, as the translators write them)
       into the translations file, with `source_text` and `translated_by`.
"""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / os.environ.get('SAMOGITIA_BOOK', 'data/plunge-1886-1890')
CELLS = ('baptism', 'parents', 'godparents')
NUM = re.compile(r'\((\d)\)\s*')
ORD = re.compile(r'(?:^|(?<=[.\];])\s+)(?:First|Second|Third|Fourth|Fifth)(?: (?:entry|child|baptism))?\s*[:,]\s*', re.I)
STARTS = {
    ('baptism', 'en'): r'(?<=[.\]»"”])\s+(?=In (?:the year )?(?:one thousand|18|19|\[))|(?<=[.\]])\s+(?=On the \w+ (?:day )?of \w+,? (?:18|19|in the year))',
    ('baptism', 'lt'): r'(?<=[.\]])\s+(?=(?:18|19)\d\d(?: \[\?\])? (?:metų|m\.))|(?<=[.\]])\s+(?=Tūkstantis)',
    ('baptism', 'pl'): r'(?<=[.\]])\s+(?=(?:Roku|W roku|Dnia) )',
    ('godparents', 'en'): r'(?<=[.\]])\s+(?=(?:The )?[Gg]odparents (?:were|:))',
    ('godparents', 'lt'): r'(?<=[.\]])\s+(?=Krikšt(?:atėviai|o tėvais) buvo)',
    ('godparents', 'pl'): r'(?<=[.\]])\s+(?=(?:Rodzicami chrzestnymi|Chrzestnymi) byli)',
}
MULTI = re.compile(r'two entries|three entries|four entries|several entries|two baptisms|one row|run together|same row|merged entries|'
                   r'eilutėje|du įrašai|trys įrašai|keli įrašai|dwa wpisy|trzy wpisy|jednym wierszu|wiersz zawiera', re.I)


def pieces(text, cell, lang, n):
    """`text` cut into n pieces at its own markers, or None."""
    text = (text or '').strip()
    if not text:
        return [''] * n
    for rx in (NUM, ORD):
        ms = list(rx.finditer(text))
        if len(ms) == n and ms[0].start() == 0 and (rx is ORD or [m.group(1) for m in ms] == [str(i + 1) for i in range(n)]):
            ends = [m.start() for m in ms[1:]] + [len(text)]
            return [text[m.end():e].strip() for m, e in zip(ms, ends)]
    pat = STARTS.get((cell, lang))
    if pat:
        ps = [p.strip() for p in re.split(pat, text) if p and p.strip()]
        if len(ps) == n:
            return ps
    return None


def langs_of(t):
    return [l for l in ('en', 'lt', 'pl') if t.get('baptism_' + l) or t.get('parents_' + l)]


def strip_multi(text):
    keep = [s for s in re.split(r'(?<=[.!?])\s+', text or '') if s and not MULTI.search(s)]
    return ' '.join(keep)


def own_names(names, texts):
    """The `names` lines whose translated form occurs in this part's texts; all of them if none does."""
    blob = ' '.join(texts)
    mine = []
    for n in names or []:
        if '->' not in n:
            continue
        forms = [re.sub(r'\s*\[.*?\]', '', x).strip() for x in n.split('->', 1)[1].split(' / ')]
        if any(f and f in blob for f in forms):
            mine.append(n)
    return mine


def drafts(model):
    P = BOOK / 'processed'
    out = {}
    for f in sorted(P.glob(f'year_draft_*_{model}.json')):
        for e in json.loads(f.read_text())['entries']:
            out[e['row_id']] = e
    return out


def plan(model, tname, round_dir, per):
    P = BOOK / 'processed'
    tp = P / 'translations' / tname
    old = json.loads(tp.read_text())
    tr = {e['row_id']: e for e in old}
    rep = json.loads((P / 'split_report_2026-11-20.json').read_text())
    dr = drafts(model)
    surn = json.loads((P / 'surnames.json').read_text()) if (P / 'surnames.json').exists() else {}
    mech, todo = {}, {}            # todo: row -> {'earlier': [rows], 'why': str}
    for s in rep['splits']:
        if s['tail_to']:
            todo.setdefault(s['tail_to'], {'earlier': [], 'why': []})
            todo[s['tail_to']]['earlier'] += [s['tail_to'], s['row']]
            todo[s['tail_to']]['why'].append(f"the end of this entry was filed at the head of row {s['row']} and is now joined to it; "
                                             f"its earlier translation may stop short, and the earlier translation of {s['row']} may hold the rest")
    for s in rep['splits']:
        rows = [p['row'] for p in s['parts']]
        t = tr.get(s['row'])
        n = len(rows)
        done = None
        if t and not any(r in todo for r in rows):
            for k in ([n + 1, n] if s['tail_to'] else [n]):
                got = {(c, l): pieces(t.get(f'{c}_{l}'), c, l, k) for l in langs_of(t) for c in CELLS}
                if all(v is not None for v in got.values()) and (n > 1 or k == n + 1):
                    done = (k, got)
                    break
        if done:
            mech[s['row']] = (rows, done)
        else:
            for r in rows:
                if n == 1 and not t:
                    continue
                todo.setdefault(r, {'earlier': [], 'why': []})
                todo[r]['earlier'].append(s['row'])
                if n > 1:
                    todo[r]['why'].append(f"row {s['row']} held {n + (1 if s['tail_to'] else 0)} entries and was cut into {', '.join(rows)}"
                                          + (f"; its first lines (the end of the entry above) went to {s['tail_to']}" if s['tail_to'] else ''))
                else:
                    todo[r]['why'].append(f"the first lines of this row (the end of the entry above) went to {s['tail_to']}; "
                                          "the earlier translation may still describe them")
    new = dict(tr)
    n_mech = 0
    for row, (rows, (k, got)) in mech.items():
        t = tr[row]
        drop = k - len(rows)
        cp = [x.strip() for x in re.split(r';\s*(?=\(\d\))', t.get('child_pl') or '')]
        sp = [x.strip() for x in re.split(r';\s*(?=\(\d\))', t.get('surname_pl') or '')]
        for j, r in enumerate(rows):
            rec = {key: v for key, v in t.items() if key not in ('parents_en_before',)}
            rec['row_id'] = r
            for (c, l), ps in got.items():
                rec[f'{c}_{l}'] = ps[j + drop]
            texts = [rec.get(f'{c}_{l}') or '' for c in CELLS for l in ('en', 'lt')]
            rec['names'] = own_names(t.get('names'), texts) or list(t.get('names') or [])
            if 'names_pl' in t:
                rec['names_pl'] = own_names(t.get('names_pl'), [rec.get(f'{c}_pl') or '' for c in CELLS]) or list(t['names_pl'])
            for key in ('issues', 'issues_lt', 'issues_pl'):
                if key in t:
                    rec[key] = strip_multi(t[key])
            for key, parts in (('child_pl', cp), ('surname_pl', sp)):
                if key in t:
                    rec[key] = NUM.sub('', parts[j + drop]) if len(parts) == k else (t[key] if len(rows) == 1 else '')
            rec['source_text'] = {c: dr[r].get(c) or '' for c in CELLS}
            if len(rows) > 1 or drop:
                rec['split_of'] = row
                rec['split_note'] = (f'cut on 2026-11-20 from the translation of row {row}, which held {k} entries'
                                     + (' (the first, the end of the entry above, is not kept here)' if drop else ''))
            new[r] = rec
            n_mech += 1
    for r in todo:
        new.pop(r, None)
    round_dir.mkdir(parents=True, exist_ok=True)
    for f in round_dir.glob('chunk_*.json'):
        f.unlink()
    items = []
    for r in sorted(todo, key=lambda r: (dr[r]['scan'], dr[r]['page'], (dr[r].get('focal_y') or [0])[0])):
        d = dr[r]
        items.append({'row_id': r, 'year': d.get('register_year'), 'baptism': d.get('baptism') or '', 'parents': d.get('parents') or '',
                      'godparents': d.get('godparents') or '',
                      'margin_surname': (surn.get(r) or {}).get('margin_ru') or '',
                      'why': '; '.join(dict.fromkeys(todo[r]['why'])), 'earlier_rows': list(dict.fromkeys(todo[r]['earlier']))})
    keys = [f'{c}_{l}' for l in ('en', 'lt', 'pl') for c in CELLS] + ['names', 'issues']
    chunks, cur = [], []
    for it in items:                      # entries cut from one row stay in one chunk
        if len(cur) >= per and not (set(it['earlier_rows']) & {x for c in cur[-3:] for x in c['earlier_rows']}):
            chunks.append(cur)
            cur = []
        cur.append(it)
    if cur:
        chunks.append(cur)
    for i, c in enumerate(chunks, 1):
        need = list(dict.fromkeys(x for it in c for x in it['earlier_rows'] if x in tr))
        doc = {'book': BOOK.name, 'languages': langs_of(next(iter(tr.values()))),
               'earlier_translations': {x: {key: tr[x][key] for key in keys if tr[x].get(key)} for x in need}, 'entries': c}
        (round_dir / f'chunk_{i:03d}.json').write_text(json.dumps(doc, ensure_ascii=False, indent=1))
    backup = tp.with_name(tp.stem + '.before_split.json')
    if not backup.exists():
        backup.write_text(tp.read_text())
    order = {e['row_id']: i for i, e in enumerate(old)}
    seq = sorted(new.values(), key=lambda e: (dr[e['row_id']]['scan'], dr[e['row_id']]['page'], (dr[e['row_id']].get('focal_y') or [0])[0])
                 if e['row_id'] in dr else (10 ** 6, '', order.get(e['row_id'], 0)))
    tp.write_text(json.dumps(seq, ensure_ascii=False, indent=1))
    print(json.dumps({'book': BOOK.name, 'translations_before': len(old), 'now': len(seq), 'cut_mechanically': n_mech,
                      'from_records': len(mech), 'for_translators': len(items), 'chunks': len(chunks),
                      'languages': langs_of(next(iter(tr.values())))}))


def merge(model, tname, round_dir):
    P = BOOK / 'processed'
    tp = P / 'translations' / tname
    cur = json.loads(tp.read_text())
    tr = {e['row_id']: e for e in cur}
    dr = drafts(model)
    want = [it['row_id'] for f in sorted(round_dir.glob('chunk_*.json')) for it in json.loads(f.read_text())['entries']]
    got = {}
    for f in sorted(round_dir.glob('out_*.json')):
        for t in json.loads(f.read_text()):
            if t['row_id'] in dr and t['row_id'] in want:
                got[t['row_id']] = {**t, 'source_text': {c: dr[t['row_id']].get(c) or '' for c in CELLS},
                                    'translated_by': f'Claude Opus (split round 2026-11-20, {f.stem})',
                                    'split_note': 're-translated on 2026-11-20 after the row was cut into its entries'}
    tr.update(got)
    seq = sorted(tr.values(), key=lambda e: (dr[e['row_id']]['scan'], dr[e['row_id']]['page'], (dr[e['row_id']].get('focal_y') or [0])[0])
                 if e['row_id'] in dr else (10 ** 6, '', 0))
    tp.write_text(json.dumps(seq, ensure_ascii=False, indent=1))
    print(json.dumps({'book': BOOK.name, 'wanted': len(want), 'merged': len(got), 'missing': sorted(set(want) - set(got)),
                      'translations': len(seq)}))


if __name__ == '__main__':
    cmd, model, tname, rd = sys.argv[1], sys.argv[2], sys.argv[3], Path(sys.argv[4])
    if cmd == 'plan':
        plan(model, tname, rd, int(sys.argv[5]) if len(sys.argv) > 5 else 34)
    else:
        merge(model, tname, rd)
