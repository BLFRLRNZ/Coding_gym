"""Campo minato, in headless Chrome against the fake Pyodide server: a new learner chooses it at the start of the Python
world and finds its parts in the Build levels; the cover and the game in the terminal pass with the learner's answers;
the window parts are played with clicks and right clicks, and on a phone with taps and long presses, in the preview's
colours, and checked once the game is closed; the last part has the game's keys (Esc, P, 1, 2, 3, N), upright and
sideways; the English parts pass too."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8782
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
fails = []
shots = os.path.join(HERE, "shots")
os.makedirs(shots, exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/"
IDS = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('mines');
console.log(JSON.stringify(Object.fromEntries(['build0', 'build3', 'build4', 'build5', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"""], cwd=HERE, text=True))
SOL_EN = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('mines');
console.log(JSON.stringify(Object.fromEntries(['build4a', 'build5a', 'build6a', 'final'].map((id) => [id, D.LESSON_BY_ID[id].en.solution]))))"""], cwd=HERE, text=True))
# a pixel of the game, in the game's own coordinates, as #rrggbb
PIXELS = """(pts) => { const cv = document.querySelector('.stage canvas'), k = cv.width / 600, c = cv.getContext('2d');
    return pts.map(([x, y]) => { const d = c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
        return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); }); }"""


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(lid, **extra):
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "mines", "current": IDS.index(lid), "curId": lid,
          "stars": {i: 3 for i in IDS[:IDS.index(lid)]}}
    st.update(extra)
    return st


def open_app(b, state, **kw):
    c = b.new_context(locale="it-IT", **kw)
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(state)) + ")")
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "net::" not in m.text and "Failed to load resource" not in m.text else None)
    pg.goto(URL)
    pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
    if pg.is_visible("#intro-skip"):
        pg.click("#intro-skip")
    pg.click("#do-guest")
    pg.wait_for_selector("#intro", state="hidden", timeout=8000)
    pg.wait_for_function("pyReady && !running", timeout=30000)
    pg.evaluate("celebrate = function () {}")
    return pg, errs


def term(pg):
    return pg.inner_text("#term")


def wait_text(pg, s, timeout=15000):
    t0 = time.time()
    while time.time() - t0 < timeout / 1000:
        if s in term(pg):
            return True
        time.sleep(0.1)
    return False


def set_code(pg, src):
    pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", src)


def answer(pg, v):
    inp = pg.wait_for_selector("#term form.tin input", timeout=15000)
    inp.fill(v)
    inp.press("Enter")


def where(pg, r, c):
    """the middle of square (r, c), counted from 0, on the page"""
    b = pg.evaluate("() => { const b = document.querySelector('.stage canvas').getBoundingClientRect(); return [b.left, b.top, b.width / 600]; }")
    return b[0] + (68 + 42 * c) * b[2], b[1] + (116 + 42 * r) * b[2]


def click_sq(pg, r, c, right=False, phone=False):
    """a click (or a tap) on square (r, c); right: the right button"""
    x, y = where(pg, r, c)
    if phone:
        pg.touchscreen.tap(x, y)
    else:
        pg.mouse.click(x, y, button="right" if right else "left")
    pg.wait_for_timeout(150)


def long_press(pg, r, c):
    """a finger held on square (r, c), as a phone sends it"""
    x, y = where(pg, r, c)
    pg.evaluate("""([x, y]) => { const cv = document.querySelector('.stage canvas');
        cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true })); }""", [x, y])
    pg.wait_for_timeout(700)
    pg.evaluate("""([x, y]) => { const cv = document.querySelector('.stage canvas');
        cv.dispatchEvent(new PointerEvent('pointerup', { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true })); }""", [x, y])
    pg.wait_for_timeout(400)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}
        PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)

        # 1. a new learner chooses Campo minato at the start of the Python world: the Build levels become its own
        pg, errs = open_app(b, {"lang": "it"}, viewport=VP)
        pg.click('.cart[data-world="python"]')
        pg.click("#wl-go")
        pg.click('.pcard[data-proj="mines"]')
        ok(pg.inner_text("#proj-go") == "Inizia con Campo minato", f"the button starts with Campo minato {pg.inner_text('#proj-go')!r}")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "mines" and pg.is_visible("#map") and "Campo minato" in pg.inner_text("#map-proj"), "Campo minato chosen: into the world, with it as the project")
        names = pg.evaluate("() => [LESSON_BY_ID.build0.it.title, LESSON_BY_ID.build4.it.title, FILES.build3[0], FILES.final[0]]")
        ok(names[0] == "Costruisci: il campo minato" and names[1] == "Costruisci: il Campo minato, parte 5" and names[2].endswith("costruisci_campo_minato_3.py") and names[3].endswith("sfida_finale_campo_minato.py"),
           f"the Build levels and their files are Campo minato's {names}")
        ok("costruisci_campo.py" in pg.inner_text("#map"), "the explorer lists the cover in 00")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. the cover with the covered field, at the end of 00
        pg, errs = open_app(b, at_level("build0"), viewport=VP)
        ok("campo minato" in pg.inner_text("#panel h2") and "CAMPO  MINATO" in pg.inner_text("#panel"), "the cover level, with an example")
        set_code(pg, SOL["build0"].replace('print("6  # # # # # # # #")\n', ""))
        pg.click("#run")
        ok(wait_text(pg, "manca la riga 6"), "a missing row of the field is explained")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["build0"])
        pg.click("#run")
        pg.wait_for_function("S.stars.build0 >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "the cover passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the game in the terminal: the learner's own answers, then the hidden games
        pg, errs = open_app(b, at_level("build3"), viewport=VP)
        ok(pg.input_value("#code").startswith("# Campo minato, parte 2: boom o salvo"), "part 3 starts from part 2")
        ok("1  # 1 # # # # # #" in pg.inner_text("#panel"), "the example turn is in the lesson")
        set_code(pg, SOL["build3"])
        pg.click("#run")
        for v in ["1", "2", "1", "2", "4", "4"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build3 >= 1", timeout=30000)
        out = term(pg)
        ok("1  # 1 * # # # # #" in out and "Quella casella è già scoperta." in out and "BOOM! Era una mina: hai perso." in out, "a square with a mine next to it, the same square again, then a mine: the field shows the mines")
        pg.screenshot(path=f"{shots}/mines_terminal.png")
        ok("Livello superato" in out, "part 3 passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. into the window: the preview's field, a click opens an area, a right click puts a flag, then a mine
        pg, errs = open_app(b, at_level("build4"), viewport=VP)
        ok("il Campo minato, parte 5" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Campo minato, parte 4"), "part 5 starts from part 4")
        set_code(pg, SOL["build4"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pg.click('.stage [data-s="full"]')
        pg.wait_for_timeout(500)
        click_sq(pg, 3, 6)
        click_sq(pg, 1, 9, right=True)
        pg.wait_for_timeout(150)
        pg.screenshot(path=f"{shots}/mines_window.png")
        px = pg.evaluate(PIXELS, [[8, 8], [305, 227], [68, 120], [68, 97], [442, 160], [452, 152], [88, 116]])
        bg = pg.evaluate("PV_BG.mines")
        ok(px == [bg, "#c9d2dc", "#4f5d6e", "#6b7a8c", "#dbe3f1", "#e53935", bg],
           f"the preview's colours: background, an open square, a covered one with its lighter strip, the flag's pole and its red flag, the dark line between two squares {px}")
        click_sq(pg, 0, 5)
        pg.wait_for_timeout(150)
        px = pg.evaluate(PIXELS, [[262, 100], [278, 116], [93, 141], [110, 158], [452, 152]])
        ok(px == ["#e53935", "#151b23", "#c9d2dc", "#151b23", "#e53935"], f"a mine goes off: its square red with the dark mine, the other mines shown on open squares, the flag still there {px}")
        pg.screenshot(path=f"{shots}/mines_boom.png")
        pg.click('.stage [data-s="full"]')
        pg.wait_for_timeout(300)
        ok("Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'), "the game is open, with Close and check")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "the window part passes after the check has played it")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. on a phone: part 5 again, a tap opens an area and a long press puts a flag (a game with clicks has no pad)
        pg, errs = open_app(b, at_level("build4"), **PHONE)
        set_code(pg, SOL["build4"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, document.querySelectorAll('.stage .sact').length]")
        ok(pad == [0, 0], f"phone: no arrows or buttons for a game played by tapping {pad}")
        click_sq(pg, 3, 6, phone=True)
        long_press(pg, 1, 9)
        px = pg.evaluate(PIXELS, [[305, 227], [442, 160], [452, 152]])
        ok(px == ["#c9d2dc", "#dbe3f1", "#e53935"], f"phone: a tap opens the area, a long press puts the flag {px}")
        pg.screenshot(path=f"{shots}/mines_phone.png")
        ok(pg.evaluate("S.stars.build4 || 0") == 0, "phone: the game runs (the check waits for it to be closed)")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: part 5 passes")
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ok(over <= 0, f"phone: no sideways scroll ({over})")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 6. part 7 on a computer: random mines, the time and the record; it passes once it's closed
        pg, errs = open_app(b, at_level("build5"), viewport=VP)
        set_code(pg, SOL["build5"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.wait_for_timeout(500)
        click_sq(pg, 3, 6)
        px = pg.evaluate(PIXELS, [[305, 227]])
        ok(px[0] in ("#c9d2dc", "#e53935"), f"part 7: a click uncovers a square {px}")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build5 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "part 7 passes")
        ok(not errs, f"part 7: no page errors {errs}")
        pg.context.close()

        # 7. the last part on a phone: Esc, P, 1, 2, 3 and N; a safe first tap; the pause hides the field; sideways; Esc
        pg, errs = open_app(b, at_level("build7"), **PHONE)
        set_code(pg, SOL["build7"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(acts[0] == 0 and sorted(acts[1]) == sorted(["Esc", "P", "1", "2", "3", "N"]), f"phone: no arrows, and the buttons Esc, P, 1, 2, 3 and N {acts}")
        ok(pg.inner_text(".stage .stitle") == "Campo minato di Ada", f"the window's title comes from TITLE {pg.inner_text('.stage .stitle')!r}")
        pg.tap(".stage .sact >> text=3")
        pg.wait_for_timeout(300)
        click_sq(pg, 3, 6, phone=True)
        px = pg.evaluate(PIXELS, [[305, 227], [305 - 42, 227], [305 + 42, 227]])
        ok(px == ["#c9d2dc"] * 3, f"phone: with 16 mines the first tap is still safe, and its neighbours too {px}")
        pg.tap(".stage .sact >> text=P")
        pg.wait_for_timeout(300)
        px = pg.evaluate(PIXELS, [[305, 227]])
        ok(px == ["#4f5d6e"], f"phone: in the pause the field looks all covered {px}")
        pg.screenshot(path=f"{shots}/mines_phone_final.png")
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(400)
        side = pg.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), a.left >= c.right - 2 || a.right <= c.left + 2, a.bottom <= innerHeight, a.top >= 0, c.bottom <= innerHeight + 1, c.left >= 0, c.right <= innerWidth]; }""")
        ok(all(side), f"phone sideways: the buttons beside the game, not over it, and all on screen {side}")
        pg.screenshot(path=f"{shots}/mines_phone_side.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build7 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: Esc closes the game, then the check passes the last part")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 8. in English: part 4 in the terminal (answers with spaces and capitals) and the window parts 6, 8 and 9
        pg, errs = open_app(b, at_level("build4a", lang="en"), viewport=VP)
        ok("Build: Minesweeper, part 4" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Minesweeper, part 3"), "English: part 4 starts from part 3")
        set_code(pg, SOL_EN["build4a"])
        pg.click("#run")
        for v in [" 1 ", "1 ", "4", "6", "Q"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build4a >= 1", timeout=30000)
        out = term(pg)
        ok("4  1 1 1 # 1 . 1 #" in out and "Bye!" in out and "Level passed" in out, "English: part 4 opens two empty areas and passes in the terminal")
        ok(not errs, f"English: no page errors {errs}")
        pg.context.close()
        for lid, n, head in [("build5a", 6, "Minesweeper, part 6"), ("build6a", 8, "Minesweeper, part 8"), ("final", 9, "the full Minesweeper")]:
            pg, errs = open_app(b, at_level(lid, lang="en"), viewport=VP)
            ok(head in pg.inner_text("#panel h2"), f"English: part {n}, {head!r}")
            set_code(pg, SOL_EN[lid])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(500)
            click_sq(pg, 3, 6)
            want = ("#c9d2dc",) if lid == "final" else ("#c9d2dc", "#e53935")
            ok("Close and check" in pg.inner_text('.stage [data-s="close"]') and pg.evaluate(PIXELS, [[305, 227]])[0] in want, f"English: part {n} is open in its window, and a click uncovers a square")
            if lid == "final":
                pg.screenshot(path=f"{shots}/mines_en_final.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function(f"S.stars.{lid} >= 1", timeout=60000)
            ok("Level passed" in term(pg), f"English: part {n} passes once the check has played it")
            ok(not errs, f"English: no page errors {errs}")
            pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nMINES:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
