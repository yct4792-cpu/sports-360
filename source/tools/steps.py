"""one picture with the five step frames of several sports: python3 -I tools/steps.py out.jpg id,id,..."""
import sys
from PIL import Image, ImageDraw
ids = sys.argv[2].split(',')
W = Image.new('RGB', (1500, 400 * len(ids)), 'white')
for i, n in enumerate(ids):
    W.paste(Image.open('test/shots/%s.jpg' % n).crop((0, 0, 1500, 400)), (0, i * 400))
    ImageDraw.Draw(W).rectangle([0, i * 400 + 376, 8 * len(n) + 10, i * 400 + 399], fill='black')
    ImageDraw.Draw(W).text((5, i * 400 + 382), n, fill='white')
W.resize((1125, 300 * len(ids))).save(sys.argv[1], quality=85)
