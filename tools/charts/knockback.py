"""Numbers for the chart in the knockback-iframes lesson: how far a hit pushes a character, and why a short stun keeps
the movement script from cancelling the push.

A 1 kg character with a Linear Damping of 5 is hit with an impulse of 6 N s, which changes its velocity by
impulse / mass = 6 m/s away from the attacker. In every physics step of 0.02 s the movement script sets the velocity
from the stick, which is let go (0 m/s), unless the character is still stunned; then Unity's damping applies, the way
the Rigidbody.linearDamping reference gives it (linearVelocity *= 1 - linearDamping * dt), and the body moves. A crate
with no movement script only slides. The script records the distance pushed back every 0.04 s for one second.

    python tools/charts/knockback.py
"""
DT, DAMPING, IMPULSE, MASS = 0.02, 5.0, 6.0, 1.0
EVERY = 2                                  # record every second physics step: 0.04 s
STEPS = 50                                 # one second


def pushed_back(stun_steps):
    v, x, out = -IMPULSE / MASS, 0.0, [0.0]
    for step in range(STEPS):
        if step >= stun_steps:
            v = 0.0                        # the stun is over: the movement script sets the velocity again
        v *= 1 - DAMPING * DT
        x += v * DT
        if (step + 1) % EVERY == 0:
            out.append(round(0.0 - x, 3))
    return out


print('x:', [round(k * EVERY * DT, 2) for k in range(STEPS // EVERY + 1)])
for name, stun_steps in [('no stun', 0), ('stun 0.2 s', 10), ('stun 0.4 s', 20), ('crate, no movement script', STEPS)]:
    print(name + ':', pushed_back(stun_steps))
