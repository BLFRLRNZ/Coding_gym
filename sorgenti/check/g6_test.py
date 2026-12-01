"""The course built on projects (G6), in headless Chrome against the fake Pyodide server:
old drafts move to "Indovina il numero" when the course changes version; the window levels of 04 are checked by
playing the game once the learner closes it; the colour part needs pip install rich, which the app remembers after
Python restarts, and the terminal shows the colours; another project's build levels take the slots with drafts of
their own; basic Python doesn't get stuck on the levels that need the full one."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8775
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
SOL = json.loads(subprocess.check_output(["node", "-e", "const D = require('./load.js')(); console.log(JSON.stringify(Object.fromEntries(['pgzwin', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"], cwd=HERE, text=True))


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(lid, **extra):
    """a saved state on level lid, with every level before it passed"""
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "guess", "current": IDS.index(lid), "curId": lid,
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
    if pg.is_visible("#projects"):
        if pg.is_visible("#wl-go"):
            pg.click("#wl-go")
        pg.click("#proj-go")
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

        # 1. a new version of the course: the build levels' drafts move to "Indovina il numero", the old business card goes
        old = at_level("build2", courseVer=6, project=None,
                       code={"it:build1": "# mio build1\n", "it:build2": "# mia parte 2\n", "it:build0": "# biglietto vecchio\n", "it:for": "# il mio for\n"},
                       codeAt={"it:build1": 1, "it:build2": 2, "it:build0": 3, "it:for": 4}, won={"it:build1": "# vinto build1\n", "it:build0": "# vecchio\n"})
        pg, errs = open_app(b, old, viewport=VP)
        st = pg.evaluate("() => ({ code: S.code, won: S.won, at: S.codeAt, ver: S.courseVer, project: S.project })")
        ok(st["ver"] == 7 and st["project"] == "guess", f"the course version and the project of whoever had progress {st['ver']} {st['project']}")
        ok(st["code"].get("it:guess:build2") == "# mia parte 2\n" and st["code"].get("it:guess:build1") == "# mio build1\n" and "it:build2" not in st["code"], f"drafts moved to the project {list(st['code'])}")
        ok(st["at"].get("it:guess:build2") == 2 and st["won"].get("it:guess:build1") == "# vinto build1\n", "their times and the code that passed too")
        ok(not any("build0" in k for k in list(st["code"]) + list(st["won"])), "the old business card is gone: the cover is a new task")
        ok(st["code"].get("it:for") == "# il mio for\n", "the other levels' drafts don't move")
        ok(pg.input_value("#code") == "# mia parte 2\n", "the editor shows the moved draft")
        pg.evaluate("() => { delete S.code['it:guess:build2']; loadEditor(); }")
        ok(pg.input_value("#code").startswith("# vinto build1"), "part 2 starts again from the code that passed part 1")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. a window level: the button says that closing the game starts the check, which then plays it
        pg, errs = open_app(b, at_level("pgzwin"), viewport=VP)
        ok("La finestra del gioco" in pg.inner_text("#panel h2") and "versione completa" not in pg.inner_text("#panel"), "the window level opens, with no notice on full Python")
        pg.click("[data-ex]")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        ok(pg.get_attribute('.stage [data-s="close"]', "aria-label") == "Chiudi il gioco", "an example's game just closes")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("!running", timeout=10000)
        door_first = re.sub(r"(    screen\.draw\.filled_rect\(Rect\(\(100.*\n)(    screen\.draw\.filled_rect\(Rect\(\(180.*\n)", r"\2\1", SOL["pgzwin"])
        set_code(pg, door_first)
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        ok(pg.get_attribute('.stage [data-s="close"]', "aria-label") == "Chiudi il gioco: poi la verifica ci gioca da sola" and "Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'),
           "on a level the button says Close and check")
        pg.screenshot(path=f"{shots}/g6_window_level.png")
        pg.click('.stage [data-s="close"]')
        ok(wait_text(pg, "disegnato dopo il muro"), "the check plays it and says what didn't happen")
        ok("Ora gioco io al tuo gioco" in term(pg) and not pg.evaluate("S.stars.pgzwin"), "and the level isn't passed")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["pgzwin"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.pgzwin >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "the right house passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2b. on a phone the game opens over the whole screen, and closing it still starts the check
        pg, errs = open_app(b, at_level("pgzwin"), viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        set_code(pg, SOL["pgzwin"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(400)
        pg.screenshot(path=f"{shots}/g6_window_level_phone.png")
        ok(pg.get_attribute('.stage [data-s="close"]', "aria-label") == "Chiudi il gioco: poi la verifica ci gioca da sola", "phone: the button says what closing does")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.pgzwin >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "phone: the house passes")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 3. the colour part: rich isn't there until pip install rich; then the hints come out in colour and the check reads
        #    the colours; after Python restarts, rich is installed again by itself
        pg, errs = open_app(b, at_level("build7"), viewport=VP)
        ok(pg.input_value("#code").startswith("import random\n\nmax_tentativi = 5"), "part 10 starts from the final challenge")
        rigged = "import random\nrandom.randint = lambda a, b: b // 2\n" + SOL["build7"]
        set_code(pg, rigged)
        pg.click("#run")
        ok(wait_text(pg, "nel terminale qui sotto scrivi pip install rich"), "without rich: the error says what to type")
        pg.wait_for_function("!running", timeout=10000)
        pg.wait_for_selector("#repl-in", timeout=15000)
        pg.fill("#repl-in", "pip install rich")
        pg.press("#repl-in", "Enter")
        ok(wait_text(pg, "Installato: rich"), "pip install rich in the terminal")
        ok(pg.evaluate("S.pip") == ["rich"], "the app remembers it")
        pg.wait_for_function("!running", timeout=10000)
        pg.click("#run")
        for v in ["Ada", "medio", "30", "12", "25", "si", "facile", "5", "no"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build7 >= 1", timeout=30000)
        cols = pg.evaluate("""() => { const f = (cls, s) => [...document.querySelectorAll('#term span.' + cls)].some((e) => e.textContent.includes(s));
            return [f('a-magenta', 'Troppo alto!'), f('a-cyan', 'Troppo basso!'), f('a-green', 'Indovinato!'), getComputedStyle(document.querySelector('#term span.a-green')).color]; }""")
        ok(cols[:3] == [True, True, True] and cols[3] == "rgb(95, 211, 141)", f"the hints in colour in the terminal {cols}")
        ok(not re.search(r"\[/?(green|red|cyan|magenta)\]", term(pg)) and "\x1b" not in term(pg), "no tags and no codes on screen")
        pg.screenshot(path=f"{shots}/g6_colours.png")
        ok("Livello superato" in term(pg), "the colours pass the check")
        pg.evaluate("restartWorker(true)")
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click("#run")
        ok(wait_text(pg, "Python è ripartito: reinstallo rich"), "after a restart rich is installed again by itself")
        answer(pg, "Bob")
        ok(wait_text(pg, "Ciao Bob!") and "ModuleNotFoundError" not in term(pg).split("reinstallo rich")[-1], "and the game runs")
        pg.click("#stop")
        pg.wait_for_function("!running", timeout=10000)
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. colours in the free terminal: named, bright, 256 and true colours, an escape cut in two by the writes
        pg, errs = open_app(b, {"lang": "it", "view": "lab", "mode": "free"}, viewport=VP)
        src = r'''import sys
print("\x1b[31mrosso\x1b[0m normale \x1b[1;92mverde\x1b[0m \x1b[38;5;208marancio\x1b[0m \x1b[38;2;10;20;30mscuro\x1b[0m \x1b[44msfondo\x1b[0m")
sys.stdout.write("\x1b[3")
sys.stdout.flush()
sys.stdout.write("4mblu\x1b[0m\n")
print("fine")'''
        pg.evaluate("s => { window.__done = null; runFile(s, 'colori.py').then((st) => { window.__done = st; }); }", src)
        pg.wait_for_function("window.__done !== null && !running", timeout=15000)
        spans = pg.evaluate("""() => [...document.querySelectorAll('#term span')].filter((s) => /rosso|verde|arancio|scuro|sfondo|blu/.test(s.textContent) && !s.classList.contains('cmd'))
            .map((s) => [s.textContent, s.className, s.style.color, s.style.background])""")
        want = [["rosso", "a-red", "", ""], ["verde", "ab-green a-bold", "", ""], ["arancio", "", "rgb(255, 135, 0)", ""], ["scuro", "", "rgb(10, 20, 30)", ""],
                ["sfondo", "ak-blue", "", ""], ["blu", "a-blue", "", ""]]
        ok(spans == want, f"ANSI colours rendered {spans}")
        ok("normale" in term(pg) and "\x1b" not in term(pg) and "fine" in term(pg), "plain text stays plain")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. another project's build levels take the slots: its own lesson and its own draft, and back
        pg, errs = open_app(b, at_level("build1"), viewport=VP)
        pg.evaluate("""() => {
            PROJECT_BY_ID.snake.ready = true;
            const mk = (title) => ({ title, theory: ["<p>Il serpente.</p>"], task: "Scrivi il serpente.", starter: "# serpente\\n", solution: "print('s')", hints: ["a", "b"], check: (o) => o === "s", expect: "s" });
            addProjectBuilds("snake", [{ id: "build1", build: true, part: 1, teaches: [], file: ["serpente.py", "snake.py"], it: mk("Costruisci: il serpente, parte 1"), en: mk("Build: the snake, part 1") }]);
        }""")
        set_code(pg, "# mio indovina\n")
        pg.wait_for_timeout(500)
        pg.evaluate("openProjects(false)")
        pg.click('.pcard[data-proj="snake"]')
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "snake" and "il serpente, parte 1" in pg.inner_text("#panel h2"), "the snake's part takes the slot")
        ok(pg.input_value("#code") == "# serpente\n" and pg.inner_text("#fname").endswith("serpente.py"), "with its starter and its file")
        ok(pg.evaluate("S.code['it:guess:build1']") == "# mio indovina\n", "Indovina il numero's draft is kept")
        set_code(pg, "# mio serpente\n")
        pg.wait_for_timeout(500)
        pg.evaluate("openProjects(false)")
        pg.click('.pcard[data-proj="guess"]')
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok("indovina il numero, parte 1" in pg.inner_text("#panel h2") and pg.input_value("#code") == "# mio indovina\n", "back: Indovina il numero's lesson and draft")
        ok(pg.evaluate("S.code['it:snake:build1']") == "# mio serpente\n", "and the snake's draft is kept too")
        ok(pg.evaluate("S.stars.build0") == 3 and pg.evaluate("LEVELS.length") == len(IDS), "stars and path don't move")
        ok(not errs, f"no page errors {errs}")

        # 6. on basic Python the levels that need the full one don't block the path
        got = pg.evaluate("""() => { S.stars = Object.fromEntries(LEVELS.slice(0, LEVELS.findIndex((l) => l.id === 'pgzwin')).map((l) => [l.id, 3]));
            const a = LEVELS[maxUnlocked()].id; skipFull = true; const b = LEVELS[maxUnlocked()].id; skipFull = false; return [a, b]; }""")
        ok(got == ["pgzwin", "ripasso4"], f"full Python stops at the window, basic Python goes on {got}")
        pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nG6:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
