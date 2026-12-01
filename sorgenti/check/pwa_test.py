import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
    c = b.new_context(locale="it-IT")
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("http://127.0.0.1:8790/")
    pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.ready.then(() => true)", timeout=15000)
    pg.reload(); pg.wait_for_timeout(800)
    ctrl = pg.evaluate("!!navigator.serviceWorker.controller")
    man = pg.evaluate("fetch('manifest.webmanifest').then(r => r.json()).then(j => j.name)")
    print("controlled:", ctrl, "| manifest:", man)
    c.set_offline(True)
    pg.reload(); pg.wait_for_timeout(1500)
    print("offline map visible:", pg.is_visible("#map"), "| worlds:", len(pg.query_selector_all(".world")))
    print("errors:", errs[:3])
    b.close()
