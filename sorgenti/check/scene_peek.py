"""Frames of Nocciola's scene at chosen moments (drawn at that exact time), on a desktop and a phone, to look at."""
import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8799
URL = f"http://127.0.0.1:{PORT}/"
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
IDS = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().PY_LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
out = os.path.join(HERE, "shots", "scene")
os.makedirs(out, exist_ok=True)
times = [float(x) for x in (sys.argv[1:] or ["1.2", "2.5", "3.4", "4.3", "4.75", "5.8", "6.6", "7.0", "7.7", "8.2", "8.8", "10.5"])]
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, kw in [("desk", {"viewport": {"width": 1280, "height": 900}}), ("phone", {**p.devices["iPhone 13"]})]:
        kw = dict(kw)
        kw.pop("default_browser_type", None)
        c = b.new_context(locale="it-IT", **kw)
        c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        c.route(URL, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
        st = {"lang": "it", "view": "worlds", "mode": "lessons", "courseVer": 8, "project": "snake", "world": "python",
              "stars": {i: 3 for i in IDS[:IDS.index("build6a")]}}
        c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(st)) + ")")
        pg = c.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL)
        pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
        if pg.is_visible("#intro-skip"):
            pg.click("#intro-skip")
        pg.click("#do-guest")
        pg.wait_for_selector("#intro", state="hidden", timeout=8000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#scene:not([hidden])", timeout=5000)
        pg.evaluate("() => { SC.on = false; cancelAnimationFrame(SC.raf); }")
        for T in times:
            pg.evaluate("T => { drawScene(T); if (T >= SC_TL.say && !SC.ended) endScene(); }", T)
            if T >= 9.5:
                pg.wait_for_timeout(700)
            pg.screenshot(path=f"{out}/{name}_{T:05.2f}.png")
        print(name, "W", pg.evaluate("SC.W"), "s", pg.evaluate("SC.s"), "errors", errs)
        c.close()
    b.close()
srv.terminate()
