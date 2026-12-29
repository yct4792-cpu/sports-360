#!/usr/bin/env python3
"""Contact sheet: python3 -I tools/sheet.py out.png suffix(real|xray) id1,id2,..."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
S = Path(__file__).resolve().parent.parent / 'test' / 'shots'
out, suf, ids = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
cols = 5
W, H = 300, 370
im = Image.new('RGB', (cols * W, H * ((len(ids) + cols - 1) // cols)), 'white')
d = ImageDraw.Draw(im)
for i, n in enumerate(ids):
    p = S / f'{n}-{suf}.png'
    x, y = (i % cols) * W, (i // cols) * H
    if p.exists():
        a = Image.open(p).convert('RGB')
        a.thumbnail((W - 4, H - 18))
        im.paste(a, (x + 2, y + 16))
    d.text((x + 4, y + 3), n, fill='black')
im.save(out)
