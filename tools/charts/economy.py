# Lesson progression, chart "Coins in the bag over thirty runs": a shop of six upgrades, each 1.5 times the price of
# the one before, bought as soon as the player can afford them. Each run earns 60 coins plus 25 for every upgrade
# owned; in the second version, repairs after every run cost 15 coins for every upgrade owned. The same model as the
# lesson's Python sample, which prints the summary lines below.
import json

COSTS = [round(100 * 1.5 ** k) for k in range(6)]
RUNS = 30

def play(repair_per_upgrade):
    coins, level, bought, history = 0, 0, [], []
    for run in range(1, RUNS + 1):
        coins += 60 + 25 * level
        coins -= repair_per_upgrade * level
        while level < len(COSTS) and coins >= COSTS[level]:
            coins -= COSTS[level]
            level += 1
            bought.append(run)
        history.append(coins)
    idle = RUNS - bought[-1] if level == len(COSTS) else 0
    return bought, idle, coins, history

print("upgrade prices:", COSTS)
results = {}
for name, repair in [("no repairs", 0), ("repairs", 15)]:
    bought, idle, coins, history = play(repair)
    results[name] = history
    gaps = [b - a for a, b in zip([0] + bought, bought)]
    print(f"{name:10}: upgrades in runs {', '.join(map(str, bought))}; {idle} runs with nothing to buy; {coins} coins after run {RUNS}")
    print(f"{'':10}  runs between upgrades: {gaps}")

spec = {
    "kind": "line",
    "x": list(range(1, RUNS + 1)),
    "series": [
        {"name": "no repairs", "y": results["no repairs"]},
        {"name": "repairs of 15 per upgrade", "y": results["repairs"]},
    ],
    "xLabel": "Run", "yLabel": "Coins in the bag after the run", "yMin": 0,
    "hlines": [{"y": COSTS[-1]}],
}
print(json.dumps(spec))
