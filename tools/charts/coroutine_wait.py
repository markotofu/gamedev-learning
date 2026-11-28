"""Numbers for the chart in the coroutines lesson: how long yield return new WaitForSeconds(0.25f) really waits.

A coroutine can only continue at the start of a frame's coroutine step, so it resumes on the first frame whose time
is at least 0.25 s after the frame in which it yielded. At a steady frame rate the real wait is the requested time
rounded up to a whole number of frames. Exact fractions keep the arithmetic free of rounding errors; in Unity,
Time.time is a float, so a wait that is an exact number of frames can come out one frame longer.

    python tools/charts/coroutine_wait.py
"""
from fractions import Fraction
import math

WAIT = Fraction(1, 4)
RATES = [10, 15, 20, 24, 30, 40, 50, 60, 72, 90, 120, 144]
waits, repeats = [], []
for fps in RATES:
    dt = Fraction(1, fps)
    frames = math.ceil(WAIT / dt)          # the first frame at or after the wait has passed
    real = frames * dt
    waits.append(float(real))
    repeats.append(float(40 * real))       # a loop of 40 such waits, meant to take 10 s
    print(f"{fps:>3} fps: frame {float(dt) * 1000:6.2f} ms, resumes after {frames:>2} frames = {float(real):.4f} s; "
          f"40 waits take {float(40 * real):.2f} s")

print("x:", RATES)
print("real wait:", [round(w, 4) for w in waits])
print("40 waits:", [round(r, 2) for r in repeats])
