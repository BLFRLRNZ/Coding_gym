"""Screenshots of the welcome to the world (desktop and phone), for a look."""
import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8779
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
shots = os.path.join(HERE, "shots")
lang = sys.argv[1] if len(sys.argv) > 1 else "it"
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        for name, kw in [("desk", {"viewport": {"width": 1280, "height": 900}}), ("phone", {"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True, "device_scale_factor": 3})]:
            c = b.new_context(locale="it-IT" if lang == "it" else "en-GB", **kw)
            c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
            c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps({"lang": lang})) + ")")
            pg = c.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(f"http://127.0.0.1:{PORT}/")
            pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
            if pg.is_visible("#intro-skip"): pg.click("#intro-skip")
            pg.click("#do-guest")
            pg.wait_for_selector("#intro", state="hidden", timeout=8000)
            pg.wait_for_timeout(300)
            print(name, "after intro, projects visible:", pg.is_visible("#projects"), "view:", pg.evaluate("S.view"))
            pg.click('.cart[data-world="python"]')
            pg.wait_for_selector("#projects:not([hidden])", timeout=5000)
            pg.wait_for_timeout(600)
            pg.screenshot(path=f"{shots}/wl_{name}_{lang}.png", full_page=False)
            h = pg.evaluate("() => { const o = document.getElementById('projects'); return [o.scrollHeight, o.clientHeight, document.documentElement.scrollWidth - innerWidth]; }")
            print(name, "overlay heights", h)
            if name == "phone":
                pg.evaluate("document.getElementById('projects').scrollTop = 10000")
                pg.wait_for_timeout(200)
                pg.screenshot(path=f"{shots}/wl_{name}_{lang}_bottom.png")
            print(name, "errors", errs)
            c.close()
        b.close()
finally:
    srv.terminate()
