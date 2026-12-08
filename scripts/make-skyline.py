"""Make the skyline's navy ground transparent, so the landmarks can sit on any navy surface and
rise one by one (see .skyline in site.css).

The brochure skyline is gold line art and one blue panel (the Ishtar Gate) on solid navy. Each
pixel is unmixed: its share of gold over the navy ground becomes its opacity, so the faint lines
(sun, water, hatching) stay faint and the edges stay smooth; the gate's panel stays opaque.

    python -I scripts/make-skyline.py

Needs Pillow, numpy and opencv-python. Reads src/assets/img/skyline-2040.webp; writes
src/assets/img/skyline-lines-1020.webp and -2040.webp, and prints the CSS for the landmark parts.
"""
import cv2
import numpy as np
from PIL import Image

SRC = "src/assets/img/skyline-2040.webp"
OUT = "src/assets/img/skyline-lines-{w}.webp"
GROUND = 476  # top of the ground line: landmarks above, ground and water below
# Landmark columns (source x), split where the columns are empty, so no shape is cut.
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
        im.save(OUT.format(w=width), "WEBP", lossless=True, quality=100, method=6)
        print(OUT.format(w=width))

    def rule(name, x0, x1, y0, y1):
        pw, ph = x1 - x0, y1 - y0
        pos = lambda a, size, total: 0 if size == total else round(a / (total - size) * 100, 3)
        return (f".sk-{name} {{ left: {round(x0 / w * 100, 3)}%; width: {round(pw / w * 100, 3)}%; "
                f"top: {round(y0 / h * 100, 3)}%; height: {round(ph / h * 100, 3)}%; "
                f"background-size: {round(w / pw * 100, 3)}% {round(h / ph * 100, 3)}%; "
                f"background-position: {pos(x0, pw, w)}% {pos(y0, ph, h)}%; }}")

    for name, x0, x1 in PARTS:
        print(rule(name, x0, x1, 0, GROUND))
    print(rule("ground", 0, w, GROUND, h))


if __name__ == "__main__":
    main()
