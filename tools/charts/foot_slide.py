"""Numbers for the chart in the character-animation-3d lesson: how fast a character's feet slide over the ground at
each ground speed, with Unity's sample idle, walk, jog and sprint clips (the UnityCharacter of the Cinemachine 2.10.7
samples, which Unity 6.4 bundles with the editor).

A clip moves the character at its own speed: the distance its root covers in one loop divided by the loop's length.
When code moves the character at another speed, the feet slide over the ground by the difference, every second.
Three setups:

- only the jog clip, always played at its own speed;
- whichever clip's own speed is nearest, at its own speed (states switched by speed, no blending);
- a 1D blend tree of idle, walk, jog and sprint with each threshold at the clip's own speed, measured in Unity 6.4
  (6000.4.11f1) with item 19y of the screenshot project: at each Speed the character moved by root motion for 10 s
  after 2 s to settle, and the distance was divided by 10. Humanoid motion is scaled to the character's size (its
  humanScale is 1.0224), so even at a threshold the character moves about 2% faster than the clip's own speed. The
  sample sprint holds two strides in one loop while the jog holds one, so their feet do not line up and the mix
  between them moves slower than either.

    python tools/charts/foot_slide.py
"""
CLIPS = {'idle': 0.0, 'walk': 1.5131, 'jog': 3.6429, 'sprint': 6.6579}   # m/s, as Compute Thresholds > Speed sets them
MEASURED = {0.75: 0.4410, 1.5131: 1.5472, 2.5: 2.2401, 3.6429: 3.7249, 4.2: 3.6216, 5.0: 4.3574, 5.8: 5.5292,
            6.6579: 6.7959, 8.0: 6.7959}                                 # Speed -> metres per second moved, from Unity

xs = [i / 4 for i in range(0, 33)]                                       # ground speeds from 0 to 8 m/s
print('x:', xs)
print('jog only:', [round(abs(v - CLIPS['jog']), 2) for v in xs])
print('nearest clip:', [round(min(abs(v - c) for c in CLIPS.values()), 2) for v in xs])
speeds = sorted(MEASURED)
print('blend tree x:', [round(v, 2) for v in speeds])
print('blend tree y:', [round(abs(MEASURED[v] - v), 2) for v in speeds])
