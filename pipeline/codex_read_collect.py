"""Collect Codex readings (pipeline/codex_read_tasks.py, codex_pool.py) into a label round per book.

Usage: python3 -I pipeline/codex_read_collect.py OUT_ROOT ROUND_NAME [--book NAME] [--write]
Reads OUT_ROOT/<book>/<row_id>/readings.json and, with --write, writes for every book
  data/<book>/training/labels/<ROUND_NAME>/all_results.json   [{id, text, status, note}] for
      pipeline/merge_single_reading.py: sure -> image_checked, not sure -> draft, no text -> rejected_crop
  data/<book>/training/labels/<ROUND_NAME>/side.json          {row_id: {entry_no, birth_day, baptism_day,
      margin_surname, sure, note}} as read from the narrow columns and the margin
  data/<book>/training/labels/<ROUND_NAME>/usage.json         tokens and seconds per row
A readings file must name exactly the line ids of its lines.json, else the row is reported and left out.
Without --write it only reports. Also prints, per book, how the latest recognizer predictions of the
book compare with the lines Codex marked sure (character error rate, taking Codex as the reference:
a measure of disagreement between two readers, not of either one's accuracy).
"""
import argparse
import glob
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def lev(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        c = [i]
        for j, y in enumerate(b, 1):
            c.append(min(p[j] + 1, c[-1] + 1, p[j - 1] + (x != y)))
        p = c
    return p[-1]


def usage(d):
    tot = {'input_tokens': 0, 'cached_input_tokens': 0, 'output_tokens': 0}
    try:
        for line in open(d / 'events.jsonl', errors='replace'):
            try:
                e = json.loads(line)
            except ValueError:
                continue
            if e.get('type') == 'turn.completed':
                for k in tot:
                    tot[k] += (e.get('usage') or {}).get(k) or 0
    except OSError:
        pass
    return tot


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('out_root')
    ap.add_argument('round')
    ap.add_argument('--book')
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    grand = {'rows': 0, 'lines': 0, 'sure': 0, 'input_tokens': 0, 'cached_input_tokens': 0, 'output_tokens': 0}
    for bdir in sorted(Path(a.out_root).iterdir()):
        if not bdir.is_dir() or (a.book and bdir.name != a.book):
            continue
        results, side, use, bad, waiting = [], {}, {}, [], 0
        for d in sorted(bdir.iterdir()):
            if not (d / 'readings.json').exists():
                waiting += 1
                continue
            want = [x['id'] for x in json.loads((d / 'lines.json').read_text())]
            try:
                r = json.loads((d / 'readings.json').read_text())
                lines = r['lines'] if isinstance(r, dict) else r
                got = [x['id'] for x in lines]
            except (ValueError, KeyError, TypeError) as e:
                bad.append((d.name, f'unreadable: {e}'))
                continue
            if got != want:
                bad.append((d.name, f'ids differ ({len(got)} for {len(want)})'))
                continue
            note = (r.get('note') or '') if isinstance(r, dict) else ''
            for x in lines:
                text = ' '.join((x.get('text') or '').split())
                status = 'rejected_crop' if not text else 'image_checked' if x.get('sure') is True else 'draft'
                results.append({'id': x['id'], 'text': text, 'status': status, 'note': ''})
            s = dict((r.get('side') or {}) if isinstance(r, dict) else {})
            s['note'] = note
            side[d.name] = s
            use[d.name] = usage(d)
        book = ROOT / 'data' / bdir.name
        preds = sorted(glob.glob(str(book / 'training/predictions/*/predictions.json')), key=os.path.getmtime)
        cer = ''
        if preds and results:
            pr = {q['id']: q.get('text') or '' for q in json.loads(Path(preds[-1]).read_text())}
            e = n = ex = k = 0
            for x in results:
                if x['status'] == 'image_checked' and x['id'] in pr:
                    e += lev(pr[x['id']], x['text'])
                    n += len(x['text'])
                    ex += pr[x['id']] == x['text']
                    k += 1
            if n:
                cer = f"{Path(preds[-1]).parent.name.rsplit('-', 1)[0]} against Codex-sure lines: {100 * e / n:.1f}% ({ex} of {k} lines identical)"
        sure = sum(x['status'] == 'image_checked' for x in results)
        tok = {k: sum(u[k] for u in use.values()) for k in ('input_tokens', 'cached_input_tokens', 'output_tokens')}
        print(f"{bdir.name}: rows read {len(side)}, waiting {waiting}, bad {len(bad)}; lines {len(results)}, sure {sure}, "
              f"draft {sum(x['status'] == 'draft' for x in results)}, no text {sum(x['status'] == 'rejected_crop' for x in results)}; {cer}")
        for b in bad:
            print('   left out:', *b)
        grand['rows'] += len(side)
        grand['lines'] += len(results)
        grand['sure'] += sure
        for k in tok:
            grand[k] += tok[k]
        if a.write and results:
            out = book / 'training/labels' / a.round
            out.mkdir(parents=True, exist_ok=True)
            (out / 'all_results.json').write_text(json.dumps(results, ensure_ascii=False, indent=1))
            (out / 'side.json').write_text(json.dumps(side, ensure_ascii=False, indent=1))
            (out / 'usage.json').write_text(json.dumps(use, indent=1))
    print(json.dumps(grand))


if __name__ == '__main__':
    main()
