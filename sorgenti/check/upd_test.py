"""Updates: Settings > Check for updates, the automatic strip, Update now, the confirmation after the reload,
and the preview on Claude (no manifest), where the app can only suggest reloading."""
import subprocess, sys, os, re, json, shutil, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(HERE)
SITE = os.path.join(BASE, "site_upd")
REPO = os.path.dirname(BASE)  # the repository: sorgenti/ is inside it
PORT = 8792
shutil.rmtree(SITE, ignore_errors=True)
os.makedirs(SITE)
for f in ["sw.js", "manifest.webmanifest", "favicon.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]:
    shutil.copy(os.path.join(REPO, f), SITE)
subprocess.run([sys.executable, os.path.join(BASE, "build.py"), os.path.join(SITE, "index.html")], check=True, capture_output=True)
# the preview page is wrapped by Claude in a UTF-8 document; here we do the same
open(os.path.join(SITE, "preview.html"), "w").write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n' + open(os.path.join(BASE, "palestra-python.html")).read())
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "--directory", SITE], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
fails = []
shots = os.path.join(HERE, "shots")


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print("ok  " if cond else "FAIL", msg)


def enter(pg):
    pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
    if pg.is_visible("#intro-skip"):
        pg.click("#intro-skip")
    pg.click("#do-guest")
    pg.wait_for_selector("#intro", state="hidden", timeout=8000)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        c = b.new_context(locale="it-IT", viewport={"width": 1100, "height": 900})
        c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        # a learner who already chose the project, so the chooser doesn't cover the page
        c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', JSON.stringify({ lang: 'it', view: 'worlds', project: 'snake' }))")
        pg = c.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{PORT}/")
        enter(pg)
        pg.wait_for_function("navigator.serviceWorker.controller || new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', () => r(true)))", timeout=15000)
        old = pg.evaluate("APP_VERSION")
        pg.click("#open-settings")
        box = pg.inner_text(".set-upd")
        ok("Aggiornamenti" in box and "Versione del" in box and old in box and "da sola" in box, "Settings show the version and the Updates row")
        pg.click("#upd-check")
        pg.wait_for_function("document.querySelector('.set-upd').innerText.includes('ultima versione')", timeout=8000)
        ok(True, "same version: you already have the latest")
        pg.screenshot(path=f"{shots}/u1_latest.png")

        # publish a new version: other text, other version, built later
        idx = open(os.path.join(SITE, "index.html")).read()
        v = json.load(open(os.path.join(SITE, "version.json")))
        new_built = "2099-01-01T10:00Z"
        idx = idx.replace(f'APP_VERSION = "{old}"', 'APP_VERSION = "nuova12345"').replace(f'APP_BUILT = "{v["built"]}"', f'APP_BUILT = "{new_built}"')
        idx = idx.replace("Scegli il tuo linguaggio", "Scegli il tuo linguaggio NUOVO")
        open(os.path.join(SITE, "index.html"), "w").write(idx)
        json.dump({"version": "nuova12345", "built": new_built}, open(os.path.join(SITE, "version.json"), "w"))

        pg.click("#upd-check")
        pg.wait_for_function("document.querySelector('.set-upd').innerText.includes('versione nuova')", timeout=8000)
        ok(pg.is_visible("#upd-go") and "Aggiorna ora" in pg.inner_text("#upd-go"), "new version found, with Update now")
        pg.screenshot(path=f"{shots}/u2_new.png")
        ok(not pg.is_visible(".update-bar"), "with the settings open, no strip on top of them")
        pg.click("#set-close")
        pg.wait_for_selector(".update-bar", timeout=8000)
        ok("nuova versione" in pg.inner_text(".update-bar"), "the strip at the bottom announces it too")
        pg.click("#open-settings")
        pg.click("#upd-go")
        pg.wait_for_load_state("load")
        pg.wait_for_selector(".update-bar", timeout=15000)
        pg.wait_for_function("document.querySelector('.update-bar') && document.querySelector('.update-bar').innerText.includes('aggiornato')", timeout=15000)
        ok(pg.is_hidden("#intro"), "after the update no opening scene")
        ok(pg.evaluate("APP_VERSION") == "nuova12345", "the new version is running")
        ok("aggiornato" in pg.inner_text(".update-bar") and "2099" in pg.inner_text(".update-bar"), "confirmation with the new date: " + pg.inner_text(".update-bar"))
        pg.click('.cart[data-world="python"]') if pg.is_visible('.cart[data-world="python"]') else None
        pg.screenshot(path=f"{shots}/u3_done.png")
        pg.click("#tab-lessons")
        ok("NUOVO" in pg.inner_text("#worlds"), "the new page is on screen")
        pg.click("#open-settings")
        pg.click("#upd-check")
        pg.wait_for_function("document.querySelector('.set-upd').innerText.includes('ultima versione')", timeout=8000)
        ok(True, "after the update it is the latest")
        ok(not errs, "no page errors: " + "; ".join(errs[:3]))
        c.close()

        # preview on Claude: no manifest, the site can't be reached from here
        c2 = b.new_context(locale="it-IT", viewport={"width": 1100, "height": 900})
        c2.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        p2 = c2.new_page()
        p2.goto(f"http://127.0.0.1:{PORT}/preview.html")
        enter(p2)
        p2.click("#open-settings")
        ok("Anteprima su Claude" in p2.inner_text(".set-upd"), "the preview says how it gets updated")
        p2.click("#upd-check")
        p2.wait_for_function("document.querySelector('.set-upd').innerText.includes('ricarica la pagina')", timeout=8000)
        ok(p2.is_visible("#upd-go") and "Ricarica" in p2.inner_text("#upd-go"), "preview: can't check, offers a reload")
        p2.screenshot(path=f"{shots}/u4_preview.png")
        c2.close()

        # phone, dark: the box fits
        c3 = b.new_context(locale="en-GB", viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2, color_scheme="dark")
        c3.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        p3 = c3.new_page()
        p3.goto(f"http://127.0.0.1:{PORT}/")
        enter(p3)
        p3.click("#open-settings")
        p3.click('[data-set="lang"][data-v="en"]')
        p3.click("#upd-check")
        p3.wait_for_function("document.querySelector('.set-upd').innerText.includes('latest version') || document.querySelector('.set-upd').innerText.includes('new version')", timeout=8000)
        p3.evaluate("document.querySelector('.set-upd').scrollIntoView()")
        over = p3.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        ok(over <= 0 and "Check for updates" in p3.inner_text(".set-upd"), f"phone: English box, no sideways scroll ({over})")
        p3.screenshot(path=f"{shots}/u5_phone_en.png")
        c3.close()
        b.close()
finally:
    srv.terminate()
print("\nUPDATES:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
