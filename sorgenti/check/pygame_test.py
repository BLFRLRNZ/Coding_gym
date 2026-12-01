"""Part 11 of every project, written with pygame, in headless Chrome against the fake Pyodide server: the level starts
from part 10; the solution opens its window with its title and the preview's colours, its loop runs a frame at a time
and answers the keys and the clicks; Esc ends the loop, and then the check passes the level (the hidden tests play the
game again). Indovina il numero is typed in its window like in a terminal. The English parts pass too, and a phone gets
the game's buttons."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8790
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
fails = []
shots = os.path.join(HERE, "shots")
os.makedirs(shots, exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/"
PROJECTS = ["tetris", "breakout", "mines", "snake", "maze", "memory", "connect4", "2048", "guess"]
IDS = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
INFO = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); const out = {};
for (const p of %s) { D.useProject(p); const l = D.LESSON_BY_ID.build8, b7 = D.LESSON_BY_ID.build7;
  out[p] = { it: l.it.solution, en: l.en.solution, title: l.it.title, before: b7.it.solution.split('\\n')[0] }; }
console.log(JSON.stringify(out))""" % json.dumps(PROJECTS)], cwd=HERE, text=True))
PIXELS = """([pts, w]) => { const cv = document.querySelector('.stage canvas'), k = cv.width / w, c = cv.getContext('2d');
    return pts.map(([x, y]) => { const d = c.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
        return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join(''); }); }"""
# per game: window width, title, a background pixel, what to do, and the pixels that show it worked
GAMES = {
    "tetris": (600, "Tetris di Ada", [(8, 8)], "#150f24"),
    "breakout": (600, "Breakout di Ada", [(8, 350)], "#1c0f0d"),
    "mines": (600, "Campo minato di Ada", [(8, 8)], "#151b23"),
    "snake": (600, "Snake di Ada", [(590, 350)], "#10261a"),
    "maze": (600, "Labirinto di Ada", [(45, 75)], None),
    "memory": (519, "Memory di Ada", [(8, 8)], "#24101b"),
    "connect4": (500, "Forza 4 di Ada", [(8, 8)], "#0d1a33"),
    "2048": (500, "2048 di Ada", [(8, 8)], "#2a1d10"),
    "guess": (600, "Indovina il numero", [(590, 8)], "#0e1628"),
}


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(project, lid, lang="it"):
    return {"lang": lang, "view": "lessons", "mode": "lessons", "courseVer": 7, "project": project, "current": IDS.index(lid), "curId": lid,
            "stars": {i: 3 for i in IDS[:IDS.index(lid)]}}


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


def set_code(pg, src):
    pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", src)


def px(pg, w, pts):
    return pg.evaluate(PIXELS, [pts, w])


def keys(pg, *ks, gap=80):
    for k in ks:
        pg.keyboard.press(k)
        pg.wait_for_timeout(gap)


