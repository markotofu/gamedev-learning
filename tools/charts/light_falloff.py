"""Numbers for the chart in the lights-shadows lesson: how much of the inverse-square light URP keeps with distance.

URP lights a surface at distance d from a point or spot light with 1 / d^2, the inverse-square law, multiplied by a
smoothing factor (1 - saturate((d^2 / r^2)^2))^2 that brings the light to exactly zero at its Range r
(DistanceAttenuation in ShaderLibrary/RealtimeLights.hlsl of URP 17.4, the package in Unity 6.4). The script prints
that factor, the share of the inverse-square light that reaches the surface, every half metre from 0 to 12 m for a
Range of 3, 6 and 10 m.

    python tools/charts/light_falloff.py
"""


def smoothing(d, light_range):
    return max(0.0, 1 - (d * d / (light_range * light_range)) ** 2) ** 2


xs = [0.5 * k for k in range(25)]
print('x:', xs)
for r in (3, 6, 10):
    print(f'Range {r} m:', [round(smoothing(d, r), 3) for d in xs])
