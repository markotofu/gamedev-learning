"""Chart data for the lesson collisions: how many exact overlap tests two methods need for n boxes of size 1 by 1,
scattered at random over a square room with one box per 8 square units on average (the density of the lesson's
200-crate sample). "Every pair" tests n(n - 1) / 2 pairs; sort and sweep tests only the pairs whose x spans overlap.
Prints the chart spec as JSON.   python tools/charts/collision_pairs.py"""
import json
import math
import random


def sweep_tests(boxes):
    order = sorted(range(len(boxes)), key=lambda i: boxes[i][0])
    active, tests = [], 0
    for i in order:
        active = [j for j in active if boxes[j][2] >= boxes[i][0]]
        tests += len(active)
        active.append(i)
    return tests


sizes = [10, 30, 100, 300, 1000, 3000]
rng = random.Random(4)
every, sweep = [], []
for n in sizes:
    side = math.sqrt(8 * n)
    boxes = []
    for _ in range(n):
        x, y = rng.uniform(0, side - 1), rng.uniform(0, side - 1)
        boxes.append((x, y, x + 1, y + 1))
    every.append(n * (n - 1) // 2)
    sweep.append(sweep_tests(boxes))

spec = {
    "kind": "line",
    "x": sizes,
    "series": [{"name": "Every pair", "y": every}, {"name": "Sort and sweep", "y": sweep}],
    "xLabel": "Number of boxes",
    "yLabel": "Exact overlap tests",
    "xLog": True,
    "yLog": True,
}
print(json.dumps(spec))
