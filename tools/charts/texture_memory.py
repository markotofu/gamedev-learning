"""Numbers for the chart in the assets-import lesson: the memory one 2048 x 2048 texture takes under five import settings.

Each mipmap level halves both sides down to 1 x 1, and every level costs width x height x bits per pixel / 8 bytes:
RGBA32 stores 32 bits per pixel, BC7 8 and BC1 (DXT1) 4. Block formats round the smallest levels up to whole 4 x 4
blocks, which adds a few dozen bytes and is left out here.

    python tools/charts/texture_memory.py
"""


def texture_bytes(width, height, bits_per_pixel, mipmaps=True):
    total, w, h = 0, width, height
    while True:
        total += w * h * bits_per_pixel // 8
        if not mipmaps or (w == 1 and h == 1):
            return total
        w, h = max(1, w // 2), max(1, h // 2)


MB = 1024 * 1024
settings = [
    ("RGBA32", 2048, 32, False),
    ("RGBA32 + mips", 2048, 32, True),
    ("BC7 + mips", 2048, 8, True),
    ("BC1 + mips", 2048, 4, True),
    ("BC7 + mips, Max Size 1024", 1024, 8, True),
]
print('x:', [name for name, *_ in settings])
print('MB:', [round(texture_bytes(size, size, bits, mips) / MB, 2) for _, size, bits, mips in settings])
