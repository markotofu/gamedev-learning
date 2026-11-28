"""Numbers for the chart in the rotations-quaternions lesson: turning between two rotations in ten equal steps.

From rotation A (Euler angles 0, 0, 0) to rotation B (Euler angles 89, 90, 90, applied the way Unity does: z, then x,
then y), interpolated two ways: lerping each Euler angle on its own, and Slerp between the two quaternions. For each
step the script measures the real angle the object turns, so the chart shows whether the motion is even.

    python tools/charts/euler_vs_slerp.py
"""
import math


def qmul(a, b):
    aw, ax, ay, az = a
    bw, bx, by, bz = b
    return (aw * bw - ax * bx - ay * by - az * bz,
            aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw)


def axis_angle(axis, deg):
    h = math.radians(deg) / 2
    s = math.sin(h)
    return (math.cos(h), axis[0] * s, axis[1] * s, axis[2] * s)


def euler(x, y, z):
    """Unity's Quaternion.Euler: rotate around z, then x, then y (world axes)."""
    return qmul(axis_angle((0, 1, 0), y), qmul(axis_angle((1, 0, 0), x), axis_angle((0, 0, 1), z)))


def angle_between(a, b):
    d = abs(sum(p * q for p, q in zip(a, b)))
    return math.degrees(2 * math.acos(min(1.0, d)))


def slerp(a, b, t):
    d = sum(p * q for p, q in zip(a, b))
    if d < 0:
        b, d = tuple(-q for q in b), -d
    th = math.acos(min(1.0, d))
    if th < 1e-9:
        return a
    s = math.sin(th)
    wa, wb = math.sin((1 - t) * th) / s, math.sin(t * th) / s
    return tuple(wa * p + wb * q for p, q in zip(a, b))


A, B = (0.0, 0.0, 0.0), (89.0, 90.0, 90.0)
qa, qb = euler(*A), euler(*B)
steps = 10
euler_path = [euler(*[a + (b - a) * k / steps for a, b in zip(A, B)]) for k in range(steps + 1)]
slerp_path = [slerp(qa, qb, k / steps) for k in range(steps + 1)]
euler_steps = [round(angle_between(euler_path[k], euler_path[k + 1]), 2) for k in range(steps)]
slerp_steps = [round(angle_between(slerp_path[k], slerp_path[k + 1]), 2) for k in range(steps)]

print('total turn from A to B:', round(angle_between(qa, qb), 2), 'degrees')
print('x:', list(range(1, steps + 1)))
print('Euler lerp, degrees per step:', euler_steps, ' sum', round(sum(euler_steps), 2))
print('Slerp, degrees per step:', slerp_steps, ' sum', round(sum(slerp_steps), 2))
