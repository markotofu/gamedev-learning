"""Numbers for the chart in the rigidbody lesson: how Linear Damping slows a sliding body.

A puck slides at 10 m/s with no friction and no gravity. Every physics step of 0.02 s, Unity applies the damping the
way the Rigidbody.linearDamping reference gives it: linearVelocity *= (1 - linearDamping * dt). The script records
the speed every 0.2 s (10 steps) for three seconds, for four damping values.

    python tools/charts/damping.py
"""
DT = 0.02
SECONDS = 3.0
EVERY = 0.2                      # a whole number of physics steps
steps = round(SECONDS / DT)
record = round(EVERY / DT)
assert abs(record * DT - EVERY) < 1e-9

print('x:', [round(k * EVERY, 2) for k in range(round(SECONDS / EVERY) + 1)])
for damping in [0.0, 0.5, 1.0, 2.0]:
    v, ys = 10.0, [10.0]
    for step in range(1, steps + 1):
        v *= 1 - damping * DT
        if step % record == 0:
            ys.append(round(v, 3))
    print(f'linearDamping {damping}:', ys)
