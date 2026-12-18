"""Put a book's settled clergy forms through its translations file.

Usage: python3 -I pipeline/apply_clergy.py TRANSLATIONS.json REPLACEMENTS.json [--write]
REPLACEMENTS.json: [{"from", "to", "fields": "en"|"lt"|"pl"|"all", "count"}], applied in order to the
baptism_* and godparents_* sentences only (plain substring replacement). Prints occurrences replaced per
language beside the counts the list expects, and how many entries changed. The first --write keeps a copy
TRANSLATIONS.before_clergy-2026-12-17.json.
"""
import collections, json, shutil, sys
from pathlib import Path

def main():
    T, R = Path(sys.argv[1]), Path(sys.argv[2])
    d, reps = json.loads(T.read_text()), json.loads(R.read_text())
    n, changed, zero = collections.Counter(), set(), 0
    for r in reps:
        hit = 0
        for e in d:
            for l in (['en', 'lt', 'pl'] if r['fields'] == 'all' else [r['fields']]):
                for c in ('baptism', 'godparents'):
                    k = f'{c}_{l}'; v = e.get(k) or ''
                    if r['from'] in v:
                        hit += v.count(r['from']); n[l] += v.count(r['from'])
                        e[k] = v.replace(r['from'], r['to']); changed.add(e['row_id'])
        zero += hit == 0
    if '--write' in sys.argv:
        bak = T.with_name(T.stem + '.before_clergy-2026-12-17.json')
        if not bak.exists(): shutil.copy(T, bak)
        T.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    print(json.dumps({'file': T.name, 'rules': len(reps), 'rules_without_a_hit': zero, 'replaced': dict(n), 'total': sum(n.values()),
                      'expected': sum(r.get('count', 0) for r in reps), 'entries_changed': len(changed)}))

if __name__ == '__main__':
    main()
