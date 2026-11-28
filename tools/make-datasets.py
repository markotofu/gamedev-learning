"""Writes the synthetic practice datasets in data/ that lessons and projects load in the in-browser Python.

Every file is made up by this script from fixed seeds, so it is the same on every run. They are labelled
"synthetic" in their names and in js/core/datasets.js: they imitate the kind of data a game produces, not any real
game's numbers.

    python tools/make-datasets.py            writes every dataset
"""
import csv
import os
import random

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'data')

# ---- loot_drops_synthetic.csv (lesson randomness): one row per enemy killed, and what it dropped --------------------
# The drop table the game was designed with: weights per enemy type for each result.
LOOT_TABLE = {
    'grunt':  {'nothing': 60, 'common': 30, 'uncommon': 8, 'rare': 2, 'legendary': 0},
    'archer': {'nothing': 50, 'common': 35, 'uncommon': 11, 'rare': 4, 'legendary': 0},
    'knight': {'nothing': 30, 'common': 40, 'uncommon': 20, 'rare': 9, 'legendary': 1},
    'boss':   {'nothing': 0, 'common': 20, 'uncommon': 40, 'rare': 30, 'legendary': 10},
}
ENEMY_MIX = {'grunt': 55, 'archer': 25, 'knight': 15, 'boss': 5}   # how often each enemy type is killed


def weighted_choice(rng, weights):
    total = sum(weights.values())
    roll = rng.random() * total
    for name, w in weights.items():
        if roll < w:
            return name
        roll -= w
    return name                     # only reached through rounding at the very top of the range


def loot_drops(rows=3000, seed=2026):
    rng = random.Random(seed)
    out = []
    for kill in range(1, rows + 1):
        enemy = weighted_choice(rng, ENEMY_MIX)
        drop = weighted_choice(rng, LOOT_TABLE[enemy])
        out.append({'kill': kill, 'enemy': enemy, 'drop': drop})
    return out


# ---- weapons_balance_synthetic.csv (lesson balance-curves): a balance table of 30 weapons, six per class ----------
# Each class has a design target; every weapon varies around it. One weapon, smg_4, was given the damage of a rifle
# by mistake, so that the table has a real outlier to find.
WEAPON_CLASSES = {          # damage per hit, shots per second, magazine, reload seconds, range in metres, price
    'pistol':  (24, 3.0, 12, 1.2, 30, 300),
    'smg':     (14, 11.0, 30, 2.0, 25, 900),
    'rifle':   (30, 6.0, 30, 2.4, 60, 1500),
    'shotgun': (90, 1.1, 6, 3.0, 12, 1200),
    'sniper':  (120, 0.8, 5, 3.2, 150, 2500),
}


def weapons(seed=7):
    rng = random.Random(seed)
    out = []
    for cls, (damage, rate, magazine, reload, reach, price) in WEAPON_CLASSES.items():
        for i in range(1, 7):
            power = rng.uniform(0.85, 1.15)              # a stronger weapon also costs more
            out.append({
                'weapon': f'{cls}_{i}', 'class': cls,
                'damage': round(damage * power),
                'shots_per_second': round(rate * rng.uniform(0.9, 1.1), 2),
                'magazine': magazine + rng.choice([-2, 0, 0, 2]) if magazine > 6 else magazine,
                'reload_s': round(reload * rng.uniform(0.85, 1.15), 1),
                'range_m': round(reach * rng.uniform(0.8, 1.2)),
                'price': int(round(price * power / 50) * 50),
            })
    for row in out:
        if row['weapon'] == 'smg_4':
            row['damage'] = 29                           # the mistake: a rifle's damage at an SMG's fire rate
    return out


