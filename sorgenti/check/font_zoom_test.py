"""Checks the fixed C renders from the embedded font, double-tap zoom is off, and pinch is blocked outside the terminal."""
import re, base64, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(HERE, "index.html")).read()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
    c = b.new_context(viewport={"width": 900, "height": 600})
    c.route(re.compile(r"^https?://.*"), lambda r: r.abort())
    pg = c.new_page()
    pg.set_content(html)
    pg.wait_for_timeout(800)
    loaded = pg.evaluate("document.fonts.check('700 40px \"Arcode C\"', 'C')")
    faces = pg.evaluate("[...document.fonts].filter(f => f.family.includes('Arcode C')).map(f => f.status + ' ' + f.weight)")
    print("Arcode C faces:", faces, "| check:", loaded)
    ta = pg.evaluate("getComputedStyle(document.documentElement).touchAction")
    print("html touch-action:", ta)
    # draw the C with only the embedded face, so we see exactly what the app shows
    pg.set_content(html.split("</style>")[0] + "</style><div style='font: 700 120px \"Arcode C\", monospace; padding:20px; background:#fff; color:#15203a'>C</div>")
    pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(HERE, "shots", "c_live.png"), clip={"x": 0, "y": 0, "width": 220, "height": 200})
    b.close()
