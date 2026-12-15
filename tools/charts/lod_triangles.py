# Lesson lod-culling, chart "Triangles against the far plane": a forest seen by a camera with a vertical field of view
# of 60 degrees on a 16:9 screen. Trees stand on a grid every 10 metres, each moved at random by up to 3 metres, with a
# crown 2 metres across. A tree is drawn when its crown is inside the camera's view and not beyond the far plane, which
# is flat, as in Unity. Without levels of detail every tree drawn has 5,000 triangles. With them, each tree picks its
# level from the share of the screen's height it fills, by the LOD Group's formula, as in the lesson's Python sample:
# an 8-metre tree draws LOD 0 (5,000 triangles) down to 40%, LOD 1 (1,200) down to 15%, and a picture (2) down to 1%.
import json, math, random

FOV = 60
HALF_H = math.atan(math.tan(math.radians(FOV) / 2) * 16 / 9)       # half the horizontal field of view
LEVELS = [(0.40, 5000), (0.15, 1200), (0.01, 2)]

random.seed(3)
trees = [(x * 10 + random.uniform(-3, 3), z * 10 + random.uniform(-3, 3)) for x in range(-80, 81) for z in range(0, 81)]

def share(distance, size=8):
    return size * 0.5 / (distance * math.tan(math.radians(FOV) / 2))

def triangles(far, lod):
    total = drawn = 0
    for x, z in trees:
        if z <= 0:
            continue
        # outside the view when the crown lies wholly beyond a side plane, or beyond the far plane
        if -z * math.sin(HALF_H) + abs(x) * math.cos(HALF_H) > 1 or z - 1 > far:
            continue
        drawn += 1
        if not lod:
            total += 5000
            continue
        h = share(math.hypot(x, z))
        total += next((t for transition, t in LEVELS if h >= transition), 0)
    return total, drawn

FARS = list(range(50, 601, 50))
without = [triangles(f, False) for f in FARS]
with_lod = [triangles(f, True) for f in FARS]
for f, (a, n), (b, _) in zip(FARS, without, with_lod):
    print(f"far plane {f} m: {n} trees in view, {a} triangles without levels of detail, {b} with them")

spec = {"kind": "line", "x": FARS, "yLog": True,
        "series": [{"name": "Without levels of detail", "y": [a for a, _ in without]},
                   {"name": "With levels of detail", "y": [b for b, _ in with_lod]}],
        "xLabel": "Far clipping plane (m)", "yLabel": "Triangles drawn"}
print(json.dumps(spec))
