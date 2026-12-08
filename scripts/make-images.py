"""Builds the site's images from Al-Jiyad's own brochure (PDF).

Nothing is generated or invented: every image is the company's own artwork or event photo,
cropped and resized only. Run again if the brochure is updated (xref numbers may change).

    python -I scripts/make-images.py <brochure.pdf>

Needs: pip install pymupdf pillow
"""
import os, sys
import pymupdf
from PIL import Image

pdf_path = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "img")
os.makedirs(OUT, exist_ok=True)
doc = pymupdf.open(pdf_path)


def pdf_image(xref):
    """Image from the PDF with its transparency mask applied."""
    pix = pymupdf.Pixmap(doc, xref)
    smask = next((i[1] for p in doc for i in p.get_images(full=True) if i[0] == xref), 0)
    if smask:
        pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, smask))
    mode = "RGBA" if pix.alpha else "RGB"
    if pix.n - pix.alpha != 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        mode = "RGBA" if pix.alpha else "RGB"
    return Image.frombytes(mode, (pix.width, pix.height), pix.samples)


def save(im, name, widths, quality=72):
    """WebP at each width, never upscaled. Returns the widths actually written."""
    done = []
    for w in widths:
        w = min(w, im.width)
        if w in done:
            continue
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, f"{name}-{w}.webp"), "WEBP", quality=quality, method=6)
        done.append(w)
    print(f"{name}: {im.width}x{im.height} -> {done}")
    return done


def opaque(im):
    return im.convert("RGB") if im.mode != "RGBA" else im


# Logo, white + gold with transparency (brochure cover)
# The logo (xref 1904) is traced to a sharp SVG by scripts/trace-logo.py instead.

# Skyline of Iraqi landmarks on navy (brochure p10)
save(pdf_image(120).convert("RGB"), "skyline", [2040], quality=70)  # source for make-skyline.py

# Event photos (brochure pp. 5, 7, 9, 13, 14). Names describe the picture.
photos = {
    150: "opening-guests",      # p13 main: officials at the official opening
    152: "reception-arch",      # p13: guard of honour and flower arch at the entrance
    154: "ceremony-hall",       # p13: marquee and guest seating
    156: "stage-screen",        # p13: stage, screen and lighting
    171: "conference-hall",     # p14: conference hall with the official platform
    173: "vip-row",             # p14: VIP seating in front of the platform
    175: "team-stage",          # p14: the Al-Jiyad team at an opening ceremony
    163: "team-field",          # p14: the field organizing team
}
for xref, name in photos.items():
    save(pdf_image(xref).convert("RGB"), name, [640, 1280], quality=70)

# Background pattern tile cut from the brochure's own artwork (one repeat, 170 px at 240 dpi)
cover = pdf_image(1921).convert("RGB")
cover.crop((425, 425, 595, 595)).save(os.path.join(OUT, "pattern-navy.webp"), "WEBP", quality=80)
# Gold corner ornament from the cover frame, made transparent (gold pixels kept, navy dropped)
corner = cover.crop((120, 120, 340, 340)).convert("RGBA")
px = corner.load()
for y in range(corner.height):
    for x in range(corner.width):
        r, g, b, _ = px[x, y]
        gold = max(0, min(255, int((r - b) * 3.2)))  # gold has r >> b; navy has b > r
        px[x, y] = (191, 160, 104, gold)
corner.save(os.path.join(OUT, "corner.webp"), "WEBP", quality=90)

# Gold horse (brochure p2, transparent) for the "why the name" section
save(pdf_image(12).convert("RGBA"), "horse-gold", [320, 404], quality=85)

# Gold horse: favicon + apple touch icon on navy
horse = pdf_image(12).convert("RGBA")
for size, name in ((48, "favicon-48.png"), (180, "apple-touch-icon.png"), (512, "icon-512.png")):
    tile = Image.new("RGBA", (size, size), (27, 53, 92, 255))
    h = horse.copy()
    h.thumbnail((int(size * 0.8), int(size * 0.8)), Image.LANCZOS)
    tile.alpha_composite(h, ((size - h.width) // 2, (size - h.height) // 2))
    tile.convert("RGB").save(os.path.join(OUT, "..", name), optimize=True)
print("icons done")
