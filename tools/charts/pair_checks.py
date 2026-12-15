# Lesson cpu-costs, chart "Checks against the size of the crowd": agents spread at random over a square arena of 100
# metres, each looking for the others within 5 metres. Checking every pair takes n(n - 1) / 2 checks. A grid of 5-metre
# cells checks each agent only against the others in its own cell and the eight around it. The same model as the
# lesson's Python sample, with one seed for every crowd size.
import json, random

def checks(n, size=100.0, cell=5.0):
    random.seed(1)
    agents = [(random.uniform(0, size), random.uniform(0, size)) for _ in range(n)]
    grid = {}
    for x, y in agents:
        key = (int(x // cell), int(y // cell))
        grid[key] = grid.get(key, 0) + 1
    near = 0
    for (cx, cy), count in grid.items():
        block = sum(grid.get((cx + dx, cy + dy), 0) for dx in (-1, 0, 1) for dy in (-1, 0, 1))
        near += count * (block - 1)
    return n * (n - 1) // 2, near // 2

CROWDS = list(range(100, 2001, 100))
every, grid = zip(*[checks(n) for n in CROWDS])
for n, a, b in zip(CROWDS, every, grid):
    print(f"{n} agents: every pair {a}, grid {b}")

spec = {"kind": "line", "x": CROWDS,
        "series": [{"name": "Every pair", "y": list(every)}, {"name": "A grid of 5-metre cells", "y": list(grid)}],
        "xLabel": "Agents in the arena", "yLabel": "Checks each frame", "yMin": 0}
print(json.dumps(spec))
