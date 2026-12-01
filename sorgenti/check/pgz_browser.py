"""Pygame Zero games in the page (headless Chrome, fake Pyodide running real CPython): the game screen opens in
place of the terminal (computer) or over the whole screen (phone), keys and clicks reach the game, pause, restart,
full screen, Stop, errors that lead to the editor's line, stuck games."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8773
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
SEED_JS = "localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps({"lang": "it", "view": "lab", "mode": "free"})) + ")"
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
fails = []
shots = os.path.join(HERE, "shots")
os.makedirs(shots, exist_ok=True)


def ok(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL", msg)
    else:
        print("ok  ", msg)


GAME = '''import pgzrun

WIDTH = 200
HEIGHT = 120
TITLE = "Prova"
x = 20

def draw():
    screen.fill("navy")
    screen.draw.filled_rect(Rect((x, 50), (20, 20)), "red")
    screen.draw.text("ciao", (5, 5), color="white")

def update():
    global x
    if keyboard.right:
        x += 4

def on_key_down(key):
    print("giù", key.name)

def on_mouse_down(pos, button):
    print("clic", pos, button.name)

pgzrun.go()
'''

AUTO = '''import pgzrun
WIDTH = 200
HEIGHT = 120
TITLE = "Auto"
x = 0

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((x, 50), (10, 10)), "yellow")

def update():
    global x
    x = (x + 2) % 190

pgzrun.go()
'''


def open_app(b, **kw):
    c = b.new_context(**kw)
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    c.add_init_script(SEED_JS)
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "net::" not in m.text and "Failed to load resource" not in m.text else None)
    pg.goto(f"http://127.0.0.1:{PORT}/")
    pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
    if pg.is_visible("#intro-skip"):
        pg.click("#intro-skip")
    pg.click("#do-guest")
    pg.wait_for_selector("#intro", state="hidden", timeout=8000)
    if pg.is_visible("#projects"):
        if pg.is_visible("#wl-go"):
            pg.click("#wl-go")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
    pg.wait_for_function("pyReady && !running", timeout=30000)
    return pg, errs


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        page, errors = open_app(b, viewport={"width": 1280, "height": 900}, locale="it-IT", device_scale_factor=1)
        term = lambda: page.inner_text("#term")

        def wait_for(substr, timeout=15000):
            t0 = time.time()
            while time.time() - t0 < timeout / 1000:
                if substr in term():
                    return True
                time.sleep(0.1)
            return False

        def start(src, label="gioco.py"):
            page.wait_for_function("!running && pyReady", timeout=30000)
            page.evaluate("([s, l]) => { window.__done = null; runFile(s, l).then((st) => { window.__done = st; }); }", [src, label])

        def start_editor(src):
            page.wait_for_function("!running && pyReady", timeout=30000)
            page.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", src)
            page.click("#run")

        def finished(timeout=15000):
            page.wait_for_function("window.__done !== null && !running", timeout=timeout)
            return page.evaluate("window.__done")

        def pixel(x, y, w=200, h=120):
            return page.evaluate("""([x, y, w, h]) => { const c = document.querySelector('.stage canvas');
                return Array.from(c.getContext('2d').getImageData(Math.floor((x + 0.5) * c.width / w), Math.floor((y + 0.5) * c.height / h), 1, 1).data).slice(0, 3); }""", [x, y, w, h])

        def click_game(x, y, w=200, h=120):
            r = page.evaluate("() => { const r = document.querySelector('.stage canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
            page.mouse.click(r[0] + (x + 0.5) * r[2] / w, r[1] + (y + 0.5) * r[3] / h)

        def row_find(y, rgb, w=200, h=120):
            """the first x (in game pixels) where row y has that colour, read in one go"""
            return page.evaluate("""([y, rgb, w, h]) => { const c = document.querySelector('.stage canvas');
                const yy = Math.floor((y + 0.5) * c.height / h), d = c.getContext('2d').getImageData(0, yy, c.width, 1).data;
                for (let i = 0; i < c.width; i++) if (d[i * 4] === rgb[0] && d[i * 4 + 1] === rgb[1] && d[i * 4 + 2] === rgb[2]) return Math.floor(i * w / c.width);
                return null; }""", [y, rgb, w, h])

        def yellow_x():
            return row_find(55, [255, 255, 0])

        ok("è pronto e gira sul tuo dispositivo" in term(), "full Python boots")

        # 1. on a computer the game takes the terminal's place, at its own size
        start(GAME)
        page.wait_for_selector(".stage canvas", timeout=10000)
        page.wait_for_timeout(400)
        ok(page.evaluate("document.querySelector('.stage').parentElement.id") == "term-card" and page.is_hidden("#term"), "the game screen replaces the terminal")
        ok(page.inner_text(".stage .stitle") == "Prova" and "200 × 120" in page.inner_text(".stage .ssize"), "title and size in the game's bar")
        ok(page.evaluate("[document.querySelector('.stage canvas').style.width, document.querySelector('.stage canvas').style.height]") == ["200px", "120px"], "never bigger than the game in the page")
        ok(page.evaluate("document.activeElement === document.querySelector('.stage canvas')"), "the game has the keyboard")
        ok(pixel(150, 100) == [0, 0, 128] and pixel(25, 55) == [255, 0, 0], f"first picture {pixel(150, 100)} {pixel(25, 55)}")
        ok(page.is_visible('.stage [data-s="pause"]') and page.is_visible('.stage [data-s="restart"]') and page.is_visible('.stage [data-s="full"]') and page.is_visible('.stage [data-s="close"]'), "pause, restart, full screen and close buttons")
        page.screenshot(path=f"{shots}/g2_window_desktop.png")

        # 2. keys and clicks
        page.keyboard.down("ArrowRight")
        page.wait_for_timeout(500)
        page.keyboard.up("ArrowRight")
        page.wait_for_timeout(200)
        moved = row_find(60, [255, 0, 0])
        ok(moved is not None and moved > 60, f"the square moved right while the key was held {moved}")
        click_game(100, 30)
        page.wait_for_timeout(300)
        out = page.inner_text(".stage .sout")
        ok("giù RIGHT" in out and "clic (100, 30) LEFT" in out, f"prints under the game {out!r}")

        # 3. the hint when the game lost the keys
        page.evaluate("document.getElementById('code').focus()")
        page.wait_for_timeout(100)
        ok(page.is_visible(".stage .sfocus"), "hint to click the game when it lost the keys")
        click_game(10, 100)
        ok(page.is_hidden(".stage .sfocus"), "clicking the game gives it the keys again")

        # 4. closing: the terminal comes back with what the game printed
        page.click('.stage [data-s="close"]')
        st = finished()
        ok(st == "ok" and page.query_selector(".stage") is None and page.is_visible("#term"), f"closing brings the terminal back {st}")
        ok("giù RIGHT" in term() and "── fine" in term(), "what the game printed is in the terminal")
        ok(page.evaluate("document.getElementById('term-card').style.height") == "", "the terminal goes back to its size")
        page.fill("#repl-in", "x > 20")
        page.press("#repl-in", "Enter")
        ok(wait_for(">>> x > 20\nTrue"), "the game's variables are in the terminal afterwards")

        # 5. pause stops time, resume goes on
        start(AUTO)
        page.wait_for_selector(".stage canvas", timeout=10000)
        page.wait_for_timeout(400)
        page.click('.stage [data-s="pause"]')
        page.wait_for_timeout(150)
        a = yellow_x()
        page.wait_for_timeout(500)
        ok(a is not None and yellow_x() == a, f"paused: nothing moves {a}")
        ok(page.is_visible(".stage .sveil") and "In pausa" in page.inner_text(".stage .sveil") and "In pausa" in page.inner_text(".stage .sstate"), "paused screen")
        page.click('.stage .sveil [data-s="resume"]')
        page.wait_for_timeout(400)
        b2 = yellow_x()
        ok(page.is_hidden(".stage .sveil") and b2 is not None and b2 != a, f"resumed: it moves again {a} {b2}")
        ok(page.evaluate("document.activeElement === document.querySelector('.stage canvas')"), "after resuming the game has the keys")

        # 6. switching tab pauses by itself
        page.evaluate("Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'))")
        ok(page.is_visible(".stage .sveil"), "hidden page: the game pauses")
        page.evaluate("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))")
        page.click('.stage [data-s="pause"]')
        ok(page.is_hidden(".stage .sveil"), "the pause button resumes too")

        # 7. full screen and back
        page.click('.stage [data-s="full"]')
        page.wait_for_timeout(400)
        box = page.evaluate("() => { const s = document.querySelector('.stage'), r = s.getBoundingClientRect(), c = s.querySelector('canvas').getBoundingClientRect(); return [s.parentElement.tagName, s.classList.contains('full'), r.width, r.height, c.width, c.height, document.querySelector('.wrap').inert]; }")
        ok(box[0] == "BODY" and box[1] and box[2] == 1280 and box[3] == 900 and box[6], f"over the whole screen {box}")
        ok(box[4] > 900 and abs(box[4] / box[5] - 200 / 120) < 0.02, f"the game grows to fill it {box}")
        ok(pixel(150, 100) == [0, 0, 0] and yellow_x() is not None, f"still drawn right when bigger {pixel(150, 100)} {yellow_x()}")
        ok("Riduci" in page.get_attribute('.stage [data-s="full"]', "aria-label"), "the button now brings it back")
        page.screenshot(path=f"{shots}/g2_full_desktop.png")
        page.click('.stage [data-s="full"]')
        page.wait_for_timeout(300)
        ok(page.evaluate("[document.querySelector('.stage').parentElement.id, document.querySelector('.wrap').inert]") == ["term-card", False], "back in the page")

        # 8. restart runs the program again from the start
        n = term().count("$ python")
        page.wait_for_timeout(600)
        page.click('.stage [data-s="restart"]')
        page.wait_for_function("n => document.getElementById('term').innerText.split('$ python').length - 1 > n && running", arg=n, timeout=10000)
        page.wait_for_timeout(250)
        xr = yellow_x()
        ok("Si ricomincia da capo" in term() and xr is not None and xr < 60, f"restart: from the beginning {xr}")
        ok(page.query_selector(".stage") is not None, "restart keeps the game screen open")
        page.keyboard.press("Control+c")
        finished()

        # 9. an error: the screen stays on it, explained, and takes the editor to the line
        start_editor(GAME.replace('"red"', '"rosso"'))
        page.wait_for_selector(".stage .spanel.err", timeout=10000)
        panel = page.inner_text(".stage .spanel.err")
        ok("Errore alla riga 10" in panel and "invalid color name: 'rosso'" in panel and "Colore non valido" in panel, f"error panel {panel!r}")
        ok(page.evaluate("!running") and "Errore" in page.inner_text(".stage .sstate"), "the program has ended, the screen says so")
        page.screenshot(path=f"{shots}/g2_error_desktop.png")
        page.click('.stage [data-s="line"]')
        page.wait_for_timeout(200)
        caret = page.evaluate("() => { const c = document.getElementById('code'); return [c.value.slice(0, c.selectionStart).split('\\n').length, c.value.slice(c.selectionStart, c.selectionStart + 6), document.activeElement === c]; }")
        ok(page.query_selector(".stage") is None and caret[0] == 10 and caret[1] == "screen" and caret[2], f"editor at the error's line {caret}")
        ok(page.inner_text("#gutter .eln") == "10", "the line is marked in the margin")
        ok("ValueError: invalid color name: 'rosso'" in term(), "the traceback is in the terminal too")

        # 10. after an error, restart from the screen; running something else closes it
        start_editor(GAME.replace('"red"', '"rosso"'))
        page.wait_for_selector(".stage .spanel.err", timeout=10000)
        page.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", GAME)
        page.click('.stage [data-s="restart"]')
        page.wait_for_function("document.querySelector('.stage') && !document.querySelector('.stage .spanel.err') && running", timeout=10000)
        page.wait_for_timeout(300)
        ok(pixel(25, 55) == [255, 0, 0], "restart after an error runs the code in the editor now")
        page.keyboard.press("Control+c")
        page.wait_for_function("!running", timeout=10000)
        start_editor(GAME.replace('"red"', '"rosso"'))
        page.wait_for_selector(".stage .spanel.err", timeout=10000)
        start('print("altro")', "altro.py")
        finished()
        ok(page.query_selector(".stage") is None and "altro" in term(), "running another program closes the game screen")

        # 11. stuck steps
        start(GAME.replace("        x += 4", "        x += 4\n    import time\n    time.sleep(7)"))
        st = finished(20000)
        ok(st == "stopped" and "Il gioco non rispondeva più" in term() and page.query_selector(".stage") is None, f"stuck game stopped and explained {st}")
        ok(wait_for("Python riavviato", 15000), "Python restarts after a stuck game")
        start(GAME.replace("        x += 4", "        x += 4\n    import time\n    time.sleep(3)"))
        page.wait_for_selector(".stage canvas", timeout=10000)
        page.wait_for_timeout(1000)
        page.click('.stage [data-s="close"]')
        ok(finished(10000) == "stopped" and "Esecuzione interrotta" in term(), "closing a stuck game stops it")
        page.wait_for_function("pyReady", timeout=20000)

        # 12. no window without pgzrun.go(); input() before the game still works
        start(GAME.replace("pgzrun.go()\n", ""))
        ok(finished() == "ok" and "scrivi pgzrun.go() nell'ultima riga" in term(), "missing pgzrun.go() is explained")
        start('nome = input("Nome? ")\n' + GAME)
        page.wait_for_selector("#term .tin input", timeout=10000)
        page.fill("#term .tin input", "Ada")
        page.press("#term .tin input", "Enter")
        page.wait_for_selector(".stage canvas", timeout=10000)
        page.keyboard.press("Control+c")
        ok(finished() == "ok", "input() before the window, then the game")

        # 13. dark theme
        page.emulate_media(color_scheme="dark")
        start(GAME)
        page.wait_for_selector(".stage canvas", timeout=10000)
        page.wait_for_timeout(300)
        page.screenshot(path=f"{shots}/g2_window_dark.png")
        page.keyboard.press("Control+c")
        finished()
        ok(not errors, f"no page errors {errors}")

        # 14. on a phone: over the whole screen, as big as it fits
        ph, perr = open_app(b, viewport={"width": 390, "height": 844}, locale="it-IT", is_mobile=True, has_touch=True, device_scale_factor=3)
        big = GAME.replace("WIDTH = 200", "WIDTH = 800").replace("HEIGHT = 120", "HEIGHT = 600")
        ph.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", big.replace('"red"', '"rosso"'))
        ph.click("#run")
        ph.wait_for_selector(".stage.full .spanel.err", timeout=10000)
        ph.wait_for_timeout(300)
        dims = ph.evaluate("() => { const s = document.querySelector('.stage').getBoundingClientRect(), c = document.querySelector('.stage canvas').getBoundingClientRect(); return [s.width, s.height, c.width, c.height, document.documentElement.scrollWidth - innerWidth, document.querySelector('.stage canvas').width]; }")
        ok(dims[0] == 390 and dims[1] == 844, f"phone: over the whole screen {dims}")
        ok(dims[2] >= 370 and abs(dims[2] / dims[3] - 800 / 600) < 0.02 and dims[4] <= 0, f"phone: as wide as the screen, same proportions {dims}")
        ok(dims[5] >= 1100, f"phone: drawn at the screen's resolution {dims}")
        ok(ph.evaluate("getComputedStyle(document.querySelector('.stage .sbtn .sl')).display") == "none", "phone: icons only in the bar")
        ph.screenshot(path=f"{shots}/g2_phone_error.png")
        ph.click('.stage [data-s="line"]')
        ph.wait_for_timeout(400)
        seen = ph.evaluate("() => { const r = document.getElementById('editor-card').getBoundingClientRect(); return [r.top < innerHeight, r.bottom > 0, document.activeElement === document.getElementById('code')]; }")
        ok(ph.query_selector(".stage") is None and seen[0] and seen[1] and not seen[2], f"phone: back to the editor at the line, no keyboard popping up {seen}")
        ph.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", big)
        ph.click("#run")
        ph.wait_for_selector(".stage.full canvas", timeout=10000)
        ph.wait_for_timeout(400)
        ph.screenshot(path=f"{shots}/g2_phone_game.png")
        ph.tap('.stage [data-s="close"]')
        ph.wait_for_function("!running && !document.querySelector('.stage')", timeout=10000)
        ok(ph.evaluate("getComputedStyle(document.documentElement).overflow") != "hidden", "phone: the page scrolls again after the game")

        # 15. on-screen controls: only the keys the game uses, held like keys, sliding from one arrow to the next
        PAD = """import pgzrun
