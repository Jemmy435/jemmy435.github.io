"""
Generates the hero orb's swirl textures: public/orb/ousia.webp and pneuma.webp.

  python3 scripts/make-orbs.py            (needs numpy and Pillow)

Ousia: a violet-blue nebula vortex round a dark centre, with star dust.
Pneuma: luminous gold strands spiralling out of a white-gold centre, with dust.
Both are transparent and centred; the hero turns them, so keep them round.
The cores (black hole, star), the aura and the sparkles are drawn in CSS/SVG
on top (ThemeOrb.tsx), so the textures hold only the swirling energy.
"""
import sys
import numpy as np
from PIL import Image

N = 1024
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/orb"

ys, xs = np.mgrid[0:N, 0:N].astype(np.float64)
X = (xs + 0.5) / N * 2 - 1
Y = (ys + 0.5) / N * 2 - 1
R = np.hypot(X, Y)
T = np.arctan2(Y, X)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def perlin(x, y, seed):
    rng = np.random.default_rng(seed)
    perm = rng.permutation(256)
    ang = rng.uniform(0, 2 * np.pi, 256)
    gx, gy = np.cos(ang), np.sin(ang)
    xi, yi = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    xf, yf = x - xi, y - yi

    def g(ix, iy, dx, dy):
        h = perm[(perm[ix & 255] + iy) & 255]
        return gx[h] * dx + gy[h] * dy

    fade = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
    u, v = fade(xf), fade(yf)
    a = g(xi, yi, xf, yf) + u * (g(xi + 1, yi, xf - 1, yf) - g(xi, yi, xf, yf))
    b = g(xi, yi + 1, xf, yf - 1) + u * (g(xi + 1, yi + 1, xf - 1, yf - 1) - g(xi, yi + 1, xf, yf - 1))
    return a + v * (b - a)


def fbm(x, y, seed, octaves=5, gain=0.55):
    total, amp, freq, norm = 0.0, 1.0, 1.0, 0.0
    for o in range(octaves):
        total = total + amp * perlin(x * freq, y * freq, seed + o * 17)
        norm += amp
        amp *= gain
        freq *= 2.03
    return total / norm  # roughly -0.6..0.6


def swirl(strength):
    """Rotate the plane by an angle that grows toward the centre: features wind into spirals."""
    a = T + strength * np.log(R + 0.03)
    return R * np.cos(a), R * np.sin(a)


def ramp(d, stops):
    """Piecewise-linear colour ramp: stops = [(value, (r, g, b, a)), ...]"""
    v = np.array([s[0] for s in stops])
    out = np.zeros(d.shape + (4,))
    for c in range(4):
        out[..., c] = np.interp(d, v, [s[1][c] for s in stops])
    return out


def dust(weight, count, seed, size=(0.5, 1.3), color=(255, 255, 255)):
    """Tiny soft dots, placed where `weight` is high. Returns an additive RGB layer and alpha."""
    rng = np.random.default_rng(seed)
    w = weight.ravel() / weight.sum()
    idx = rng.choice(w.size, size=count, p=w)
    layer = np.zeros((N, N))
    for i in idx:
        cy, cx = divmod(int(i), N)
        s = rng.uniform(*size)
        b = rng.uniform(0.35, 1.0)
        r = int(np.ceil(s * 3))
        y0, y1, x0, x1 = max(cy - r, 0), min(cy + r + 1, N), max(cx - r, 0), min(cx + r + 1, N)
        yy, xx = np.mgrid[y0:y1, x0:x1]
        layer[y0:y1, x0:x1] += b * np.exp(-((yy - cy) ** 2 + (xx - cx) ** 2) / (2 * s * s))
    return np.clip(layer, 0, 1)


def save(rgba, name):
    img = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA")
    img.save(f"{OUT}/{name}.webp", "WEBP", quality=86, method=6, exact=False)
    return img


