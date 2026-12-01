import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright
from fontroute import use_fonts
HERE = os.path.dirname(os.path.abspath(__file__)); PORT = 8775
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True); srv.stderr.readline()
ids = ["how","rules","comments","errors","blocks","boss0","print"]
state = {"lang": "it", "view": "lessons", "mode": "lessons", "current": 6, "stars": {i: 3 for i in ids[:-1]}, "bytes": 900}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        for name, kw in [("phone", dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)), ("desk", dict(viewport={"width": 1280, "height": 860}))]:
            c = b.new_context(locale="it-IT", **kw); c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort()); use_fonts(c)
            pg = c.new_page(); pg.goto(f"http://127.0.0.1:{PORT}/")
            pg.wait_for_selector("#intro:not([hidden])"); pg.click("#intro-skip"); pg.wait_for_selector("#intro-card:not([hidden])"); pg.wait_for_timeout(500)
            pg.screenshot(path=f"{HERE}/shots/px_welcome_{name}.png")
            pg.click("#go-create"); pg.fill("#a-user", "x"); pg.click("#f-create [type=submit]"); pg.wait_for_selector(".form-err")
            pg.screenshot(path=f"{HERE}/shots/px_create_{name}.png")
            c.add_init_script(f"localStorage.setItem('palestra-python-v3', {json.dumps(json.dumps(state))})")
            pg.goto(f"http://127.0.0.1:{PORT}/")
            pg.wait_for_selector("#intro:not([hidden])"); pg.click("#intro-skip"); pg.click("#do-guest"); pg.wait_for_selector("#intro", state="hidden")
            pg.wait_for_timeout(800)
            pg.screenshot(path=f"{HERE}/shots/px_lesson_{name}.png", full_page=(name == "phone"))
            pg.click("#open-settings"); pg.wait_for_timeout(200)
            pg.screenshot(path=f"{HERE}/shots/px_settings_{name}.png")
            pg.click("#set-close"); pg.click("#acct-btn"); pg.wait_for_timeout(200)
            pg.screenshot(path=f"{HERE}/shots/px_acct_{name}.png")
            pg.click("#acct-close"); pg.click("#tab-lab"); pg.wait_for_timeout(300)
            pg.screenshot(path=f"{HERE}/shots/px_lab_{name}.png")
            pg.evaluate("celebrate({ lv: LEVELS[6], got: 3, best: 3, gained: 160, rankUp: 2, worldDone: false })")
            pg.wait_for_timeout(300); pg.screenshot(path=f"{HERE}/shots/px_cele_{name}.png")
            print(name, "sideways", pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
        b.close()
finally:
    srv.terminate()
