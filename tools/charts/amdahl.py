# Lesson jobs-burst, chart "How much faster on more cores": Amdahl's law, the speed-up of a frame on n cores when a
# part p of its work can be shared out between the cores and the rest cannot: 1 / ((1 - p) + p / n). The lesson's
# Python sample is the 60% line: a 20 ms frame with 12 ms of work that jobs can split.
import json

CORES = list(range(1, 17))
PARTS = [(1.0, "All of the work splits"), (0.9, "90% splits"), (0.6, "60% splits, as in the sample")]

def speed_up(p, n):
    return 1 / ((1 - p) + p / n)

series = []
for p, name in PARTS:
    y = [round(speed_up(p, n), 2) for n in CORES]
    series.append({"name": name, "y": y})
    print(f"{name}: 8 cores {y[7]} times, 16 cores {y[15]} times")

spec = {"kind": "line", "x": CORES, "series": series, "xLabel": "Cores", "yLabel": "Times faster", "yMin": 0}
print(json.dumps(spec))
