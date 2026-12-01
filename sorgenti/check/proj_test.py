"""The welcome to the Python world and the project chooser ("Cosa vuoi costruire?") in headless Chrome against the
fake Pyodide server: a new learner entering the world is welcomed (learn, build, grow: from Principiante to Maestro del
codice), then chooses the project and goes in; the previews move, coming-soon games explain themselves, the choice is
saved and can be changed from the explorer and the settings; whoever already had progress keeps "Indovina il numero"."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8774
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
fails = []
shots = os.path.join(HERE, "shots")
os.makedirs(shots, exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/"


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def new_page(b, seed=None, **kw):
    c = b.new_context(locale="it-IT", **kw)
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    if seed is not None:
        c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(seed)) + ")")
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "net::" not in m.text and "Failed to load resource" not in m.text else None)
    pg.goto(URL)
    return pg, errs


def through_intro(pg):
    pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
    if pg.is_visible("#intro-skip"):
        pg.click("#intro-skip")
    pg.click("#do-guest")
    pg.wait_for_selector("#intro", state="hidden", timeout=8000)


def welcome_facts(pg):
    return pg.evaluate("""() => { const c = document.querySelector('#projects .ocard'), lis = [...c.querySelectorAll('.wl-ladder li')];
        return { title: c.querySelector('#proj-title').textContent, eyebrow: c.querySelector('.eyebrow').textContent, lead: c.querySelector('.wl-lead').textContent,
          mascots: c.querySelectorAll('.wl-ms canvas').length, steps: [...c.querySelectorAll('.wl-step b')].map((b) => b.textContent),
          ranks: lis.map((l) => l.querySelector('.wl-name').firstChild.textContent), first: lis[0].textContent, top: lis[lis.length - 1].textContent,
          crown: !!lis[lis.length - 1].querySelector('.wl-crown'), heights: lis.map((l) => l.querySelector('.wl-bar').getBoundingClientRect().height),
          widths: lis.map((l) => l.querySelector('.wl-bar').getBoundingClientRect().width), bottoms: lis.map((l) => Math.round(l.querySelector('.wl-bar').getBoundingClientRect().bottom)),
          close: !!document.getElementById('proj-close'), focus: document.activeElement.id }; }""")


def sig(pg, pid):
    """a fingerprint of a preview's pixels, to see that it moves"""
    return pg.evaluate("""id => { const c = document.querySelector(`canvas[data-prev="${id}"]`), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let h = 0; for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) % 1000000007; return h; }""", pid)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])

        # 1. a new learner: the worlds first; entering Python, a welcome (learn, build, grow), then the choice
        pg, errs = new_page(b, viewport={"width": 1280, "height": 900})
        through_intro(pg)
        pg.wait_for_timeout(300)
        ok(pg.is_hidden("#projects") and pg.evaluate("S.view") == "worlds", "after the opening screen: the worlds, nothing asked yet")
        pg.click('.cart[data-world="python"]')
        ok(pg.is_visible("#projects") and pg.evaluate("S.view") == "worlds", "entering Python without a project: the welcome comes first")
        f = welcome_facts(pg)
        ok(f["title"] == "Benvenuto nel mondo Python!" and f["eyebrow"] == "Mondo 1 · Python" and "costruisci davvero qualcosa" in f["lead"], f"the welcome's words {f['title']!r}")
        ok(f["mascots"] == 6 and f["steps"] == ["Impari", "Costruisci", "Cresci"], f"the team and the three steps {f['mascots']} {f['steps']}")
        ok(f["ranks"] == ["Principiante", "Apprendista", "Scripter", "Debugger", "Costruttore", "Sviluppatore", "Architetto", "Pythonista", "Maestro del codice"],
           f"every rank of the path {f['ranks']}")
        ok("si parte da qui" in f["first"] and "il traguardo" in f["top"] and f["crown"], "where you start and the finish line, with its crown")
        ok(all(a < b for a, b in zip(f["heights"], f["heights"][1:])) and len(set(f["bottoms"])) == 1, f"the bars grow as a staircase {f['heights']} {f['bottoms']}")
        ok(not f["close"] and f["focus"] == "wl-go", "no Close the first time, the start button has the focus")
        pg.screenshot(path=f"{shots}/g8_welcome_desktop.png")
        pg.keyboard.press("Escape")
        pg.mouse.click(5, 450)
        ok(pg.is_visible("#wl-go"), "Esc and a click outside don't skip it")
        pg.click("#wl-go")
        ok(pg.inner_text("#proj-title") == "Cosa vuoi costruire?", "then the chooser, with its title")
        ok(pg.is_visible("#proj-back"), "and a way back to the welcome")
        pg.click("#proj-back")
        ok(pg.inner_text("#proj-title") == "Benvenuto nel mondo Python!", "back to the welcome")
        pg.click("#wl-go")
        ok(pg.is_visible("#projects"), "new learner: the chooser opens")
        ok(pg.query_selector("#proj-close") is None, "the first time there's no Close: a project has to be chosen")
        pg.keyboard.press("Escape")
        ok(pg.is_visible("#projects"), "Esc doesn't skip the first choice")
        cards = pg.eval_on_selector_all(".pcard", "els => els.map(e => [e.dataset.proj, e.classList.contains('ready'), e.querySelector('.pc-state').innerText.trim()])")
        ok(len(cards) == 9 and cards[0] == ["guess", True, "▶ Disponibile"] and cards[1] == ["maze", True, "▶ Disponibile"] and cards[2] == ["memory", True, "▶ Disponibile"]
           and cards[3] == ["snake", True, "▶ Disponibile"] and cards[4] == ["connect4", True, "▶ Disponibile"] and cards[5] == ["2048", True, "▶ Disponibile"]
           and cards[6] == ["breakout", True, "▶ Disponibile"] and cards[7] == ["mines", True, "▶ Disponibile"] and cards[8] == ["tetris", True, "▶ Disponibile"],
           f"nine projects, all available: Indovina il numero, Labirinto, Memory, Snake, Forza 4, 2048, Breakout, Campo minato and Tetris {cards}")
        ok(pg.query_selector(".pcard.soon") is None, "no game is coming soon any more")
        ok(pg.evaluate("document.activeElement.dataset.proj") == "guess" and pg.get_attribute('.pcard[data-proj="guess"]', "aria-pressed") == "true", "Indovina il numero is selected and focused")
        names = pg.eval_on_selector_all(".pc-name", "els => els.map(e => e.textContent)")
        ok(names == ["Indovina il numero", "Labirinto", "Memory", "Snake", "Forza 4", "2048", "Breakout", "Campo minato", "Tetris"], f"names {names}")
        learn = pg.inner_text('.pcard[data-proj="snake"] .pc-learn')
        ok("COSA IMPARI" in learn.upper() and "liste e coordinate" in learn and "Terminale, poi finestra" in pg.inner_text('.pcard[data-proj="snake"]'), "what you learn and where it runs")
        ok("Solo terminale" in pg.inner_text('.pcard[data-proj="guess"]'), "Indovina il numero stays in the terminal")
        ok(pg.evaluate("document.querySelectorAll('.pcard .meter i.on').length") == sum([1, 1, 1, 2, 2, 2, 2, 3, 3]), "difficulty meters")
        ok("programma utile" in pg.inner_text(".pj-apps"), "useful programs will come later")
        ok(pg.query_selector(".pj-path") is None and "Tocca un gioco per vedere come lo costruirai" in pg.inner_text("#proj-msg"), "at first no path, and a hint to tap a game")

        # 2. the previews play by themselves
        moving = []
        for pid in ["guess", "maze", "memory", "snake", "connect4", "2048", "breakout", "mines", "tetris"]:
            pg.evaluate("id => document.querySelector(`canvas[data-prev=\"${id}\"]`).scrollIntoView({ block: 'center' })", pid)
            pg.wait_for_timeout(250)
            seen = {sig(pg, pid)}
            for _ in range(3):   # a few looks, so a blink in step with the wait isn't taken for a still picture
                pg.wait_for_timeout(350)
                seen.add(sig(pg, pid))
            moving.append((pid, len(seen) > 1))
        ok(all(m for _, m in moving), f"every preview moves {moving}")
        pg.evaluate("document.querySelector('.pcards').scrollIntoView()")
        pg.screenshot(path=f"{shots}/g5_chooser_desktop.png")

        # 3. Tetris is ready too: its whole path, and the button starts with it
        pg.click('.pcard[data-proj="tetris"]')
        path = pg.evaluate("""() => { const p = document.querySelector('.pj-path'); return p && [p.previousElementSibling.dataset.proj, p.querySelector('h3').textContent,
            [...p.querySelectorAll('.pp-head')].map(h => h.textContent.trim()), p.querySelectorAll('li').length, p.querySelectorAll('.pp-soon').length]; }""")
        ok(path and path[0] == "tetris" and path[1] == "Tetris, parte per parte" and path[3] == 12 and path[4] == 0, f"Tetris's path right after its card, nothing coming soon {path and [path[0], path[1], path[3], path[4]]}")
        ok(path and len(path[2]) == 8 and path[2][0] == "00_inizio Nel terminale, solo con print" and path[2][4].startswith("04_funzioni Funzioni, poi la finestra") and path[2][7].startswith("07_librerie"), f"one group per folder, with the rule {path and path[2]}")
        ok("Il pozzo con una T che cade, disegnato con print" in pg.inner_text(".pj-path") and "la rotazione torna a 0" in pg.inner_text(".pj-path") and "le righe piene lampeggiano" in pg.inner_text(".pj-path")
           and "Con pygame" in pg.inner_text(".pj-path") and "il ciclo che legge i tasti" in pg.inner_text(".pj-path"), "what each part adds, down to the game with pygame")
        ok(pg.inner_text("#proj-go") == "Inizia con Tetris", "Tetris can be chosen")
        # a game still being built (Tetris, made not ready for the test) explains itself; the choice stays on what's ready
        pg.click('.pcard[data-proj="guess"]')
        pg.evaluate("PROJECT_BY_ID.tetris.ready = false; renderProjects()")
        pg.click('.pcard[data-proj="tetris"]')
        soon = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, document.querySelector('.pcard[data-proj=\"tetris\"]').classList.contains('soon'), p.querySelectorAll('li').length]; }")
        msg = pg.inner_text("#proj-msg")
        ok(soon == ["tetris", True, 12] and "Tetris è in costruzione" in msg and "Indovina il numero" in msg and "arriveranno pronte" in msg, f"a coming-soon game: its path and the message {soon} {msg!r}")
        ok(pg.inner_text("#proj-go") == "Inizia con Indovina il numero", "the button still starts with Indovina il numero")
        pg.evaluate("PROJECT_BY_ID.tetris.ready = true; renderProjects()")
        # Snake is ready: its path has every part, and the button starts with it
        pg.click('.pcard[data-proj="snake"]')
        sp = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('li').length]; }")
        ok(sp == ["snake", 0, 12] and "Il serpente corre da solo in una finestra" in pg.inner_text(".pj-path"), f"Snake: its whole path, nothing coming soon {sp}")
        ok(pg.inner_text("#proj-go") == "Inizia con Snake" and "lo costruirai pezzo per pezzo" in pg.inner_text("#proj-msg"), "Snake can be chosen")
        # and so is the Maze
        pg.click('.pcard[data-proj="maze"]')
        mp = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('li').length]; }")
        ok(mp == ["maze", 0, 12] and "Il labirinto si disegna a quadretti in una finestra" in pg.inner_text(".pj-path") and "La mappa diventa una griglia" in pg.inner_text(".pj-path"), f"the Maze: its whole path, nothing coming soon {mp}")
        ok(pg.inner_text("#proj-go") == "Inizia con Labirinto", "the Maze can be chosen")
        # and so is Forza 4
        pg.click('.pcard[data-proj="connect4"]')
        fp = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('li').length]; }")
        ok(fp == ["connect4", 0, 12] and "il disco cade, sempre più veloce" in pg.inner_text(".pj-path") and "la rivincita la comincia chi ha perso" in pg.inner_text(".pj-path"), f"Forza 4: its whole path, nothing coming soon {fp}")
        ok(pg.inner_text("#proj-go") == "Inizia con Forza 4", "Forza 4 can be chosen")
        # and so is 2048
        pg.click('.pcard[data-proj="2048"]')
        tp = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('li').length]; }")
        ok(tp == ["2048", 0, 12] and "che saltano fuori a ogni mossa" in pg.inner_text(".pj-path") and "con U puoi annullare" in pg.inner_text(".pj-path"), f"2048: its whole path, nothing coming soon {tp}")
        ok(pg.inner_text("#proj-go") == "Inizia con 2048", "2048 can be chosen")
        # and so is Memory
        pg.click('.pcard[data-proj="memory"]')
        mm = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('li').length]; }")
        ok(mm == ["memory", 0, 12] and "se sono diverse, si ricoprono dopo un secondo" in pg.inner_text(".pj-path") and "Un tavolo da 16 carte" in pg.inner_text(".pj-path"), f"Memory: its whole path, nothing coming soon {mm}")
        ok(pg.inner_text("#proj-go") == "Inizia con Memory", "Memory can be chosen")
        # and so is Campo minato
        pg.click('.pcard[data-proj="mines"]')
        cm = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('li').length]; }")
        ok(cm == ["mines", 0, 12] and "aprire da sole le zone vuote" in pg.inner_text(".pj-path") and "il primo clic sempre sicuro" in pg.inner_text(".pj-path"), f"Campo minato: its whole path, nothing coming soon {cm}")
        ok(pg.inner_text("#proj-go") == "Inizia con Campo minato", "Campo minato can be chosen")
        # and so is Breakout
        pg.click('.pcard[data-proj="breakout"]')
        bp = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('li').length]; }")
        ok(bp == ["breakout", 0, 12] and "Il muro di mattoncini, la racchetta e la pallina disegnati con print" in pg.inner_text(".pj-path") and "qualche mattoncino nasconde un bonus" in pg.inner_text(".pj-path"), f"Breakout: its whole path, nothing coming soon {bp}")
        ok(pg.inner_text("#proj-go") == "Inizia con Breakout", "Breakout can be chosen")
        pg.click('.pcard[data-proj="maze"]')
        pg.screenshot(path=f"{shots}/g7_path_desktop.png")
        pg.click('.pcard[data-proj="guess"]')
        ok("lo costruirai pezzo per pezzo" in pg.inner_text("#proj-msg"), "choosing explains what happens")
        gp = pg.evaluate("() => { const p = document.querySelector('.pj-path'); return [p.previousElementSibling.dataset.proj, p.querySelectorAll('.pp-soon').length, p.querySelectorAll('.pp-head')[4].textContent]; }")
        ok(gp[0] == "guess" and gp[1] == 0 and "sempre nel terminale" in gp[2], f"Indovina il numero: its path, every part in the course, functions still in the terminal {gp}")
        pg.click("#proj-go")
        ok(pg.is_hidden("#projects") and pg.evaluate("S.project") == "guess", "chosen: saved and closed")
        ok(pg.evaluate("S.view") == "map" and pg.is_visible("#map"), "and in you go: the Python world's explorer")
        ok(json.loads(pg.evaluate("localStorage.getItem('palestra-python-v3')")).get("project") == "guess", "the choice is in the saved progress")
        ok(pg.evaluate("PROGRESS_KEYS.includes('project')"), "the project belongs to the account's progress")

        # 4. next time it doesn't ask again
        pg.reload()
        through_intro(pg)
        pg.wait_for_timeout(300)
        ok(pg.is_hidden("#projects"), "a chosen project isn't asked again")
        pg.evaluate("setView('worlds')")
        pg.click('.cart[data-world="python"]')
        ok(pg.is_hidden("#projects") and pg.is_visible("#map"), "and the world opens straight away")

        # 5. from the explorer: the project and a button to change it
        pg.evaluate("setView('map')")
        pg.wait_for_selector("#map-proj", timeout=5000)
        ok("Progetto: Indovina il numero" in pg.inner_text("#map-proj"), "the explorer shows the project")
        pg.click("#map-proj")
        ok(pg.is_visible("#projects") and pg.is_visible("#proj-close") and pg.inner_text("#proj-go") == "Continua con Indovina il numero", "changing it from the explorer")
        pg.keyboard.press("Escape")
        ok(pg.is_hidden("#projects"), "Esc closes it when a project is chosen")
        pg.click("#map-proj")
        pg.click("#proj-close")
        ok(pg.is_hidden("#projects"), "and so does Close")

        # 6. from the settings
        pg.click("#open-settings")
        ok("Indovina il numero" in pg.inner_text("#settings") and pg.is_visible("#set-proj"), "the settings show the project")
        pg.click("#set-proj")
        ok(pg.is_hidden("#settings") and pg.is_visible("#projects"), "changing it from the settings")
        pg.click("#proj-close")
        ok(not errs, f"no page errors {errs}")

        # 7. whoever already had progress keeps building Indovina il numero, without being asked
        pg2, errs2 = new_page(b, seed={"lang": "it", "view": "worlds", "stars": {"print": 3, "how": 2}}, viewport={"width": 1280, "height": 900})
        through_intro(pg2)
        pg2.wait_for_timeout(300)
        ok(pg2.is_hidden("#projects") and pg2.evaluate("S.project") == "guess", "existing progress: Indovina il numero, no question")
        pg2.click('.cart[data-world="python"]')
        ok(pg2.is_hidden("#projects") and pg2.is_visible("#map"), "existing progress: no welcome, straight into the world")
        ok(not errs2, f"no page errors {errs2}")

        # 8. in English
        pg3, errs3 = new_page(b, seed={"lang": "en"}, viewport={"width": 1280, "height": 900})
        through_intro(pg3)
        pg3.click('.cart[data-world="python"]')
        f = welcome_facts(pg3)
        ok(f["title"] == "Welcome to the Python world!" and f["steps"] == ["Learn", "Build", "Grow"] and f["ranks"][0] == "Beginner" and f["ranks"][-1] == "Code master"
           and pg3.inner_text("#wl-go") == "Choose your project →", f"the welcome in English {f['title']!r} {f['steps']}")
        pg3.click("#wl-go")
        ok(pg3.inner_text("#proj-title") == "What do you want to build?" and pg3.inner_text("#proj-go") == "Start with Guess the number", "in English")
        pg3.click('.pcard[data-proj="tetris"]')
        ok(pg3.inner_text("#proj-go") == "Start with Tetris" and "The well with a falling T, drawn with print" in pg3.inner_text(".pj-path"), "Tetris in English")
        pg3.click('.pcard[data-proj="guess"]')
        pg3.evaluate("PROJECT_BY_ID.tetris.ready = false; renderProjects()")
        pg3.click('.pcard[data-proj="tetris"]')
        ok("Tetris is being built" in pg3.inner_text("#proj-msg"), "coming soon in English")
        pg3.evaluate("PROJECT_BY_ID.tetris.ready = true; renderProjects()")

        # 9. on a phone: one column, nothing sideways, the button always in reach
        ph, errs4 = new_page(b, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        through_intro(ph)
        ph.tap('.cart[data-world="python"]')
        ph.wait_for_timeout(500)
        f = welcome_facts(ph)
        dims = ph.evaluate("""() => { const f = document.querySelector('.pj-foot').getBoundingClientRect(); return [document.documentElement.scrollWidth - innerWidth, f.bottom <= innerHeight + 1, f.top < innerHeight]; }""")
        ok(dims[0] <= 0 and dims[1] and dims[2], f"phone welcome: no sideways scroll, the button in view {dims}")
        ok(all(a < b for a, b in zip(f["widths"], f["widths"][1:])), f"phone welcome: the ranks grow as bars, one per row {f['widths']}")
        ph.screenshot(path=f"{shots}/g8_welcome_phone.png")
        ph.tap("#wl-go")
        ph.wait_for_timeout(500)
        dims = ph.evaluate("""() => { const cs = [...document.querySelectorAll('.pcard')].map(c => c.getBoundingClientRect()), f = document.querySelector('.pj-foot').getBoundingClientRect();
            return [new Set(cs.map(r => Math.round(r.left))).size, document.documentElement.scrollWidth - innerWidth, f.bottom <= innerHeight + 1, f.top < innerHeight]; }""")
        ok(dims[0] == 1 and dims[1] <= 0 and dims[2] and dims[3], f"phone: one column, no sideways scroll, the button in view {dims}")
        ph.screenshot(path=f"{shots}/g5_chooser_phone.png")
        ph.tap('.pcard[data-proj="tetris"]')
        ph.wait_for_timeout(700)
        tp = ph.evaluate("() => { const p = document.querySelector('.pj-path'), r = p.getBoundingClientRect(); return [p.previousElementSibling.dataset.proj, r.top < innerHeight * 0.75, r.left >= 0, r.right <= innerWidth + 1]; }")
        ok(tp[0] == "tetris" and tp[1] and tp[2] and tp[3], f"phone: the path opens under the card and comes into view {tp}")
        ph.screenshot(path=f"{shots}/g7_path_phone.png")
        ph.tap("#proj-go")
        ok(ph.is_hidden("#projects"), "phone: chosen with a tap")
        ok(not errs4, f"phone: no page errors {errs4}")

        # 10. reduced motion: still pictures, drawn
        c5 = b.new_context(locale="it-IT", viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
        c5.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        p5 = c5.new_page()
        p5.goto(URL)
        through_intro(p5)
        p5.click('.cart[data-world="python"]')
        ok(p5.evaluate("getComputedStyle(document.querySelector('.wl-ms canvas')).animationName") == "none", "reduced motion: the team stands still")
        p5.click("#wl-go")
        p5.wait_for_timeout(400)
        a = sig(p5, "snake")
        p5.wait_for_timeout(800)
        ok(a == sig(p5, "snake") and p5.evaluate("PJ.raf") == 0, "reduced motion: the previews stand still")
        blank = p5.evaluate("""() => { const c = document.querySelector('canvas[data-prev="snake"]'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
            const seen = new Set(); for (let i = 0; i < d.length; i += 400) seen.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return seen.size; }""")
        ok(blank > 3, f"reduced motion: but they're drawn {blank}")
        b.close()
finally:
    srv.terminate()

print("\nPROJECTS:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
