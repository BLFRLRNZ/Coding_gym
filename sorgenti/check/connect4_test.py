"""Forza 4, in headless Chrome against the fake Pyodide server: a new learner chooses it at the start of the Python
world and finds its parts in the Build levels; the cover and the game in the terminal pass with the learner's answers;
the window parts are played with clicks and taps and checked once the game is closed, in the preview's colours; on a
phone the last part has the left and right arrows and the game's keys (Esc, Space), upright and sideways; the English
parts pass too."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8778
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
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('connect4');
console.log(JSON.stringify(Object.fromEntries(['build0', 'build3', 'build4', 'build5', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"""], cwd=HERE, text=True))
SOL_EN = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('connect4');
console.log(JSON.stringify(Object.fromEntries(['build4a', 'build5a', 'build6a', 'final'].map((id) => [id, D.LESSON_BY_ID[id].en.solution]))))"""], cwd=HERE, text=True))
# a pixel of the game, in the game's own coordinates, as #rrggbb
PIXELS = """(pts) => { const cv = document.querySelector('.stage canvas'), k = cv.width / 500, c = cv.getContext('2d');
    return pts.map(([x, y]) => { const d = c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
        return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); }); }"""


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(lid, **extra):
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "connect4", "current": IDS.index(lid), "curId": lid,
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


def drop(pg, col, phone=False):
    """a click (or a tap) on column col, from 1 to 7, in the middle of the grid"""
    r = pg.evaluate("() => { const b = document.querySelector('.stage canvas').getBoundingClientRect(); return [b.left, b.top, b.width / 500]; }")
    x, y = r[0] + (10 + 60 * col) * r[2], r[1] + 300 * r[2]
    if phone:
        pg.touchscreen.tap(x, y)
    else:
        pg.mouse.click(x, y)
    pg.wait_for_timeout(700)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}
        PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)

        # 1. a new learner chooses Forza 4 at the start of the Python world: the Build levels become Forza 4's
        pg, errs = open_app(b, {"lang": "it"}, viewport=VP)
        pg.click('.cart[data-world="python"]')
        pg.click("#wl-go")
        pg.click('.pcard[data-proj="connect4"]')
        ok(pg.inner_text("#proj-go") == "Inizia con Forza 4", "the button starts with Forza 4")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "connect4" and pg.is_visible("#map") and "Forza 4" in pg.inner_text("#map-proj"), "Forza 4 chosen: into the world, with Forza 4 as the project")
        names = pg.evaluate("() => [LESSON_BY_ID.build0.it.title, LESSON_BY_ID.build4.it.title, FILES.build3[0], FILES.final[0]]")
        ok(names[0] == "Costruisci: la griglia di Forza 4" and names[1] == "Costruisci: Forza 4, parte 5" and names[2].endswith("costruisci_forza4_3.py") and names[3].endswith("sfida_finale_forza4.py"),
           f"the Build levels and their files are Forza 4's {names}")
        ok("costruisci_griglia.py" in pg.inner_text("#map"), "the explorer lists Forza 4's cover in 00")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. the cover with the empty grid, at the end of 00
        pg, errs = open_app(b, at_level("build0"), viewport=VP)
        ok("griglia di Forza 4" in pg.inner_text("#panel h2") and "F O R Z A  4" in pg.inner_text("#panel"), "the cover level, with an example")
        set_code(pg, SOL["build0"].replace('print("1 2 3 4 5 6 7")\n', ""))
        pg.click("#run")
        ok(wait_text(pg, "numeri delle colonne"), "a grid without the column numbers is explained")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["build0"])
        pg.click("#run")
        pg.wait_for_function("S.stars.build0 >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "Forza 4's cover passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the game in the terminal: the learner's own answers, then the hidden games
        pg, errs = open_app(b, at_level("build3"), viewport=VP)
        ok(pg.input_value("#code").startswith("# Forza 4, parte 2: mosse valide"), "part 3 starts from part 2")
        ok("Bruno (O), in che colonna?" in pg.inner_text("#panel"), "the example turn is in the lesson")
        set_code(pg, SOL["build3"])
        pg.click("#run")
        for v in ["Ada", "Bruno", "4", "4", "3", "5", "2", "6", "1"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build3 >= 1", timeout=30000)
        out = term(pg)
        ok("X X X X O O ." in out and ". . . O . . ." in out and "Ada fa quattro in fila e vince!" in out, "the grid with the discs and the win in the terminal")
        pg.screenshot(path=f"{shots}/c4_terminal.png")
        ok("Livello superato" in out, "part 3 passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. into the window: clicks drop the discs, in the preview's colours; the check plays the game once it's closed
        pg, errs = open_app(b, at_level("build4"), viewport=VP)
        ok("Forza 4, parte 5" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Forza 4, parte 4"), "part 5 starts from part 4")
        set_code(pg, SOL["build4"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.wait_for_timeout(300)
        for col in [4, 4, 3]:
            drop(pg, col)
        pg.screenshot(path=f"{shots}/c4_window.png")
        px = pg.evaluate(PIXELS, [[10, 10], [30, 300], [70, 130], [250, 430], [250, 370], [190, 430]])
        bg = pg.evaluate("PV_BG.connect4")
        ok(px == [bg, "#1d4fa8", bg, "#e53935", "#fdd835", "#e53935"], f"the preview's colours: background, the blue grid, a hole, red and yellow discs {px}")
        ok("Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'), "the game is open, with Close and check")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "the window part passes after the check has played it")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. on a phone: part 7 against the computer, played by tapping the columns (a game with clicks has no pad)
        pg, errs = open_app(b, at_level("build5"), **PHONE)
        set_code(pg, SOL["build5"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, document.querySelectorAll('.stage .sact').length]")
        ok(pad == [0, 0], f"phone: no arrows or buttons for a game played by tapping {pad}")
        drop(pg, 4, phone=True)
        # the computer plays half a second later and its disc falls to the bottom row: wait for it to land there
        # (up to 3 seconds, as a slow phone frame can take longer than a fixed wait)
        for _ in range(15):
            pg.wait_for_timeout(200)
            yellow = pg.evaluate("""() => { const cv = document.querySelector('.stage canvas'), k = cv.width / 500, c = cv.getContext('2d');
                return [70, 130, 190, 250, 310, 370, 430].filter((x) => { const d = c.getImageData(Math.round(x * k), Math.round(430 * k), 1, 1).data;
                    return d[0] === 0xfd && d[1] === 0xd8 && d[2] === 0x35; }).length; }""")
            if yellow:
                break
        px = pg.evaluate(PIXELS, [[250, 430]])
        ok(px == ["#e53935"] and yellow == 1, f"phone: a tap drops your red disc in column 4, then the computer plays a yellow one {px} {yellow}")
        pg.screenshot(path=f"{shots}/c4_phone.png")
        ok(pg.evaluate("S.stars.build5 || 0") == 0, "phone: the game runs (the check waits for it to be closed)")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build5 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: part 7 passes")
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ok(over <= 0, f"phone: no sideways scroll ({over})")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 6. the last part on a phone: one row of arrows (left and right), Esc and Space; sideways; Esc closes it
        pg, errs = open_app(b, at_level("build7"), **PHONE)
        set_code(pg, SOL["build7"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [[...document.querySelectorAll('.stage .sdir')].map((d) => [d.dataset.d, Math.round(d.getBoundingClientRect().top)]), [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok([d[0] for d in pad[0]] == ["LEFT", "RIGHT"] and pad[0][0][1] == pad[0][1][1] and pad[1] == ["Esc", "Spazio"], f"phone: left and right in one row, Esc and Space {pad}")
        ok(pg.inner_text(".stage .stitle") == "Forza 4 di Ada", f"the window's title comes from TITLE {pg.inner_text('.stage .stitle')!r}")
        px = pg.evaluate(PIXELS, [[250, 60]])
        ok(px == ["#e53935"], f"phone: the pointer waits above the middle column {px}")
        for d in ["right", "right"]:
            pg.tap(f".stage .sdir.{d}")
            pg.wait_for_timeout(150)
        pg.tap(".stage .sact >> text=Spazio")
        pg.wait_for_timeout(1800)
        px = pg.evaluate(PIXELS, [[370, 430], [370, 60]])
        ok(px == ["#e53935", "#e53935"], f"phone: two taps right and Space drop the disc in column 6, and the pointer comes back there {px}")
        pg.screenshot(path=f"{shots}/c4_phone_final.png")
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(400)
        side = pg.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            d = s.querySelector('.sdpad').getBoundingClientRect(), a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), d.right <= c.left + 2, a.left >= c.right - 2, a.bottom <= innerHeight, a.top >= 0, c.bottom <= innerHeight + 1]; }""")
        ok(all(side), f"phone sideways: arrows on the left, the buttons on the right, all on screen {side}")
        pg.screenshot(path=f"{shots}/c4_phone_side.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build7 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: Esc closes the game, then the check passes the last part")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 7. in English: part 4 in the terminal (answers with spaces and capitals) and the window parts 6, 8 and 9
        pg, errs = open_app(b, at_level("build4a", lang="en"), viewport=VP)
        ok("Build: Connect Four, part 4" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Connect Four, part 3"), "English: part 4 starts from part 3")
        set_code(pg, SOL_EN["build4a"])
        pg.click("#run")
        for v in [" Ada ", "Bruno", " 4", "4 ", "3", "5", "2", "6", " 1 "]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build4a >= 1", timeout=30000)
        out = term(pg)
        ok("Ada gets four in a row and wins!" in out and "Level passed" in out, "English: part 4 plays and passes in the terminal")
        ok(not errs, f"English: no page errors {errs}")
        pg.context.close()
        for lid, n, head in [("build5a", 6, "Connect Four, part 6"), ("build6a", 8, "Connect Four, part 8"), ("final", 9, "the full Connect Four")]:
            pg, errs = open_app(b, at_level(lid, lang="en"), viewport=VP)
            ok(head in pg.inner_text("#panel h2"), f"English: part {n}, {head!r}")
            set_code(pg, SOL_EN[lid])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(500)
            drop(pg, 4)
            pg.wait_for_timeout(800)
            ok("Close and check" in pg.inner_text('.stage [data-s="close"]') and pg.evaluate(PIXELS, [[250, 430]]) == ["#e53935"], f"English: part {n} is open in its window, and a click drops a disc")
            if lid == "final":
                pg.screenshot(path=f"{shots}/c4_en_final.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function(f"S.stars.{lid} >= 1", timeout=60000)
            ok("Level passed" in term(pg), f"English: part {n} passes once the check has played it")
            ok(not errs, f"English: no page errors {errs}")
            pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nCONNECT FOUR:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
