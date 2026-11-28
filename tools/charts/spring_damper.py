"""Numbers for the chart in the joints lesson: a spring with three dampers.

A 1 kg body on a spring of stiffness 50 N/m is released 1 m from its rest point. In every physics step of 0.02 s the
spring pulls it back with -k x and the damper slows it with -c v, integrated the way game physics does it (velocity
first, then position). The damper values are 2 (too little), 2 sqrt(k m) = 14.14 (critical) and 40 (too much). The
script records the position every 0.1 s for three seconds.

    python tools/charts/spring_damper.py
"""
import math

K, M, DT, SECONDS, EVERY = 50.0, 1.0, 0.02, 3.0, 0.1
record = round(EVERY / DT)
assert abs(record * DT - EVERY) < 1e-9
critical = 2 * math.sqrt(K * M)

print('x:', [round(i * EVERY, 2) for i in range(round(SECONDS / EVERY) + 1)])
for c in [2.0, critical, 40.0]:
    x, v, ys = 1.0, 0.0, [1.0]
    for step in range(1, round(SECONDS / DT) + 1):
        a = (-K * x - c * v) / M
        v += a * DT
        x += v * DT
        if step % record == 0:
            ys.append(round(x, 3))
    print(f'damper {round(c, 2)} (ratio {c / critical:.2f}):', ys)
