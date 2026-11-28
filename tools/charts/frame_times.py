"""Numbers for the chart in the profiling-performance lesson: frame times second by second.

Reads data/frame_times_synthetic.csv (1200 frames of a made-up wave shooter, written by tools/make-datasets.py) and
prints, for each second of 60 frames, the average frame time and the slowest frame, in milliseconds. The lesson draws
the 16.67 ms budget of 60 frames per second as a horizontal line.

    python tools/charts/frame_times.py
"""
import csv
import os

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, '..', '..', 'data', 'frame_times_synthetic.csv'), encoding='utf-8') as f:
    ms = [float(r['frame_ms']) for r in csv.DictReader(f)]

seconds = [ms[i:i + 60] for i in range(0, len(ms), 60)]
print('x:', list(range(1, len(seconds) + 1)))
print('Average frame:', [round(sum(s) / len(s), 2) for s in seconds])
print('Slowest frame:', [round(max(s), 2) for s in seconds])