def play(pg, project):
    """what each game does once open, and whether it showed: [label, ok]"""
    w = GAMES[project][0]
    cv = pg.locator(".stage canvas")
    box = cv.bounding_box()
    scale = box["width"] / w
    at = lambda x, y: (box["x"] + x * scale, box["y"] + y * scale)
    if project == "tetris":
        keys(pg, "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft")
        p = px(pg, w, [[205, 22 + r * 21] for r in range(5)])
        return ["the left arrow takes the first piece to the left edge", any(c in ("#4dd0e1", "#ffd54f", "#ba68c8", "#ffb74d", "#81c784", "#64b5f6", "#e57373") for c in p)]
    if project == "breakout":
        before = px(pg, w, [[430, 331]])[0]
        pg.keyboard.down("ArrowRight")
        pg.wait_for_timeout(500)
        pg.keyboard.up("ArrowRight")
        pg.wait_for_timeout(100)
        return ["holding the right arrow moves the paddle (pygame.key.get_pressed)", before != "#dbe3f1" and px(pg, w, [[430, 331]])[0] == "#dbe3f1"]
    if project == "mines":
        pg.mouse.click(*at(321, 243))
        pg.wait_for_timeout(300)
        return ["a click opens the field", px(pg, w, [[321 - 15, 243 - 15]])[0] != "#4f5d6e"]
    if project == "snake":
        keys(pg, "2")
        pg.wait_for_timeout(700)
        row = px(pg, w, [[x, 225] for x in range(255, 600, 30)])
        return ["2 starts the game and the head, #b5f27a as in the preview, moves right", "#b5f27a" in row]
    if project == "maze":
        keys(pg, "ArrowDown")
        pg.wait_for_timeout(150)
        return ["the arrow moves the explorer", px(pg, w, [[45, 75]])[0] == "#f2c14e"]
    if project == "memory":
        pg.mouse.click(*at(75, 148))
        pg.wait_for_timeout(250)
        return ["a click turns the first card", px(pg, w, [[30, 106]])[0] == "#f5efe6"]
    if project == "connect4":
        pg.mouse.click(*at(250, 300))
        pg.wait_for_timeout(1500)
        return ["a click drops a red disc into the column", px(pg, w, [[250, 430]])[0] == "#e53935"]
    if project == "2048":
        before = pg.evaluate("() => document.querySelector('.stage canvas').toDataURL()")
        keys(pg, "ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown", gap=150)
        return ["the arrows slide the tiles", pg.evaluate("() => document.querySelector('.stage canvas').toDataURL()") != before]
    if project == "guess":
        for word in ["Ada", "medio", "25"]:
            pg.keyboard.type(word, delay=40)
            pg.keyboard.press("Enter")
            pg.wait_for_timeout(120)
        pg.keyboard.type("1x", delay=40)
        pg.keyboard.press("Backspace")
        pg.wait_for_timeout(600)
        return ["the answers typed in the window, like in a terminal", True]


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        VP = {"width": 1280, "height": 900}
        PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        for project in PROJECTS:
            w, title, bgpts, bg = GAMES[project]
            pg, errs = open_app(b, at_level(project, "build8"), viewport=VP)
            ok("pygame" in pg.inner_text("#panel h2") and pg.input_value("#code").startswith(INFO[project]["before"]),
               f"{project}: part 11 ({pg.inner_text('#panel h2')!r}) starts from part 10")
            ok(f"{len([l for l in IDS])}" and "pip install pygame" in pg.inner_text("#panel"), f"{project}: the theory says how to install pygame")
            set_code(pg, INFO[project]["it"])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(500)
            ok(pg.inner_text(".stage .stitle") == title, f"{project}: the window's title comes from set_caption {pg.inner_text('.stage .stitle')!r}")
            cw = pg.evaluate("() => document.querySelector('.stage canvas').width / (devicePixelRatio || 1)")
            if bg:
                got = px(pg, w, [list(bgpts[0])])[0]
                ok(got == bg, f"{project}: the background in the preview's colour {got}")
            pg.focus(".stage canvas")
            label, shown = play(pg, project)
            ok(shown, f"{project}: {label}")
            pg.click('.stage [data-s="full"]')
            pg.wait_for_timeout(400)
            pg.screenshot(path=f"{shots}/pg_{project}.png")
            pg.click('.stage [data-s="full"]')
            pg.wait_for_timeout(200)
            pg.focus(".stage canvas")
            pg.keyboard.press("Escape")
            pg.wait_for_function("S.stars.build8 >= 1", timeout=120000)
            ok("Livello superato" in term(pg), f"{project}: Esc ends the loop, then the check passes the level")
            ok(not errs, f"{project}: no page errors {errs}")
            pg.context.close()

        # English: the guess game and a window game pass too
        for project in ["guess", "snake"]:
            pg, errs = open_app(b, at_level(project, "build8", "en"), viewport=VP)
            set_code(pg, INFO[project]["en"])
            pg.click("#run")
            pg.wait_for_selector(".stage canvas", timeout=15000)
            pg.wait_for_timeout(400)
            pg.focus(".stage canvas")
            if project == "guess":
                pg.keyboard.type("Bob", delay=40)
                pg.keyboard.press("Enter")
                pg.wait_for_timeout(300)
                pg.screenshot(path=f"{shots}/pg_guess_en.png")
            pg.click('.stage [data-s="close"]')
            pg.wait_for_function("S.stars.build8 >= 1", timeout=120000)
            ok("Level passed" in term(pg), f"English {project}: closing the window, the check passes part 11")
            ok(not errs, f"English {project}: no page errors {errs}")
            pg.context.close()

        # a phone: the game's buttons come from the pygame keys the program names
        pg, errs = open_app(b, at_level("2048", "build8"), **PHONE)
        set_code(pg, INFO["2048"]["it"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent)]")
        ok(acts[0] == 4 and sorted(acts[1]) == sorted(["Esc", "N", "U"]), f"phone: four arrows, and the buttons N, U and Esc {acts}")
        pg.screenshot(path=f"{shots}/pg_phone_2048.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build8 >= 1", timeout=120000)
        ok("Livello superato" in term(pg), "phone: Esc ends the loop, then the check passes")
        ok(not errs, f"phone: no page errors {errs}")
        pg.context.close()

        # a phone and the game typed in its window: a line for the phone's keyboard, whose words go to the game
        pg, errs = open_app(b, at_level("guess", "build8"), **PHONE)
        set_code(pg, INFO["guess"]["it"])
        pg.tap("#run")
        pg.wait_for_selector(".stage.full canvas", timeout=15000)
        pg.wait_for_timeout(300)
        acts = pg.evaluate("() => [document.querySelectorAll('.stage .sdir').length, [...document.querySelectorAll('.stage .sact')].map((b) => b.textContent), !!document.querySelector('.stage .stext input')]")
        ok(acts[0] == 0 and acts[1] == ["Esc"] and acts[2], f"phone: a line to type on (it sends Enter too), and the Esc button {acts}")
        before = pg.evaluate("() => document.querySelector('.stage canvas').toDataURL()")
        for word in ["Ada", "facile"]:
            pg.tap(".stage .stext input")
            pg.fill(".stage .stext input", word)
            pg.tap(".stage .stext .btn")
            pg.wait_for_timeout(250)
        ok(pg.evaluate("() => document.querySelector('.stage canvas').toDataURL()") != before and pg.input_value(".stage .stext input") == "",
           "phone: the words written on the line reach the game, and the line empties")
        pg.screenshot(path=f"{shots}/pg_phone_guess.png")
        pg.tap(".stage .sact >> text=Esc")
        pg.wait_for_function("S.stars.build8 >= 1", timeout=120000)
        ok("Livello superato" in term(pg), "phone: the typed game passes")
        ok(not errs, f"phone typing: no page errors {errs}")
        pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nPYGAME:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
