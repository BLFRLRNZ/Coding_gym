"""Memory, in headless Chrome against the fake Pyodide server: a new learner chooses it at the start of the Python world
and finds its parts in the Build levels; the cover and the game in the terminal pass with the learner's answers; the
window parts are played with clicks, and on a phone with taps, in the preview's colours, and checked once the game is
closed; the last part has the game's keys (Esc, P, 1, 2, N), upright and sideways; the English parts pass too."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8780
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
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('memory');
console.log(JSON.stringify(Object.fromEntries(['build0', 'build3', 'build4', 'build5', 'build7'].map((id) => [id, D.LESSON_BY_ID[id].it.solution]))))"""], cwd=HERE, text=True))
SOL_EN = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); D.useProject('memory');
console.log(JSON.stringify(Object.fromEntries(['build4a', 'build5a', 'build6a', 'final'].map((id) => [id, D.LESSON_BY_ID[id].en.solution]))))"""], cwd=HERE, text=True))
# a pixel of the game, in the game's own coordinates, as #rrggbb
PIXELS = """(pts) => { const cv = document.querySelector('.stage canvas'), k = cv.width / 519, c = cv.getContext('2d');
    return pts.map(([x, y]) => { const d = c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
        return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); }); }"""


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(lid, **extra):
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": "memory", "current": IDS.index(lid), "curId": lid,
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


def click_card(pg, i, phone=False):
    """a click (or a tap) on the middle of card i, counted from 0"""
    r = pg.evaluate("() => { const b = document.querySelector('.stage canvas').getBoundingClientRect(); return [b.left, b.top, b.width / 519]; }")
    x, y = r[0] + (75 + 123 * (i % 4)) * r[2], r[1] + (148 + 111 * (i // 4)) * r[2]
    if phone:
        pg.touchscreen.tap(x, y)
    else:
        pg.mouse.click(x, y)
    pg.wait_for_timeout(120)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}
        PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)

        # 1. a new learner chooses Memory at the start of the Python world: the Build levels become Memory's
        pg, errs = open_app(b, {"lang": "it"}, viewport=VP)
        pg.click('.cart[data-world="python"]')
        pg.click("#wl-go")
        pg.click('.pcard[data-proj="memory"]')
        ok(pg.inner_text("#proj-go") == "Inizia con Memory", "the button starts with Memory")
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)
        ok(pg.evaluate("S.project") == "memory" and pg.is_visible("#map") and "Memory" in pg.inner_text("#map-proj"), "Memory chosen: into the world, with Memory as the project")
        names = pg.evaluate("() => [LESSON_BY_ID.build0.it.title, LESSON_BY_ID.build4.it.title, FILES.build3[0], FILES.final[0]]")
        ok(names[0] == "Costruisci: il tavolo del Memory" and names[1] == "Costruisci: il Memory, parte 5" and names[2].endswith("costruisci_memory_3.py") and names[3].endswith("sfida_finale_memory.py"),
           f"the Build levels and their files are Memory's {names}")
        ok("costruisci_tavolo.py" in pg.inner_text("#map"), "the explorer lists Memory's cover in 00")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. the cover with the 12 face-down cards, at the end of 00
        pg, errs = open_app(b, at_level("build0"), viewport=VP)
        ok("tavolo del Memory" in pg.inner_text("#panel h2") and "M E M O R Y" in pg.inner_text("#panel"), "the cover level, with an example")
        set_code(pg, SOL["build0"].replace("[11]", "[ 1]"))
        pg.click("#run")
        ok(wait_text(pg, "manca il 11"), "a card without its number is explained")
        pg.wait_for_function("!running", timeout=10000)
        set_code(pg, SOL["build0"])
        pg.click("#run")
        pg.wait_for_function("S.stars.build0 >= 1", timeout=20000)
        ok("Livello superato" in term(pg), "Memory's cover passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the game in the terminal: the learner's own answers, then the hidden games
        pg, errs = open_app(b, at_level("build3"), viewport=VP)
        ok(pg.input_value("#code").startswith("# Memory, parte 2: coppia o no"), "part 3 starts from part 2")
        ok("Carta 1: A   carta 6: A" in pg.inner_text("#panel"), "the example turn is in the lesson")
        set_code(pg, SOL["build3"])
        pg.click("#run")
        for v in ["1", "6", "2", "3", "2", "8", "8", "4", "q"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build3 >= 1", timeout=30000)
        out = term(pg)
        ok("[ A] [ B] [ 3] [ 4]" in out and "Diverse: si ricoprono." in out and "Quella carta è già scoperta." in out and "Ciao!" in out, "the table with the cards found, a miss and a card already face up")
        pg.screenshot(path=f"{shots}/mem_terminal.png")
        ok("Livello superato" in out, "part 3 passes")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 4. into the window: clicks turn the cards, in the preview's colours; the check plays it once it's closed
        pg, errs = open_app(b, at_level("build4"), viewport=VP)
        ok("il Memory, parte 5" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Memory, parte 4"), "part 5 starts from part 4")
        set_code(pg, SOL["build4"])
        pg.click("#run")
        pg.wait_for_selector(".stage canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pg.click('.stage [data-s="full"]')
        pg.wait_for_timeout(500)
        click_card(pg, 0)
        click_card(pg, 5)
        click_card(pg, 1)
        click_card(pg, 2)
        pg.wait_for_timeout(150)
        pg.screenshot(path=f"{shots}/mem_window.png")
        px = pg.evaluate(PIXELS, [[8, 8], [28, 104], [75, 148], [151, 104], [198, 148], [321, 148], [341, 148], [400, 104], [403, 148]])
        bg = pg.evaluate("PV_BG.memory")
        ok(px == [bg, "#3b2a33", "#ef5350", "#f5efe6", "#42a5f5", "#f5efe6", "#ffca28", "#b5476b", "#c87590"],
           f"the preview's colours: background, a found pair with its red circle, a turned card with the blue square, the yellow ring with its hole, a face-down card with its frame {px}")
        pg.wait_for_timeout(1200)
        px = pg.evaluate(PIXELS, [[151, 104], [157, 148], [274, 104]])
        ok(px == ["#b5476b", "#c87590", "#b5476b"], f"after a second the two different cards are face down again {px}")
        # turned slowly, more than a second apart: the game sleeps in between, and its clock catches up before the click,
        # so the second card still stays up for its second
        click_card(pg, 1)
        pg.wait_for_timeout(1100)
        click_card(pg, 2)
        px = pg.evaluate(PIXELS, [[151, 104], [198, 148]])
        ok(px == ["#f5efe6", "#42a5f5"], f"two different cards turned more than a second apart: both stay up for a moment {px}")
        pg.wait_for_timeout(1300)
        px = pg.evaluate(PIXELS, [[151, 104], [274, 104]])
        ok(px == ["#b5476b", "#b5476b"], f"and then they're face down again {px}")
        pg.click('.stage [data-s="full"]')
        pg.wait_for_timeout(300)
        ok("Chiudi e verifica" in pg.inner_text('.stage [data-s="close"]'), "the game is open, with Close and check")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "the window part passes after the check has played it")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 5. on a phone: part 7, played by tapping the cards (a game with clicks has no pad)
        pg, errs = open_app(b, at_level("build5"), **PHONE)
        set_code(pg, SOL["build5"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        pad = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, document.querySelectorAll('.stage .sact').length]")
        ok(pad == [0, 0], f"phone: no arrows or buttons for a game played by tapping {pad}")
        click_card(pg, 0, phone=True)
        click_card(pg, 11, phone=True)
        px = pg.evaluate(PIXELS, [[28, 104], [397, 326]])
        ok(all(c in ("#f5efe6", "#3b2a33") for c in px), f"phone: a tap turns a card face up {px}")
        pg.screenshot(path=f"{shots}/mem_phone.png")
        ok(pg.evaluate("S.stars.build5 || 0") == 0, "phone: the game runs (the check waits for it to be closed)")
        pg.tap('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build5 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: part 7 passes")
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        ok(over <= 0, f"phone: no sideways scroll ({over})")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 6. the last part on a phone: Esc, P, 1, 2 and N; the table of 16; sideways; Esc closes it
        pg, errs = open_app(b, at_level("build7"), **PHONE)
        set_code(pg, SOL["build7"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(acts[0] == 0 and sorted(acts[1]) == sorted(["Esc", "P", "1", "2", "N"]), f"phone: no arrows, and the buttons Esc, P, 1, 2 and N {acts}")
        ok(pg.inner_text(".stage .stitle") == "Memory di Ada", f"the window's title comes from TITLE {pg.inner_text('.stage .stitle')!r}")
        pg.tap(".stage .sact >> text=2")
        pg.wait_for_timeout(400)
        px = pg.evaluate(PIXELS, [[28, 437], [28, 440 + 60]])
        ok(px[0] == "#b5476b", f"phone: 2 brings the table of 16 cards, with a fourth row {px}")
        click_card(pg, 13, phone=True)
        pg.tap(".stage .sact >> text=P")
        pg.wait_for_timeout(300)
        px = pg.evaluate(PIXELS, [[151, 437]])
        ok(px == ["#b5476b"], f"phone: in the pause the turned card looks face down {px}")
        pg.screenshot(path=f"{shots}/mem_phone_final.png")
        pg.set_viewport_size({"width": 844, "height": 390})
        pg.wait_for_timeout(400)
        side = pg.evaluate("""() => { const s = document.querySelector('.stage'), c = s.querySelector('canvas').getBoundingClientRect(),
            a = s.querySelector('.sacts').getBoundingClientRect();
            return [s.classList.contains('pad-side'), a.left >= c.right - 2 || a.right <= c.left + 2, a.bottom <= innerHeight, a.top >= 0, c.bottom <= innerHeight + 1, c.left >= 0, c.right <= innerWidth]; }""")
        ok(all(side), f"phone sideways: the buttons beside the game, not over it, and all on screen {side}")
        pg.screenshot(path=f"{shots}/mem_phone_side.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build7 >= 1", timeout=60000)
        ok("Livello superato" in term(pg), "phone: Esc closes the game, then the check passes the last part")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # 7. in English: part 4 in the terminal (answers with spaces and capitals) and the window parts 6, 8 and 9
        pg, errs = open_app(b, at_level("build4a", lang="en"), viewport=VP)
        ok("Build: Memory, part 4" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith("# Memory, part 3"), "English: part 4 starts from part 3")
        set_code(pg, SOL_EN["build4a"])
        pg.click("#run")
        for v in [" 1 ", "6 ", "2", "3", "Q"]:
            answer(pg, v)
        pg.wait_for_function("S.stars.build4a >= 1", timeout=30000)
        out = term(pg)
        ok("A pair!" in out and "Different: they turn back over." in out and "Bye!" in out and "Level passed" in out, "English: part 4 plays and passes in the terminal")
        ok(not errs, f"English: no page errors {errs}")
        pg.context.close()
        for lid, n, head in [("build5a", 6, "Memory, part 6"), ("build6a", 8, "Memory, part 8"), ("final", 9, "the full Memory")]:
            pg, errs = open_app(b, at_level(lid, lang="en"), viewport=VP)
            ok(head in pg.inner_text("#panel h2"), f"English: part {n}, {head!r}")
            set_code(pg, SOL_EN[lid])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(500)
            click_card(pg, 4)
            ok("Close and check" in pg.inner_text('.stage [data-s="close"]') and pg.evaluate(PIXELS, [[28, 215]]) == ["#f5efe6"], f"English: part {n} is open in its window, and a click turns a card")
            if lid == "final":
                pg.screenshot(path=f"{shots}/mem_en_final.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function(f"S.stars.{lid} >= 1", timeout=60000)
            ok("Level passed" in term(pg), f"English: part {n} passes once the check has played it")
            ok(not errs, f"English: no page errors {errs}")
            pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nMEMORY:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
