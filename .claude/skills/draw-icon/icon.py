"""Helpers for drawing the desktop icons. Run directly to check every icon and build a preview sheet."""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SIZE = 32
PALETTE = {
    'ink': '1a1726', 'slate': '4b4a63', 'steel': '8a8ba3', 'silver': 'c3c6d4', 'white': 'f6f5ee',
    'plastic-light': 'ece3c9', 'plastic': 'd0c3a0', 'plastic-dark': 'a39470', 'plastic-shadow': '6f6349',
    'blue-light': '6f9bff', 'blue': '2a48e0', 'blue-dark': '17248f',
    'green-light': '8fdb7e', 'green': '3f9d5a', 'green-dark': '1f5c46',
    'copper-light': 'f7b96b', 'copper': 'd9803f', 'copper-dark': '8f4526',
    'pink': 'f28fb5', 'pink-dark': 'b8497f', 'violet-light': 'b79af0', 'violet': '7a55c7',
    'yellow': 'f6d44d', 'red': 'd8434a',
}
RGBA = {name: (*bytes.fromhex(code), 255) for name, code in PALETTE.items()}


class Icon:
    def __init__(self):
        self.image = Image.new('RGBA', (SIZE, SIZE))
        self.draw = ImageDraw.Draw(self.image)

    def rect(self, x0, y0, x1, y1, color):
        self.draw.rectangle((x0, y0, x1, y1), fill=RGBA[color])

    def line(self, points, color):
        self.draw.line(points, fill=RGBA[color])

    def polygon(self, points, color):
        self.draw.polygon(points, fill=RGBA[color])

    def box(self, x0, y0, x1, y1, depth, front, top, side):
        """A front face, with the top and right side receding up and to the right."""
        for k in range(1, depth + 1):
            self.line((x0 + k, y0 - k, x1 + k, y0 - k), top)
            self.line((x1 + k, y0 - k, x1 + k, y1 - k), side)
        self.rect(x0, y0, x1, y1, front)

    def save(self, path):
        """Adds the outline and writes the file."""
        shape = self.image.getchannel('A').load()
        for x in range(SIZE):
            for y in range(SIZE):
                around = [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
                if not shape[x, y] and any(0 <= i < SIZE and 0 <= j < SIZE and shape[i, j] for i, j in around):
                    self.image.putpixel((x, y), RGBA['ink'])
        self.image.save(path)


def problems(image):
    pixels = [color for _, color in image.convert('RGBA').getcolors(SIZE * SIZE * 4)]
    if image.size != (SIZE, SIZE):
        yield f'is {image.size}, not {SIZE}x{SIZE}'
    if stray := {p for p in pixels if p[3]} - set(RGBA.values()):
        yield f'uses {len(stray)} colors outside the palette'


if __name__ == '__main__':
    paths = sorted(Path('src/icons').glob('*.png'))
    sheet = Image.new('RGB', (210 * len(paths), 180), '#6e608c')
    failed = False
    for i, path in enumerate(paths):
        image = Image.open(path)
        for problem in problems(image):
            failed = True
            print(f'{path.name} {problem}')
        image = image.convert('RGBA')
        big = image.resize((160, 160), Image.Resampling.NEAREST)
        sheet.paste(big, (210 * i + 5, 10), big)
        sheet.paste(image, (210 * i + 170, 138), image)
    sheet.save('/tmp/icons.png')
    print(f'Checked {len(paths)} icons. Sheet: /tmp/icons.png')
    sys.exit(failed)
