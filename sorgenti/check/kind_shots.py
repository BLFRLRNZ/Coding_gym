"""Screenshots of the new level kinds (order, review with a spot question, fill) on desktop and phone."""
import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8775
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
URL = f"http://127.0.0.1:{PORT}/"
LOCAL = re.compile(r"^https?://(?!127\.0\.0\.1).*")
shots = os.path.join(HERE, "shots")
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        ids = None
        def open_level(lid, dark=False, **kw):
            global ids
            c = b.new_context(locale="it-IT", color_scheme="dark" if dark else "light", **kw)
            c.route(LOCAL, lambda r: r.abort())
            pg = c.new_page()
            if ids is None:
                pg.goto(URL); ids = pg.evaluate("LEVELS.map(l => l.id)")
            stars = {i: 3 for i in ids[: ids.index(lid)]}
            st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 2, "current": ids.index(lid), "curId": lid, "stars": stars, "intro": False}
            pg.add_init_script(f"localStorage.setItem('palestra-python-v3', {json.dumps(json.dumps(st))})")
            pg.goto(URL)
            pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
            if pg.is_visible("#intro-skip"): pg.click("#intro-skip")
            pg.click("#do-guest")
            pg.wait_for_selector("#intro", state="hidden")
            pg.wait_for_function("document.getElementById('pyver').textContent.includes('completo')", timeout=30000)
            return c, pg
        # desktop: count (8 lines, nested blocks), half built
        c, pg = open_level("count", viewport={"width": 1280, "height": 860})
        want = [("conta = 0", 0), ("somma = 0", 0), ("for n in range(1, 51):", 0), ("if n % 7 == 0:", 1), ("conta += 1", 2)]
        for txt, ind in want:
            for el in pg.query_selector_all(".ord-pool .ord-ln"):
                if el.inner_text().strip() == txt: el.click(); break
            for _ in range(ind): pg.click('[data-op="in"]')
        pg.screenshot(path=f"{shots}/k1_order_desktop.png")
        c.close()
        # desktop dark: review with a spot question answered wrong once
        c, pg = open_level("ripasso3", dark=True, viewport={"width": 1280, "height": 860})
        qs = pg.evaluate("LESSON_BY_ID.ripasso3.it.quiz.map(q => !!q.spot)")
        k = 0
        while not qs[k]:
            right = pg.evaluate(f"LESSON_BY_ID.ripasso3.it.quiz[{k}].correct")
            pg.click(f'[data-q="{right}"]'); pg.click("#q-next"); k += 1
        right = pg.evaluate(f"LESSON_BY_ID.ripasso3.it.quiz[{k}].correct")
        pg.click(f'.spot-ln[data-q="{0 if right else 1}"]')
        pg.screenshot(path=f"{shots}/k2_spot_dark.png")
        pg.click(f'.spot-ln[data-q="{right}"]')
        pg.screenshot(path=f"{shots}/k3_spot_right_dark.png")
        c.close()
        # phone: def0 order with duplicates, built and indented
        c, pg = open_level("def0", viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        lines = pg.evaluate("LESSON_BY_ID.def0.it.lines")
        for ln in lines[:4]:
            txt, ind = ln.strip(), (len(ln) - len(ln.lstrip())) // 4
            for el in pg.query_selector_all(".ord-pool .ord-ln"):
                if el.inner_text().strip() == txt: el.click(); break
            for _ in range(ind): pg.click('[data-op="in"]')
        pg.evaluate("document.getElementById('quest').scrollIntoView()")
        pg.screenshot(path=f"{shots}/k4_order_phone.png")
        c.close()
        b.close()
finally:
    srv.terminate()
print("shots done")
