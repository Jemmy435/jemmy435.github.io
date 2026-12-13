"""Cut the Pneuma orb's layers out of the concept art (light on a dark navy background).

    python3 scripts/cut-pneuma.py path/to/pneuma-concept.png [out_dir]

The concept is a glowing gold sphere with needles of light shooting out of it,
in a swirl of gold and teal wisps, drawn as light on a dark background. Pneuma
is the light theme, so the light is first lifted off the background (for each
pixel, the least-opaque colour that adds up to it over the navy), then given a
soft halo in its own colours, deeper and richer, underneath: on an ivory page
light only reads with something to shine against. Writes:

  pneuma.webp       the wisps, re-centred on the sphere, with the needles and the
                    sparkles next to the sphere painted out (ThemeOrb draws those
                    itself, so they can flicker while the wisps turn), the glow
                    round the sphere evened out and its place filled, as for Ousia.
  pneuma-haze.webp  a soft blur of the wisps, for the slower layer behind them.
  pneuma-core.webp  the sphere on its own, cut on its edge.
  pneuma-flow.webp  where the light may sway (white): everywhere but the sphere's edge.

Needs numpy, scipy, opencv and Pillow.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / "public" / "orb"
S = 1024
HAZE = 256
FLOW = 256
FLOOR = 0.035  # the navy's own faint lift (vignette, noise): not light

# The needles and the sparkles beside the sphere, painted out of the wisps (ThemeOrb draws them).
# In pixels of the concept as given: segments (x0, y0, x1, y1, half-width) and discs (x, y, radius).
NEEDLES = [(357, 395, 416, 446, 5), (402, 397, 406, 442, 4), (329, 482, 386, 492, 5), (465, 367, 472, 407, 4),
           (504, 370, 508, 412, 4), (604, 466, 634, 445, 4), (609, 484, 662, 462, 5), (639, 568, 658, 573, 4)]
SPARKS = [(385, 456, 15), (462, 355, 30), (615, 414, 20)]


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def save(rgba, name, lossless=False):
    img = Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8), "RGBA")
    path = OUT / f"{name}.webp"
    if lossless:
        img.save(path, "WEBP", lossless=True)
    else:
        img.save(path, "WEBP", quality=88, method=6, alpha_quality=100)
    print(f"{path.name}: {img.size[0]}px, {path.stat().st_size // 1024} KB")


def unpremul(p):
    a = p[..., 3:4] / 255.0
    out = p.copy()
    out[..., :3] = np.where(a > 1e-4, p[..., :3] / np.maximum(a, 1e-4), 0)
    return np.clip(out, 0, 255)


def find_sphere(lum, cx, cy, R):
    """Circle fit to the sphere's edge: the sharpest fall in brightness going outward, angle by angle."""
    th = np.radians(np.arange(0, 360, 1.0))

    def rays(r0, r1):
        rs = np.arange(r0, r1, 0.25)
        return rs, map_coordinates(lum, [cy + np.sin(th)[:, None] * rs[None], cx + np.cos(th)[:, None] * rs[None]], order=1)

    for span in (0.08, 0.06, 0.05, 0.05):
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


