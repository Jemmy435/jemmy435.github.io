"""Cut the Ousia orb's layers out of the concept art (a PNG with a transparent background).

    python3 scripts/cut-ousia.py path/to/ousia-concept.png [out_dir]

The concept is a glass marble in the middle of a ring of water, crystals and
glow. The hero turns the ring counter-clockwise round the marble while the
marble stays still, so the two are cut apart:

  ousia.webp       the ring, re-centred on the marble. Close to the marble the
                   glow is made the same all the way round, and the marble's
                   place is filled with its glow, so the ring can turn under it
                   without a seam and the hole never shows during the morph.
  ousia-haze.webp  a soft blur of the ring, for the slower layer behind it.
  ousia-core.webp  the marble on its own, cut on its glass edge.
  ousia-flow.webp  where the water may move (white) and where it must not
                   (black): the crystals, padded, and the marble's edge. The
                   hero's water shader (OusiaWater.tsx) wobbles the ring by
                   this much, so the water jiggles and the crystals stay solid.

The marble is found by fitting a circle to its glass edge (the sharp fall in
brightness just outside the bright rim line). Needs numpy, scipy, opencv and Pillow.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / "public" / "orb"
S = 1024  # size of the ring texture
HAZE = 256  # size of the blurred copy
FLOW = 256  # size of the water map

# Crystals that touch the solid middle of the art, where transparency can't tell them from the water.
# Traced by hand on the re-centred ring (x, y in pixels of the 1024px texture); the free-floating
# crystals are found automatically, as solid islands in the see-through haze.
CRYSTALS = [
    [(543, 290), (552, 285), (605, 286), (670, 296), (735, 304), (775, 311), (793, 322), (806, 345), (809, 364),
     (790, 370), (757, 368), (742, 340), (720, 330), (672, 326), (640, 322), (600, 321), (570, 323), (546, 320)],
    [(626, 334), (636, 324), (660, 330), (671, 345), (664, 357), (640, 357), (628, 349)],
    [(680, 354), (690, 343), (708, 346), (722, 358), (726, 372), (712, 377), (690, 373), (681, 365)],
    [(752, 386), (765, 375), (782, 371), (805, 384), (822, 402), (832, 420), (827, 436), (800, 441), (775, 430), (758, 412)],
    [(213, 362), (232, 364), (254, 388), (270, 414), (270, 454), (289, 508), (293, 560), (272, 562), (245, 536),
     (214, 496), (195, 446), (196, 390)],
    [(600, 756), (607, 782), (592, 812), (585, 832), (573, 843), (540, 858), (528, 845), (526, 800), (542, 780),
     (570, 770), (584, 764)],
]
PAD = 18  # px kept still round each crystal: more than the shader's largest push, so no crystal edge is smeared


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def find_marble(rgba):
    """Centre and radius of the marble's glass edge: a rough centre from its dark inside, the radius from the
    sharpest fall in the average brightness going outward, then circle fits to the edge found along each angle
    (dropping outliers: crystals in front, glints)."""
    lum = rgba[..., :3].mean(2)
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w]
    dark = (lum < 95) & (np.hypot(xx - w / 2, yy - h / 2) < 0.17 * w)
    cx, cy = xx[dark].mean(), yy[dark].mean()
    th = np.radians(np.arange(0, 360, 1.0))

    def rays(r0, r1):
        rs = np.arange(r0, r1, 0.25)
        X = cx + np.cos(th)[:, None] * rs[None]
        Y = cy + np.sin(th)[:, None] * rs[None]
        return rs, map_coordinates(lum, [Y, X], order=1)

    rs, prof = rays(0.04 * w, 0.3 * w)
    R = rs[np.argmin(np.diff(prof.mean(0)))]
    for span in (0.2, 0.12, 0.08, 0.08):
        rs, prof = rays((1 - span) * R, (1 + span) * R)
        r = rs[np.argmin(np.diff(prof, axis=1), axis=1)]
        px, py = cx + r * np.cos(th), cy + r * np.sin(th)
        keep = np.ones_like(px, bool)
        for _ in range(3):
            A = np.c_[2 * px[keep], 2 * py[keep], np.ones(keep.sum())]
            (a, b, c), *_ = np.linalg.lstsq(A, px[keep] ** 2 + py[keep] ** 2, rcond=None)
            R = np.sqrt(c + a * a + b * b)
            res = np.abs(np.hypot(px - a, py - b) - R)
            keep = res < max(2.0, 2.5 * np.median(res[keep]))
        cx, cy = a, b
    print(f"edge fit: {keep.sum()}/360 angles, median error {np.median(res[keep]):.2f}px")
    return cx, cy, R


def premul(rgba):
    out = rgba.copy()
    out[..., :3] *= rgba[..., 3:4] / 255.0
    return out


def unpremul(p):
    out = p.copy()
    a = p[..., 3:4] / 255.0
    out[..., :3] = np.where(a > 1e-4, p[..., :3] / np.maximum(a, 1e-4), 0)
    return np.clip(out, 0, 255)


def save(rgba, name, size=None):
    img = Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8), "RGBA")
    if size and img.size != (size, size):
        img = img.resize((size, size), Image.LANCZOS)
    path = OUT / f"{name}.webp"
    img.save(path, "WEBP", quality=88, method=6, alpha_quality=100)
    print(f"{path.name}: {img.size[0]}px, {path.stat().st_size // 1024} KB")


def main():
    src = np.asarray(Image.open(SRC).convert("RGBA")).astype(np.float64)
    cx, cy, R = find_marble(src)
    print(f"marble: centre ({cx:.2f}, {cy:.2f}), radius {R:.2f}px")

    # Re-centre on the marble (premultiplied, so transparent pixels don't bleed colour into edges).
    # Pixel indices are pixel centres, so the image's middle is at S/2 - 0.5.
    scale = S / src.shape[1]
    M = np.float32([[scale, 0, S / 2 - 0.5 - cx * scale], [0, scale, S / 2 - 0.5 - cy * scale]])
    p = cv2.warpAffine(premul(src).astype(np.float32), M, (S, S), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    p = np.clip(p.astype(np.float64), 0, 255)
    R *= scale
    yy, xx = np.mgrid[0:S, 0:S]
    r = np.hypot(xx - S / 2 + 0.5, yy - S / 2 + 0.5)

    # The marble alone: its glass edge, antialiased over a pixel
    core_a = 1 - smooth(R - 0.9, R + 0.6, r)
    half = int(np.ceil(R + 3))
    box = slice(S // 2 - half, S // 2 + half)
    core = p[box, box] * core_a[box, box, None]
    save(unpremul(core), "ousia-core")

    # The ring: around the marble, the glow's average at each radius, blended into the art further out
    bins = np.arange(0, R + 48, 1.0)
    idx = np.clip(np.digitize(r, bins) - 1, 0, len(bins) - 1)
    prof = np.zeros((len(bins), 4))
    for c in range(4):
        prof[:, c] = np.bincount(idx.ravel(), weights=p[..., c].ravel(), minlength=len(bins))[: len(bins)]
    prof /= np.maximum(np.bincount(idx.ravel(), minlength=len(bins))[: len(bins), None], 1)
    sym = prof[idx]
    # Under the marble: its rim glow, darkening to its deep indigo toward the middle
    glow = prof[int(R) + 3]
    inner = p[(r < 0.6 * R)].mean(0)
    fill = inner + (glow - inner) * smooth(0.5 * R, R + 1, r)[..., None]
    sym = np.where((r < R + 2)[..., None], fill, sym)
    w = 1 - smooth(R + 6, R + 34, r)
    ring = sym * w[..., None] + p * (1 - w[..., None])
    save(unpremul(ring), "ousia")

    # The slow layer behind: the ring, blurred well past recognition, small
    small = cv2.resize(ring.astype(np.float32), (HAZE, HAZE), interpolation=cv2.INTER_AREA)
    haze = cv2.GaussianBlur(small, (0, 0), HAZE / 20)
    save(unpremul(haze.astype(np.float64)), "ousia-haze")

    # Where the water may move: everywhere but the crystals (padded) and a band round the marble's edge
    solid = (ring[..., 3] > 0.97 * 255).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    middle = lab[S // 2, S // 2]
    still = np.zeros((S, S), np.uint8)
    for i in range(1, n):
        if i != middle and stats[i, cv2.CC_STAT_AREA] >= 40:
            still[lab == i] = 1
    for poly in CRYSTALS:
        cv2.fillPoly(still, [np.int32(poly)], 1)
    still = cv2.dilate(still, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * PAD + 1, 2 * PAD + 1)))
    still = cv2.GaussianBlur(still.astype(np.float32), (0, 0), PAD / 2.5)
    flow = (1 - np.clip(still * 1.6, 0, 1)) * smooth(R + 14, R + 46, r)
    small = cv2.resize(flow.astype(np.float32), (FLOW, FLOW), interpolation=cv2.INTER_AREA)
    img = Image.fromarray(np.clip(small * 255 + 0.5, 0, 255).astype(np.uint8), "L")
    img.save(OUT / "ousia-flow.webp", "WEBP", lossless=True)
    print(f"ousia-flow.webp: {FLOW}px, {(OUT / 'ousia-flow.webp').stat().st_size // 1024} KB, "
          f"{int((small > 0.5).mean() * 100)}% of the square free to move")
    print(f"marble at {2 * R / S:.4f} of the ring's width; core image {2 * half}px")


if __name__ == "__main__":
    main()
