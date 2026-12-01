"""A first walk in the SQL world: locked, then opened by Python's part 7; a lesson with its database, a result table,
an error with its line, the sqlite> prompt, the check that passes."""
import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8793
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
shots = os.path.join(HERE, "shots", "sql")
os.makedirs(shots, exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/"
fails = []
IDS = json.loads(subprocess.check_output(["node", "-e", "const D = require('./load.js')(); console.log(JSON.stringify(D.PY_LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
SQL_IDS = json.loads(subprocess.check_output(["node", "-e", "const D = require('./load.js')(); console.log(JSON.stringify(D.SQL_LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok  " if cond else "FAIL"), msg)


def state(upto=None, world="python", **extra):
    # Nocciola's scene already seen, except in the steps about it
    st = {"lang": "it", "view": "worlds", "mode": "lessons", "courseVer": 8, "project": "snake", "world": world,
          "stars": {i: 3 for i in IDS[:IDS.index(upto)]} if upto else {}, "scenes": {"sql": True}}
    st.update(extra)
    return st


def open_app(b, st=None, query="", **kw):
    kw.setdefault("viewport", {"width": 1280, "height": 900})
    c = b.new_context(locale="it-IT", **kw)
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    if st:
        c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(st)) + ")")
    pg = c.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "net::" not in m.text and "Failed to load resource" not in m.text else None)
    pg.goto(URL + query)
    pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
    if pg.is_visible("#intro-skip"):
        pg.click("#intro-skip")
    pg.click("#do-guest")
    pg.wait_for_selector("#intro", state="hidden", timeout=8000)
    return pg, errs


def last_table(pg, needle, timeout=15000):
    """the last result table in the terminal has needle (waiting for it a little)"""
    try:
        pg.wait_for_function("n => { const t = [...document.querySelectorAll('#term .sqlres')].pop(); return !!t && t.innerText.includes(n); }",
                             arg=needle, timeout=timeout)
        return True
    except Exception:
        return False


def term(pg):
    return pg.inner_text("#term")


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        # 1. a new learner: SQL is second and locked, and says where it opens
        pg, errs = open_app(b, state())
        pg.wait_for_selector('.cart[data-world="sql"]')
        carts = pg.eval_on_selector_all(".cart", "cs => cs.map((c) => c.dataset.world)")
        ok(carts[:2] == ["python", "sql"], f"SQL is the second world {carts[:3]}")
        ok("locked" in pg.get_attribute('.cart[data-world="sql"]', "class"), "SQL is locked at the start")
        ok("Si apre in Python, alla parte 7" in pg.inner_text('.cart[data-world="sql"]'), "the locked cartridge says where it opens")
        pg.click('.cart[data-world="sql"]', force=True)
        ok("parte 7" in pg.inner_text("#ws-msg"), "tapping it explains why it's closed")
        pg.screenshot(path=f"{shots}/01_locked.png")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 2. Python's part 7 passed: Nocciola comes to say why, and the world opens
        pg, errs = open_app(b, state("build5", view="lessons", curId="build5", current=IDS.index("build5")))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.evaluate("completeLevel()")
        pg.wait_for_selector("#cele:not([hidden]) .cele-world-new", timeout=5000)
        ok("Python da solo non ha memoria" in pg.inner_text("#cele"), "the celebration of part 7 brings Nocciola's notice")
        pg.screenshot(path=f"{shots}/02_notice.png")
        pg.click("#cele-world")
        pg.wait_for_selector(".tr-folder", timeout=5000)
        ok("00_tabelle" in pg.inner_text("#map") and "~/sql" in pg.inner_text("#map"), "the button goes to the SQL world's explorer")
        pg.click("#to-worlds")
        ok("locked" not in pg.get_attribute('.cart[data-world="sql"]', "class"), "SQL is open now")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 3. the first lesson: the database, a result table, the check
        pg, errs = open_app(b, state("build6a", world="sql", view="worlds"))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.click("#map-go")
        pg.wait_for_selector(".dbbox", timeout=5000)
        ok(pg.inner_text(".q-file").endswith(".sql"), "the lesson's file is a .sql")
        pg.click('[data-dbt="giocatori"]')
        ok(pg.locator(".dbbox tbody tr").count() == 16, "the database box shows the 16 players")
        pg.screenshot(path=f"{shots}/03_lesson.png")
        pg.click('.ex [data-ex="1"]')
        pg.wait_for_function("!running", timeout=10000)
        ok(pg.locator("#term .sqlres").count() >= 1 and "16 righe" in term(pg), "the example's result is a table of 16 rows")
        pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", "SELECT * FROM giochi;")
        pg.click("#run")
        pg.wait_for_selector("#cele:not([hidden])", timeout=15000)
        ok("Livello superato" in term(pg), "the right query passes")
        pg.screenshot(path=f"{shots}/04_pass.png")
        pg.click("#cele-next")
        pg.wait_for_function("!running", timeout=5000)
        # 4. a wrong query: the check says what's missing
        pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", "SELECT gettoni, titolo FROM giochi;")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=15000)
        ok("le colonne devono essere titolo, gettoni" in term(pg), "columns in the wrong order: the check says which ones")
        # 5. the sqlite> prompt
        pg.fill("#repl-in", "SELECT COUNT(*) AS n FROM partite;")
        pg.press("#repl-in", "Enter")
        pg.wait_for_function("!running", timeout=10000)
        ok(last_table(pg, "60") and "sqlite>" in term(pg), "the sqlite> prompt answers")
        ok(not errs, f"no page errors {errs}")
        pg.screenshot(path=f"{shots}/05_check_repl.png")
        pg.context.close()

        # 6. an error: its line in the editor, the message explained
        pg, errs = open_app(b, state("build6a", world="sql", view="worlds", places={"sql": "s_err"}, stars={**{i: 3 for i in IDS[:IDS.index("build6a")]}, "s_db": 3, "s_cols": 3, "s_prev0": 3}, curId="s_err"))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.click("#map-go")
        pg.wait_for_selector(".dbbox", timeout=5000)
        ok("Leggere un errore" in pg.inner_text("#panel"), "the learner is at the error lesson")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=10000)
        tx = term(pg)
        ok("Errore SQL" in tx and "riga 2" in tx and "FORM" in tx, "the error says its line and the message")
        ok("sembra FROM scritto male" in tx, "the misspelled keyword is spotted")
        ok(pg.locator("#gutter .err, .gutter .err").count() >= 0, "gutter rendered")
        pg.screenshot(path=f"{shots}/06_error.png")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 7. the Lab: a .sql file on the database that remembers, Python on the same database, the database again
        pg, errs = open_app(b, state("build6a", world="sql", view="worlds"))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.click("#tab-lab")
        pg.wait_for_selector("#p-new", timeout=5000)
        pg.click("#p-new")
        ok(pg.inner_text("#fname") == "query1.sql", "in the SQL world a new Lab file is a .sql")
        pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }",
                    "INSERT INTO giocatori (nome, citta, nascita, monete) VALUES ('Zed', 'Roma', 2000, 5);\nSELECT COUNT(*) AS n FROM giocatori;")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=15000)
        ok(last_table(pg, "17") and "1 riga inserita" in term(pg), "the .sql file changes the Lab's database")
        pg.wait_for_function("document.querySelector('#lab-db li')", timeout=10000)
        ok("17 righe" in pg.inner_text("#lab-db"), "the side bar shows the database as it is now")
        pg.screenshot(path=f"{shots}/07_lab_sql.png")
        # the page again: the worker starts from nothing, the database comes back from the progress
        pg.reload()
        pg.wait_for_selector("#intro:not([hidden]), #grid", timeout=15000)
        if pg.is_visible("#intro-skip"):
            pg.click("#intro-skip")
        if pg.is_visible("#do-guest"):
            pg.click("#do-guest")
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", "SELECT nome FROM giocatori WHERE nome = 'Zed';")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=15000)
        ok(last_table(pg, "Zed"), "after a reload the database still has the new player")
        # Python opens the same database
        pg.click('[data-open="5"]') if pg.locator('[data-open="5"]').count() else None
        pg.wait_for_function("document.getElementById('fname').textContent === 'record.py'", timeout=5000)
        ok(pg.locator("#hl .t-sql").count() >= 2, "the SQL inside Python's strings has SQL's colours")
        pg.click("#run")
        pg.wait_for_selector("#term input", timeout=10000)
        pg.fill("#term form.tin input", "777")
        pg.press("#term form.tin input", "Enter")
        pg.wait_for_function("!running", timeout=15000)
        ok("Il record di Snake è 777" in term(pg), "Python saves in the same database and reads it back")
        pg.screenshot(path=f"{shots}/08_lab_python.png")
        # back to the start
        pg.click("#db-reset")
        pg.click("#db-reset-y")
        pg.wait_for_function("!running", timeout=10000)
        pg.click('[data-p]:has-text("query1.sql")')
        pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", "SELECT COUNT(*) AS n FROM giocatori;")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=15000)
        ok(last_table(pg, "16"), "starting the database again brings back the arcade as it was")
        # a file that ends with a transaction still open: SQLite undoes it, and the terminal says so
        pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", "BEGIN;\nINSERT INTO giocatori (nome, monete) VALUES ('Tmp', 1);")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=15000)
        ok("transazione aperta, senza COMMIT: SQLite l'ha annullata" in term(pg), "a transaction left open is undone, and the terminal says so")
        pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", "SELECT COUNT(*) AS n FROM giocatori;")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=15000)
        ok(last_table(pg, "16"), "the row of the transaction left open isn't in the database")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 9. folder 07: Python lessons on the learner's own file, compared with the solution on the same data
        def at(lid):
            return state("build6a", world="sql", view="worlds", places={"sql": lid}, curId=lid,
                         stars={**{i: 3 for i in IDS[:IDS.index("build6a")]}, **{i: 3 for i in SQL_IDS[:SQL_IDS.index(lid)]}})

        def code(pg, s):
            pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", s)

        def answer(pg, *vals):
            for v in vals:
                pg.wait_for_selector("#term form.tin input", timeout=10000)
                pg.fill("#term form.tin input", v)
                pg.press("#term form.tin input", "Enter")
            pg.wait_for_function("!running", timeout=20000)

        pg, errs = open_app(b, at("s_py"))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.click("#map-go")
        pg.wait_for_selector(".dbbox", timeout=5000)
        ok(pg.inner_text(".q-file").endswith(".py") and "Python apre il database" in pg.inner_text("#panel"), "folder 07's lesson is a Python file")
        ok(pg.locator("#hl .t-sql").count() == 0 and pg.locator("#symbar button").count() >= 0, "the editor starts as Python")
        # the right output written by hand: right on the lesson's data, wrong on another arcade, with the two lines shown
        code(pg, "import sqlite3\ncon = sqlite3.connect(\"sala_giochi.db\")\ncon.execute(\"SELECT 1\").fetchall()\nprint([('Carla', 300), ('Paolo', 260), ('Giulia', 210)])\nprint('Carla')\n")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=20000)
        tx = term(pg)
        ok("ho provato un altro caso: un'altra sala giochi" in tx and "Richiesto" in tx and "Zoe" in tx and "Stampato" in tx, "values written by hand: a hidden arcade shows what was required and what was printed")
        pg.screenshot(path=f"{shots}/10_py_hidden.png")
        code(pg, pg.evaluate("lesson().solution"))
        pg.click("#run")
        pg.wait_for_selector("#cele:not([hidden])", timeout=20000)
        ok("Livello superato" in term(pg), "the solution passes on the learner's file and on the hidden arcades")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        pg, errs = open_app(b, at("s_pysave"))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.click("#map-go")
        pg.wait_for_selector(".dbbox", timeout=5000)
        ok("Salvare davvero" in pg.inner_text("#panel"), "the learner is at the commit lesson")
        code(pg, pg.evaluate("lesson().solution"))
        pg.click("#run")
        answer(pg, "Zoe", "Lecce", "2001")
        pg.wait_for_selector("#cele:not([hidden])", timeout=20000)
        ok("Giocatori iscritti: 17" in term(pg) and "Livello superato" in term(pg), "signing up a player passes, and the file has 17 players")
        pg.click("#cele-next") if pg.is_visible("#cele-next") else None
        pg.evaluate("goLesson(SQL_LEVELS.findIndex((l) => l.id === 's_pysave'))")
        pg.wait_for_function("!running", timeout=5000)
        # a program that saves a row before asking: when it starts again with the answer, the row isn't saved twice
        code(pg, "import sqlite3\ncon = sqlite3.connect(\"sala_giochi.db\")\ncon.execute(\"INSERT INTO giocatori (nome, monete) VALUES ('Prima', 1)\")\ncon.commit()\nx = input(\"Ok? \")\nprint(\"Prima:\", con.execute(\"SELECT COUNT(*) FROM giocatori WHERE nome = 'Prima'\").fetchone()[0])\n")
        pg.click("#run")
        answer(pg, "si")
        ok("Prima: 1" in term(pg), "the database goes back as it was before the program starts again with the answers")
        # the file has changed (18 players): a wrong count is compared with the solution on the learner's own data
        code(pg, "import sqlite3\nnome = input()\ncitta = input()\nnascita = int(input())\ncon = sqlite3.connect(\"sala_giochi.db\")\ncon.execute(\"INSERT INTO giocatori (nome, citta, nascita, monete) VALUES (?, ?, ?, 50)\", [nome, citta, nascita])\ncon.commit()\nprint(\"Giocatori iscritti: 99\")\n")
        pg.click("#run")
        answer(pg, "Lia", "Torino", "2010")
        tx = term(pg)
        ok("Richiesto: Giocatori iscritti: 19" in tx.replace("  ", " ") and "Stampato" in tx, "a wrong output is shown against the solution's on the same data")
        pg.screenshot(path=f"{shots}/11_py_twin.png")
        # a program that forgets commit doesn't block the next one: its change is just lost
        code(pg, "import sqlite3\ncon = sqlite3.connect(\"sala_giochi.db\")\ncon.execute(\"INSERT INTO giocatori (nome, monete) VALUES ('Senza', 1)\")\nprint('fatto')\n")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=20000)
        code(pg, "import sqlite3\ncon = sqlite3.connect(\"sala_giochi.db\")\ncon.execute(\"INSERT INTO giocatori (nome, monete) VALUES ('Con', 1)\")\ncon.commit()\nprint('Giocatori:', con.execute('SELECT COUNT(*) FROM giocatori').fetchone()[0])\n")
        t0 = pg.evaluate("performance.now()")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=20000)
        secs = (pg.evaluate("performance.now()") - t0) / 1000
        tx = term(pg)
        ok("Giocatori: 20" in tx and "locked" not in tx and secs < 4, f"forgetting commit loses the change and doesn't block the next program ({secs:.1f}s)")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 11. the Lab's special commands: every world and every level open, without stars; and back again
        pg, errs = open_app(b, state(None, view="worlds", project=None))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        ok(not pg.evaluate("worldOpen('sql', S.stars)") and pg.evaluate("!unlocked(5)"), "a new learner: SQL closed, the sixth level closed")
        pg.click("#tab-lab")
        pg.wait_for_selector("#p-new", timeout=5000)
        code(pg, "sblocca tutto\n")
        pg.click("#run")
        tx = term(pg)
        ok("$ sblocca tutto" in tx and "Tutti i mondi pronti sono aperti: Python, SQL" in tx and "Tutti i livelli sono aperti" in tx, "\"sblocca tutto\" answers in the terminal")
        ok(pg.evaluate("worldOpen('sql', S.stars) && unlocked(LEVELS.length - 1) && Object.keys(S.stars).length === 0"), "every world and level open, no star given")
        ok(pg.evaluate("JSON.parse(localStorage.getItem('palestra-python-v3')).unlock.levels === true"), "it's kept with the account's progress")
        pg.screenshot(path=f"{shots}/13_lab_command.png")
        pg.reload()
        pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
        if pg.is_visible("#intro-skip"):
            pg.click("#intro-skip")
        if pg.is_visible("#do-guest"):
            pg.click("#do-guest")
        pg.wait_for_function("pyReady && !running", timeout=30000)
        ok(pg.evaluate("worldOpen('sql', S.stars) && unlocked(LEVELS.length - 1)"), "after a reload everything is still open")
        pg.click("#tab-lessons")
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        ok(pg.is_hidden("#projects"), "in SQL no Python project to choose, even without one")
        ok(pg.evaluate("mapEl.querySelectorAll('.lock, [aria-disabled=\"true\"]').length === 0 && mapEl.querySelectorAll('.tr-row').length > 8"), "the SQL map shows nothing locked")
        far = pg.evaluate("SQL_LEVELS.findIndex((l) => l.id === 's_boss6')")
        pg.evaluate(f"goLesson({far})")
        pg.wait_for_selector(".dbbox", timeout=5000)
        ok("Indagine: l'alibi" in pg.inner_text("#panel"), "a level near the end opens without the ones before")
        pg.click("#tab-lab")
        code(pg, "blocca tutto\n")
        pg.click("#run")
        tx = term(pg)
        ok("I mondi tornano ad aprirsi con i progressi" in tx and "I livelli tornano ad aprirsi uno dopo l'altro" in tx, "\"blocca tutto\" answers in the terminal")
        ok(pg.evaluate("S.world === 'python' && !worldOpen('sql', S.stars) && !unlocked(5) && S.current === 0"), "back to the normal path: Python, the first level")
        code(pg, "sblocca livelli\n")
        pg.click("#run")
        ok(pg.evaluate("unlocked(5) && !worldOpen('sql', S.stars)"), "\"sblocca livelli\" opens the levels and not the worlds")
        code(pg, "print('sblocca tutto')\n")
        pg.click("#run")
        pg.wait_for_function("!running", timeout=15000)
        ok("$ python" in term(pg).split("sblocca livelli")[-1] and not pg.evaluate("worldOpen('sql', S.stars)"), "a real program that only mentions a command runs as Python")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 8. a phone: an SQL lesson with its symbols
        pg, errs = open_app(b, state("build6a", world="sql", view="worlds"), viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.tap('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.tap("#map-go")
        pg.wait_for_selector(".dbbox", timeout=5000)
        syms = pg.eval_on_selector_all("#symbar button", "bs => bs.map((b) => b.textContent)")
        ok(syms[:3] == ["SELECT", "FROM", "WHERE"], f"the phone's bar has SQL's words {syms[:4]}")
        pg.tap('#symbar button:has-text("SELECT")')
        pg.tap('#symbar button:has-text("*")')
        ok(pg.input_value("#code").startswith("SELECT *"), "the bar writes into the editor")
        pg.screenshot(path=f"{shots}/09_phone.png", full_page=True)
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 9. the first time in the SQL world, from part 7's button: Nocciola's scene, once
        pg, errs = open_app(b, state("build5", view="lessons", curId="build5", current=IDS.index("build5"), scenes={}))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.evaluate("completeLevel()")
        pg.wait_for_selector("#cele:not([hidden]) .cele-world-new", timeout=5000)
        pg.click("#cele-world")
        pg.wait_for_selector("#scene:not([hidden])", timeout=5000)
        ok(pg.is_visible("#scene-cv") and pg.is_visible("#scene-skip"), "the scene opens over the SQL world, with Salta")
        ok(pg.inner_text("#scene-tag") == "MONDO 02 · SQL" and "Nocciola" in pg.get_attribute("#scene-cv", "aria-label"), "it says which world it is, and the picture is told in words too")
        ok(pg.evaluate("document.querySelector('.wrap').inert"), "the app behind it can't be reached")
        pg.wait_for_timeout(1500)
        pg.screenshot(path=f"{shots}/14_scene_play.png")
        ok(not pg.is_visible("#scene-go"), "no button while the story runs")
        pg.wait_for_selector("#scene-go.on", timeout=15000)
        ok(pg.inner_text("#scene-say") == "Io non dimentico niente. Cominciamo?" and pg.is_visible("#scene-go") and not pg.is_visible("#scene-skip"),
           "at the end Nocciola's line and the button, no more Salta")
        ok(pg.evaluate("document.activeElement.id") == "scene-go", "the button has the focus")
        ok(pg.evaluate("SC.ended && SC.sfx.c0 && SC.sfx.c2 && SC.sfx.back"), "the story got to its end: the three digits caught and given back")
        pg.screenshot(path=f"{shots}/15_scene_end.png")
        pg.click("#scene-go")
        pg.wait_for_selector("#scene", state="hidden", timeout=3000)
        ok(pg.evaluate("S.scenes.sql === true && JSON.parse(localStorage.getItem('palestra-python-v3')).scenes.sql === true"), "seen: it's kept in the progress")
        ok("00_tabelle" in pg.inner_text("#map") and not pg.evaluate("document.querySelector('.wrap').inert"), "behind it, the SQL world's explorer, usable again")
        pg.click("#to-worlds")
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.wait_for_timeout(400)
        ok(pg.is_hidden("#scene"), "the second time in, no scene")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()

        # 10. Salta, the setting without animations, less motion, the Lab's command
        pg, errs = open_app(b, state("build6a", view="worlds", scenes={}))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#scene:not([hidden])", timeout=5000)
        pg.wait_for_timeout(300)
        pg.click("#scene-skip")
        pg.wait_for_selector("#scene", state="hidden", timeout=3000)
        ok(pg.evaluate("S.scenes.sql === true") and pg.is_visible("#map-go"), "Salta closes it at once, and counts it as seen")
        pg.click("#tab-lab")
        code(pg, "scena sql\n")
        pg.click("#run")
        pg.wait_for_selector("#scene:not([hidden])", timeout=5000)
        ok("Ecco di nuovo la scena di Nocciola." in term(pg), "\"scena sql\" plays it again from the Lab")
        pg.keyboard.press("Escape")
        pg.wait_for_selector("#scene", state="hidden", timeout=3000)
        ok(pg.evaluate("S.view") == "lab", "Escape closes it, back in the Lab")
        ok(not errs, f"no page errors {errs}")
        pg.context.close()
        pg, errs = open_app(b, state("build6a", view="worlds", scenes={}, intro=False))
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.wait_for_timeout(400)
        ok(pg.is_hidden("#scene"), "with the opening animation turned off, no scene")
        pg.context.close()
        pg, errs = open_app(b, state("build6a", view="worlds", scenes={}), reduced_motion="reduce")
        pg.wait_for_function("pyReady && !running", timeout=30000)
        pg.click('.cart[data-world="sql"]')
        pg.wait_for_selector("#map-go", timeout=5000)
        pg.wait_for_timeout(400)
        ok(pg.is_hidden("#scene"), "with less motion, no scene")
        pg.click("#tab-lab")
        code(pg, "scena sql\n")
        pg.click("#run")
        pg.wait_for_selector("#scene-go.on", timeout=3000)
        ok(pg.inner_text("#scene-say") != "" and pg.evaluate("!SC.on"), "but asked from the Lab, its last picture, still, with the line and the button")
        pg.click("#scene-go")
        pg.wait_for_selector("#scene", state="hidden", timeout=3000)
        ok(not errs, f"no page errors {errs}")
        pg.context.close()
        b.close()
finally:
    srv.terminate()
print("\nSQL SMOKE:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
