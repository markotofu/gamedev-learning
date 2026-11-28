"""Numbers for the chart in the interpolation-easing lesson: smoothing towards a target at different frame rates.

A follower starts 10 units from its target. The common shortcut, x = Lerp(x, target, 0.1) once per frame, moves 10%
of the remaining distance in every frame, so it closes the gap faster when there are more frames per second. The
frame-rate independent version moves 1 - exp(-k * dt) of the remaining distance, which gives the same curve at any
frame rate; k = 6 per second matches the shortcut at 60 frames per second (1 - exp(-6 / 60) is about 0.095).

    python tools/charts/lerp_smoothing.py
"""
import math

TIMES = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]
K = 6.0


def per_frame_lerp(fps, t_end):
    x, target = 0.0, 10.0
    for _ in range(round(fps * t_end)):
        x += (target - x) * 0.1
    return target - x


def exp_smoothing(fps, t_end):
    x, target, dt = 0.0, 10.0, 1.0 / fps
    for _ in range(round(fps * t_end)):
        x += (target - x) * (1 - math.exp(-K * dt))
    return target - x


series = {}
for fps in (30, 60, 144):
    series[f'Lerp(x, target, 0.1) per frame, {fps} fps'] = [round(per_frame_lerp(fps, t), 3) for t in TIMES]
for fps in (30, 144):
    series[f'exp smoothing, {fps} fps'] = [round(exp_smoothing(fps, t), 3) for t in TIMES]

print('x:', TIMES)
for name, ys in series.items():
    print(f'{name}: {ys}')