# ------------------------------------------------------------------ Ousia
def ousia():
    sx, sy = swirl(2.4)
    # domain-warped clouds, wound into the vortex
    qx, qy = fbm(sx * 2.2, sy * 2.2, 11, 4), fbm(sx * 2.2 + 5.2, sy * 2.2 + 1.3, 23, 4)
    cloud = fbm(sx * 3.1 + 2.2 * qx, sy * 3.1 + 2.2 * qy, 37, 6)
    cloud = smooth(-0.25, 0.45, cloud)
    # three arms
    phase = 3 * (T + 2.1 * np.log(R + 0.03))
    arms = (0.5 + 0.5 * np.cos(phase)) ** 2.3
    env = smooth(0.1, 0.22, R) * (1 - smooth(0.5, 0.97, R))
    d = env * (0.18 + 0.82 * arms) * (0.2 + 1.2 * cloud)
    # the hot inner edge round the core
    ring = np.exp(-((R - 0.162) / 0.03) ** 2) * (0.8 + 0.5 * cloud)
    d = d + 1.15 * ring
    col = ramp(d, [
        (0.00, (10, 6, 34, 0)),
        (0.10, (22, 14, 74, 90)),
        (0.28, (52, 28, 168, 175)),
        (0.48, (98, 62, 255, 225)),
        (0.70, (126, 128, 255, 245)),
        (0.95, (196, 206, 255, 255)),
        (1.30, (246, 246, 255, 255)),
    ])
    # blue drifts through part of the cloud, magenta-violet through another
    hue = fbm(sx * 1.4 + 9, sy * 1.4 - 4, 51, 3)
    blue = smooth(0.0, 0.35, hue)[..., None]
    mag = smooth(-0.05, -0.35, hue)[..., None]
    col[..., :3] = col[..., :3] * (1 - 0.45 * blue) + np.array([60, 120, 255]) * 0.45 * blue
    col[..., :3] = col[..., :3] * (1 - 0.4 * mag) + np.array([168, 74, 255]) * 0.4 * mag
    # the densest folds catch the light
    hot = smooth(0.75, 1.25, d)[..., None]
    col[..., :3] = col[..., :3] * (1 - 0.5 * hot) + np.array([236, 232, 255]) * 0.5 * hot
    # a dark heart (the black-hole core is drawn on top, this keeps it dark mid-morph)
    heart = 1 - smooth(0.1, 0.15, R)
    col[..., :3] = col[..., :3] * (1 - heart[..., None]) + np.array([6, 3, 20]) * heart[..., None]
    col[..., 3] = np.maximum(col[..., 3], 255 * heart)
    # star dust in the clouds
    stars = dust(d * env + 0.03 * env, 2300, 7, (0.45, 1.25))
    col[..., :3] = col[..., :3] + stars[..., None] * np.array([230, 235, 255]) * 0.95
    col[..., 3] = np.maximum(col[..., 3], 255 * stars * env)
    return save(col, "ousia")


# ------------------------------------------------------------------ Pneuma
def pneuma():
    sx, sy = swirl(1.6)
    mod = 0.7 + 0.45 * smooth(-0.3, 0.4, fbm(sx * 3.4, sy * 3.4, 71, 5))
    lr = np.log(R + 0.03)
    p1 = 4 * (T + 1.7 * lr)
    p2 = 8 * (T + 1.85 * lr) + 0.9
    s_sharp = (0.5 + 0.5 * np.cos(p1)) ** 24
    s_soft = (0.5 + 0.5 * np.cos(p1)) ** 3
    s_fine = (0.5 + 0.5 * np.cos(p2)) ** 26
    env = smooth(0.03, 0.16, R) * (1 - smooth(0.46, 0.95, R))
    fall = np.clip(1.25 - R * 1.05, 0.25, 1)
    I = env * fall * (1.2 * s_sharp + 0.3 * s_soft + 0.48 * s_fine) * mod
    I = I + 1.25 * np.exp(-(R / 0.15) ** 2) + 0.18 * np.exp(-(R / 0.42) ** 2)
    col = ramp(I, [
        (0.00, (238, 150, 30, 0)),
        (0.08, (240, 160, 40, 60)),
        (0.25, (248, 190, 70, 150)),
        (0.50, (255, 214, 102, 215)),
        (0.80, (255, 236, 170, 245)),
        (1.15, (255, 250, 226, 255)),
        (1.60, (255, 255, 250, 255)),
    ])
    dustw = env * (s_soft + 0.15)
    sp = dust(dustw, 1300, 13, (0.5, 1.3))
    col[..., :3] = col[..., :3] * (1 - 0.45 * sp[..., None]) + sp[..., None] * np.array([255, 252, 238]) * 0.8
    col[..., 3] = np.maximum(col[..., 3], 230 * sp * env)
    return save(col, "pneuma")


if __name__ == "__main__":
    ousia()
    pneuma()
    print("wrote", OUT)
