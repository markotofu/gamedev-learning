"""Numbers for the chart in the local-multiplayer lesson: the orthographic size a shared camera needs to keep two
players in view as they move apart, and the distance at which the game switches to a split screen.

The camera frames the smallest box around both players plus a margin of 2 m on every side. An orthographic camera's
size is half the height of its view, so the box fits when the size is at least half the box's height, and at least
half its width divided by the screen's aspect ratio (16:9 here). The size never drops below 5, so that the view does
not zoom in when the players stand together, and a size above 9 makes the players too small: there the game splits
the screen instead. The players stand side by side, one above the other, or at 45 degrees.

    python tools/charts/shared_camera.py
"""
import math

ASPECT, MARGIN, MIN_SIZE, MAX_SIZE = 16 / 9, 2.0, 5.0, 9.0


def size(dx, dy):
    """Orthographic size that frames two players dx apart across and dy apart up and down."""
    return max(MIN_SIZE, dy / 2 + MARGIN, (dx / 2 + MARGIN) / ASPECT)


xs = list(range(0, 33, 2))
d45 = 1 / math.sqrt(2)
print('x:', xs)
print('side by side:', [round(size(d, 0), 2) for d in xs])
print('one above the other:', [round(size(0, d), 2) for d in xs])
print('at 45 degrees:', [round(size(d * d45, d * d45), 2) for d in xs])
# the distance at which each one reaches the split size
print('split distance side by side:', round(2 * (MAX_SIZE * ASPECT - MARGIN), 2), 'm')
print('split distance one above the other:', round(2 * (MAX_SIZE - MARGIN), 2), 'm')
print('split distance at 45 degrees:', round(2 * (MAX_SIZE - MARGIN) / d45, 2), 'm')
