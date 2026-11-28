"""Numbers for the chart in the pathfinding-astar lesson: cells expanded by Dijkstra and by A* as a map grows.

Each map is an n by n grid, open except for a wall across the middle row with one gap at the far end, so that the path
has to detour. The search goes from the top-left corner to the bottom-left corner on a 4-connected grid with unit
costs. A* uses the Manhattan distance and breaks ties between equal f towards the cell nearer the goal; Dijkstra is
the same search with h = 0. The script prints the number of cells each one expands before it reaches the goal.

    python tools/charts/astar_expanded.py
"""
import heapq


def grid(n):
    wall_row = n // 2
    return [[(r == wall_row and c < n - 1) for c in range(n)] for r in range(n)]   # True = wall


def expanded(n, use_h):
    walls = grid(n)
    start, goal = (0, 0), (n - 1, 0)

    def h(cell):
        return abs(cell[0] - goal[0]) + abs(cell[1] - goal[1]) if use_h else 0

    open_set = [(h(start), h(start), 0, start)]
    g, count = {start: 0}, 0
    while open_set:
        f, _, cost, cell = heapq.heappop(open_set)
        if cost > g[cell]:
            continue
        count += 1
        if cell == goal:
            return count
        r, c = cell
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < n and 0 <= nc < n and not walls[nr][nc] and cost + 1 < g.get((nr, nc), 10 ** 9):
                g[(nr, nc)] = cost + 1
                heapq.heappush(open_set, (cost + 1 + h((nr, nc)), h((nr, nc)), cost + 1, (nr, nc)))
    return count


sizes = [10, 20, 30, 40, 50, 60, 70, 80]
print('x:', sizes)
print('Dijkstra:', [expanded(n, False) for n in sizes])
print('A*, Manhattan:', [expanded(n, True) for n in sizes])
