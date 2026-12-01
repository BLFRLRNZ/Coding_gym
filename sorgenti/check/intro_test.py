"""The opening: the mascots' scene, the access card, logged-in hello, settings and reduced motion."""
import subprocess, sys, time, os, re
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8774
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
URL = f"http://127.0.0.1:{PORT}/"
LOCAL = re.compile(r"^https?://(?!127\.0\.0\.1).*")
shots = os.path.join(HERE, "shots")
fails = []


def ok(cond, msg):
    (fails.append(msg) if not cond else None)
    print(("ok  " if cond else "FAIL"), msg)


def ctx_new(b, **kw):
    c = b.new_context(locale="it-IT", **kw)
    c.route(LOCAL, lambda r: r.abort())
    return c


def painted(pg):
    """How many pixels of the stage are drawn."""
    return pg.evaluate("(() => { const d = introCv.getContext('2d').getImageData(0, 0, introCv.width, introCv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; })()")


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        c = ctx_new(b, viewport={"width": 1280, "height": 860})
        pg = c.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)

        # --- First opening, not logged in ---
        pg.goto(URL)
        pg.wait_for_selector("#intro:not([hidden])", timeout=10000)
        ok(pg.is_visible("#intro-skip") and pg.evaluate("document.querySelector('.wrap').inert"), "opening covers the app, with a skip button")
        pg.wait_for_timeout(1200)
        ok(painted(pg) > 300, "the scene is drawn on the stage")
        ok("python3 arcode.py" in pg.inner_text("#intro-out"), "terminal line typed in the stage")
        ok(not pg.is_visible("#intro-card"), "access card waits for the end of the scene")
        pg.wait_for_selector("#intro-card:not([hidden])", timeout=8000)
        card = pg.inner_text("#intro-card")
        ok("Accedi" in card and "Crea account" in card and "Entra come ospite" in card and "Password dimenticata?" in card, "card: log in, then create account or guest")
        ok(pg.evaluate("getComputedStyle(document.querySelector('.intro-logo')).opacity") == "1" and "bug risolto" in pg.inner_text("#intro-out"), "logo and 'bug fixed' at the end")
        ok(not pg.is_visible("#intro-skip"), "skip button gone once the card is there")
        pg.screenshot(path=f"{shots}/i1_welcome_desk.png")

        # A tap on a mascot makes it hop
        box = pg.query_selector("#intro-cv").bounding_box()
        x0 = pg.evaluate("lineup(IN.W).pip.x * IN.s")
        pg.mouse.click(box["x"] + x0, box["y"] + box["height"] - 30)
        ok(pg.evaluate("IN.poke && IN.poke.key") == "pip", "tapping a mascot makes it hop")

        # Language switch on the opening
        pg.click('[data-il="en"]')
        card = pg.inner_text("#intro-card")
        ok("Log in" in card and "Continue as guest" in card and "Learn to code" in pg.inner_text(".intro-tag"), "opening switches to English")
        pg.click('[data-il="it"]')

        # Create an account from the opening
        pg.click("#go-create")
        ok("Crea account" in pg.inner_text("#acct-title") and pg.is_visible("#a-pass2"), "create form inside the opening")
        pg.click("#acct-back")
        ok(pg.is_visible("#do-guest"), "back returns to the access card")
        pg.click("#go-create")
        pg.fill("#a-user", "ada"); pg.fill("#a-pass", "segreto123"); pg.fill("#a-pass2", "segreto123")
        pg.click("#f-create [type=submit]")
        pg.wait_for_selector("#intro-card #rc-code", timeout=10000)
        rcode = pg.inner_text("#rc-code")
        pg.mouse.click(box["x"] + 20, box["y"] + 20)
        ok(pg.is_visible("#rc-code"), "recovery code stays until 'Continua' (a tap outside doesn't close it)")
        pg.click("#rc-done")
        pg.wait_for_selector("#intro", state="hidden", timeout=5000)
        ok("ada" in pg.inner_text("#acct-btn") and not pg.evaluate("document.querySelector('.wrap').inert"), "into the app as the new account")
        ok(pg.is_visible("#worlds"), "lands on the world select")

        # --- Reopening while logged in: scene, hello, straight in ---
        pg.reload()
        pg.wait_for_selector("#intro:not([hidden])", timeout=10000)
        pg.wait_for_selector("#intro-hello:not([hidden])", timeout=9000)
        ok("Bentornato, ada!" in pg.inner_text("#intro-hello") and not pg.is_visible("#intro-card"), "logged in: hello instead of the card")
        pg.wait_for_selector("#intro", state="hidden", timeout=4000)
        ok(True, "logged in: the opening closes by itself")
        pg.reload()
        pg.wait_for_selector("#intro:not([hidden])")
        pg.wait_for_timeout(500)
        pg.click("#intro-skip")
        pg.wait_for_selector("#intro", state="hidden", timeout=2000)
        ok("ada" in pg.inner_text("#acct-btn"), "logged in: skip goes straight into the app")

        # --- Log out, reopen, log in from the opening ---
        pg.click("#acct-btn"); pg.click("#do-logout"); pg.click("#acct-close")
        pg.reload()
        pg.wait_for_selector("#intro:not([hidden])")
        pg.keyboard.press("Enter")
        pg.wait_for_selector("#intro-card:not([hidden])", timeout=3000)
        ok(True, "Enter skips the scene")
        ok(pg.is_visible('.intro-card .acct-pick[data-u="ada"]'), "accounts on this device are listed")
        pg.click('.intro-card .acct-pick[data-u="ada"]')
        ok(pg.input_value("#a-user") == "ada", "picking an account fills the username")
        pg.fill("#a-pass", "sbagliata1"); pg.click("#f-login [type=submit]")
        pg.wait_for_selector(".intro-card .form-err")
        ok("non corretti" in pg.inner_text(".intro-card .form-err"), "wrong password rejected on the opening")
        pg.click("#go-recover")
        ok(pg.input_value("#a-user") == "ada" and pg.is_visible("#a-code"), "forgot password: recovery form on the opening")
        pg.click("#acct-back")
        pg.fill("#a-user", "ada"); pg.fill("#a-pass", "segreto123"); pg.click("#f-login [type=submit]")
        pg.wait_for_selector("#intro-hello:not([hidden])", timeout=8000)
        ok("Bentornato, ada!" in pg.inner_text("#intro-hello"), "login from the opening says hello")
        pg.wait_for_selector("#intro", state="hidden", timeout=4000)
        ok("ada" in pg.inner_text("#acct-btn"), "and goes into the app")

        # --- Guest ---
        pg.click("#acct-btn"); pg.click("#do-logout"); pg.click("#acct-close")
        pg.reload()
        pg.wait_for_selector("#intro:not([hidden])")
        pg.click("#intro-skip"); pg.click("#do-guest")
        pg.wait_for_selector("#intro", state="hidden", timeout=3000)
        ok("Ospite" in pg.inner_text("#acct-btn"), "continue as guest")

        # --- Setting: opening animation off ---
        pg.click("#open-settings")
        ok("Animazione d'apertura" in pg.inner_text("#settings"), "setting for the opening animation")
        pg.click('[data-set="intro"][data-v="0"]'); pg.click("#set-close")
        pg.reload()
        pg.wait_for_selector("#intro-card:not([hidden])", timeout=3000)
        ok(not pg.is_visible("#intro-skip") and "pronto" in pg.inner_text("#intro-out"), "animation off: guests get the access card at once")
        pg.fill("#a-user", "ada"); pg.fill("#a-pass", "segreto123"); pg.click("#f-login [type=submit]")
        pg.wait_for_selector("#intro", state="hidden", timeout=5000)
        pg.click("#open-settings"); pg.click('[data-set="intro"][data-v="0"]'); pg.click("#set-close")
        pg.reload()
        pg.wait_for_selector("#acct-btn")
        pg.wait_for_timeout(600)
        ok(pg.is_hidden("#intro") and "ada" in pg.inner_text("#acct-btn"), "animation off and logged in: no opening at all")
        pg.click("#open-settings"); pg.click('[data-set="intro"][data-v="1"]'); pg.click("#set-close")
        ok(not errors, "no page errors: " + "; ".join(errors[:4]))

        # --- Reduced motion ---
        r = ctx_new(b, viewport={"width": 1280, "height": 860}, reduced_motion="reduce")
        rp = r.new_page()
        rp.goto(URL)
        rp.wait_for_selector("#intro-card:not([hidden])", timeout=3000)
        ok(rp.evaluate("IN.on") is False and painted(rp) > 300, "reduced motion: still picture and the card right away")

        # --- Phone ---
        m = ctx_new(b, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        mp = m.new_page()
        merr = []
        mp.on("pageerror", lambda e: merr.append(str(e)))
        mp.goto(URL)
        mp.wait_for_selector("#intro:not([hidden])")
        mp.wait_for_timeout(2300)
        mp.screenshot(path=f"{shots}/i2_phone_fight.png")
        mp.wait_for_selector("#intro-card:not([hidden])", timeout=8000)
        mp.wait_for_timeout(500)
        over = mp.evaluate("document.querySelector('#intro').scrollWidth - window.innerWidth")
        fits = mp.evaluate("document.querySelector('#intro-card').getBoundingClientRect().bottom <= window.innerHeight")
        ok(over <= 0 and fits, f"phone: no sideways scroll ({over}), card fits on screen ({fits})")
        mp.screenshot(path=f"{shots}/i3_phone_welcome.png")
        mp.tap("#do-guest")
        mp.wait_for_selector("#intro", state="hidden", timeout=3000)
        ok(mp.is_visible("#worlds") and not merr, "phone: guest enters the app")
        small = ctx_new(b, viewport={"width": 320, "height": 640}, is_mobile=True, has_touch=True, device_scale_factor=2)
        sp = small.new_page()
        sp.goto(URL)
        sp.wait_for_selector("#intro:not([hidden])"); sp.click("#intro-skip")
        sp.wait_for_selector("#intro-card:not([hidden])")
        over = sp.evaluate("document.querySelector('#intro').scrollWidth - window.innerWidth")
        ok(over <= 0, f"small phone: no sideways scroll ({over})")
        sp.screenshot(path=f"{shots}/i4_small_phone.png")
        b.close()
finally:
    srv.terminate()

print("\nINTRO:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