def main():
    src = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float64)
    h, w = src.shape[:2]
    border = np.concatenate([src[:16].reshape(-1, 3), src[-16:].reshape(-1, 3), src[:, :16].reshape(-1, 3), src[:, -16:].reshape(-1, 3)])
    B = np.median(border, 0)
    print("background", B.round(0))

    # Light over the navy: the least-opaque colour that adds up to each pixel, minus the navy's own lift
    a0 = np.clip(((src - B) / (255 - B)).max(2), 0, 1)
    F = np.clip(B + (src - B) / np.maximum(a0, 1e-3)[..., None], 0, 255)
    a = np.clip((a0 - FLOOR) / (1 - FLOOR), 0, 1)

    # The sphere: the circle whose edge is brighter inside than outside all the way round (the wisps
    # only ever make part of an edge), searched on a coarse grid, then fitted to its edge
    yy, xx = np.mgrid[0:h, 0:w]
    lum = src.mean(2)
    th = np.radians(np.arange(0, 360, 3.0))
    radii = np.arange(0.06 * w, 0.2 * w, 2.0)
    best = (-1.0, 0.0, 0.0, 0.0)
    for gy in np.arange(0.38 * h, 0.62 * h, 4.0):
        for gx in np.arange(0.38 * w, 0.62 * w, 4.0):
            X = gx + np.cos(th)[None, :] * radii[:, None]
            Y = gy + np.sin(th)[None, :] * radii[:, None]
            inner = map_coordinates(lum, [Y - 3 * np.sin(th), X - 3 * np.cos(th)], order=1)
            outer = map_coordinates(lum, [Y + 3 * np.sin(th), X + 3 * np.cos(th)], order=1)
            # the weakest stretch of the edge decides: a full circle beats a bright arc
            score = np.percentile(inner - outer, 20, axis=1)
            k = int(np.argmax(score))
            if score[k] > best[0]:
                best = (float(score[k]), gx, gy, radii[k])
    print(f"coarse search: centre ({best[1]:.0f}, {best[2]:.0f}), radius {best[3]:.0f}, edge contrast {best[0]:.0f}")
    cx, cy, R = find_sphere(lum, best[1], best[2], best[3])
    print(f"sphere: centre ({cx:.2f}, {cy:.2f}), radius {R:.2f}px")

    # Paint the needles and the nearby sparkles out of the light (premultiplied, so colours don't bleed)
    holes = np.zeros((h, w), np.uint8)
    for x0, y0, x1, y1, hw in NEEDLES:
        cv2.line(holes, (x0, y0), (x1, y1), 1, thickness=2 * hw + 1, lineType=cv2.LINE_8)
    for x, y, rr in SPARKS:
        cv2.circle(holes, (x, y), rr, 1, -1)
    holes = cv2.dilate(holes, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    holes[np.hypot(xx - cx, yy - cy) < R - 2] = 0  # the sphere itself is kept as it is
    pm = np.dstack([F * a[..., None], a * 255])
    rgb8 = np.clip(pm[..., :3], 0, 255).astype(np.uint8)
    al8 = np.clip(pm[..., 3], 0, 255).astype(np.uint8)
    rgb8 = cv2.inpaint(rgb8, holes, 9, cv2.INPAINT_TELEA)
    al8 = cv2.inpaint(al8, holes, 9, cv2.INPAINT_TELEA)
    a = al8.astype(np.float64) / 255
    F = np.where(a[..., None] > 1e-4, rgb8.astype(np.float64) / np.maximum(a, 1e-4)[..., None], 0)

    # A halo under the light, in its own colours, deeper and richer, so it shines on ivory
    sigma = 10
    hp = cv2.GaussianBlur((F * a[..., None]).astype(np.float32), (0, 0), sigma)
    ha = cv2.GaussianBlur(a.astype(np.float32), (0, 0), sigma)
    hc = np.clip(hp / np.maximum(ha, 1e-4)[..., None], 0, 255).astype(np.uint8)
    hsv = cv2.cvtColor(hc, cv2.COLOR_RGB2HSV).astype(np.float32)
    gold = smooth(50, 38, hsv[..., 0])  # OpenCV hue, 0-180: gold ~25-35, the sea-green ~80-95
    hsv[..., 1] = np.clip(hsv[..., 1] * (1.6 + 1.0 * gold), 0, 255)  # gold richer; keep the teal muted, as drawn
    hsv[..., 2] *= 0.8
    hc = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float64)
    ha = np.clip(ha.astype(np.float64) * 0.75, 0, 1)
    la = a ** 0.7
    P = np.dstack([F * la[..., None] + hc * ha[..., None] * (1 - la[..., None]), 255 * (la + ha * (1 - la))])

    # Re-centre on the sphere (pixel indices are pixel centres: the middle is at S/2 - 0.5)
    scale = S / w
    M = np.float32([[scale, 0, S / 2 - 0.5 - cx * scale], [0, scale, S / 2 - 0.5 - cy * scale]])
    P = np.clip(cv2.warpAffine(P.astype(np.float32), M, (S, S), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).astype(np.float64), 0, 255)
    R *= scale
    gy, gx = np.mgrid[0:S, 0:S]
    r = np.hypot(gx - S / 2 + 0.5, gy - S / 2 + 0.5)

    # The sphere alone, cut on its edge
    core_a = 1 - smooth(R - 0.9, R + 0.6, r)
    half = int(np.ceil(R + 3))
    box = slice(S // 2 - half, S // 2 + half)
    save(unpremul(P[box, box] * core_a[box, box, None]), "pneuma-core")

    # The wisps: the glow round the sphere evened out (its average at each radius), its place filled
    bins = np.arange(0, R + 48, 1.0)
    idx = np.clip(np.digitize(r, bins) - 1, 0, len(bins) - 1)
    prof = np.zeros((len(bins), 4))
    for c in range(4):
        prof[:, c] = np.bincount(idx.ravel(), weights=P[..., c].ravel(), minlength=len(bins))[: len(bins)]
    prof /= np.maximum(np.bincount(idx.ravel(), minlength=len(bins))[: len(bins), None], 1)
    sym = prof[idx]
    glow = prof[int(R) + 3]
    inner = P[r < 0.6 * R].mean(0)
    fill = inner + (glow - inner) * smooth(0.5 * R, R + 1, r)[..., None]
    sym = np.where((r < R + 2)[..., None], fill, sym)
    wgt = 1 - smooth(R + 6, R + 34, r)
    ring = sym * wgt[..., None] + P * (1 - wgt[..., None])
    save(unpremul(ring), "pneuma")

    small = cv2.resize(ring.astype(np.float32), (HAZE, HAZE), interpolation=cv2.INTER_AREA)
    save(unpremul(cv2.GaussianBlur(small, (0, 0), HAZE / 20).astype(np.float64)), "pneuma-haze")

    # Where the light may sway: all but a band round the sphere's edge
    flow = smooth(R + 14, R + 46, r)
    fs = cv2.resize(flow.astype(np.float32), (FLOW, FLOW), interpolation=cv2.INTER_AREA)
    Image.fromarray(np.clip(fs * 255 + 0.5, 0, 255).astype(np.uint8), "L").save(OUT / "pneuma-flow.webp", "WEBP", lossless=True)
    print(f"pneuma-flow.webp: {FLOW}px")

    # Where the needles go, for ThemeOrb: relative to the sphere, in radii
    print("sphere at", f"{2 * R / S:.4f}", "of the ring's width; core image", f"{2 * half}px")
    for x0, y0, x1, y1, hw in NEEDLES:
        print(f"needle ({(x0 - cx) / (R / scale):+.3f}, {(y0 - cy) / (R / scale):+.3f}) -> ({(x1 - cx) / (R / scale):+.3f}, {(y1 - cy) / (R / scale):+.3f})  half-width {hw / (R / scale):.3f}")
    for x, y, rr in SPARKS:
        print(f"sparkle ({(x - cx) / (R / scale):+.3f}, {(y - cy) / (R / scale):+.3f})  radius {rr / (R / scale):.3f}")


if __name__ == "__main__":
    main()
