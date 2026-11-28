"""Numbers for the chart in the character-controller lesson: running speed with three acceleration settings.

A character with a top speed of 8 m/s runs for one second with the stick held, then the stick is let go. Every frame
at 60 fps, the speed moves towards its target by at most acceleration x dt (or deceleration x dt when letting go),
as Mathf.MoveTowards does. The script records the speed every 0.1 s (6 frames) for 2.5 seconds.

    python tools/charts/run_accel.py
"""
DT = 1 / 60
TOP = 8.0
HOLD = 60                 # frames with the stick held: one second
FRAMES = 150              # 2.5 seconds
EVERY = 6                 # frames between recorded points: 0.1 s


def move_towards(current, target, max_delta):          # Mathf.MoveTowards
    if abs(target - current) <= max_delta:
        return target
    return current + (max_delta if target > current else -max_delta)


print('x:', [round(k * EVERY * DT, 2) for k in range(FRAMES // EVERY + 1)])
for name, accel, decel in [('Snappy: 80 up, 120 down', 80.0, 120.0), ('Weighty: 20 up, 25 down', 20.0, 25.0), ('Icy: 8 up, 4 down', 8.0, 4.0)]:
    speed, ys = 0.0, [0.0]
    for frame in range(1, FRAMES + 1):
        if frame <= HOLD:
            speed = move_towards(speed, TOP, accel * DT)
        else:
            speed = move_towards(speed, 0.0, decel * DT)
        if frame % EVERY == 0:
            ys.append(round(speed, 3))
    print(f'{name}:', ys)
