"""Make the skyline's navy ground transparent, so the landmarks can sit on any navy surface and
rise one by one (see .skyline in site.css).

The brochure skyline is gold line art and one blue panel (the Ishtar Gate) on solid navy. Each
pixel is unmixed: its share of gold over the navy ground becomes its opacity, so the faint lines
(sun, water, hatching) stay faint and the edges stay smooth; the gate's panel stays opaque.

    python -I scripts/make-skyline.py

Needs Pillow, numpy and opencv-python. Reads src/assets/img/skyline-2040.webp; writes
src/assets/img/skyline-lines-1020.webp and -2040.webp, src/_includes/partials/skyline-draw.svg (the
outlines of the gold lines, per landmark, for the pen that draws them as the page scrolls).
"""
import cv2
import numpy as np
from PIL import Image

SRC = "src/assets/img/skyline-2040.webp"
OUT = "src/assets/img/skyline-lines-{w}.webp"
GROUND = 476  # top of the ground line: landmarks above, ground and water below
# Landmark columns (source x): which pen group each outline belongs to (by its centre).
DRAW = "src/_includes/partials/skyline-draw.svg"
PARTS = [("palms-a", 100, 289), ("ziggurat", 289, 760), ("gate", 790, 1240), ("palm-b", 1240, 1393),
         ("malwiya", 1393, 1608), ("mosque", 1608, 1834), ("palms-c", 1834, 1975)]


def main():
    img = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
    h, w, _ = img.shape
    r, b = img[..., 0], img[..., 2]
    rb = r - b  # colour: finds the gold and the blue panel (stored at half resolution)
    lum = img @ np.array([0.299, 0.587, 0.114], np.float32)  # brightness: full resolution, used for edges
    navy = np.median(img[5:40, 5:60].reshape(-1, 3), axis=0)
    gold_px = img[rb > 70]
    gold = np.median(gold_px, axis=0)
    luma = lambda c: float(c @ np.array([0.299, 0.587, 0.114]))
    cover = np.clip((lum - luma(navy)) / (luma(gold) - luma(navy)), 0, 1)
    cover[cover < 0.1] = 0  # noise in the navy ground (compression speckle) is not gold
    panel = ((b > 112) & ((b - r) > 60)).astype(np.uint8)
    panel = cv2.morphologyEx(panel, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    panel = cv2.GaussianBlur(panel.astype(np.float32), (3, 3), 0)
    # Flat colours (gold; on the panel, gold mixed into the panel's blue) and 16 opacity steps:
    # the art is two-tone, and flat areas keep the file small.
    blue = np.median(img[(b > 112) & ((b - r) > 60)], axis=0)
    on_panel = np.clip((lum - luma(blue)) / (luma(gold) - luma(blue)), 0, 1)[..., None]
    rgb = np.where(panel[..., None] > 0.5, blue * (1 - on_panel) + gold * on_panel, gold)
    alpha = np.round(np.maximum(cover, panel) * 15) / 15
    rgba = np.dstack([rgb, alpha * 255]).round().clip(0, 255).astype(np.uint8)
    full = Image.fromarray(rgba, "RGBA")
    for width in (2040, 1020):
        im = full if width == w else full.convert("RGBa").resize((width, round(h * width / w)), Image.LANCZOS).convert("RGBA")
        a = np.asarray(im).copy()
        a[..., 3] = np.round(a[..., 3] / 17) * 17  # keep 16 opacity steps after resampling too
        im = Image.fromarray(a, "RGBA")
        im = im.quantize(64, method=Image.Quantize.FASTOCTREE).convert("RGBA")  # two-tone art: 64 colours are plenty
        im.save(OUT.format(w=width), "WEBP", lossless=True, quality=100, method=6)
        print(OUT.format(w=width))

    write_draw(cover, w)


def write_draw(cover, w):
    """Outlines of the solid gold lines, grouped by landmark. Drawn with a stroke as the page scrolls;
    the real art fades in over them at the end, so small tracing flaws never stay on screen."""
    solid = (cover > 0.5).astype(np.uint8)
    solid[GROUND:] = 0  # ground and water: the ground is one straight line, the water comes with the art
    up = cv2.resize(solid * 255, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR)
    contours, _ = cv2.findContours((up > 127).astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    groups = {name: [] for name, _, _ in PARTS}
    for c in contours:
        if cv2.arcLength(c, True) < 24:  # specks
            continue
        pts = cv2.approxPolyDP(c, 1.6, True)[:, 0, :] / 2
        x = (pts[:, 0].min() + pts[:, 0].max()) / 2
        name = next((n for n, x0, x1 in PARTS if x0 <= x < x1), None)
        if name:
            groups[name].append("M" + "L".join(f"{p[0]:g} {p[1]:g}" for p in np.round(pts).astype(int)) + "Z")
    gy, mid = GROUND + 5, w // 2
    out = [f'<path class="sk-pen-ground" d="M{mid} {gy}H84M{mid} {gy}H1956" pathLength="1"/>']
    out += [f'<g class="sk-pen-{n}">' + "".join(f'<path d="{d}" pathLength="1"/>' for d in ds) + "</g>" for n, ds in groups.items()]
    with open(DRAW, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(out) + "\n")
    print(DRAW, sum(map(len, out)) // 1024, "KB")


if __name__ == "__main__":
    main()
