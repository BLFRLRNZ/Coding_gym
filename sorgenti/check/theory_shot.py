"""Screenshots of part 11's explanation (Tetris and Indovina il numero), to look at how it reads."""
import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8791
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
IDS = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        for proj in ["tetris", "guess"]:
            st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": proj, "current": IDS.index("build8"), "curId": "build8", "stars": {i: 3 for i in IDS[:IDS.index("build8")]}}
            c = b.new_context(locale="it-IT", viewport={"width": 1280, "height": 900})
            c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
            c.add_init_script("localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(st)) + ")")
            pg = c.new_page()
            pg.goto(f"http://127.0.0.1:{PORT}/")
            pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
            if pg.is_visible("#intro-skip"):
                pg.click("#intro-skip")
            pg.click("#do-guest")
            pg.wait_for_selector("#intro", state="hidden", timeout=8000)
            pg.wait_for_timeout(800)
            el = pg.query_selector("#panel")
            el.screenshot(path=os.path.join(HERE, "shots", f"theory_{proj}.png"))
            print(proj, el.bounding_box())
            c.close()
        b.close()
finally:
    srv.terminate()
