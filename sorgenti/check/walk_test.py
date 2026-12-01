"""G18's walk through the app as a learner would take it, on a computer and on a phone, saving screenshots to look at:
the welcome and the chooser with its previews, a project's path, each game in part 10 (Pygame Zero) and in part 11
(pygame) next to its preview, the Lab's guide, cheat sheet and libraries. It also checks the few things a screenshot
can't: no page errors, the games open and close, the guide speaks of the game window and of pygame."""
import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8792
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
shots = os.path.join(HERE, "shots", "walk")
os.makedirs(shots, exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/"
fails = []
PROJECTS = ["guess", "maze", "memory", "snake", "connect4", "2048", "breakout", "mines", "tetris"]
IDS = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
SOL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')(); const out = {};
for (const p of %s) { D.useProject(p); out[p] = { p10: D.LESSON_BY_ID.build7.it.solution, p11: D.LESSON_BY_ID.build8.it.solution }; }
console.log(JSON.stringify(out))""" % json.dumps(PROJECTS)], cwd=HERE, text=True))
VP = {"width": 1280, "height": 900}
PHONE = dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def at_level(project, lid):
    return {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 7, "project": project, "current": IDS.index(lid), "curId": lid,
            "stars": {i: 3 for i in IDS[:IDS.index(lid)]}}


def open_app(b, state=None, **kw):
    c = b.new_context(locale="it-IT", **kw)
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    if state:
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
    return pg, errs


def run_game(pg, src, phone=False):
    pg.wait_for_function("pyReady && !running", timeout=30000)
    pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", src)
    (pg.tap if phone else pg.click)("#run")
    pg.wait_for_selector(".stage canvas", timeout=15000)
    pg.wait_for_timeout(1300)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])

        # 1. a new learner on a computer: the welcome, the chooser with the nine previews, Tetris's path
        pg, errs = open_app(b, viewport=VP)
        pg.wait_for_timeout(400)
        pg.screenshot(path=f"{shots}/d0_worlds.png")
        pg.click('.cart[data-world="python"]')
        pg.wait_for_selector("#wl-go", timeout=8000)
        pg.screenshot(path=f"{shots}/d1_welcome.png")
        pg.click("#wl-go")
        pg.wait_for_selector("#projects", timeout=8000)
        pg.wait_for_timeout(1500)
        pg.screenshot(path=f"{shots}/d2_chooser.png")
        for pid in PROJECTS:
            pg.locator(f'canvas[data-prev="{pid}"]').scroll_into_view_if_needed()
            pg.wait_for_timeout(700)
            pg.locator(f'canvas[data-prev="{pid}"]').screenshot(path=f"{shots}/prev_{pid}.png")
        pg.click('.pcard[data-proj="tetris"]')
        pg.wait_for_selector(".pj-path", timeout=5000)
        path = pg.inner_text(".pj-path")
        ok(path.count("\n") > 10 and "Con pygame" in path, "Tetris's path, part by part, down to pygame")
        pg.locator(".pj-path").scroll_into_view_if_needed()
        pg.locator(".pj-path").screenshot(path=f"{shots}/d3_tetris_path.png")
        ok(not errs, f"welcome and chooser: no page errors {errs}")
        pg.context.close()

        # 2. every game: part 10 with Pygame Zero and part 11 with pygame, each in its window
        for pid in PROJECTS:
            for part, lid in [("p10", "build7"), ("p11", "build8")]:
                if pid == "guess" and part == "p10":
                    continue
                pg, errs = open_app(b, at_level(pid, lid), viewport=VP)
                run_game(pg, SOL[pid][part])
                if pid == "guess":
                    pg.focus(".stage canvas")
                    for word in ["Ada", "medio", "25", "12"]:
                        pg.keyboard.type(word, delay=30)
                        pg.keyboard.press("Enter")
                        pg.wait_for_timeout(150)
                    pg.keyboard.type("3", delay=30)
                    pg.wait_for_timeout(300)
                if pid == "snake":
                    pg.locator(".stage canvas").screenshot(path=f"{shots}/game_{pid}_{part}_menu.png")
                    pg.focus(".stage canvas")
                    pg.keyboard.press("2")
                    pg.wait_for_timeout(1200)
                pg.locator(".stage canvas").screenshot(path=f"{shots}/game_{pid}_{part}.png")
                if pid == "tetris" and part == "p11":
                    pg.screenshot(path=f"{shots}/d4_tetris_p11_page.png")
                pg.click('.stage [data-s="close"]')
                pg.wait_for_function("S.stars[%s] >= 1" % json.dumps(lid), timeout=120000)
                ok(not errs, f"{pid} {part}: the game opens, closes and the level passes, no page errors {errs}")
                pg.context.close()

        # Snake's first part in the window, drawn as in the preview from the start
        pg, errs = open_app(b, at_level("snake", "build4"), viewport=VP)
        run_game(pg, json.loads(subprocess.check_output(["node", "-e", "const D = require('./load.js')(); D.useProject('snake'); console.log(JSON.stringify(D.LESSON_BY_ID.build4.it.solution))"], cwd=HERE, text=True)))
        pg.wait_for_timeout(600)
        pg.locator(".stage canvas").screenshot(path=f"{shots}/game_snake_p5.png")
        pg.click('.stage [data-s="close"]')
        pg.wait_for_function("S.stars.build4 >= 1", timeout=120000)
        ok(not errs, f"snake p5: like the preview, then the level passes, no page errors {errs}")
        pg.context.close()

        # 3. the Lab's side bar: the guide speaks of the game window, the cheat sheet and the libraries of pygame
        pg, errs = open_app(b, at_level("tetris", "build8"), viewport=VP)
        pg.click("#tab-lab")
        pg.wait_for_timeout(300)
        for sec in ["guide", "cheat", "libs"]:
            t = pg.query_selector(f'.side-toggle[data-sec="{sec}"]')
            if t and t.get_attribute("aria-expanded") != "true":
                t.click()
                pg.wait_for_timeout(150)
        side = pg.inner_text("#panel")
        ok("Finestra dei giochi" in side and "Chiudi e verifica" in side, "the guide explains the game window")
        ok("pygame.event.get()" in side and "pygame.display.flip()" in side and "clock.tick(60)" in side, "the cheat sheet has pygame's lines")
        ok("Pygame Zero (pgzrun) e pygame sono già qui" in side.replace("\n", " "), "the libraries speak of Pygame Zero and pygame")
        pg.locator("#panel").screenshot(path=f"{shots}/d5_lab_side.png")
        ok(not errs, f"Lab: no page errors {errs}")
        pg.context.close()

        # 4. a phone: the chooser, a pygame game with its controls, the typed game, the Lab's guide
        pg, errs = open_app(b, **PHONE)
        pg.wait_for_timeout(400)
        pg.tap('.cart[data-world="python"]')
        pg.wait_for_selector("#wl-go", timeout=8000)
        pg.tap("#wl-go")
        pg.wait_for_selector("#projects", timeout=8000)
        pg.wait_for_timeout(1200)
        pg.screenshot(path=f"{shots}/m1_chooser.png")
        pg.tap('.pcard[data-proj="snake"]')
        pg.wait_for_selector(".pj-path", timeout=5000)
        pg.locator(".pj-path").scroll_into_view_if_needed()
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{shots}/m2_snake_path.png")
        ok(not errs, f"phone chooser: no page errors {errs}")
        pg.context.close()
        for pid in ["snake", "breakout"]:
            pg, errs = open_app(b, at_level(pid, "build8"), **PHONE)
            run_game(pg, SOL[pid]["p11"], phone=True)
            if pid == "snake":
                pg.tap(".stage .sact >> text=2")
                pg.wait_for_timeout(900)
            pg.screenshot(path=f"{shots}/m3_{pid}_p11.png")
            pg.tap('.stage [data-s="close"]')
            pg.wait_for_function("S.stars.build8 >= 1", timeout=120000)
            ok(not errs, f"phone {pid} part 11: the game with its controls, then the check passes, no page errors {errs}")
            pg.context.close()
        pg, errs = open_app(b, at_level("tetris", "build8"), **PHONE)
        pg.tap("#tab-lab")
        pg.wait_for_timeout(400)
        t = pg.query_selector('.side-toggle[data-sec="guide"]')
        if t and t.is_visible():
            if t.get_attribute("aria-expanded") != "true":
                t.tap()
                pg.wait_for_timeout(200)
            pg.locator('.side-toggle[data-sec="guide"]').scroll_into_view_if_needed()
        ok("Finestra dei giochi" in pg.inner_text("body"), "phone: the Lab's guide explains the game window too")
        pg.screenshot(path=f"{shots}/m4_lab.png", full_page=True)
        ok(not errs, f"phone Lab: no page errors {errs}")
        pg.context.close()
        b.close()
finally:
    srv.terminate()

print("\nWALK:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
