"""Numbers for the chart in the playtesting-telemetry lesson: how many players reach and finish each level.

Reads data/playtest_sessions_synthetic.csv (what 60 made-up players did in a five-level platformer, written by
tools/make-datasets.py) and prints, for each level, the number of sessions that started it and the number that
finished it, and the deaths per attempt.

    python tools/charts/playtest_funnel.py
"""
import csv
import os
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, '..', '..', 'data', 'playtest_sessions_synthetic.csv'), encoding='utf-8') as f:
    rows = list(csv.DictReader(f))

started, finished = defaultdict(set), defaultdict(set)
attempts, deaths = defaultdict(int), defaultdict(int)
for r in rows:
    level = int(r['level'])
    if r['event'] == 'start':
        started[level].add(r['session'])
        attempts[level] += 1
    elif r['event'] == 'complete':
        finished[level].add(r['session'])
    elif r['event'] == 'death':
        deaths[level] += 1
levels = sorted(started)
print('x:', [f'Level {lv}' for lv in levels])
print('Started:', [len(started[lv]) for lv in levels])
print('Finished:', [len(finished[lv]) for lv in levels])
print('Deaths per attempt:', [round(deaths[lv] / attempts[lv], 2) for lv in levels])
