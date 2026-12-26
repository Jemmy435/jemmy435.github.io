"""Finds text, pipes, logos and frames that collide in the diagrams of the built site.

Run after changing a drawing:

    npm run build
    python3 scripts/check-diagrams.py

Needs `pip install playwright` and Google Chrome. Opens every section at eleven widths in both themes.
"""

import functools
import http.server
import pathlib
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

OUT = pathlib.Path(__file__).resolve().parent.parent / "out"
WIDTHS = (1920, 1280, 1100, 1024, 960, 820, 600, 414, 390, 360, 320)

FIND = r"""() => {
  const out = [];
  const R = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const hit = (a, b, m = 0) => a.l < b.r - m && a.r > b.l + m && a.t < b.b - m && a.b > b.t + m;
  const inside = (p, r, m = 0) => p.x > r.l - m && p.x < r.r + m && p.y > r.t - m && p.y < r.b + m;
  for (const svg of document.querySelectorAll('svg[class*="drawing"]')) {
    if (!svg.getClientRects().length) continue;
    const box = R(svg); const k = (box.r - box.l) / svg.viewBox.baseVal.width;
    const host = svg.closest('[id]').id; const say = (m) => out.push(`${host}: ${m}`);
    const lines = [];
    for (const t of svg.querySelectorAll('text')) {
      const spans = [...t.querySelectorAll('tspan')];
      const parts = spans.length ? spans : [t];
      parts.forEach((s) => {
        const range = document.createRange(); range.selectNodeContents(s); const r = range.getBoundingClientRect();
        const h = r.height * 0.2; lines.push({ owner: t, text: s.textContent, mark: !!t.closest('[class*="marks"], [class*="badge"]'), zone: !!t.closest('[class*="zones"]'), l: r.left, r: r.right, t: r.top + h, b: r.bottom - h });
      });
    }
    const tiles = [...svg.querySelectorAll('[class*="node"] > rect, [class*="node"] > g[transform*="scale"]')].map((e) => ({ ...R(e), name: e.parentNode.querySelector('tspan')?.textContent }));
    const frames = [...svg.querySelectorAll('[class*="zones"] rect')].map((e) => ({ ...R(e), name: e.parentNode.querySelector('text').textContent }));
    const pipes = [...svg.querySelectorAll('[class*="walls"] path, [class*="rare"] path')].map((p) => {
      const n = p.getTotalLength(); const m = p.getScreenCTM(); const pts = [];
      for (let i = 0; i <= n; i += 3) { const q = p.getPointAtLength(i).matrixTransform(m); pts.push({ x: q.x, y: q.y, i }); }
      return { pts, n };
    });
    const circles = [...svg.querySelectorAll('[class*="marks"] circle')].map((e) => ({ ...R(e), n: e.parentNode.querySelector('text').textContent }));
    const tips = [...svg.querySelectorAll('[class*="arrow"]')].map((e) => R(e));
    lines.forEach((a, i) => {
      if (a.l < box.l - 1 || a.r > box.r + 1 || a.t < box.t - 1 || a.b > box.b + 1) say(`"${a.text}" sticks out of the drawing`);
      lines.slice(i + 1).forEach((b) => { if (a.owner !== b.owner && hit(a, b, 0)) say(`"${a.text}" overlaps "${b.text}"`); });
      tiles.forEach((t) => { if (!a.mark && hit(a, t, 1)) say(`"${a.text}" overlaps the logo of ${t.name}`); });
      const own = a.mark && /^\d$/.test(a.text);
      if (!own) pipes.forEach((p) => { if (p.pts.some((q) => inside(q, a, 3.7 * k))) say(`a pipe runs through "${a.text}"`); });
      if (!a.mark) frames.forEach((f) => {
        const cross = (a.l < f.l && a.r > f.l || a.l < f.r && a.r > f.r) && a.b > f.t && a.t < f.b || (a.t < f.t && a.b > f.t || a.t < f.b && a.b > f.b) && a.r > f.l && a.l < f.r;
        const near = a.l >= f.l && a.r <= f.r && (f.b - a.b < 5 * k && f.b >= a.b);
        if (cross) say(`the frame "${f.name}" cuts "${a.text}"`); else if (near) say(`"${a.text}" is almost on the frame "${f.name}"`);
      });
    });
    tiles.forEach((t, i) => {
      tiles.slice(i + 1).forEach((u) => { if (hit(t, u)) say(`${t.name} overlaps ${u.name}`); });
      pipes.forEach((p) => { if (p.pts.some((q) => inside(q, t, -2))) say(`a pipe runs through the logo of ${t.name}`); });
      frames.forEach((f) => { const cut = (t.l < f.l && t.r > f.l || t.l < f.r && t.r > f.r) && t.b > f.t && t.t < f.b || (t.t < f.t && t.b > f.t || t.t < f.b && t.b > f.b) && t.r > f.l && t.l < f.r; if (cut) say(`the frame "${f.name}" cuts ${t.name}`); });
    });
    circles.forEach((c, i) => {
      circles.slice(i + 1).forEach((d) => { if (hit(c, d)) say(`numbers ${c.n} and ${d.n} overlap`); });
      tiles.forEach((t) => { if (hit(c, t, 1)) say(`number ${c.n} overlaps ${t.name}`); });
      tips.forEach((t) => { if (hit(c, t, 1)) say(`number ${c.n} covers an arrowhead`); });
      lines.forEach((a) => { if (!/^\d$/.test(a.text) && hit(c, a, 1)) say(`number ${c.n} overlaps "${a.text}"`); });
    });
  }
  return [...new Set(out)];
}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main() -> int:
    if not (OUT / "index.html").exists():
        sys.exit("Nothing in out/. Run `npm run build` first.")
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(OUT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_address[1]}/"
    found: dict[str, set[str]] = {}

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        for theme in ("dark", "light"):
            for width in WIDTHS:
                context = browser.new_context(viewport={"width": width, "height": 900}, reduced_motion="reduce")
                context.add_init_script(f"try {{ localStorage.setItem('theme', '{theme}') }} catch {{}}")
                page = context.new_page()
                page.on("pageerror", lambda e, at=f"{theme} {width}": found.setdefault(f"script error: {e}", set()).add(at))
                page.goto(url)
                page.evaluate("document.fonts.ready")
                page.wait_for_timeout(500)
                if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                    found.setdefault("the page scrolls sideways", set()).add(f"{theme} {width}")
                for tab in page.locator('[role="tab"]').all():
                    tab.click()
                    page.wait_for_timeout(100)
                    for problem in page.evaluate(FIND):
                        found.setdefault(problem, set()).add(f"{theme} {width}")
                context.close()
        browser.close()

    for problem, where in found.items():
        print(f"{problem}  ({', '.join(sorted(where))})")
    print("No collisions." if not found else f"{len(found)} problem(s).")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
