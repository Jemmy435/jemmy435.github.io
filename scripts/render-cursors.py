"""Turns the drawings in src/cursors/ into the PNGs the page uses: 32px, and 64px for sharp screens.

Run after changing a drawing:

    python3 scripts/render-cursors.py

Needs `pip install playwright` and Google Chrome.

The page can't use the drawings themselves: Safari doesn't show an SVG cursor that has a shadow
(https://bugs.webkit.org/show_bug.cgi?id=168651). Keep them at 32px, browsers hide larger
cursors near the edge of the window. The tip has to stay where it is, because globals.css
points at it ("3 3").
"""

import pathlib

from playwright.sync_api import sync_playwright

CURSORS = pathlib.Path(__file__).resolve().parent.parent / "src" / "cursors"
PAGE = "<style>body { margin: 0; background: transparent } svg { display: block }</style>"

with sync_playwright() as p:
    chrome = p.chromium.launch(channel="chrome")
    for scale, suffix in ((1, ""), (2, "-2x")):
        page = chrome.new_page(viewport={"width": 32, "height": 32}, device_scale_factor=scale)
        for svg in sorted(CURSORS.glob("*.svg")):
            page.set_content(PAGE + svg.read_text())
            page.screenshot(path=CURSORS / f"{svg.stem}{suffix}.png", omit_background=True)
            print(f"{svg.stem}{suffix}.png")
    chrome.close()