WIDTH = 300
HEIGHT = 200
TITLE = "Pad"
x = 150

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((x, 90), (20, 20)), "white")

def update():
    global x
    if keyboard.left:
        x -= 3
    if keyboard.right:
        x += 3

def on_key_down(key):
    print("giù", key.name)
    if key == keys.SPACE:
        print("salto")

pgzrun.go()
"""
        cdp = ph.context.new_cdp_session(ph)

        def touch(kind, pts):
            cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]})

        def center(sel):
            r = ph.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", sel)
            return r[0], r[1]

        def run_phone(src):
            ph.wait_for_function("!running && pyReady", timeout=20000)
            ph.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", src)
            ph.click("#run")
            ph.wait_for_selector(".stage canvas", timeout=10000)
            ph.wait_for_timeout(400)

        def phone_white_x():
            return ph.evaluate("""() => { const c = document.querySelector('.stage canvas'), y = Math.floor(100 * c.height / 200);
                const d = c.getContext('2d').getImageData(0, y, c.width, 1).data;
                for (let i = 0; i < c.width; i++) if (d[i * 4] === 255 && d[i * 4 + 1] === 255 && d[i * 4 + 2] === 255) return Math.floor(i * 300 / c.width);
                return null; }""")

        ok(ph.evaluate("coarse"), "phone: a touch screen")
        run_phone(PAD)
        ok(ph.is_visible(".stage .spad") and ph.evaluate("document.querySelectorAll('.stage .sdpad.row .sdir').length") == 2, "phone: just ← and → for a game that uses only those")
        ok([b.strip() for b in ph.eval_on_selector_all(".stage .sact", "els => els.map(e => e.textContent)")] == ["Spazio"], "phone: a Space button, the only other key used")
        ok(ph.is_visible('.stage [data-s="pad"]') and ph.get_attribute('.stage [data-s="pad"]', "aria-pressed") == "true", "phone: the bar can hide the controls")
        x0 = phone_white_x()
        rx, ry = center('.stage .sdir.right')
        touch("touchStart", [(rx, ry)])
        ph.wait_for_timeout(450)
        on = ph.evaluate("document.querySelector('.stage .sdir.right').classList.contains('on')")
        touch("touchEnd", [])
        ph.wait_for_timeout(250)
        x1 = phone_white_x()
        ok(on and x0 is not None and x1 is not None and x1 > x0 + 30, f"phone: holding → moves the square {x0} → {x1}")
        out = ph.inner_text(".stage .sout")
        ok("giù RIGHT" in out, f"phone: → arrives as the RIGHT key {out!r}")
        lx, ly = center('.stage .sdir.left')
        touch("touchStart", [(rx, ry)])
        ph.wait_for_timeout(150)
        for k in range(1, 6):
            touch("touchMove", [(rx + (lx - rx) * k / 5, ry)])
            ph.wait_for_timeout(30)
        ph.wait_for_timeout(300)
        touch("touchEnd", [])
        ph.wait_for_timeout(250)
        out = ph.inner_text(".stage .sout")
        x2 = phone_white_x()
        ok(out.count("giù RIGHT") == 2 and "giù LEFT" in out and x2 is not None and x2 < x1 + 30, f"phone: sliding from → to ← changes key {out!r} {x2}")
        sx, sy = center('.stage .sact')
        touch("touchStart", [(sx, sy)])
        ph.wait_for_timeout(120)
        touch("touchEnd", [])
        ph.wait_for_timeout(250)
        ok("salto" in ph.inner_text(".stage .sout"), "phone: Space button")
        touch("touchStart", [(rx, ry), (sx, sy)])
        ph.wait_for_timeout(200)
        both = ph.evaluate("[document.querySelector('.stage .sdir.right').classList.contains('on'), document.querySelector('.stage .sact').classList.contains('on')]")
        touch("touchEnd", [])
        ok(both == [True, True], f"phone: two fingers, two keys at once {both}")
        ph.wait_for_timeout(200)
        pad_h = ph.evaluate("document.querySelector('.stage .spad').getBoundingClientRect().height")
        cv_box = ph.evaluate("() => { const c = document.querySelector('.stage canvas').getBoundingClientRect(), p = document.querySelector('.stage .spad').getBoundingClientRect(); return [c.bottom <= p.top + 1, c.width]; }")
        ok(cv_box[0] and cv_box[1] >= 370 and pad_h < 260, f"phone: the controls sit under the game, which keeps the screen's width {cv_box} {pad_h}")
        ph.screenshot(path=f"{shots}/g3_phone_pad.png")
        ph.tap('.stage [data-s="pad"]')
        ph.wait_for_timeout(200)
        ok(ph.is_hidden(".stage .spad") and ph.get_attribute('.stage [data-s="pad"]', "aria-pressed") == "false", "phone: controls hidden from the bar")
        ph.tap('.stage [data-s="pad"]')
        ph.wait_for_timeout(200)
        ok(ph.is_visible(".stage .spad"), "phone: and shown again")
        ph.tap('.stage [data-s="pause"]')
        touch("touchStart", [(rx, ry)])
        ph.wait_for_timeout(300)
        touch("touchEnd", [])
        ph.wait_for_timeout(200)
        ok(ph.inner_text(".stage .sout").count("giù RIGHT") == 3, "phone: paused, the controls do nothing")
        ph.tap('.stage [data-s="close"]')
        ph.wait_for_function("!running && !document.querySelector('.stage')", timeout=10000)

        # 16. a swipe is an arrow, in games played with the arrows and without the mouse (2048, Snake)
        SWIPE = """import pgzrun
