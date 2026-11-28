"""Numbers for the chart in the particles lesson: how many particles are alive over the first five seconds.

Three emitters are stepped at 60 frames per second. Emission is counted in sixtieths of a particle, so that the sums
stay exact. A particle lives for its lifetime in whole frames.
- Rate over Time 20, Start Lifetime 1.5 s.
- No rate, a Burst of 30 particles every second (Cycles: infinite, Interval 1), Start Lifetime 1.5 s.
- Rate over Time 20, Start Lifetime random between 1 and 2 s (Random Between Two Constants), seeded.
The script prints the number alive every 0.1 s.

    python tools/charts/particle_count.py
"""
import random

FPS, SECONDS, EVERY = 60, 5, 6


def run(rate, burst, life):
    births, owed, out = [], 0, [0]
    for frame in range(1, FPS * SECONDS + 1):
        owed += rate
        while owed >= FPS:
            births.append((frame, life()))
            owed -= FPS
        if burst and (frame - 1) % FPS == 0:              # a burst at 0 s, 1 s, 2 s, ...
            births += [(frame, life()) for _ in range(burst)]
        births = [(b, n) for b, n in births if frame - b < n]
        if frame % EVERY == 0:
            out.append(len(births))
    return out


rng = random.Random(7)
print('x:', [round(k * EVERY / FPS, 1) for k in range(FPS * SECONDS // EVERY + 1)])
print('Rate 20, lifetime 1.5 s:', run(20, 0, lambda: 90))
print('Burst of 30 every second, lifetime 1.5 s:', run(0, 30, lambda: 90))
print('Rate 20, lifetime 1 to 2 s:', run(20, 0, lambda: round(rng.uniform(1.0, 2.0) * FPS)))
