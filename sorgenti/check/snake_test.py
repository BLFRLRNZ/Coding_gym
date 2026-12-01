"""Snake, the pilot project, in headless Chrome against the fake Pyodide server: a new learner chooses it at the start
of the Python world and finds its parts in the Build levels; the cover and the game in the terminal pass with the
learner's answers; the window parts are checked by playing them once the game is closed; on a phone the pad has the
arrows and the game's keys, and the menu starts from its buttons."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8776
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
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('snake');
console.log(JSON.stringify(Object.fromEntries(['build0', 'build3', 'build4', 'build5', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"""], cwd=HERE, text=True))
SOL_IT2 = json.loads(subprocess.check_output(["node", "-e", "const D = require('./load.js')(); D.useProject('snake'); console.log(JSON.stringify(D.LESSON_BY_ID.build2.it.solution))"], cwd=HERE, text=True))
SOL_EN = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('snake');
console.log(JSON.stringify(Object.fromEntries(['build4a', 'build5a', 'build6a', 'final'].map((id) => [id, D.LESSON_BY_ID[id].en.solution]))))"""], cwd=HERE, text=True))


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(lid, **extra):
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "snake", "current": IDS.index(lid), "curId": lid,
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


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}

        # 1. a new learner chooses Snake at the start of the Python world: the Build levels become Snake's
        pg, errs = open_app(b, {"lang": "it"}, viewport=VP)
        pg.click('.cart[data-world="python"]')
        pg.click("#wl-go")
        pg.click('.pcard[data-proj="snake"]')
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "snake" and pg.is_visible("#map") and "Snake" in pg.inner_text("#map-proj"), "Snake chosen: into the world, with Snake as the project")
        names = pg.evaluate("() => [LESSON_BY_ID.build0.it.title, LESSON_BY_ID.build4.it.title, FILES.build3[0], FILES.final[0]]")
        ok(names[0] == "Costruisci: la copertina di Snake" and names[1] == "Costruisci: Snake, parte 5" and names[2].endswith("costruisci_snake_3.py") and names[3].endswith("sfida_finale_snake.py"),
           f"the Build levels and their files are Snake's {names}")
        pg.click('.tr-folder[data-w="%d"]' % pg.evaluate("LEVELS.find((l) => l.id === 'build3').w"))
        ok("costruisci_snake_3.py" in pg.inner_text("#map"), "the explorer lists Snake's files")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. the cover, at the end of 00
        pg, errs = open_app(b, at_level("build0"), viewport=VP)
        ok("copertina di Snake" in pg.inner_text("#panel h2") and "S N A K E" in pg.inner_text("#panel"), "the cover level, with an example")
        set_code(pg, SOL["build0"].replace('print(5 + 5)\n', ''))
        pg.click("#run")
        ok(wait_text(pg, "numero calcolato da Python"), "a cover without a calculation is explained")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["build0"])
        pg.click("#run")
        pg.wait_for_function("S.stars.build0 >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "Snake's cover passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the game in turns, in the terminal: the learner's own moves, then the hidden games
        pg, errs = open_app(b, at_level("build3"), viewport=VP)
        ok(pg.input_value("#code").startswith("# Snake, parte 2: le regole"), "part 3 starts from part 2")
        set_code(pg, SOL["build3"])
        pg.click("#run")
        for v in ["d", "d", "d", "s", "s", "a", "a", "a", "a", "a"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build3 >= 1", timeout=30000)
        out = term(pg)
        ok(". o o O . . @ . . ." in out and "Hai mangiato tutte le mele: hai vinto!" in out and "Partita finita: 3 mele, lunghezza 6." in out, "the field, the apples and the win in the terminal")
        pg.screenshot(path=f"{shots}/snake_terminal.png")
        ok("Livello superato" in out, "part 3 passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. into the window: the check plays the game once it's closed
        pg, errs = open_app(b, at_level("build4"), viewport=VP)
        ok("Snake, parte 5" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Snake, parte 4"), "part 5 starts from part 4")
        set_code(pg, SOL["build4"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.click(".stage canvas")
        pg.keyboard.press("ArrowUp")
        pg.wait_for_timeout(700)
        pg.screenshot(path=f"{shots}/snake_window.png")
        ok("Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'), "the game is open, with Close and check")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=30000)
        ok("Livello superato" in term(pg), "the window part passes after the check has played it")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. on a phone: the pad has the arrows and the game's keys; the menu starts from its buttons
        pg, errs = open_app(b, at_level("build5"), viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        set_code(pg, SOL["build5"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(pad[0] == 4 and pad[1] == ["1", "2", "3", "Spazio"], f"phone: four arrows and the buttons 1, 2, 3 and Space {pad}")
        pg.tap(".stage .sact >> text=2")
        pg.wait_for_timeout(500)
        started = pg.evaluate("() => gameNow && gameNow.cmds ? gameNow.cmds.length : -1")
        pg.screenshot(path=f"{shots}/snake_phone.png")
        ok(pg.evaluate("S.stars.build5 || 0") == 0, "phone: the game runs (the check waits for it to be closed)")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build5 >= 1", timeout=40000)
        ok("Livello superato" in term(pg), "phone: part 7 passes")
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ok(over <= 0, f"phone: no sideways scroll ({over})")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 6. the last part on a phone: Esc, P, the menu and Space, in the order of the code (Esc up top, away from the thumb)
        pg, errs = open_app(b, at_level("build7"), viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        set_code(pg, SOL["build7"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [...document.querySelectorAll('.stage .sact')].map((b) => [b.textContent, Math.round(b.getBoundingClientRect().top)])")
        ok([a[0] for a in acts] == ["Esc", "P", "1", "2", "3", "Spazio"] and acts[0][1] < acts[2][1] < acts[5][1], f"phone: Esc and P up top, Space at the bottom {acts}")
        ok(pg.inner_text(".stage .stitle") == "Snake di Ada", f"the window's title comes from TITLE {pg.inner_text('.stage .stitle')!r}")
        pg.tap(".stage .sact >> text=1")
        pg.wait_for_timeout(400)
        pg.tap(".stage .sact >> text=P")
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{shots}/snake_phone_final.png")
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(400)
        side = pg.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            d = s.querySelector('.sdpad').getBoundingClientRect(), a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), d.right <= c.left + 2, a.left >= c.right - 2, a.bottom <= innerHeight, a.top >= 0,
              new Set([...s.querySelectorAll('.sact')].map((e) => Math.round(e.getBoundingClientRect().top))).size === 3]; }""")
        ok(all(side), f"phone sideways: arrows on the left, the six buttons on the right in three rows, all on screen {side}")
        pg.screenshot(path=f"{shots}/snake_phone_side.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build7 >= 1", timeout=40000)
        ok("Livello superato" in term(pg), "phone: Esc closes the game, then the check passes the last part")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 7. in English: part 4 in the terminal (moves in capitals, with spaces) and the window parts 6, 8 and 9
        pg, errs = open_app(b, at_level("build4a", lang="en"), viewport=VP)
        ok("Build: Snake, part 4" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Snake, part 3"), "English: part 4 starts from part 3")
        set_code(pg, SOL_EN["build4a"])
        pg.click("#run")
        for v in ["D", " d ", "d", "s", "s", "a", "a", "a", "a", "a"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build4a >= 1", timeout=30000)
        out = term(pg)
        ok("You ate all the apples: you win!" in out and "Level passed" in out, "English: part 4 plays and passes in the terminal")
        ok(not errs, f"English: no page errors {errs}")
        pg.context.close()
        for lid, n, head in [("build5a", 6, "Snake, part 6"), ("build6a", 8, "Snake, part 8"), ("final", 9, "Snake, the full game")]:
            pg, errs = open_app(b, at_level(lid, lang="en"), viewport=VP)
            ok(head in pg.inner_text("#panel h2"), f"English: part {n}, {head!r}")
            set_code(pg, SOL_EN[lid])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(500)
            ok("Close and check" in pg.inner_text('.stage [data-s="close"]'), f"English: part {n} is open in its window")
            if lid == "final":
                pg.screenshot(path=f"{shots}/snake_en_final.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function(f"S.stars.{lid} >= 1", timeout=40000)
            ok("Level passed" in term(pg), f"English: part {n} passes once the check has played it")
            ok(not errs, f"English: no page errors {errs}")
            pg.context.close()

        # 8. halfway along the path, from Indovina il numero to Snake (from the settings) and back (from the explorer)
        pg, errs = open_app(b, at_level("build3", project="guess", code={"it:guess:build3": "# la mia parte 3 di Indovina\n"}), viewport=VP)
        ok("indovina il numero, parte 3" in pg.inner_text("#panel h2").lower() and pg.input_value("#code") == "# la mia parte 3 di Indovina\n", "Indovina il numero, part 3, with the learner's draft")
        pg.click("#open-settings")
        pg.click("#set-proj")
        pg.click('.pcard[data-proj="snake"]')
        ok(pg.inner_text("#proj-go") == "Passa a Snake", "the button says it changes project")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok("Snake, parte 3" in pg.inner_text("#panel h2") and pg.inner_text("#fname").endswith("costruisci_snake_3.py"), "Snake's part 3 takes the slot, with its file")
        ok(pg.input_value("#code") == SOL_IT2 + "\n\n", "it starts from Snake's part 2 (the learner never wrote it)")
        ok(pg.evaluate("[S.stars.build2, S.code['it:guess:build3']]") == [3, "# la mia parte 3 di Indovina\n"], "stars stay, and so does the draft of Indovina il numero")
        set_code(pg, "# il mio serpente\n")
        pg.wait_for_timeout(500)
        pg.click("#to-map")
        pg.wait_for_selector("#map-proj", timeout=5000)
        pg.click("#map-proj")
        pg.click('.pcard[data-proj="guess"]')
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        pg.evaluate("goLesson(LEVELS.findIndex((l) => l.id === 'build3'))")
        pg.wait_for_timeout(300)
        ok("indovina il numero, parte 3" in pg.inner_text("#panel h2").lower() and pg.input_value("#code") == "# la mia parte 3 di Indovina\n", "back to Indovina il numero: its part and its draft")
        ok(pg.evaluate("S.code['it:snake:build3']") == "# il mio serpente\n", "and Snake's draft waits for the learner")
        ok(not errs, f"switching: no page errors {errs}")
        pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nSNAKE:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
