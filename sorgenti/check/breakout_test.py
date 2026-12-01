"""Breakout, in headless Chrome against the fake Pyodide server: a new learner chooses it at the start of the Python world
and finds its parts in the Build levels; the cover and the game in the terminal pass with the learner's answers; the
window parts are played with the arrows, and on a phone with the on-screen arrows and Space, in the preview's colours,
and checked once the game is closed; the last part has the game's keys (Esc, P, Space), upright and sideways; the
English parts pass too."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8787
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
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('breakout');
console.log(JSON.stringify(Object.fromEntries(['build0', 'build3', 'build4', 'build5a', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"""], cwd=HERE, text=True))
SOL_EN = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('breakout');
console.log(JSON.stringify(Object.fromEntries(['build4a', 'build5a', 'build6a', 'final'].map((id) => [id, D.LESSON_BY_ID[id].en.solution]))))"""], cwd=HERE, text=True))
# a pixel of the game, in the game's own coordinates, as #rrggbb
PIXELS = """(pts) => { const cv = document.querySelector('.stage canvas'), k = cv.width / 600, c = cv.getContext('2d');
    return pts.map(([x, y]) => { const d = c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
        return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); }); }"""
BG = "#1c0f0d"


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(lid, **extra):
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "breakout", "current": IDS.index(lid), "curId": lid,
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


def hold_pad(pg, d, ms):
    """a finger held on one of the on-screen arrows, as a phone sends it"""
    pg.evaluate("""([d, ms]) => new Promise((done) => { const pad = document.querySelector('.stage .sdpad'), b = pad.querySelector(`[data-d="${d}"]`).getBoundingClientRect();
        const at = { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true, cancelable: true };
        pad.dispatchEvent(new PointerEvent('pointerdown', at));
        setTimeout(() => { pad.dispatchEvent(new PointerEvent('pointerup', at)); done(); }, ms); })""", [d, ms])
    pg.wait_for_timeout(100)


def paddle(pg):
    """where the paddle is: the first and last columns of its colour on the line y = 330"""
    return pg.evaluate("""() => { const cv = document.querySelector('.stage canvas'), k = cv.width / 600, c = cv.getContext('2d');
        const row = c.getImageData(0, Math.round(330 * k), cv.width, 1).data, xs = [];
        for (let i = 0; i < cv.width; i++) if (row[i * 4] === 0xdb && row[i * 4 + 1] === 0xe3 && row[i * 4 + 2] === 0xf1) xs.push(i / k);
        return xs.length ? [Math.round(xs[0]), Math.round(xs[xs.length - 1])] : null; }""")


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}
        PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)

        # 1. a new learner chooses Breakout at the start of the Python world: the Build levels become its own
        pg, errs = open_app(b, {"lang": "it"}, viewport=VP)
        pg.click('.cart[data-world="python"]')
        pg.click("#wl-go")
        pg.click('.pcard[data-proj="breakout"]')
        ok(pg.inner_text("#proj-go") == "Inizia con Breakout", f"the button starts with Breakout {pg.inner_text('#proj-go')!r}")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "breakout" and pg.is_visible("#map") and "Breakout" in pg.inner_text("#map-proj"), "Breakout chosen: into the world, with it as the project")
        names = pg.evaluate("() => [LESSON_BY_ID.build0.it.title, LESSON_BY_ID.build4.it.title, FILES.build3[0], FILES.final[0]]")
        ok(names[0] == "Costruisci: il muro di Breakout" and names[1] == "Costruisci: Breakout, parte 5" and names[2].endswith("costruisci_breakout_3.py") and names[3].endswith("sfida_finale_breakout.py"),
           f"the Build levels and their files are Breakout's {names}")
        ok("costruisci_muro.py" in pg.inner_text("#map"), "the explorer lists the cover in 00")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. the cover with the wall, the ball and the paddle, at the end of 00
        pg, errs = open_app(b, at_level("build0"), viewport=VP)
        ok("muro di Breakout" in pg.inner_text("#panel h2") and "|[][][][][][]|" in pg.inner_text("#panel"), "the cover level, with an example")
        set_code(pg, SOL["build0"].replace('print("|[][][][][][]|")\nprint("|[][][][][][]|")', 'print("|[][][][][][]|")'))
        pg.click("#run")
        ok(wait_text(pg, "almeno 2 file"), "a wall of a single row is explained")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["build0"])
        pg.click("#run")
        pg.wait_for_function("S.stars.build0 >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "the cover passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the game in the terminal: the learner's own moves, then the hidden games
        pg, errs = open_app(b, at_level("build3"), viewport=VP)
        ok(pg.input_value("#code").startswith("# Breakout, parte 2: i rimbalzi"), "part 3 starts from part 2")
        ok("Mattoncini: 12" in pg.inner_text("#panel"), "the example steps are in the lesson")
        set_code(pg, SOL["build3"])
        pg.click("#run")
        for v in ["", "", "d", "q"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build3 >= 1", timeout=30000)
        out = term(pg)
        ok("|[][][][] o[]|" in out and "Mattoncini: 11" in out and "Ciao!" in out, "a few steps: the ball breaks a brick and the field shows it")
        pg.screenshot(path=f"{shots}/brk_terminal.png")
        ok("Livello superato" in out, "part 3 passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. into the window: the preview's wall, paddle and ball; the arrows move the paddle; it passes once closed
        pg, errs = open_app(b, at_level("build4"), viewport=VP)
        ok("Breakout, parte 5" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Breakout, parte 4"), "part 5 starts from part 4")
        set_code(pg, SOL["build4"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.focus(".stage canvas")
        pg.keyboard.down("ArrowRight")
        pg.wait_for_timeout(300)
        pg.keyboard.up("ArrowRight")
        pg.wait_for_timeout(100)
        pd = paddle(pg)
        ok(pd and pd[0] > 260 and 104 <= pd[1] - pd[0] <= 108, f"the right arrow moves the paddle, 108 wide {pd}")
        pg.click('.stage [data-s="full"]')
        pg.wait_for_timeout(300)
        px = pg.evaluate(PIXELS, [[8, 8], [30, 35], [30, 62], [30, 89], [30, 116], [90, 35]])
        ok(px == [BG, "#ef5350", "#ffa726", "#ffee58", "#66bb6a", BG], f"the preview's colours: background, the four rows of bricks, the gap between two bricks {px}")
        pg.screenshot(path=f"{shots}/brk_window.png")
        pg.click('.stage [data-s="full"]')
        pg.wait_for_timeout(300)
        ok("Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'), "the game is open, with Close and check")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "the window part passes after the check has played it")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. on a phone: part 6, with two arrows and Space on the screen
        pg, errs = open_app(b, at_level("build5a"), **PHONE)
        set_code(pg, SOL["build5a"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [[...document.querySelectorAll('.stage .sdir')].map((e) => e.dataset.d), [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(pad == [["LEFT", "RIGHT"], ["Spazio"]], f"phone: the arrows left and right, and Space {pad}")
        hold_pad(pg, "LEFT", 500)
        pd = paddle(pg)
        ok(pd and pd[0] < 200, f"phone: the left arrow moves the paddle, and the ball waiting on it {pd}")
        pg.tap(".stage .sact >> text=Spazio")
        pg.wait_for_timeout(400)
        ball = pg.evaluate(PIXELS, [[pd[0] + 54, 315]])
        ok(ball == [BG], f"phone: Space launches the ball, which leaves the paddle {ball}")
        pg.screenshot(path=f"{shots}/brk_phone.png")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build5a >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: part 6 passes")
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ok(over <= 0, f"phone: no sideways scroll ({over})")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 6. the last part on a phone: Esc, P and Space; the pause stops the ball; sideways; Esc closes it
        pg, errs = open_app(b, at_level("build7"), **PHONE)
        set_code(pg, SOL["build7"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(acts[0] == 2 and sorted(acts[1]) == sorted(["Esc", "P", "Spazio"]), f"phone: two arrows, and the buttons Esc, P and Space {acts}")
        ok(pg.inner_text(".stage .stitle") == "Breakout di Ada", f"the window's title comes from TITLE {pg.inner_text('.stage .stitle')!r}")
        pg.tap(".stage .sact >> text=Spazio")
        pg.wait_for_timeout(300)
        pg.tap(".stage .sact >> text=P")
        pg.wait_for_timeout(300)
        shot1 = pg.evaluate("() => document.querySelector('.stage canvas').toDataURL()")
        pg.wait_for_timeout(500)
        shot2 = pg.evaluate("() => document.querySelector('.stage canvas').toDataURL()")
        ok(shot1 == shot2, "phone: in the pause nothing moves")
        pg.screenshot(path=f"{shots}/brk_phone_final.png")
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(400)
        side = pg.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), a.left >= c.right - 2 || a.right <= c.left + 2, a.bottom <= innerHeight, a.top >= 0, c.bottom <= innerHeight + 1, c.left >= 0, c.right <= innerWidth]; }""")
        ok(all(side), f"phone sideways: the buttons beside the game, not over it, and all on screen {side}")
        pg.screenshot(path=f"{shots}/brk_phone_side.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build7 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: Esc closes the game, then the check passes the last part")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 7. in English: part 4 in the terminal (moves with spaces and capitals) and the window parts 6, 8 and 9
        pg, errs = open_app(b, at_level("build4a", lang="en"), viewport=VP)
        ok("Build: Breakout, part 4" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Breakout, part 3"), "English: part 4 starts from part 3")
        set_code(pg, SOL_EN["build4a"])
        pg.click("#run")
        for v in [" D ", "D", " ", "A ", " q "]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build4a >= 1", timeout=30000)
        out = term(pg)
        ok("Bricks: 11" in out and "Bye!" in out and "Level passed" in out, "English: part 4 plays and passes in the terminal")
        ok(not errs, f"English: no page errors {errs}")
        pg.context.close()
        for lid, n, head in [("build5a", 6, "Breakout, part 6"), ("build6a", 8, "Breakout, part 8"), ("final", 9, "the full Breakout")]:
            pg, errs = open_app(b, at_level(lid, lang="en"), viewport=VP)
            ok(head in pg.inner_text("#panel h2"), f"English: part {n}, {head!r}")
            set_code(pg, SOL_EN[lid])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(400)
            pg.focus(".stage canvas")
            pg.keyboard.press("Space")
            pg.wait_for_timeout(400)
            ok("Close and check" in pg.inner_text('.stage [data-s="close"]') and pg.evaluate(PIXELS, [[300, 315]]) == [BG], f"English: part {n} is open in its window, and Space launches the ball")
            if lid == "final":
                pg.screenshot(path=f"{shots}/brk_en_final.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function(f"S.stars.{lid} >= 1", timeout=60000)
            ok("Level passed" in term(pg), f"English: part {n} passes once the check has played it")
            ok(not errs, f"English: no page errors {errs}")
            pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nBREAKOUT:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
