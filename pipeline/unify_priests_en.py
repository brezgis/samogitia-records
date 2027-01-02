"""Give the English sentences of a book the fixed priest names its Lithuanian sentences already carry.

Usage: python3 -I pipeline/unify_priests_en.py TRANSLATIONS.json [--write]
Only the baptism sentence, only entries whose English and Lithuanian each name exactly one priest, only when
the Lithuanian form is one of FIXED (docs/LT_GLOSSARY.md, book 24 clergy) and the two spellings are alike
(difflib ratio of the bare letters >= 0.5). A given name standing in the English alone is kept. Prints what
was replaced and what was left because the names are not alike.
"""
import collections, difflib, json, re, sys, unicodedata
from pathlib import Path

FIXED = {'Baltruken': 'Baltruken', 'Tomaszewicz': 'Tomaszewicz', 'Szołkowski': 'Szołkowski', 'Kiršinas [?]': 'Kirshin [?]', 'Pujdak': 'Pujdak',
         'Paškanis': 'Paškanis', 'Lenkiewicz': 'Lenkiewicz', 'Jarulaitis': 'Jarulaitis', 'Brzeziński': 'Brzeziński',
         'Butkiewicz': 'Butkiewicz', 'Petkiewicz': 'Petkiewicz', 'Styrpejko': 'Styrpejko'}
UP = 'A-ZŁŚŻŠŽČ'
EN = re.compile(rf'(Fr\. (?:[{UP}]\S* )??)([{UP}][^\s,.\[]+(?: \[\?\])?)(?= (?:baptised|of|,)|[,.])')
LT = re.compile(rf'kunig\w+ (?:vikar\w+ )?((?:[{UP}]\S* )?)([{UP}][^\s,.\[]+(?: \[\?\])?)')


def bare(s):
    s = s.replace('ł', 'l').replace('Ł', 'L').replace('sh', 'š').replace('sz', 'š').replace('Sh', 'Š').replace('Sz', 'Š')
    return re.sub('[^a-z]', '', unicodedata.normalize('NFD', s).lower())


def main():
    f = Path(sys.argv[1]); d = json.loads(f.read_text())
    done, left = collections.Counter(), collections.Counter()
    for e in d:
        en, lt = EN.findall(e['baptism_en']), LT.findall(e['baptism_lt'])
        if len(en) != 1 or len(lt) != 1 or lt[0][1] not in FIXED:
            continue
        old, new = en[0][1], FIXED[lt[0][1]]
        if old == new:
            continue
        if difflib.SequenceMatcher(None, bare(old), bare(new)).ratio() < 0.5:
            left[f'{old} / {new}'] += 1; continue
        e['baptism_en'] = EN.sub(lambda m: m.group(1) + new, e['baptism_en'], count=1)
        done[f'{old} -> {new}'] += 1
    if '--write' in sys.argv:
        f.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    print(json.dumps({'changed': sum(done.values()), 'done': done.most_common(), 'left': left.most_common()}, ensure_ascii=False))


if __name__ == '__main__':
    main()
