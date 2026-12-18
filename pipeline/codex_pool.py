"""Run `codex exec` over a queue of task directories, a few at a time, until done or out of usage.

Usage: python3 -I pipeline/codex_pool.py QUEUE.txt [-n 8] [--timeout 2400] [--prompt TEXT]
QUEUE.txt: one line per task, "TASK_DIR<TAB>EXPECTED_FILE" (EXPECTED_FILE relative to TASK_DIR).
A task whose expected file exists is skipped, so the pool can be stopped and started again; the
queue file is re-read whenever a slot frees, so lines may be appended while it runs.

Each task runs as  codex exec -C TASK_DIR --skip-git-repo-check -s workspace-write --json
with the prompt "Read TASK.md in the current directory and do the task it describes."
Codex may write only inside TASK_DIR (and /tmp). Per task it leaves events.jsonl (the event
stream, with token usage), stderr.txt and last.txt (the final message) in TASK_DIR.

The pool stops launching when a task ends on a usage-limit / rate-limit error, or when three
tasks in a row fail to produce their file; running tasks are left to finish. A file STOP beside
the queue also stops launching. Progress lines go to stdout and to QUEUE.txt.log:
  time  ok|fail|limit  seconds  input/cached/output tokens  task
Exit 0: queue finished; 3: stopped on the usage limit; 4: stopped on repeated failures or STOP.
"""
import argparse
import json
import re
import subprocess
import sys
import time
from pathlib import Path

PROMPT = 'Read TASK.md in the current directory and do the task it describes.'
LIMIT = re.compile(r"usage limit|rate limit|hit your limit|limit reached|quota|try again (at|in)|429", re.I)


def usage_of(events):
    tot = {'input_tokens': 0, 'cached_input_tokens': 0, 'output_tokens': 0}
    try:
        for line in events.read_text(errors='replace').splitlines():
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


def limit_hit(d):
    text = ''
    for name in ('stderr.txt', 'events.jsonl'):
        try:
            t = (d / name).read_text(errors='replace')
        except OSError:
            continue
        if name == 'events.jsonl':
            # only error events: the task text and the model's own words must not trigger a stop
            t = '\n'.join(x for x in t.splitlines() if '"error"' in x or '"turn.failed"' in x)
        text += t[-20000:]
    return bool(LIMIT.search(text))


def read_queue(path):
    out = []
    for line in Path(path).read_text().splitlines():
        if line.strip() and not line.startswith('#'):
            d, _, exp = line.partition('\t')
            out.append((Path(d), exp.strip() or 'out.json'))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('queue')
    ap.add_argument('-n', type=int, default=8)
    ap.add_argument('--timeout', type=int, default=2400)
    ap.add_argument('--prompt', default=PROMPT)
    a = ap.parse_args()
    log = open(a.queue + '.log', 'a')
    stop_file = Path(a.queue).parent / 'STOP'

    def say(*parts):
        line = time.strftime('%H:%M:%S ') + ' '.join(str(p) for p in parts)
        print(line, flush=True)
        log.write(line + '\n')
        log.flush()

    running, started, fails, stop = {}, set(), 0, None
    counts = {'ok': 0, 'fail': 0, 'limit': 0}
    while True:
        for d in list(running):
            p, exp, t0, fh = running[d]
            late = time.time() - t0 > a.timeout
            if p.poll() is None and not late:
                continue
            if late and p.poll() is None:
                p.kill()
                p.wait()
            fh[0].close()
            fh[1].close()
            del running[d]
            u = usage_of(d / 'events.jsonl')
            tok = f"{u['input_tokens']}/{u['cached_input_tokens']}/{u['output_tokens']}"
            if (d / exp).exists():
                state, fails = 'ok', 0
            elif limit_hit(d):
                state, stop = 'limit', stop or 'limit'
            else:
                state, fails = ('timeout' if late else 'fail'), fails + 1
                if fails >= 3:
                    stop = stop or 'failures'
            counts[state if state in counts else 'fail'] += 1
            say(state, f'{time.time() - t0:.0f}s', tok, d)
        if stop_file.exists():
            stop = stop or 'STOP file'
        if not stop:
            todo = [(d, exp) for d, exp in read_queue(a.queue) if d not in started and not (d / exp).exists()]
            while todo and len(running) < a.n:
                d, exp = todo.pop(0)
                started.add(d)
                out, err = open(d / 'events.jsonl', 'w'), open(d / 'stderr.txt', 'w')
                p = subprocess.Popen(['codex', 'exec', '-C', str(d), '--skip-git-repo-check', '-s', 'workspace-write',
                                      '--json', '-o', str(d / 'last.txt'), a.prompt],
                                     stdin=subprocess.DEVNULL, stdout=out, stderr=err)
                running[d] = (p, exp, time.time(), (out, err))
            if not todo and not running:
                say('queue finished', counts)
                return 0
        elif not running:
            say('stopped:', stop, counts)
            return 3 if stop == 'limit' else 4
        time.sleep(3)


if __name__ == '__main__':
    sys.exit(main())
