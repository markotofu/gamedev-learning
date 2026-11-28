"""Chart data for the lesson cs-variables: the gap between a number and the next larger number that a float (32 bits,
the type of Unity positions) and a double (64 bits) can store, for numbers from 1 to 1,000,000.
Prints the chart spec as JSON.   python tools/charts/float_precision.py"""
import json

import numpy as np

sizes = [1, 10, 100, 1000, 10000, 100000, 1000000]
spec = {
    "kind": "line",
    "x": sizes,
    "series": [
        {"name": "float (32 bits)", "y": [float(np.spacing(np.float32(v))) for v in sizes]},
        {"name": "double (64 bits)", "y": [float(np.spacing(np.float64(v))) for v in sizes], "dash": True},
    ],
    "xLabel": "Size of the number (distance from 0)",
    "yLabel": "Gap to the next storable number",
    "xLog": True,
    "yLog": True,
    "hlines": [{"y": 0.001, "label": "1 mm"}],
}
print(json.dumps(spec))
