"""Trace the brochure's logo (a soft, blurry raster) into a crisp two-colour SVG.

The brochure only contains the logo as a 1977x814 bitmap with blurred edges, so any resized copy
looks soft. This script separates the white and gold parts, traces the outline of each, and writes
smooth vector paths, so the logo stays sharp at every size and screen density.

    python -I scripts/trace-logo.py path/to/بروشور_الجياد_.pdf

Needs pymupdf, Pillow, numpy and opencv-python. Output: src/assets/img/logo-light.svg
"""
import io
import sys

import cv2
import numpy as np
import pymupdf
from PIL import Image

LOGO_XREF, MASK_XREF = 1904, 1918  # logo bitmap and its transparency mask in the brochure PDF
SCALE = 4  # trace on a 4x upsampled copy: smoother curves from the blurred source
SOFTEN = 0.9  # smoothing before tracing, in source pixels: evens out the bumpy blurred edges
MIN_GOLD_AREA = 40  # gold areas smaller than this (source pixels) are colour noise
GRID = 2  # SVG coordinates are source pixels x GRID, rounded
EPSILON = 1.5  # outline simplification, in upsampled pixels (lower = more detail, bigger file)
OUT = "src/assets/img/logo-light.svg"


def load(pdf_path):
    doc = pymupdf.open(pdf_path)
    rgb = Image.open(io.BytesIO(doc.extract_image(LOGO_XREF)["image"])).convert("RGB")
    alpha = Image.open(io.BytesIO(doc.extract_image(MASK_XREF)["image"])).convert("L")
    return np.asarray(rgb, dtype=np.float32) / 255, np.asarray(alpha, dtype=np.float32) / 255


def gold_colour(rgb, alpha):
    r, b = rgb[..., 0], rgb[..., 2]
    solid_gold = (alpha > 0.98) & (r - b > 0.25)
    return tuple(int(round(v * 255)) for v in np.median(rgb[solid_gold], axis=0))


def masks(rgb, alpha, gold):
    """Binary masks at SCALE x: the whole logo shape, and the gold parts inside it.

    The white layer is the full silhouette and gold is drawn on top, so the two colours meet
    without a seam. Gold is decided per pixel from colour (red minus blue).
    """
    h, w = alpha.shape
    up = lambda m: cv2.GaussianBlur(cv2.resize(m, (w * SCALE, h * SCALE), interpolation=cv2.INTER_CUBIC), (0, 0), SOFTEN * SCALE)
    shape = up(alpha) > 0.5
    w_gold = np.clip((rgb[..., 0] - rgb[..., 2]) / ((gold[0] - gold[2]) / 255), 0, 1)
    # The bitmap's colour is exact even at its soft edges (straight, not premultiplied alpha), so use
    # it wherever the logo is visible, and carry it into the transparent border so that smoothing
    # does not pull the gold edge inward and leave a white rim.
    visible = alpha > 0.05
    w_visible = np.where(visible, w_gold, 0).astype(np.float32)
    w_gold = np.where(visible, w_visible, cv2.dilate(w_visible, np.ones((15, 15), np.uint8)))
    gold_mask = (up(w_gold) > 0.5) & shape
    # Drop tiny gold flecks (colour noise on the edges of white letters); real gold marks are larger.
    n, labels, stats, _ = cv2.connectedComponentsWithStats(gold_mask.astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool)
    keep[1:] = stats[1:, cv2.CC_STAT_AREA] >= MIN_GOLD_AREA * SCALE * SCALE
    return shape.astype(np.uint8), keep[labels].astype(np.uint8)


def trace(binary):
    contours, _ = cv2.findContours(binary, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    parts = []
    for c in contours:
        if cv2.contourArea(c) < 6 * SCALE * SCALE:  # specks
            continue
        pts = cv2.approxPolyDP(c, EPSILON, True)[:, 0, :].astype(np.float64) / SCALE
        if len(pts) < 3:
            continue
        # Smooth closed curve: run through the midpoints of each edge, using the vertices as
        # quadratic control points (removes the stair-steps of a pixel outline).
        # Whole numbers on a 2x grid (half-pixel precision) keep the file small.
        mids = np.rint((pts + np.roll(pts, -1, axis=0)) * GRID / 2).astype(int)
        pts = np.rint(pts * GRID).astype(int)
        d = [f"M{mids[-1][0]} {mids[-1][1]}"]
        d += [f"Q{p[0]} {p[1]} {m[0]} {m[1]}" for p, m in zip(pts, mids)]
        parts.append("".join(d) + "Z")
    return "".join(parts)


def main(pdf_path):
    rgb, alpha = load(pdf_path)
    gold = gold_colour(rgb, alpha)
    shape, gold_mask = masks(rgb, alpha, gold)
    h, w = alpha.shape
    hex_gold = "#%02X%02X%02X" % gold
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w * GRID} {h * GRID}" width="{w}" height="{h}">'
        f'<path fill="#FFF" fill-rule="evenodd" d="{trace(shape)}"/>'
        f'<path fill="{hex_gold}" fill-rule="evenodd" d="{trace(gold_mask)}"/>'
        "</svg>\n"
    )
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"{OUT}: {len(svg) // 1024} KB, gold {hex_gold}, {w}x{h}")


if __name__ == "__main__":
    main(sys.argv[1])
