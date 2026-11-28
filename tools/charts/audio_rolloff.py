"""Numbers for the chart in the audio lesson: how loud a 3D sound is at each distance from the listener.

An Audio Source with Spatial Blend 1 scales its volume by a rolloff factor. Logarithmic rolloff (the default) gives
Min Distance / distance beyond Min Distance and keeps attenuating past Max Distance; Linear rolloff falls in a
straight line from 1 at Min Distance to 0 at Max Distance (AudioSource.maxDistance in the Unity 6.4 Scripting API).
The script prints the factor every metre from 0 to 20 m for three settings.

    python tools/charts/audio_rolloff.py
"""


def logarithmic(d, min_d):
    return 1.0 if d <= min_d else min_d / d


def linear(d, min_d, max_d):
    if d <= min_d:
        return 1.0
    return max(0.0, (max_d - d) / (max_d - min_d))


xs = list(range(0, 21))
print('x:', xs)
print('Logarithmic, Min Distance 1:', [round(logarithmic(d, 1.0), 3) for d in xs])
print('Logarithmic, Min Distance 4:', [round(logarithmic(d, 4.0), 3) for d in xs])
print('Linear, 1 to 20 m:', [round(linear(d, 1.0, 20.0), 3) for d in xs])
