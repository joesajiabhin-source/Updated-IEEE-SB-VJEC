#!/usr/bin/env python3
"""Before/after comparison composite for the IEEE SB VJEC mobile navbar redesign."""
from PIL import Image, ImageDraw, ImageFont

BASE = "/home/z/my-project/download"

def load(p):
    return Image.open(f"{BASE}/{p}").convert("RGB")

# Top strip of each screenshot (where the navbar lives)
before_top    = load("navbar-before-390-top.png")     # OLD: expanded full-width rail (page top)
before_scroll = load("navbar-before-390-scrolled.png") # OLD: scrolled -> nav fully hidden
after_top     = load("nav-after-390-initial.png")      # NEW: expanded rail at page top (identity kept)
after_scroll  = load("nav-after-390-collapsed.png")    # NEW: scrolled -> compact capsule

CROP_H = 210  # focus on the nav zone
pairs = [
    ("BEFORE  -  page top (expanded rail)", before_top.crop((0, 0, 390, CROP_H))),
    ("AFTER   -  page top (expanded rail, unchanged identity)", after_top.crop((0, 0, 390, CROP_H))),
    ("BEFORE  -  scrolled down (nav vanished completely)", before_scroll.crop((0, 0, 390, CROP_H))),
    ("AFTER   -  scrolled down (compact 96px capsule stays available)", after_scroll.crop((0, 0, 390, CROP_H))),
]

PAD = 10
LABEL_H = 34
W = 390 + PAD * 2
H = PAD + 4 * (CROP_H + LABEL_H + PAD)

font = None
for path in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
    try:
        font = ImageFont.truetype(path, 17)
        break
    except Exception:
        continue
if font is None:
    font = ImageFont.load_default()

canvas = Image.new("RGB", (W, H), "#101018")
draw = ImageDraw.Draw(canvas)

y = PAD
for label, img in pairs:
    color = "#ffffff" if label.startswith("BEFORE") else "#7ee0ff"
    draw.text((PAD + 4, y + 7), label, fill=color, font=font)
    y += LABEL_H
    canvas.paste(img, (PAD, y))
    draw.rectangle([PAD - 1, y - 1, PAD + 390, y + CROP_H], outline="#3a3a48", width=1)
    y += CROP_H + PAD

canvas.save(f"{BASE}/navbar-before-after-comparison.png")
print("saved", f"{BASE}/navbar-before-after-comparison.png", canvas.size)
