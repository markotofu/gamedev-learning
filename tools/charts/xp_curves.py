"""Numbers for the chart in the balance-curves lesson: XP needed for each level under three curve shapes.

The three curves are tuned to agree at level 10 (1000 XP): linear 100 x L, quadratic 10 x L^2 and exponential
1000 x 1.2^(L - 10), each rounded to a whole number of XP. The script prints the XP from each level to the next for
levels 1 to 25.

    python tools/charts/xp_curves.py
"""
LEVELS = list(range(1, 26))
print('x:', LEVELS)
print('Linear, 100 x L:', [round(100 * L) for L in LEVELS])
print('Quadratic, 10 x L^2:', [round(10 * L ** 2) for L in LEVELS])
print('Exponential, 1000 x 1.2^(L - 10):', [round(1000 * 1.2 ** (L - 10)) for L in LEVELS])