WIDTH = 200
HEIGHT = 200

def draw():
    screen.fill("black")

def on_key_down(key):
    if key in (keys.LEFT, keys.RIGHT, keys.UP, keys.DOWN):
        print("mossa", key.name)

pgzrun.go()
"""
        run_phone(SWIPE)
        cx, cy = center(".stage canvas")

        def swipe(dx, dy):
            touch("touchStart", [(cx, cy)])
            for k in range(1, 6):
                touch("touchMove", [(cx + dx * k / 5, cy + dy * k / 5)])
                ph.wait_for_timeout(16)
            touch("touchEnd", [])
            ph.wait_for_timeout(250)

        swipe(90, 8)
        swipe(-6, -90)
        swipe(4, 5)
        out = ph.inner_text(".stage .sout")
        ok(out == "mossa RIGHT\nmossa UP\n", f"phone: swipe right and up, a small touch does nothing {out!r}")
        ph.tap('.stage [data-s="close"]')
        ph.wait_for_function("!running && !document.querySelector('.stage')", timeout=10000)

        # 17. tap is a click; a long press is the right button (the flag), with a ring while you hold
        MINE = """import pgzrun
WIDTH = 200
HEIGHT = 200

def draw():
    screen.fill("black")

def on_mouse_down(pos, button):
    print("clic", button.name)
    if button == mouse.RIGHT:
        print("bandierina")

