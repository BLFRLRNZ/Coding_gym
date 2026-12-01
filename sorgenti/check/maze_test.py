"""The Maze, in headless Chrome against the fake Pyodide server: a new learner chooses it at the start of the Python
world and finds its parts in the Build levels; the cover and the maze in the terminal pass with the learner's answers;
the window parts are checked by playing them once the game is closed; on a phone the pad has the arrows and the
game's keys (Esc, P, Space), upright and sideways; the English parts pass too."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8777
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
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('maze');
console.log(JSON.stringify(Object.fromEntries(['build0', 'build3', 'build4', 'build5', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"""], cwd=HERE, text=True))
SOL_SNAKE4 = json.loads(subprocess.check_output(["node", "-e", "const D = require('./load.js')(); D.useProject('snake'); console.log(JSON.stringify(D.LESSON_BY_ID.build4a.it.solution))"], cwd=HERE, text=True))
SOL_EN = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('maze');
console.log(JSON.stringify(Object.fromEntries(['build4a', 'build5a', 'build6a', 'final'].map((id) => [id, D.LESSON_BY_ID[id].en.solution]))))"""], cwd=HERE, text=True))


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(lid, **extra):
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "maze", "current": IDS.index(lid), "curId": lid,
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


WAY1 = ["up"] * 4 + ["right"] * 2 + ["down"] * 2 + ["right"] * 2 + ["down"] * 2 + ["right"] * 2

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}
        PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)

        # 1. a new learner chooses the Maze at the start of the Python world: the Build levels become the Maze's
        pg, errs = open_app(b, {"lang": "it"}, viewport=VP)
        pg.click('.cart[data-world="python"]')
        pg.click("#wl-go")
        pg.click('.pcard[data-proj="maze"]')
        ok(pg.inner_text("#proj-go") == "Inizia con Labirinto", "the button starts with the Maze")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "maze" and pg.is_visible("#map") and "Labirinto" in pg.inner_text("#map-proj"), "Maze chosen: into the world, with the Maze as the project")
        names = pg.evaluate("() => [LESSON_BY_ID.build0.it.title, LESSON_BY_ID.build4.it.title, FILES.build3[0], FILES.final[0]]")
        ok(names[0] == "Costruisci: la mappa del Labirinto" and names[1] == "Costruisci: il Labirinto, parte 5" and names[2].endswith("costruisci_labirinto_3.py") and names[3].endswith("sfida_finale_labirinto.py"),
           f"the Build levels and their files are the Maze's {names}")
        ok("costruisci_mappa.py" in pg.inner_text("#map"), "the explorer lists the Maze's cover in 00")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. the cover with the map, at the end of 00
        pg, errs = open_app(b, at_level("build0"), viewport=VP)
        ok("mappa del Labirinto" in pg.inner_text("#panel h2") and "L A B I R I N T O" in pg.inner_text("#panel"), "the cover level, with an example")
        flat = SOL["build0"].replace('print("# . # . # . # . #")\nprint("# . # . . . # . #")\nprint("# . # # # . # . #")\n', "").replace('print("# . . . # . . . #")', 'print("# . . . . . . . #")').replace('print("# S . . # . . E #")', 'print("# S . . . . . E #")')
        set_code(pg, flat)
        pg.click("#run")
        ok(wait_text(pg, "muri anche dentro"), "a map without walls inside is explained")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["build0"])
        pg.click("#run")
        pg.wait_for_function("S.stars.build0 >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "the Maze's cover passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the real maze in the terminal: the learner's own moves, then the hidden games
        pg, errs = open_app(b, at_level("build3"), viewport=VP)
        ok(pg.input_value("#code").startswith("# Labirinto, parte 2: muri e uscita"), "part 3 starts from part 2")
        ok('["#", "S", ".", ".", "#", ".", ".", "E", "#"]' in pg.inner_text("#panel"), "the map to use is in the lesson")
        set_code(pg, SOL["build3"])
        pg.click("#run")
        for v in "w w w w d d s s d d s s d d".split():
            answer(pg, v)
        pg.wait_for_function("S.stars.build3 >= 1", timeout=30000)
        out = term(pg)
        ok("# @ . . # . . E #" in out and "# . # . . . # . #" in out and "Sei uscito in 14 mosse!" in out, "the map with @ and the way out in the terminal")
        pg.screenshot(path=f"{shots}/maze_terminal.png")
        ok("Livello superato" in out, "part 3 passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. into the window: walk with the arrows, then the check plays the game once it's closed
        pg, errs = open_app(b, at_level("build4"), viewport=VP)
        ok("il Labirinto, parte 5" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Labirinto, parte 4"), "part 5 starts from part 4")
        set_code(pg, SOL["build4"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.click(".stage canvas")
        for k in "d d d s s d d w w d d d d s s a a s s d d".split():
            pg.keyboard.press({"w": "ArrowUp", "s": "ArrowDown", "a": "ArrowLeft", "d": "ArrowRight"}[k])
            pg.wait_for_timeout(60)
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{shots}/maze_window.png")
        # the maze looks like the chooser's preview: its walls, its background, its exit, the golden dot and its crumbs
        px = pg.evaluate("""() => { const cv = document.querySelector('.stage canvas'), k = cv.width / 600, c = cv.getContext('2d');
            const at = (x, y) => { const d = c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data; return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); };
            return [at(15, 15), at(45, 105), at(585, 285), at(45, 45), at(315, 165), PV_BG.maze]; }""")
        ok(px == ["#5b4bb7", "#140f2b", "#6fd39a", "#785f3b", "#f2c14e", "#140f2b"], f"the window has the preview's colours: walls, background, exit, a crumb and the dot {px}")
        ok("Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'), "the maze is open, with Close and check")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=30000)
        ok("Livello superato" in term(pg), "the window part passes after the check has played it")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. on a phone: part 7, the arrows and Space (to start again), then the check
        pg, errs = open_app(b, at_level("build5"), **PHONE)
        set_code(pg, SOL["build5"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(pad[0] == 4 and pad[1] == ["Spazio"], f"phone: four arrows and Space {pad}")
        for d in ["right", "right", "right", "down", "down"]:
            pg.tap(f".stage .sdir.{d}")
            pg.wait_for_timeout(150)
        pg.screenshot(path=f"{shots}/maze_phone.png")
        ok(pg.evaluate("S.stars.build5 || 0") == 0, "phone: the game runs (the check waits for it to be closed)")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build5 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: part 7 passes")
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ok(over <= 0, f"phone: no sideways scroll ({over})")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 6. the last part on a phone: Esc and P up top, Space at the bottom; the pause; sideways; Esc closes it
        pg, errs = open_app(b, at_level("build7"), **PHONE)
        set_code(pg, SOL["build7"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [...document.querySelectorAll('.stage .sact')].map((b) => [b.textContent, Math.round(b.getBoundingClientRect().top)])")
        ok([a[0] for a in acts] == ["Esc", "P", "Spazio"] and acts[0][1] == acts[1][1] < acts[2][1], f"phone: Esc and P up top, Space below {acts}")
        ok(pg.inner_text(".stage .stitle") == "Labirinto di Ada", f"the window's title comes from TITLE {pg.inner_text('.stage .stitle')!r}")
        pg.wait_for_timeout(700)
        pg.tap(".stage .sact >> text=P")
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{shots}/maze_phone_final.png")
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(400)
        side = pg.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            d = s.querySelector('.sdpad').getBoundingClientRect(), a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), d.right <= c.left + 2, a.left >= c.right - 2, a.bottom <= innerHeight, a.top >= 0]; }""")
        ok(all(side), f"phone sideways: arrows on the left, the buttons on the right, all on screen {side}")
        pg.screenshot(path=f"{shots}/maze_phone_side.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build7 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: Esc closes the game, then the check passes the last part")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 7. in English: part 4 in the terminal (moves in capitals, with spaces) and the window parts 6, 8 and 9
        pg, errs = open_app(b, at_level("build4a", lang="en"), viewport=VP)
        ok("Build: the Maze, part 4" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Maze, part 3"), "English: part 4 starts from part 3")
        set_code(pg, SOL_EN["build4a"])
        pg.click("#run")
        for v in ["W", " w ", "w", "w", "D", "d", "s", "s", "d", "d", "s", "s", "d", "d"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build4a >= 1", timeout=30000)
        out = term(pg)
        ok("You got out in 14 moves!" in out and "Level passed" in out, "English: part 4 plays and passes in the terminal")
        ok(not errs, f"English: no page errors {errs}")
        pg.context.close()
        for lid, n, head in [("build5a", 6, "the Maze, part 6"), ("build6a", 8, "the Maze, part 8"), ("final", 9, "the full Maze")]:
            pg, errs = open_app(b, at_level(lid, lang="en"), viewport=VP)
            ok(head in pg.inner_text("#panel h2"), f"English: part {n}, {head!r}")
            set_code(pg, SOL_EN[lid])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(800)
            ok("Close and check" in pg.inner_text('.stage [data-s="close"]'), f"English: part {n} is open in its window")
            if lid == "final":
                pg.screenshot(path=f"{shots}/maze_en_final.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function(f"S.stars.{lid} >= 1", timeout=60000)
            ok("Level passed" in term(pg), f"English: part {n} passes once the check has played it")
            ok(not errs, f"English: no page errors {errs}")
            pg.context.close()

        # 8. halfway along the path, from the Maze to Snake (from the settings) and back (from the explorer)
        pg, errs = open_app(b, at_level("build4a", code={"it:maze:build4a": "# la mia parte 4 del Labirinto\n"}), viewport=VP)
        ok("il Labirinto, parte 4" in pg.inner_text("#panel h2") and pg.input_value("#code") == "# la mia parte 4 del Labirinto\n", "the Maze, part 4, with the learner's draft")
        pg.click("#open-settings")
        pg.click("#set-proj")
        pg.click('.pcard[data-proj="snake"]')
        ok(pg.inner_text("#proj-go") == "Passa a Snake", "the button says it changes project")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok("Snake, parte 4" in pg.inner_text("#panel h2") and pg.inner_text("#fname").endswith("costruisci_snake_4.py"), "Snake's part 4 takes the slot, with its file")
        ok(pg.evaluate("S.code['it:maze:build4a']") == "# la mia parte 4 del Labirinto\n", "the Maze's draft is kept")
        pg.click("#to-map")
        pg.wait_for_selector("#map-proj", timeout=5000)
        pg.click("#map-proj")
        pg.click('.pcard[data-proj="maze"]')
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        pg.evaluate("goLesson(LEVELS.findIndex((l) => l.id === 'build4a'))")
        pg.wait_for_timeout(300)
        ok("il Labirinto, parte 4" in pg.inner_text("#panel h2") and pg.input_value("#code") == "# la mia parte 4 del Labirinto\n", "back to the Maze: its part and its draft")
        ok(not errs, f"switching: no page errors {errs}")
        pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nMAZE:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
