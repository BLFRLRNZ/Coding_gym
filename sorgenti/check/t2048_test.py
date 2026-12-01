"""2048, in headless Chrome against the fake Pyodide server: a new learner chooses it at the start of the Python world
and finds its parts in the Build levels; the cover and the board in the terminal pass with the learner's answers; the
window parts are played with the arrows, and on a phone with a swipe across the board or the on-screen arrows, in the
preview's colours, and checked once the game is closed; the last part has the game's keys (Esc, N, U), upright and
sideways; the English parts pass too."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8779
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
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('2048');
console.log(JSON.stringify(Object.fromEntries(['build0', 'build3', 'build4', 'build5', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"""], cwd=HERE, text=True))
SOL_EN = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('2048');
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
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "2048", "current": IDS.index(lid), "curId": lid,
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


def swipe(pg, dx, dy):
    """a finger sliding across the middle of the board, as a phone sends it"""
    pg.evaluate("""([dx, dy]) => { const cv = document.querySelector('.stage canvas'), b = cv.getBoundingClientRect();
        const x = b.left + b.width / 2, y = b.top + b.height * 0.6;
        const ev = (t, cx, cy) => cv.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: cx, clientY: cy, bubbles: true, cancelable: true }));
        ev('pointerdown', x, y); ev('pointermove', x + dx / 2, y + dy / 2); ev('pointermove', x + dx, y + dy); ev('pointerup', x + dx, y + dy); }""", [dx, dy])
    pg.wait_for_timeout(600)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}
        PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        # the board after the first move left, from the preview's board: a 4 and a new 2 on top, a 4 and a 2 down the left side
        AFTER_LEFT = [[38, 120], [150, 120], [38, 344], [38, 456], [150, 232], [26, 300], [8, 8]]
        WANT_LEFT = ["#ede0c8", "#eee4da", "#ede0c8", "#eee4da", "#cdc1b4", "#bbada0", "#2a1d10"]

        # 1. a new learner chooses 2048 at the start of the Python world: the Build levels become 2048's
        pg, errs = open_app(b, {"lang": "it"}, viewport=VP)
        pg.click('.cart[data-world="python"]')
        pg.click("#wl-go")
        pg.click('.pcard[data-proj="2048"]')
        ok(pg.inner_text("#proj-go") == "Inizia con 2048", "the button starts with 2048")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "2048" and pg.is_visible("#map") and "2048" in pg.inner_text("#map-proj"), "2048 chosen: into the world, with 2048 as the project")
        names = pg.evaluate("() => [LESSON_BY_ID.build0.it.title, LESSON_BY_ID.build4.it.title, FILES.build3[0], FILES.final[0]]")
        ok(names[0] == "Costruisci: il tabellone del 2048" and names[1] == "Costruisci: il 2048, parte 5" and names[2].endswith("costruisci_2048_3.py") and names[3].endswith("sfida_finale_2048.py"),
           f"the Build levels and their files are 2048's {names}")
        ok("costruisci_tabellone.py" in pg.inner_text("#map"), "the explorer lists 2048's cover in 00")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. the cover with the preview's board, at the end of 00
        pg, errs = open_app(b, at_level("build0"), viewport=VP)
        ok("tabellone del 2048" in pg.inner_text("#panel h2") and "2  0  4  8" in pg.inner_text("#panel"), "the cover level, with an example")
        empty = SOL["build0"].replace('print("    2    .    .    2")', 'print("    .    .    .    .")').replace('print("    .    4    .    .")', 'print("    .    .    .    .")').replace('print("    .    .    .    2")', 'print("    .    .    .    .")')
        set_code(pg, empty)
        pg.click("#run")
        ok(wait_text(pg, "qualche tessera"), "a board without tiles is explained")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["build0"])
        pg.click("#run")
        pg.wait_for_function("S.stars.build0 >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "2048's cover passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the board in the terminal: the learner's own moves, then the hidden games
        pg, errs = open_app(b, at_level("build3"), viewport=VP)
        ok(pg.input_value("#code").startswith("# 2048, parte 2: due tessere vicine"), "part 3 starts from part 2")
        ok("Mossa (a d, q per uscire)?" in pg.inner_text("#panel"), "the example turn is in the lesson")
        set_code(pg, SOL["build3"])
        pg.click("#run")
        for v in ["a", "d", "x", "a", "q"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build3 >= 1", timeout=30000)
        out = term(pg)
        ok("    2    .    4    2" in out and "Punti: 4" in out and "Usa a o d." in out and "Ciao!" in out, "the board slides in the terminal, with the points")
        pg.screenshot(path=f"{shots}/t48_terminal.png")
        ok("Livello superato" in out, "part 3 passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. into the window: the arrows slide the board, in the preview's colours; the check plays it once it's closed
        pg, errs = open_app(b, at_level("build4"), viewport=VP)
        ok("il 2048, parte 5" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# 2048, parte 4"), "part 5 starts from part 4")
        set_code(pg, SOL["build4"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pg.click(".stage canvas")
        pg.keyboard.press("ArrowLeft")
        pg.wait_for_timeout(500)
        px = pg.evaluate(PIXELS, AFTER_LEFT)
        bg = pg.evaluate("PV_BG['2048']")
        ok(px == WANT_LEFT and bg == WANT_LEFT[-1], f"left arrow: the tiles slide and merge, in the preview's colours {px}")
        pg.keyboard.press("ArrowUp")
        pg.wait_for_timeout(500)
        pg.screenshot(path=f"{shots}/t48_window.png")
        px = pg.evaluate(PIXELS, [[38, 120]])
        ok(px == [pg.evaluate("PV_TILE[8][0]")], f"up arrow: the two 4s make an 8, in the preview's 8 colour {px}")
        ok("Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'), "the game is open, with Close and check")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "the window part passes after the check has played it")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. on a phone: part 5 again, with a swipe across the board and then the on-screen arrows
        pg, errs = open_app(b, at_level("build4"), **PHONE)
        set_code(pg, SOL["build4"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [[...document.querySelectorAll('.stage .sdir')].map((d) => d.dataset.d).sort(), document.querySelectorAll('.stage .sact').length]")
        ok(pad == [["DOWN", "LEFT", "RIGHT", "UP"], 0], f"phone: the four arrows, no other buttons {pad}")
        swipe(pg, -160, 0)
        px = pg.evaluate(PIXELS, AFTER_LEFT)
        ok(px == WANT_LEFT, f"phone: a swipe to the left slides the board left {px}")
        pg.tap(".stage .sdir.up")
        pg.wait_for_timeout(600)
        px = pg.evaluate(PIXELS, [[38, 120]])
        ok(px == ["#f2b179"], f"phone: the on-screen up arrow makes the 8 {px}")
        pg.screenshot(path=f"{shots}/t48_phone.png")
        ok(pg.evaluate("S.stars.build4 || 0") == 0, "phone: the game runs (the check waits for it to be closed)")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: part 5 passes")
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ok(over <= 0, f"phone: no sideways scroll ({over})")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 6. the last part on a phone: the arrows and Esc, N and U; sideways; Esc closes it
        pg, errs = open_app(b, at_level("build7"), **PHONE)
        set_code(pg, SOL["build7"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(acts[0] == 4 and acts[1] == ["Esc", "N", "U"], f"phone: four arrows, then Esc, N and U {acts}")
        ok(pg.inner_text(".stage .stitle") == "2048 di Ada", f"the window's title comes from TITLE {pg.inner_text('.stage .stitle')!r}")
        swipe(pg, 0, 160)
        pg.tap(".stage .sact >> text=U")
        pg.wait_for_timeout(400)
        pg.screenshot(path=f"{shots}/t48_phone_final.png")
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(400)
        side = pg.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            d = s.querySelector('.sdpad').getBoundingClientRect(), a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), d.right <= c.left + 2, a.left >= c.right - 2, a.bottom <= innerHeight, a.top >= 0, c.bottom <= innerHeight + 1]; }""")
        ok(all(side), f"phone sideways: arrows on the left, the buttons on the right, all on screen {side}")
        pg.screenshot(path=f"{shots}/t48_phone_side.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build7 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: Esc closes the game, then the check passes the last part")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 7. in English: part 4 in the terminal (moves with spaces and capitals) and the window parts 6, 8 and 9
        pg, errs = open_app(b, at_level("build4a", lang="en"), viewport=VP)
        ok("Build: 2048, part 4" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# 2048, part 3"), "English: part 4 starts from part 3")
        set_code(pg, SOL_EN["build4a"])
        pg.click("#run")
        for v in [" W", "s", "A ", "d", "q"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build4a >= 1", timeout=30000)
        out = term(pg)
        ok("Biggest tile: 4" in out and "Bye!" in out and "Level passed" in out, "English: part 4 plays and passes in the terminal")
        ok(not errs, f"English: no page errors {errs}")
        pg.context.close()
        for lid, n, head in [("build5a", 6, "2048, part 6"), ("build6a", 8, "2048, part 8"), ("final", 9, "the full 2048")]:
            pg, errs = open_app(b, at_level(lid, lang="en"), viewport=VP)
            ok(head in pg.inner_text("#panel h2"), f"English: part {n}, {head!r}")
            set_code(pg, SOL_EN[lid])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(500)
            pg.click(".stage canvas")
            for k in ["ArrowLeft", "ArrowUp", "ArrowRight"]:
                pg.keyboard.press(k)
                pg.wait_for_timeout(150)
            pg.wait_for_timeout(400)
            ok("Close and check" in pg.inner_text('.stage [data-s="close"]'), f"English: part {n} is open in its window")
            if lid == "final":
                pg.screenshot(path=f"{shots}/t48_en_final.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function(f"S.stars.{lid} >= 1", timeout=60000)
            ok("Level passed" in term(pg), f"English: part {n} passes once the check has played it")
            ok(not errs, f"English: no page errors {errs}")
            pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\n2048:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