pgzrun.go()
"""
        run_phone(MINE)
        ok(ph.query_selector(".stage .spad") is None and ph.is_hidden('.stage [data-s="pad"]'), "phone: no controls for a game played with taps")
        cx, cy = center(".stage canvas")
        touch("touchStart", [(cx, cy)])
        ph.wait_for_timeout(80)
        touch("touchEnd", [])
        ph.wait_for_timeout(250)
        touch("touchStart", [(cx, cy)])
        ph.wait_for_timeout(200)
        ringed = ph.query_selector(".stage .sring") is not None
        ph.wait_for_timeout(500)
        touch("touchEnd", [])
        ph.wait_for_timeout(300)
        out = ph.inner_text(".stage .sout")
        ok(out == "clic LEFT\nclic RIGHT\nbandierina\n" and ringed, f"phone: tap = click, long press = flag {out!r} {ringed}")
        ph.tap('.stage [data-s="close"]')
        ph.wait_for_function("!running && !document.querySelector('.stage')", timeout=10000)

        # 18. a phone held sideways: the controls go to the sides of the game
        ph.set_viewport_size({"width": 844, "height": 390})
        ph.wait_for_timeout(300)
        run_phone(PAD)
        side = ph.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            d = s.querySelector('.sdpad').getBoundingClientRect(), a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), d.right <= c.left + 2, a.left >= c.right - 2, c.height]; }""")
        ok(side[0] and side[1] and side[2] and side[3] > 250, f"phone sideways: arrows on the left, buttons on the right {side}")
        ph.screenshot(path=f"{shots}/g3_phone_side.png")
        ph.tap('.stage [data-s="close"]')
        ph.wait_for_function("!running && !document.querySelector('.stage')", timeout=10000)
        ok(not perr, f"phone: no page errors {perr}")

        # 19. on a computer the controls are hidden, and the bar's button shows them (the mouse works on them too)
        start(PAD)
        page.wait_for_selector(".stage canvas", timeout=10000)
        page.wait_for_timeout(300)
        ok(page.query_selector(".stage .spad").is_hidden() and page.is_visible('.stage [data-s="pad"]'), "computer: controls hidden, button to show them")
        page.click('.stage [data-s="pad"]')
        page.wait_for_timeout(300)
        ok(page.is_visible(".stage .spad"), "computer: controls shown from the bar")
        bx, by = page.evaluate("() => { const r = document.querySelector('.stage .sdir.left').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }")
        page.mouse.move(bx, by)
        page.mouse.down()
        page.wait_for_timeout(300)
        page.mouse.up()
        page.wait_for_timeout(200)
        ok("giù LEFT" in page.inner_text(".stage .sout"), "computer: the mouse on the controls")
        page.keyboard.press("Control+c")
        finished()

        # 20. a level checks a game by playing it without a screen (the hidden tests)
        page.evaluate("setView('lessons')")
        page.wait_for_function("S.view === 'lessons'", timeout=5000)
        page.evaluate("""() => {
            const L = lesson();
            window.__orig = { check: L.check, tests: L.tests, why: L.why, expect: L.expect };
            L.check = (o, c) => /pgzrun\\.go\\(\\)/.test(c);
            L.why = null; L.expect = null;
            L.tests = (c) => [
              gtcase(c, "_t.step()\\nprint(len(_t.rects('red')))", (o) => o === "1", "c'è un quadrato rosso"),
              gtcase(c, "_t.step()\\nx0 = _t.rects('red')[0][0]\\n_t.hold('right', 10)\\nprint(_t.rects('red')[0][0] > x0)", (o) => o === "True", "tenendo premuto → il quadrato va a destra"),
              gtcase(RIG("7") + c, "_t.step()\\n_t.tap('space')\\nprint(_t.var('punti'))", (o) => o === "7", "Spazio aggiunge ai punti un numero a caso", { rand: true })
            ];
            window.__passed = 0;
            completeLevel = () => { window.__passed++; };
        }""")
        LG = """import pgzrun
import random
WIDTH = 300
HEIGHT = 200
x = 100
punti = 0

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((x, 90), (20, 20)), "red")

def update():
    global x
    if keyboard.right:
        x += 3

def on_key_down(key):
    global punti
    print("tasto", key.name)
    if key == keys.SPACE:
        punti += random.randint(1, 10)

print("Benvenuto!")
pgzrun.go()
"""

        def check_game(src):
            page.wait_for_function("!running && pyReady", timeout=20000)
            n = term().count("$ python")
            page.evaluate("s => { window.__done = null; runFile(s, 'gioco.py', { lessonCheck: true }).then((st) => { window.__done = st; }); }", src)
            page.wait_for_selector(".stage canvas", timeout=10000)
            page.wait_for_timeout(300)
            page.click('.stage [data-s="close"]')
            finished(20000)
            return term().split("$ python")[-1]

        out = check_game(LG)
        ok("Ora gioco io al tuo gioco" in out and "✓ Livello superato!" in out and page.evaluate("window.__passed") == 1, f"a right game passes its level {out[-300:]!r}")
        ok(page.query_selector(".stage") is None, "the checks play without opening the game screen")
        out = check_game(LG.replace("x += 3", "x += 0"))
        ok("✗ Quasi! Il gioco parte, ma quando ci ho giocato io questo non è successo: tenendo premuto → il quadrato va a destra." in out and page.evaluate("window.__passed") == 1, f"a game that doesn't move fails on that {out[-300:]!r}")
        out = check_game(LG.replace("punti += random.randint(1, 10)", 'punti += "uno"'))
        ok("Mentre ci giocavo, il gioco si è fermato con un errore: TypeError" in out and "Stai mescolando tipi diversi" in out, f"an error found while playing is explained {out[-400:]!r}")
        page.evaluate("Object.assign(lesson(), window.__orig)")
        ok(not errors, f"computer: no page errors {errors}")
        b.close()
finally:
    srv.terminate()

print("\nPGZ BROWSER:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
