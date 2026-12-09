# Lesson online-multiplayer, chart "Data the server sends each second": a server sends every player one packet per
# snapshot, holding the state of every other player, so the bytes grow with the square of the number of players.
# The same model as the lesson's Python sample: 28 bytes of IPv4 and UDP headers on every packet and 24 bytes for one
# player's state (position 12, facing 4, velocity on the ground 8). Netcode for GameObjects sends only what changed
# and packs values more tightly, so real numbers are lower; the growth is the same.
import json

HEADERS = 28
STATE = 24

def server_upload(players, rate):
    return players * rate * (HEADERS + (players - 1) * STATE)   # bytes per second

PLAYERS = list(range(2, 33, 2))
series = []
for rate in (20, 30, 60):
    y = [round(server_upload(n, rate) * 8 / 1e6, 2) for n in PLAYERS]
    series.append({"name": f"{rate} snapshots a second", "y": y})
    print(rate, "per second:", ", ".join(f"{n}: {v}" for n, v in zip(PLAYERS, y)))

spec = {"kind": "line", "x": PLAYERS, "series": series,
        "xLabel": "Players in the game", "yLabel": "Server upload (Mbit/s)", "yMin": 0}
print(json.dumps(spec))
