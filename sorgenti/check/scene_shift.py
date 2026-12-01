import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8796
URL = f"http://127.0.0.1:{PORT}/"
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
IDS = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().PY_LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
with sync_playwright() as p:
    b = p.chromium.launch()
    for vp in [{"width": 1280, "height": 900}, {"width": 390, "height": 844}]:
        c = b.new_context(locale="it-IT", viewport=vp)
        c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        c.route(URL, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
        st = {"lang": "it", "view": "worlds", "mode": "lessons", "courseVer": 8, "project": "snake", "world": "python", "stars": {i: 3 for i in IDS[:IDS.index("build6a")]}}
        c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(st)) + ")")
        pg = c.new_page(); pg.goto(URL)
        pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
        if pg.is_visible("#intro-skip"): pg.click("#intro-skip")
        pg.click("#do-guest"); pg.wait_for_selector("#intro", state="hidden", timeout=8000)
        pg.click('.cart[data-world="sql"]'); pg.wait_for_selector("#scene:not([hidden])", timeout=5000)
        r = "() => ['#scene .intro-win', '#scene-say', '#scene-go'].map((s) => { const q = document.querySelector(s).getBoundingClientRect(); return [Math.round(q.top), Math.round(q.height)]; })"
        before = pg.evaluate(r)
        pg.wait_for_selector("#scene-go.on", timeout=15000); pg.wait_for_timeout(600)
        after = pg.evaluate(r)
        print(vp["width"], "before", before, "after", after)
        c.close()
    b.close()
srv.terminate()