# ---- frame_times_synthetic.csv (lesson profiling-performance): 1200 frames of a made-up wave shooter at 60 fps -------
# The CPU time grows with the number of enemies; every frame allocates a little garbage, and when 1 MB has piled up the
# garbage collector runs and adds a spike. The GPU time is steady except for explosions when a wave is cleared. A frame
# takes as long as the slower of the two, plus 0.3 ms.
def frame_times(frames=1200, seed=60):
    rng = random.Random(seed)
    out, heap, enemies = [], 0.0, 5
    for frame in range(1, frames + 1):
        wave = (frame - 1) // 300                        # four waves of five seconds each
        into = (frame - 1) % 300
        enemies = 5 + wave * 8 + min(into // 6, 40) if into < 260 else max(0, 45 + wave * 8 - (into - 260) * 2)
        alloc = round(2.5 + 0.08 * enemies + rng.uniform(0, 0.8), 2)    # kilobytes of garbage this frame
        heap += alloc
        collect = heap >= 1024
        cpu = 6.0 + 0.16 * enemies + rng.gauss(0, 0.35)
        if collect:
            cpu += rng.uniform(6.0, 9.0)
            heap = 0.0
        explosion = 260 <= into < 270
        gpu = 7.0 + rng.gauss(0, 0.3) + (5.0 if explosion else 0.0)
        out.append({
            'frame': frame, 'enemies': enemies,
            'cpu_ms': round(cpu, 2), 'gpu_ms': round(gpu, 2),
            'frame_ms': round(max(cpu, gpu) + 0.3, 2),
            'gc_alloc_kb': alloc, 'gc_collect': int(collect),
        })
    return out


# ---- playtest_sessions_synthetic.csv (lesson playtesting-telemetry): what 60 players did in a five-level platformer -
# One row per event: an attempt starts, the player dies at some distance along the level, completes it, or quits after
# a death. Each level has hazards at fixed distances; level 3 has a jump at 42 m that is much too hard, so that the data
# has a real difficulty spike to find. Players get a little better with every retry.
LEVELS = {                     # length in metres, then hazards as (distance, chance of dying there on a first try)
    1: (40, [(25, 0.10)]),
    2: (55, [(20, 0.15), (45, 0.15)]),
    3: (60, [(18, 0.10), (42, 0.65)]),
    4: (70, [(30, 0.20), (60, 0.20)]),
    5: (80, [(25, 0.15), (50, 0.15), (72, 0.15)]),
}


def playtests(players=60, seed=12):
    rng = random.Random(seed)
    out = []
    for p in range(1, players + 1):
        session = f's{p:02d}'
        speed = rng.uniform(4.0, 6.0)                    # metres per second
        for level, (length, hazards) in LEVELS.items():
            deaths, attempt, done, quit = 0, 0, False, False
            while not done and not quit:
                attempt += 1
                out.append({'session': session, 'level': level, 'attempt': attempt, 'event': 'start', 'time_s': 0.0, 'x_m': 0.0})
                skill = 0.85 ** (attempt - 1)
                died_at = None
                for x, chance in hazards:
                    if rng.random() < chance * skill:
                        died_at = x + rng.uniform(-1.5, 1.5)
                        break
                if died_at is None:
                    t = length / speed * rng.uniform(0.95, 1.15)
                    out.append({'session': session, 'level': level, 'attempt': attempt, 'event': 'complete', 'time_s': round(t, 1), 'x_m': float(length)})
                    done = True
                else:
                    deaths += 1
                    t = died_at / speed * rng.uniform(0.95, 1.2)
                    out.append({'session': session, 'level': level, 'attempt': attempt, 'event': 'death', 'time_s': round(t, 1), 'x_m': round(died_at, 1)})
                    if rng.random() < 0.04 + 0.08 * deaths:
                        out.append({'session': session, 'level': level, 'attempt': attempt, 'event': 'quit', 'time_s': round(t, 1), 'x_m': round(died_at, 1)})
                        quit = True
            if quit:
                break
    return out


def write(name, rows):
    os.makedirs(DATA, exist_ok=True)
    path = os.path.join(DATA, name)
    with open(path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()), lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
    print(f'{name}: {len(rows)} rows, {os.path.getsize(path)} bytes')


if __name__ == '__main__':
    write('loot_drops_synthetic.csv', loot_drops())
    write('weapons_balance_synthetic.csv', weapons())
    write('frame_times_synthetic.csv', frame_times())
    write('playtest_sessions_synthetic.csv', playtests())
