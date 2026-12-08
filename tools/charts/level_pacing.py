# Lesson level-design, chart "Two versions of one level": the intensity of each room in a level plan, before and after
# the fix. The plan is the one in the lesson's Python sample; the script also runs the sample's two checks on both.
import json

PEAK, REST = 7, 4          # a room at PEAK or above needs a room at REST or below straight after it

draft = [                  # name, intensity from 0 to 10, mechanics it teaches safely, mechanics it tests
    ("start", 1, ["jump"], []),
    ("first gaps", 3, [], ["jump"]),
    ("spring pad", 2, ["spring"], []),
    ("spring climb", 5, [], ["spring", "jump"]),
    ("guard post", 8, [], ["jump"]),
    ("dash hall", 7, [], ["dash"]),
    ("garden", 2, ["dash"], []),
    ("rooftops", 6, [], ["dash", "spring"]),
    ("tower", 9, [], ["dash", "spring", "jump"]),
]

# The fix: the garden moves before the dash hall, where it is also the rest after the guard post, and a fountain
# gives a rest after the dash hall.
fixed = draft[:5] + [draft[6], draft[5], ("fountain", 3, [], [])] + draft[7:]

def check(level):
    problems = []
    taught = set()
    for i, (name, intensity, teaches, tests) in enumerate(level):
        for mechanic in tests:
            if mechanic not in taught:
                problems.append(f"{name}: tests {mechanic} before any room teaches it")
        taught.update(teaches)
        if i > 0:
            before, before_intensity = level[i - 1][0], level[i - 1][1]
            if before_intensity >= PEAK and intensity > REST:
                problems.append(f"{name}: intensity {intensity} right after {before} at {before_intensity}, with no rest between")
    return problems

for label, level in (("draft", draft), ("fixed", fixed)):
    print(label + ":", " ".join(f"{name}={intensity}" for name, intensity, _, _ in level))
    for line in check(level) or ["no problems found"]:
        print("  " + line)

spec = {
    "kind": "line",
    "series": [
        {"name": "draft", "x": list(range(1, len(draft) + 1)), "y": [r[1] for r in draft]},
        {"name": "fixed", "x": list(range(1, len(fixed) + 1)), "y": [r[1] for r in fixed]},
    ],
    "xLabel": "Room, in the order the player meets it", "yLabel": "Intensity (0 to 10)", "yMin": 0, "yMax": 10,
    "hlines": [{"y": PEAK, "label": "a peak"}, {"y": REST, "label": "a rest"}], "points": True,
}
print(json.dumps(spec))
