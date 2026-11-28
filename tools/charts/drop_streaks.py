"""Numbers for the chart in the randomness lesson: how long players wait for a rare drop.

Two ways to give a 1-in-5 drop: an independent 20% roll on every kill, and a shuffle bag that holds one rare drop and
four ordinary ones, shuffled, and refilled when it is empty. For each, the chance that the wait is longer than n
kills (n kills in a row without the rare drop, counted from a random moment) is computed exactly for the roll and by
simulating a million kills with a fixed seed for the bag.

    python tools/charts/drop_streaks.py
"""
import random

N = list(range(0, 16))
p = 0.2
independent = [round((1 - p) ** n, 4) for n in N]

rng = random.Random(7)
kills, bag, results = 1_000_000, [], []
for _ in range(kills):
    if not bag:
        bag = [True] + [False] * 4
        rng.shuffle(bag)
    results.append(bag.pop())
# for every starting kill, how many kills until (and including) the first rare drop
wait_after = [0] * kills
nxt = None
for i in range(kills - 1, -1, -1):
    if results[i]:
        nxt = i
    wait_after[i] = (nxt - i) if nxt is not None else None
waits = [w for w in wait_after if w is not None]
bag_longer = [round(sum(1 for w in waits if w >= n) / len(waits), 4) for n in N]

print('x:', N)
print('independent 20% roll:', independent)
print('shuffle bag of 5:', bag_longer)
print('longest dry streak in the bag run:', max(waits), ' in the roll, chance of 15+ misses:', independent[15])
