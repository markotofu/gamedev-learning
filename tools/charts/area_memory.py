# Lesson memory-loading, chart "Memory as the player walks through six areas": the memory a game holds while the
# player enters each of six areas, in a made-up game whose shared assets (player, UI, sounds) take 150 MB and whose
# areas take the sizes below. Everything kept: each area's assets stay loaded after the player leaves. Released on
# leaving: an area's assets are released once the next area has loaded, so at each border two areas are in memory.
# The lesson's Python sample prints the same numbers.
import json

SHARED = 150
AREAS = [("Beach", 120), ("Forest", 180), ("Caves", 90), ("Town", 210), ("Mountain", 160), ("Castle", 240)]

kept, released = [], []
total = SHARED
previous = 0
for name, size in AREAS:
    total += size                             # every area so far is still loaded
    kept.append(total)
    released.append(SHARED + previous + size) # the area just left is released only after this one has loaded
    previous = size
    print(f"{name}: kept {kept[-1]} MB, released {released[-1]} MB")

print(f"Peak: kept {max(kept)} MB, released {max(released)} MB")

spec = {"kind": "bar", "x": [n for n, _ in AREAS],
        "series": [{"name": "Everything kept", "y": kept}, {"name": "Released on leaving", "y": released}],
        "xLabel": "Area the player enters", "yLabel": "Memory (MB)"}
print(json.dumps(spec))
