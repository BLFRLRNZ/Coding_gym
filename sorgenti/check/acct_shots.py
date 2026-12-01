import subprocess, sys, os, re
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); PORT = 8772
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True); srv.stderr.readline()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        for name, kw in [("desk", dict(viewport={"width": 1280, "height": 860})), ("phone", dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2))]:
            c = b.new_context(locale="it-IT", **kw); c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
            pg = c.new_page(); pg.goto(f"http://127.0.0.1:{PORT}/"); pg.wait_for_selector(".cart", timeout=20000)
            pg.wait_for_selector("#intro:not([hidden])"); pg.click("#intro-skip"); pg.click("#do-guest"); pg.wait_for_selector("#intro", state="hidden")
            pg.click("#acct-btn"); pg.click("#go-create")
            pg.screenshot(path=f"{HERE}/shots/acct_create_{name}.png")
            pg.fill("#a-user", "lorenzo"); pg.fill("#a-pass", "segreto123"); pg.fill("#a-pass2", "segreto123"); pg.click("#f-create [type=submit]")
            pg.wait_for_selector("#rc-code"); pg.screenshot(path=f"{HERE}/shots/acct_code_{name}.png")
            pg.click("#rc-done"); pg.screenshot(path=f"{HERE}/shots/acct_home_{name}.png")
            pg.click("#acct-close"); pg.screenshot(path=f"{HERE}/shots/acct_header_{name}.png", clip={"x": 0, "y": 0, "width": kw["viewport"]["width"], "height": 220})
        b.close()
finally:
    srv.terminate()
