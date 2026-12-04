"""Numbers for the chart in the touch-mobile lesson: how big the same button is, in millimetres, on five screens.

The button is 100 units wide on a Canvas whose Canvas Scaler has a Reference Resolution of 1920 x 1080. Each screen is
held in landscape, and is described by its size and resolution, from which its dots per inch follow:
dpi = diagonal in pixels / diagonal in inches.

- Constant Pixel Size: the button is 100 pixels on every screen, so it is 100 / dpi inches wide.
- Scale With Screen Size, Match 1 (the height): the button keeps 100 / 1080 of the screen's height, so it is that
  fraction of the screen's physical height.

The horizontal line in the chart is 48 dp, the smallest touch target in Android's accessibility guidelines. A dp is
about one pixel at 160 dpi, so 48 dp is about 48 / 160 of an inch.

    python tools/charts/touch_sizes.py
"""
import math

MM_PER_INCH = 25.4
BUTTON = 100                 # canvas units, and pixels for Constant Pixel Size
REF_HEIGHT = 1080            # the Reference Resolution's height

# name, diagonal in inches, width and height in pixels (landscape)
SCREENS = [
    ('24-inch monitor', 24.0, 1920, 1080),
    ('14-inch laptop', 14.0, 1920, 1200),
    ('10.9-inch tablet', 10.9, 2360, 1640),
    ('6.1-inch phone', 6.1, 2556, 1179),
    ('5.4-inch phone', 5.4, 2340, 1080),
]

names, pixel_size, scaled_size = [], [], []
for name, inches, w, h in SCREENS:
    dpi = math.hypot(w, h) / inches
    height_mm = h / dpi * MM_PER_INCH
    names.append(name)
    pixel_size.append(round(BUTTON / dpi * MM_PER_INCH, 1))
    scaled_size.append(round(BUTTON / REF_HEIGHT * height_mm, 1))
    print(f'{name}: {dpi:.0f} dpi, {height_mm:.0f} mm tall')

print('x:', names)
print('Constant Pixel Size, 100 pixels:', pixel_size)
print('Scale With Screen Size, 100 of 1080 units:', scaled_size)
print('48 dp:', round(48 / 160 * MM_PER_INCH, 1), 'mm')

# How many canvas units a control needs to be 48 dp wide on each screen, with Scale With Screen Size and Match 1
target_mm = 48 / 160 * MM_PER_INCH
for name, inches, w, h in SCREENS:
    height_mm = h / (math.hypot(w, h) / inches) * MM_PER_INCH
    print(f'{name}: {target_mm / height_mm * REF_HEIGHT:.0f} units for {target_mm:.1f} mm')
