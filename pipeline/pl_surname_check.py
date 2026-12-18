"""Flag Polish family surnames that look like a misreading of a surname frequent in the same book.

For each entry, `surname_pl` is compared with every surname that occurs often in the book
(Polish and, transliterated, English/Lithuanian readings). An entry is flagged (a) when its own
surname is rare and a frequent surname lies within one or two letter changes, or (b) when the
surname is not the one in the English sentence (compared after transliteration, one letter allowed).
Nothing is changed; the list goes to processed/translations/pl_surname_flags.json.

  SAMOGITIA_BOOK=data/<book> .venv/bin/python -I pipeline/pl_surname_check.py TRANSLATIONS.json
"""
import collections, json, os, re, sys

RARE, COMMON = 2, 6

def norm(s):
    s = re.sub(r'\[[^\]]*\]', '', s or '').strip().lower()
    s = s.split(' / ')[0].split(' (')[0].strip()
    for a, z in (('ski', 'sk'), ('ska', 'sk'), ('cki', 'ck'), ('cka', 'ck'), ('wicz', 'wicz'),
                 ('ius', ''), ('ios', ''), ('ejs', 'ej'), ('ois', 'oj'), ('is', ''), ('as', ''), ('us', ''), ('ys', ''), ('os', ''), ('es', ''), ('a', ''), ('o', ''), ('e', '')):
        if s.endswith(a) and len(s) - len(a) >= 3:
            return s[:len(s) - len(a)] + z if z != a else s
    return s

EN2PL = (('shch', 'szcz'), ('sh', 'sz'), ('ch', 'cz'), ('zh', 'ż'), ('kh', 'ch'), ('ts', 'c'), ('v', 'w'),
         ('ii', 'i'), ('ai', 'aj'), ('ei', 'ej'), ('oi', 'oj'), ('ui', 'uj'),
         ('š', 'sz'), ('č', 'cz'), ('ž', 'ż'), ('ė', 'e'), ('ū', 'u'), ('į', 'i'), ('ų', 'u'), ('ą', 'a'), ('ę', 'e'))
FOLD = str.maketrans('ąćęłńóśźż', 'acelnoszz')

def en_tokens(sentence):
    out = []
    for w in re.findall(r"[A-ZŠČŽŁŚŻ]\w+", re.sub(r' \[\?\]', '', sentence or '').replace('[', '').replace(']', '').replace('?', '')):
        w = w.lower()
        for a, z in EN2PL: w = w.replace(a, z)
        w = re.sub(r'(^|[aeiouy])i([ua])', r'\1j\2', w)
        w = re.sub(r'(iow|jow|ow|ew|owa|owna|ewna|uwna|ich|ago|oj|iusow|usow|isow|asow)$', '', w)
        out.append(norm(w).translate(FOLD))
    return [w for w in out if len(w) >= 3]

def dist(a, b, cap=2):
    if abs(len(a) - len(b)) > cap: return cap + 1
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[-1] + 1, prev[j - 1] + (ca != cb)))
        if min(cur) > cap: return cap + 1
        prev = cur
    return prev[-1]

def main():
    book = os.environ['SAMOGITIA_BOOK']; name = sys.argv[1]
    path = os.path.join(book, 'processed', 'translations', name)
    es = json.load(open(path))
    cnt = collections.Counter(); shown = {}
    for e in es:
        s = e.get('surname_pl')
        if not s: continue
        n = norm(s)
        if len(n) >= 3:
            cnt[n] += 1; shown.setdefault(n, collections.Counter())[re.sub(r' \[\?\]', '', s)] += 1
    common = [n for n, c in cnt.items() if c >= COMMON]
    flags = []
    for e in es:
        s = e.get('surname_pl')
        if not s: continue
        n = norm(s)
        if len(n) < 4 or cnt[n] > RARE: continue
        cap = 1 if len(n) <= 5 else 2
        best = sorted((dist(n, m, cap), -cnt[m], m) for m in common if m != n)
        best = [x for x in best if x[0] <= cap][:3]
        if best:
            flags.append({'row_id': e['row_id'], 'surname_pl': s, 'seen': cnt[n],
                          'near': [{'form': shown[m].most_common(1)[0][0], 'entries': -c, 'letters': d}
                                   for d, c, m in best]})
    seen = {f['row_id'] for f in flags}
    for f in flags: f['why'] = 'rare, near a frequent surname'
    for e in es:
        sp = e.get('surname_pl')
        if not sp or '[..]' in sp or e['row_id'] in seen: continue
        n = norm(sp).translate(FOLD)
        if len(n) < 4: continue
        n = re.sub(r'(owna|ewna|uwna|ówna|iow|ow|ew)$', '', norm(re.sub(r'[\[\]?]', '', sp)).translate(FOLD))
        if len(n) < 4: continue
        toks = en_tokens(e.get('parents_en'))
        if not toks: continue
        cap = 0 if len(n) <= 4 else 1
        d, t = min((dist(n, t, 3), t) for t in toks)
        if d > cap:
            flags.append({'row_id': e['row_id'], 'surname_pl': sp, 'seen': cnt[norm(sp)],
                          'why': 'not the surname of the English sentence', 'english_nearest': t,
                          'parents_en': e.get('parents_en')})
    out = os.path.join(book, 'processed', 'translations', 'pl_surname_flags.json')
    json.dump(flags, open(out, 'w'), ensure_ascii=False, indent=1)
    have = sum(1 for e in es if e.get('surname_pl'))
    against = sum(f['why'].startswith('not') for f in flags)
    print(f'{book}: {have} entries with surname_pl, {len(cnt)} distinct stems, '
          f'{len(common)} common, {len(flags)} flagged ({against} against the English) -> {out}')

if __name__ == '__main__':
    main()
