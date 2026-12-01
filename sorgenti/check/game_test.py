"""Plays the gamified app in headless Chrome against the fake Pyodide server."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8771
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
fails = []
shots = os.path.join(HERE, "shots")
os.makedirs(shots, exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/"
LOCAL = re.compile(r"^https?://(?!127\.0\.0\.1).*")


def ok(cond, msg):
    (fails.append(msg) if not cond else None)
    print(("ok  " if cond else "FAIL"), msg)


def ctx_new(b, **kw):
    c = b.new_context(locale="it-IT", **kw)
    c.route(LOCAL, lambda r: r.abort())
    return c


def enter(pg, guest=True):
    """Gets past the opening screen: skip the scene, then continue as a guest (or wait for the logged-in hello to close)."""
    pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
    if pg.is_visible("#intro-skip"):
        pg.click("#intro-skip")
    if guest:
        pg.click("#do-guest")
    pg.wait_for_selector("#intro", state="hidden", timeout=8000)
    pick_project(pg)


def pick_project(pg):
    """A learner without a project, entering the Python world: the welcome, then "Indovina il numero" (preselected)."""
    if pg.is_visible("#wl-go"):
        pg.click("#wl-go")
    if pg.is_visible("#proj-go"):
        pg.click("#proj-go")
        pg.wait_for_selector("#projects", state="hidden", timeout=3000)


def into_python(pg):
    pg.click('.cart[data-world="python"]')
    pick_project(pg)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server", "--autoplay-policy=no-user-gesture-required"])
        c = ctx_new(b, viewport={"width": 1280, "height": 900})
        page = c.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.goto(URL)
        enter(page)
        term = lambda: page.inner_text("#term")

        def wait_for(substr, timeout=15000):
            t0 = time.time()
            while time.time() - t0 < timeout / 1000:
                if substr in term():
                    return True
                time.sleep(0.1)
            return False

        def wait_ready():
            page.wait_for_function("document.getElementById('pyver').textContent.includes('completo') || document.getElementById('pyver').textContent.includes('full')", timeout=30000)

        def run_code(src):
            page.fill("#code", src)
            n = term().count("$ python")
            page.click("#run")
            page.wait_for_function(f"document.getElementById('term').innerText.split('$ python').length - 1 > {n} && !document.getElementById('stop').offsetParent", timeout=20000)
            page.wait_for_timeout(200)
            return term().split("$ python")[-1]

        def cele_open():
            try:
                page.wait_for_selector("#cele:not([hidden])", timeout=6000)
                return True
            except Exception:
                return False

        # --- First visit: the map ---
        wait_ready()
        ok(page.is_visible("#worlds") and not page.is_visible("#map") and not page.is_visible("#grid"), "starts on the world select")
        ok(page.title() == "Arcode" and "ARCODE" in page.inner_text(".logo"), "app is called Arcode")
        carts = page.query_selector_all(".cart")
        names = [c.query_selector(".cart-name").inner_text() for c in carts]
        ok(len(carts) == 10 and names[0] == "Python" and names[-1] == "Rust", f"10 language worlds, Python first, Rust last ({names})")
        # the path first (Python, then SQL, which Python opens), then the worlds to come by difficulty
        diffs = page.evaluate("LANGS.filter(l => !l.ready).map(l => l.diff)")
        ok(diffs == sorted(diffs) and names[1] == "SQL", f"Python, SQL, then the others by difficulty {names[:3]} {diffs}")
        ok(len(page.query_selector_all(".cart.ready:not(.locked)")) == 1 and len(page.query_selector_all(".cart.locked")) == 1 and len(page.query_selector_all(".cart.soon")) == 8,
           "only Python is playable at the start, SQL waits behind its lock")
        page.screenshot(path=f"{shots}/a1_worlds.png", full_page=True)
        page.click('.cart[data-world="js"]', force=True)
        ok(page.is_visible("#worlds") and "costruzione" in page.inner_text("#ws-msg"), "coming-soon world explains itself")
        page.click('.cart[data-world="python"]')
        ok(page.is_visible("#projects") and "Benvenuto nel mondo Python" in page.inner_text("#proj-title"), "the first time, the Python world opens with its welcome")
        page.screenshot(path=f"{shots}/a2_welcome.png")
        pick_project(page)
        ok(page.is_visible("#map") and "~/python" in page.inner_text(".ide-title"), "Python world opens its explorer")
        ok("Principiante" in page.inner_text("#rank") and "0 B" in page.inner_text("#rank"), "rank starts at Principiante, 0 B")
        ok(len(page.query_selector_all(".tr-folder")) == 8, "8 folders in the explorer")
        nodes = page.query_selector_all(".tr-file")
        ok(len(nodes) == 8 and "01_primo_programma.py" in nodes[0].inner_text(), f"folder 00 open with 8 files ({len(nodes)})")
        ok("cur" in nodes[0].get_attribute("class") and "lock" in nodes[1].get_attribute("class"), "only the first file is open")
        ok(len(page.query_selector_all(".readme .rm-m canvas")) == 1 and "README.md" in page.inner_text("#readme"), "README with mascot")
        page.click('.tr-folder[data-w="1"]')
        ok("01_basi/" in page.inner_text(".tr-folder.sel") and "Le basi" in page.inner_text("#readme") and len(page.query_selector_all(".tr-file")) == 20, "opening a folder shows its files and README")
        page.click('.tr-folder[data-w="1"]')
        ok(len(page.query_selector_all(".tr-file")) == 8, "clicking again closes it")
        nodes = page.query_selector_all(".tr-file")
        page.screenshot(path=f"{shots}/g1_map.png", full_page=True)
        nodes[3].click(force=True)
        ok(page.is_visible("#map"), "locked level does not open")

        # --- 01 First program: print is explained and written before anything is predicted ---
        page.click("#map-go")
        ok("Il tuo primo programma" in page.inner_text("#panel") and "print()" in page.inner_text("#panel") and "quizmode" not in page.get_attribute("#grid", "class"), "the path starts by explaining print, with the editor")
        ok(page.inner_text("#lv-say").strip() != "", "mascot greets")
        ok("cursy" in page.inner_text(".bubble .who").lower(), "world 0 guide is Cursy")
        ok(page.input_value("#code") == "", "the first program starts from an empty file")
        ok(page.inner_text("#fname") == "01_primo_programma.py" and "~/python/00_inizio/01_primo_programma.py" in page.inner_text(".crumb"), "file name in editor tab and breadcrumb")
        ok("Stampa due righe" not in page.inner_text("#panel"), "task is not in the explanation panel")
        qb = page.evaluate("document.getElementById('quest').getBoundingClientRect().bottom")
        eb = page.evaluate("document.getElementById('editor-card').getBoundingClientRect().top")
        ok(qb <= eb, "quest sits right above the editor")
        eh = page.evaluate("document.getElementById('editor-card').getBoundingClientRect().height")
        th = page.evaluate("document.getElementById('term-card').getBoundingClientRect().height")
        ok(eh > th * 1.4, f"editor bigger than terminal ({int(eh)} vs {int(th)})")
        wb = page.evaluate("document.querySelector('.work').getBoundingClientRect().bottom")
        ok(wb <= 900 + 1, f"editor and terminal fit in the window ({int(wb)})")
        box = page.query_selector("#split").bounding_box()
        page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
        page.mouse.down(); page.mouse.move(box["x"] + box["width"] / 2, box["y"] - 120, steps=6); page.mouse.up()
        th2 = page.evaluate("document.getElementById('term-card').getBoundingClientRect().height")
        ok(th2 > th + 80, f"dragging the handle makes the terminal taller ({int(th)} -> {int(th2)})")
        ok(page.evaluate("JSON.parse(localStorage.getItem('palestra-python-v3')).termH") == round(th2), "terminal height is remembered")
        page.dblclick("#split")
        page.screenshot(path=f"{shots}/w1_level_workbench.png")
        out = run_code('print("Ciao, mondo!")\nprint(123)')
        ok("istruzione precisa" in out and not cele_open(), "123 written by hand is not accepted")
        ok("a-shake" in page.get_attribute("#lv-mascot", "class"), "mascot reacts when it's not right yet")
        run_code('print("Ciao, mondo!")\nprint(100 + 23)')
        ok(cele_open() and len(page.query_selector_all("#cele .st.on")) == 3, "3 stars without help")
        ok("+160 B" in page.inner_text("#cele"), "+160 B for first pass with 3 stars")
        page.screenshot(path=f"{shots}/g2_cele.png")
        page.click("#cele-next")

        # --- 02 Predict: now print can be predicted ---
        ok(page.is_visible("#grid") and "quizmode" in page.get_attribute("#grid", "class"), "quiz level hides the editor")
        ok("Prevedi: come ragiona Python" in page.inner_text("#panel") and "editor" not in page.inner_text("#panel"), "the predict level doesn't talk about an editor it doesn't have")
        page.click('[data-q="1"]')
        ok("Non è questa" in page.inner_text("#quest"), "wrong answer explained in the quest")
        ok("# PREVEDI" in page.inner_text("#quest") and "02_prevedi_print.py" in page.inner_text("#quest"), "quest card says it's a predict level")
        page.click('[data-q="0"]')
        ok("Esatto!" in page.inner_text("#quest") and "2 + 3 senza virgolette" in page.inner_text("#quest"), "right answer shows the explanation")
        ok(page.is_hidden("#cele"), "the level waits until the explanation has been read")
        page.click("#q-next")
        ok(cele_open(), "celebration after the right answer")
        ok(page.inner_text("#cele-title") == "Livello superato!", "celebration title")
        ok(len(page.query_selector_all("#cele .st.on")) == 2, "2 stars for second try")
        ok("+128 B" in page.inner_text("#cele"), "+128 B for first pass with 2 stars")
        page.click("#cele-next")

        # --- 03 Errors: reading an error comes before the writing rules; with the solution, 1 star ---
        ok(page.input_value("#code").startswith('print("Pronti")'), "broken starter code loaded")
        out = run_code(page.input_value("#code"))
        ok("SyntaxError" in out and "Pronti" not in out and "a-shake" in page.get_attribute("#lv-mascot", "class"), "a SyntaxError stops everything before it starts, mascot says oops")
        out = run_code('print("Pronti")\nprint("Partenza")\nprint("Via")')
        ok("Richiesto" in out, "mismatch explanation still works")
        page.click("#hint"); page.click("#hint"); page.click("#sol"); page.click("#usesol")
        run_code(page.input_value("#code"))
        ok(cele_open() and len(page.query_selector_all("#cele .st.on")) == 1, "solution leaves one star")
        page.click("#cele-next")

        # --- 04 Rules: three mistakes, found one run at a time ---
        ok(page.input_value("#code").startswith('print("Ciao, sono Robo!")\nPrint('), "rules: broken starter code loaded")
        out = run_code(page.input_value("#code"))
        ok("SyntaxError" in out and "Ciao, sono Robo!" not in out, "rules: the first run stops before printing anything")
        out = run_code('print("Ciao, sono Robo!")\nPrint("Ho tre ruote")\nprint("Mi piace la musica")\nprint( "E ballo benissimo" )\nprint("Ciao ciao !")')
        ok("NameError" in out and "Ciao, sono Robo!" in out, "rules: with the syntax fixed, Python runs and stops at Print")
        out = run_code('print("Ciao, sono Robo!")\nprint("Ho tre ruote")\nprint("Mi piace la musica")\nprint( "E ballo benissimo" )\nprint("Ciao ciao !")')
        ok("Richiesto" in out and not cele_open(), "rules: the space inside the quotes gives no error, but the output is told apart")
        run_code(page.evaluate("LESSON_BY_ID.rules.it.solution"))
        ok(cele_open() and len(page.query_selector_all("#cele .st.on")) == 3, "rules level passes")
        page.click("#cele-next")

        # --- 05 Comments: hints come in steps, the solution only after them ---
        ok(not page.query_selector("#sol"), "no solution button before the hints")
        page.click("#hint")
        q = page.inner_text("#quest")
        ok("Suggerimento 1 di 2" in q and "Metti un #" not in q and "Un altro aiuto" in q, "first hint is a question")
        page.click("#hint")
        q = page.inner_text("#quest")
        ok("Suggerimento 2 di 2" in q and "Metti un #" in q and page.query_selector("#sol") is not None, "second hint is the plan, then the solution unlocks")
        page.screenshot(path=f"{shots}/g2b_hints.png")
        out = run_code('print("Questa riga resta")\n# print("Questa riga va spenta")\nprint("Anche questa resta")')
        ok("manca il commento in cima" in out, "the level explains in words what is missing")
        run_code('# Stampo due frasi\nprint("Questa riga resta")\n# print("Questa riga va spenta")\nprint("Anche questa resta")')
        ok(cele_open() and len(page.query_selector_all("#cele .st.on")) == 2, "hints cost a star")
        ok("rigiocarlo" in page.inner_text("#cele"), "replay suggestion when stars < 3")
        page.click("#cele-next")

        # --- 06 Review: four questions, one of them is "tap the line" ---
        q = page.inner_text("#quest")
        ok("# RIPASSO" in q and "Domanda 1 di 4" in q and "quizmode" in page.get_attribute("#grid", "class"), "review is a quiz with 4 questions")
        page.click('[data-q="0"]'); page.click("#q-next")
        ok("Domanda 2 di 4" in page.inner_text("#quest") and len(page.query_selector_all(".spot-ln")) == 3, "second question shows the code as lines to tap")
        page.click('.spot-ln[data-q="0"]')
        ok("Non è questa riga" in page.inner_text("#quest"), "wrong line explained")
        page.click('.spot-ln[data-q="1"]')
        ok("maiuscole e minuscole contano" in page.inner_text("#quest") and "right" in page.get_attribute('.spot-ln[data-q="1"]', "class"), "right line marked and explained")
        page.screenshot(path=f"{shots}/g2c_spot.png")
        page.click("#q-next")
        page.click('[data-q="0"]'); page.click("#q-next")
        ok("Domanda 4 di 4" in page.inner_text("#quest"), "fourth question")
        page.click('[data-q="0"]')
        ok("Completa il livello" in page.inner_text("#q-next"), "last question ends the level")
        page.click("#q-next")
        ok(cele_open() and len(page.query_selector_all("#cele .st.on")) == 2, "one mistake out of four questions: 2 stars")
        page.click("#cele-next")

        # --- 07 Build: the cover of the project ---
        ok("# COSTRUISCI" in page.inner_text("#quest") and page.query_selector("#panel pre.term-sample") is not None, "build level with a sample of the output")
        ok("copertina" in page.inner_text("#panel h2") and "Indovina il numero" in page.inner_text("#quest"), "the project starts with its cover")
        out = run_code('print("*****")\nprint("INDOVINA IL NUMERO")\nprint("Hai 5 tentativi")\nprint(2 + 3)\nprint("*****")')
        ok("→" in out and "commento" in out and not cele_open(), "missing comment explained")
        run_code('# Indovina il numero, di Lorenzo\nprint("*****")\nprint("INDOVINA IL NUMERO")\nprint("Hai 5 tentativi")\nprint(2 + 3)\nprint("*****")')
        ok(cele_open() and len(page.query_selector_all("#cele .st.on")) == 3, "the cover passes")
        page.click("#cele-next")

        # --- Boss 0 ---
        ok("papera" in page.inner_text(".bubble .who").lower() and "Boss" in page.inner_text("#panel h2"), "boss level is guided by Papera")
        out = run_code(page.input_value("#code"))
        ok("Error" in out and "Boss sconfitto" not in out, "boss starter has bugs")
        ok("Chiedi a Papera" in page.inner_text("#hint"), "boss help is asking Papera")
        page.click("#hint")
        ok("Papera, aiuto 1 di 2" in page.inner_text("#quest") and "Chiedi ancora a Papera" in page.inner_text("#hint"), "Papera answers with a question first")
        run_code('# Programma di benvenuto\nprint("Benvenuto in Arcode!")\nprint("Qui si impara giocando")\nprint(30 + 4)\nprint("Pronto!")')
        ok(cele_open() and page.inner_text("#cele-title") == "Boss sconfitto!", "boss defeated")
        ok("Prima di iniziare" in page.inner_text("#cele") and page.is_visible("#cele-save"), "world completed, Floppy suggests a backup")
        page.screenshot(path=f"{shots}/g3_boss.png")
        page.click("#cele-map")
        ok(page.is_visible("#map"), "back to the map")
        ok("★ 18/24" in page.inner_text('.tr-folder[data-w="0"]'), "folder 00 shows 18 of 24 stars (Papera's hint cost one): " + page.inner_text('.tr-folder[data-w="0"]'))
        ok("01_variabili.py" in page.inner_text(".tr-file.cur") and "Le basi" in page.inner_text("#readme"), "folder 01 opens by itself on the next file")
        rank_text = page.inner_text("#rank")
        ok("Scripter" in rank_text and "1.1 KB" in rank_text, f"folder 00 done: rank Scripter with 1152 B = 1.1 KB ({rank_text})")
        page.screenshot(path=f"{shots}/g4_map_progress.png", full_page=True)

        # --- Settings: save code, reset, restore ---
        page.click("#open-settings")
        ok(page.is_visible("#settings"), "settings open")
        page.click("#show-code")
        code_txt = page.input_value("#save-code")
        ok(code_txt.startswith("PP3:"), "save code generated")
        page.screenshot(path=f"{shots}/g5_settings.png")
        page.click("#reset-all")
        page.click("#reset-y")
        ok(page.is_visible("#worlds") and "0 B" in page.inner_text("#rank"), "start over resets bytes")
        into_python(page)
        page.click("#open-settings")
        page.fill("#paste-code", code_txt)
        page.click("#restore")
        ok("uniti" in page.inner_text("#settings"), "restore merges the progress")
        page.click("#set-close")
        ok(page.is_visible("#worlds"), "restore goes to the world select")
        into_python(page)
        ok("Scripter" in page.inner_text("#rank") and "01_variabili.py" in page.inner_text(".tr-file.cur"), "progress restored")
        page.click("#open-settings")
        page.fill("#paste-code", "PP3:nonvalido")
        page.click("#restore")
        ok("non è valido" in page.inner_text("#settings"), "bad code rejected")
        page.click('[data-set="lang"][data-v="en"]')
        page.click("#set-close")
        ok("EXPLORER" in page.inner_text("#map") and "01_basics/" in page.inner_text("#map") and "01_variables.py" in page.inner_text("#map"), "English explorer")
        page.click("#open-settings"); page.click('[data-set="lang"][data-v="it"]'); page.click("#set-close")

        # --- Accounts ---
        def acct_open():
            page.click("#acct-btn"); page.wait_for_selector("#acct:not([hidden])")
        def acct_close():
            page.click("#acct-close")
            pick_project(page)
        rank_before = page.inner_text("#rank")
        ok("Ospite" in page.inner_text("#acct-btn"), "header shows Ospite")
        acct_open()
        ok("ospite" in page.inner_text("#acct").lower(), "guest account screen")
        page.click("#go-create")
        page.fill("#a-user", "Lorenzo_1"); page.fill("#a-pass", "segreto123"); page.fill("#a-pass2", "segreto999")
        page.click("#f-create [type=submit]")
        page.wait_for_selector(".form-err")
        ok("non coincidono" in page.inner_text(".form-err"), "password mismatch explained")
        page.fill("#a-pass", "segreto123"); page.fill("#a-pass2", "segreto123")
        page.click("#f-create [type=submit]")
        page.wait_for_selector("#rc-code", timeout=10000)
        rcode = page.inner_text("#rc-code")
        ok(re.match(r"^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$", rcode) is not None and "Account creato" in page.inner_text("#acct"), f"account created with recovery code {rcode}")
        stored = page.evaluate("localStorage.getItem('arcode-accounts')")
        ok("segreto123" not in stored and rcode not in stored, "password and recovery code are not stored in clear")
        page.click("#rc-done")
        ok("lorenzo_1" in page.inner_text("#acct-btn") and page.inner_text("#rank") == rank_before, "logged in, progress moved into the account")
        acct_close()
        page.click("#do-logout") if page.is_visible("#do-logout") else None
        acct_open(); page.click("#do-logout")
        ok("Ospite" in page.inner_text("#acct-btn") and "0 B" in page.inner_text("#rank"), "logout: guest starts fresh")
        page.click('.acct-pick[data-u="lorenzo_1"]')
        page.fill("#a-pass", "sbagliata1"); page.click("#f-login [type=submit]")
        page.wait_for_selector(".form-err")
        ok("non corretti" in page.inner_text(".form-err"), "wrong password rejected")
        page.fill("#a-pass", "segreto123"); page.click("#f-login [type=submit]")
        page.wait_for_selector("#do-logout", timeout=10000)
        ok("lorenzo_1" in page.inner_text("#acct-btn") and page.inner_text("#rank") == rank_before and "Bentornato" in page.inner_text("#acct"), "login brings the progress back")
        page.click("#go-pass")
        page.fill("#a-old", "segreto123"); page.fill("#a-pass", "nuovapass1"); page.fill("#a-pass2", "nuovapass1")
        page.click("#f-pass [type=submit]")
        page.wait_for_selector(".set-msg", timeout=10000)
        ok("Password cambiata" in page.inner_text("#acct"), "password changed")
        page.click("#do-logout"); page.click("#go-login")
        page.fill("#a-user", "lorenzo_1"); page.click("#go-recover")
        page.fill("#a-code", rcode.lower()); page.fill("#a-pass", "terzapass1"); page.fill("#a-pass2", "terzapass1")
        page.click("#f-recover [type=submit]")
        page.wait_for_selector("#do-logout", timeout=10000)
        ok("lorenzo_1" in page.inner_text("#acct-btn"), "recovery code resets the password and logs in")
        acct_close()
        page.reload(); enter(page, guest=False); wait_ready()
        ok("lorenzo_1" in page.inner_text("#acct-btn") and page.inner_text("#rank") == rank_before, "still logged in after reopening the app")
        acct_open(); page.click("#go-delete")
        page.fill("#a-old", "terzapass1"); page.click("#f-delete [type=submit]")
        page.wait_for_selector("#go-create", timeout=10000)
        ok("Ospite" in page.inner_text("#acct-btn") and "lorenzo_1" not in page.evaluate("localStorage.getItem('arcode-accounts')"), "account deleted from the device")
        page.screenshot(path=f"{shots}/acct1.png")
        acct_close()

        # --- Other tabs still work ---
        page.click("#tab-lab")
        out = run_code('print("libero")')
        ok("libero" in out, "Lab runs code")
        page.click('[data-open="1"]')
        ok(page.inner_text("#fname").startswith("tabelline") and "tabelline" in page.inner_text(".side .tr-file.cur"), "example opens as a new file in the Lab")
        ok("guida" in page.inner_text("#panel").lower() and "Editor" in page.inner_text("#panel") and "terminale" not in [x.lower() for x in page.eval_on_selector_all(".side-toggle", "els => els.map(e => e.innerText)")], "Lab side bar has a Guide, no second 'Terminal'")
        page.screenshot(path=f"{shots}/b1_lab.png")
        page.click("#tut-start")
        ok("termview" in page.get_attribute("#grid", "class"), "tutorial switches to terminal only")
        page.fill("#repl-in", "2 + 3"); page.press("#repl-in", "Enter")
        ok(wait_for("[2/11]"), "terminal tutorial still works")
        page.click("#tab-lessons")
        ok(page.is_visible("#worlds"), "Mondi tab opens the world select")
        into_python(page)
        page.click("#to-worlds")
        ok(page.is_visible("#worlds"), "explorer goes back to the worlds")
        ok(not errors, "no page errors: " + "; ".join(errors[:4]))

        # --- Seeded progress: boss 1 with input(), and a rank up ---
        ids = page.evaluate("LEVELS.map(l => l.id)")
        cver = page.evaluate("COURSE_VER")
        def seed_ctx(upto, stars=2, extra=None, **kw):
            st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": cver, "current": ids.index(upto), "curId": upto,
                  "stars": {i: stars for i in ids[: ids.index(upto)]}}
            st["bytes"] = page.evaluate(f"totalBytes({json.dumps(st['stars'])})")
            st.update(extra or {})
            cx = ctx_new(b, **(kw or {"viewport": {"width": 1280, "height": 900}}))
            cx.add_init_script(f"if (!sessionStorage.getItem('seeded')) {{ localStorage.setItem('palestra-python-v3', {json.dumps(json.dumps(st))}); sessionStorage.setItem('seeded', '1'); }}")
            pg = cx.new_page()
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.goto(URL)
            enter(pg)
            pg.wait_for_function("document.getElementById('pyver').textContent.includes('completo')", timeout=30000)
            return cx, pg

        def term_of(pg):
            return pg.inner_text("#term")

        def run_in(pg, src):
            pg.fill("#code", src)
            n = term_of(pg).count("$ python")
            pg.click("#run")
            pg.wait_for_function(f"document.getElementById('term').innerText.split('$ python').length - 1 > {n} && !document.getElementById('stop').offsetParent", timeout=20000)
            pg.wait_for_timeout(200)
            return term_of(pg).split("$ python")[-1]

        def next_input(pg, last):
            pg.wait_for_function(f"(() => {{ const i = document.querySelector('.tin input'); return (i && +i.id.split('-').pop() > {last}) || !document.getElementById('stop').offsetParent; }})()", timeout=20000)
            el = pg.query_selector(".tin input")
            return int(el.get_attribute("id").split("-")[-1]) if el else None

        def answer(pg, last, text):
            pg.fill(f"#term-input-{last}", text); pg.press(f"#term-input-{last}", "Enter")
            return next_input(pg, last)

        def cele_in(pg, timeout=8000):
            try:
                pg.wait_for_selector("#cele:not([hidden])", timeout=timeout); return True
            except Exception:
                return False

        c2, p2 = seed_ctx("boss1")
        ok("Il calcolo che non torna" in p2.inner_text("#panel"), "seeded state opens boss 1")
        ok("Scripter" in p2.inner_text("#rank"), "two stars on every level so far: rank Scripter (" + p2.inner_text("#rank") + ")")
        p2.fill("#code", 'nome = input("Come ti chiami? ")\nanni = int(input("Quanti anni hai? "))\nprint("Ciao " + nome)\nprint(f"Tra 5 anni avrai {anni + 5} anni")')
        p2.click("#run")
        k = next_input(p2, 0); k = answer(p2, k, "Ada"); answer(p2, k, "20")
        ok(cele_in(p2) and "Boss sconfitto" in p2.inner_text("#cele-title"), "boss with input() passes, hidden test with other answers too")
        ok("Debugger" in p2.inner_text("#cele"), "rank up shown in celebration")
        p2.click("#cele-next")
        ok("graffa" in p2.inner_text(".bubble .who").lower(), "folder 02 guide is Graffa")
        p2.screenshot(path=f"{shots}/g6_level_graffa.png")
        c2.close()

        # --- Old saves: progress kept, drafts of the old exercises dropped ---
        old = {"lang": "it", "view": "map", "mode": "lessons", "current": 5, "stars": {"how": 3, "print": 2}, "bytes": 999,
               "code": {"it:print": "vecchio codice", "it:rules": "x"}, "codeAt": {"it:print": 1}}
        c3 = ctx_new(b, viewport={"width": 1280, "height": 900})
        c3.add_init_script(f"localStorage.setItem('palestra-python-v3', {json.dumps(json.dumps(old))})")
        p3 = c3.new_page(); p3.goto(URL); enter(p3)
        p3.wait_for_selector(".tr-folder", timeout=20000)
        mig = p3.evaluate("({ v: S.courseVer, code: Object.keys(S.code).length, cur: S.curId, bytes: S.bytes, stars: S.stars })")
        ok(mig["v"] == cver and mig["code"] == 0 and mig["cur"] == "errors" and mig["bytes"] == 288 and mig["stars"] == {"how": 3, "print": 2}, f"old save migrated: {mig}")
        c3.close()
        # a save of the previous version keeps its drafts, except those of the levels whose task changed
        v2 = {"lang": "it", "view": "map", "mode": "lessons", "courseVer": 2, "curId": "var", "stars": {i: 3 for i in ids[: ids.index("var")]},
              "code": {"it:var": "nome = 1", "it:build3": "vecchio gioco", "it:mod": "import random"}, "codeAt": {"it:var": 1, "it:build3": 1, "it:mod": 1}}
        c3 = ctx_new(b, viewport={"width": 1280, "height": 900})
        c3.add_init_script(f"localStorage.setItem('palestra-python-v3', {json.dumps(json.dumps(v2))})")
        p3 = c3.new_page(); p3.goto(URL); enter(p3)
        p3.wait_for_selector(".tr-folder", timeout=20000)
        mig = p3.evaluate("({ v: S.courseVer, code: Object.keys(S.code).sort(), cur: S.curId })")
        ok(mig["v"] == cver and mig["code"] == ["it:var"] and mig["cur"] == "var", f"version 2 save: only the drafts of changed levels dropped ({mig})")
        c3.close()

        # --- The game grows: each part starts from the code of the part before ---
        mine = '# il mio gioco\nsegreto = 7\n\nnome = input("Come ti chiami? ")\nprint(f"Ciao {nome}! Ho un numero segreto da 1 a 10.")\ntentativo = int(input("Il tuo numero? "))\ndistanza = abs(segreto - tentativo)\nprint(f"Hai scelto {tentativo}, il segreto era {segreto}.")\nprint(f"Distanza: {distanza}, punti: {10 - distanza}")'
        c8, p8 = seed_ctx("build2", extra={"project": "guess", "won": {"it:guess:build1": mine}})
        ok(p8.input_value("#code").startswith("# il mio gioco") and "il tuo gioco della parte 1" in p8.inner_text("#quest"), "part 2 starts from the player's own part 1")
        p8.screenshot(path=f"{shots}/g16_game_carry.png")
        p8.fill("#code", "x = 1")
        p8.click("#reset")
        ok(p8.input_value("#code").startswith("# il mio gioco"), "Ripristina goes back to the player's own part 1")
        sol2 = p8.evaluate("LESSON_BY_ID.build2.it.solution")
        p8.fill("#code", "# il mio gioco\n" + sol2)
        p8.click("#run")
        k = next_input(p8, 0); k = answer(p8, k, "Ada"); answer(p8, k, "12")
        ok(cele_in(p8) and "Fuori dal campo" in term_of(p8), "part 2 passes, with the verdicts")
        won2 = p8.evaluate("S.won['it:guess:build2'] || ''")
        ok(won2.startswith("# il mio gioco") and "elif" in won2, "the code that passed part 2 is kept")
        p8.click("#cele-next")
        p8.evaluate("() => { const k = LEVELS.findIndex((l) => l.id === 'build3'); LEVELS.slice(0, k).forEach((l) => { if (!S.stars[l.id]) S.stars[l.id] = 2; }); goLesson(k); }")
        ok(p8.input_value("#code").startswith("# il mio gioco") and "elif" in p8.input_value("#code") and "il tuo gioco della parte 2" in p8.inner_text("#quest"), "part 3 starts from the code that passed part 2")
        p8.screenshot(path=f"{shots}/g17_game_part3.png")
        c8.close()
        c9, p9 = seed_ctx("build3")
        ok(p9.input_value("#code").startswith("segreto = 7") and "elif tentativo == segreto" in p9.input_value("#code") and "il gioco della parte 2" in p9.inner_text("#quest"), "without the player's own code, part 3 starts from the solution of part 2")
        c9.close()

        # --- The writing rules come after reading errors: three mistakes, found one run at a time ---
        c10, p10 = seed_ctx("rules")
        p10.click("#run")
        p10.wait_for_function("!document.getElementById('stop').offsetParent && document.getElementById('term').innerText.includes('Error')", timeout=15000)
        mark = p10.query_selector("#gutter .eln")
        ok("SyntaxError" in term_of(p10) and mark is not None and mark.inner_text().strip() == "3", "rules: the first run stops at line 3, before printing anything")
        p10.fill("#code", p10.evaluate("LESSON_BY_ID.rules.it.solution"))
        p10.click("#run")
        ok(cele_in(p10), "rules: the fixed program passes")
        c10.close()

        # --- Asking again until the answer is right (while True and try) ---
        c11, p11 = seed_ctx("retry")
        p11.fill("#code", p11.evaluate("LESSON_BY_ID.retry.it.solution"))
        p11.click("#run")
        k = next_input(p11, 0); k = answer(p11, k, "tre"); k = answer(p11, k, "12"); answer(p11, k, "3")
        t11 = term_of(p11)
        ok(cele_in(p11) and "Non è un numero, riprova." in t11 and "Da 1 a 10, riprova." in t11 and "Totale: 15 euro" in t11, "retry: wrong answers are asked again, then the level passes")
        c11.close()

        # --- A level without the editor doesn't send to the editor ---
        c12, p12 = seed_ctx("how")
        tt, bub = term_of(p12), p12.inner_text(".bubble")
        ok("non si scrive codice" in tt and "Scrivi nell'editor" not in tt and "Scriv" not in bub, f"quiz level: terminal greeting and mascot invite to read ({bub.strip()!r})")
        p12.click('[data-q="1"]')
        bub = p12.inner_text(".bubble")
        ok("terminale" not in bub and "^" not in bub, f"a wrong answer gets a reading tip ({bub.strip()!r})")
        c12.close()

        # --- Examples can be edited and tried, ↺ brings the original back ---
        c13, p13 = seed_ctx("ifblock")
        ta = p13.locator(".ex-ta").first
        orig = ta.input_value()
        ta.fill(orig.replace("32", "20"))
        back = p13.locator("[data-exreset]").first
        ok("20" in p13.inner_text(".ex-hl >> nth=0") and back.is_visible(), "an edited example repaints and offers the original back")
        n = term_of(p13).count("$ python")
        p13.locator(".ex [data-ex]").first.click()
        p13.wait_for_function(f"document.getElementById('term').innerText.split('$ python').length - 1 > {n} && !document.getElementById('stop').offsetParent", timeout=15000)
        last = term_of(p13).split("$ python")[-1]
        ok("Buona giornata" in last and "Fa caldo" not in last, "▶ Prova runs the edited example (with 20 the block doesn't run)")
        back.click()
        ok(ta.input_value() == orig and not back.is_visible(), "↺ brings back the original example")
        c13.close()

        # --- The big review: one question per folder, each one says where it comes from ---
        c14, p14 = seed_ctx("ripasso6")
        q = p14.inner_text("#quest")
        ok("Domanda 1 di 7" in q and "dalla cartella 00_inizio" in q, "big review: 7 questions, the first from folder 00_inizio")
        p14.click('[data-q="0"]'); p14.click("#q-next")
        ok("dalla cartella 01_basi" in p14.inner_text("#quest"), "big review: the second question comes from folder 01_basi")
        c14.close()

        # --- Tapping the rank opens the ranks of the whole path ---
        c15, p15 = seed_ctx("build4a")
        p15.click("#rank")
        rk = p15.locator("#ranks")
        rows = p15.query_selector_all("#ranks .rk")
        cur = p15.query_selector_all("#ranks .rk.cur")
        info = p15.evaluate("({ r: RANKS[rankOf(S.bytes)].it, n: RANKS.length })")
        ok(rk.is_visible() and len(rows) == info["n"] and len(cur) == 1 and info["r"] in cur[0].inner_text() and "sei qui" in cur[0].inner_text(),
           f"the ranks screen lists every rank and marks the current one ({info['r']})")
        txt = p15.inner_text("#ranks")
        ok("al boss di 04_funzioni" in txt and "a metà di 00_inizio" in txt and "Al prossimo grado" in txt and "livelli fatti" in txt, "each rank says where on the path it comes, with the folder's progress")
        p15.screenshot(path=f"{shots}/g18_ranks.png")
        p15.keyboard.press("Escape")
        ok(not rk.is_visible() and p15.evaluate("document.activeElement.id") == "rank", "Esc closes the ranks screen and gives the focus back to the rank")
        p15.click("#rank"); p15.click("#ranks-close")
        ok(not rk.is_visible(), "Chiudi closes it too")
        c15.close()
        c16, p16 = seed_ctx("build4a", viewport={"width": 390, "height": 844})
        p16.click("#rank")
        ok(p16.is_visible("#ranks") and p16.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "on a phone the ranks screen fits the width")
        p16.screenshot(path=f"{shots}/g19_ranks_phone.png")
        c16.close()

        # --- 07_librerie: a missing library stops the program, try/except lets it go on ---
        c17, p17 = seed_ctx("pip")
        ok("07_librerie" in p17.inner_text("#panel") or "07_librerie" in p17.inner_text("body"), "the libraries section is folder 07_librerie")
        p17.click("#run")
        p17.wait_for_function("!document.getElementById('stop').offsetParent && document.getElementById('term').innerText.includes('ModuleNotFoundError')", timeout=20000)
        ok("ModuleNotFoundError" in term_of(p17), "pip: the starter stops with ModuleNotFoundError")
        p17.fill("#code", p17.evaluate("LESSON_BY_ID.pip.it.solution"))
        p17.click("#run")
        ok(cele_in(p17) and "Media: 21.5" in term_of(p17), "pip: with try/except the program goes on and the level passes")
        c17.close()

        # --- Fill in the blanks ---
        c4, p4 = seed_ctx("divmod")
        ok(p4.query_selector("#hl .t-blank") is not None and "___" in p4.inner_text("#quest"), "blanks stand out in the editor")
        p4.click("#run"); p4.wait_for_timeout(300)
        ok("Prima sostituisci tutti i ___" in term_of(p4) and p4.query_selector("#gutter .eln") is not None, "running with blanks left explains it and marks the line")
        out = run_in(p4, p4.input_value("#code").replace("___", "//", 1).replace("___", "%", 1))
        ok(cele_in(p4), "filled program passes")
        c4.close()

        # --- Hidden tests with other answers ---
        c5, p5 = seed_ctx("input")
        p5.fill("#code", 'eta = input("Quanti anni hai? ")\nprint("Tra 10 anni avrai 30 anni")')
        p5.click("#run")
        k = next_input(p5, 0); answer(p5, k, "20")
        p5.wait_for_function("!document.getElementById('stop').offsetParent && document.getElementById('term').innerText.includes('altro caso')", timeout=15000)
        ok("rispondendo 7 doveva stampare" in term_of(p5) and not cele_in(p5, 1500), "an answer written by hand is caught by a test with other input")
        p5.fill("#code", 'eta = int(input("Quanti anni hai? "))\nprint(f"Tra 10 anni avrai {eta + 10} anni")')
        p5.click("#run")
        k = next_input(p5, 0); answer(p5, k, "20")
        ok(cele_in(p5), "the real program passes")
        c5.close()

        # --- Put the lines in order ---
        c6, p6 = seed_ctx("ifblock")
        ok("quizmode" in p6.get_attribute("#grid", "class") and "# RIORDINA" in p6.inner_text("#quest"), "order level, no editor")
        pool = [x.inner_text().strip() for x in p6.query_selector_all(".ord-pool .ord-ln")]
        want = ["soldi = 8", "if soldi >= 5:", 'print("Gelato comprato!")', "soldi = soldi - 5", 'print("Ti restano", soldi, "euro")', 'print("Ciao!")']
        ok(sorted(pool) == sorted(want) and pool != want, f"six shuffled lines without indentation ({pool})")
        p6.click("#ord-run"); p6.wait_for_timeout(200)
        ok("ne mancano ancora 6" in term_of(p6), "running with lines left says so")
        def add_line(txt, ind=0):
            for el in p6.query_selector_all(".ord-pool .ord-ln"):
                if el.inner_text().strip() == txt:
                    el.click(); break
            for _ in range(ind):
                p6.click('[data-op="in"]')
        for w in want:
            add_line(w)
        n = term_of(p6).count("$ python")
        p6.click("#ord-run")
        p6.wait_for_function(f"document.getElementById('term').innerText.split('$ python').length - 1 > {n} && !document.getElementById('stop').offsetParent", timeout=20000)
        p6.wait_for_timeout(300)
        bad = p6.query_selector(".ord-prog .ord-ln.bad")
        ok("IndentationError" in term_of(p6) and bad is not None and bad.get_attribute("data-p") == "2", "no indentation: the error points at line 3")
        p6.screenshot(path=f"{shots}/g12_order_error.png")
        for i in (2, 3, 4):
            if "sel" not in (p6.get_attribute(f'.ord-prog [data-p="{i}"]', "class") or ""):
                p6.click(f'.ord-prog [data-p="{i}"]')
            p6.click('[data-op="in"]')
        p6.click(".ord-prog [data-p=\"5\"]"); p6.click('[data-op="up"]'); p6.click('[data-op="down"]')
        n = term_of(p6).count("$ python")
        p6.click("#ord-run")
        ok(cele_in(p6, 15000) and len(p6.query_selector_all("#cele .st.on")) == 3, "ordered and indented: level passed with 3 stars")
        p6.click("#cele-map"); p6.reload(); enter(p6)
        p6.wait_for_selector(".tr-folder", timeout=20000)
        p6.click(".tr-file[aria-label^='02_primo_if.py']")
        prog = [x.inner_text().strip() for x in p6.query_selector_all(".ord-prog .ord-ln code")]
        ok(prog == want and p6.get_attribute('.ord-prog [data-p="2"]', "style") == "--ind:1", "the program is saved like a draft")
        c6.close()

        # --- A game with loaded dice in its hidden tests (build 5) ---
        c7, p7 = seed_ctx("build5")
        sol = p7.evaluate("LESSON_BY_ID.build5.it.solution")
        p7.fill("#code", sol)
        p7.click("#run")
        k = next_input(p7, 0)
        k = answer(p7, k, "Ada")
        k = answer(p7, k, "facile")
        k = answer(p7, k, "trenta")
        lo, hi, guesses = 1, 10, 0
        hints = lambda: (term_of(p7).count("Troppo basso!"), term_of(p7).count("Troppo alto!"))
        while k is not None and guesses < 10:
            mid = (lo + hi) // 2
            b0, a0 = hints()
            k = answer(p7, k, str(mid)); guesses += 1
            b1, a1 = hints()
            if b1 > b0: lo = mid + 1
            elif a1 > a0: hi = mid - 1
        ok("Scrivi un numero!" in term_of(p7) and "Indovinato!" in term_of(p7), f"the game is played in the terminal ({guesses} guesses)")
        ok(cele_in(p7, 20000), "the game passes its tests with loaded dice")
        p7.evaluate("closeCele()")
        vals = set()
        for _ in range(2):
            out = run_in(p7, "import random\nprint(random.randint(1, 10**9))")
            vals.add(out.strip().split("\n")[1] if len(out.strip().split("\n")) > 1 else out)
        ok(len(vals) == 2 and "500000000" not in vals, f"after the tests the dice are fair again ({vals})")
        c7.close()

        # --- Phone ---
        m = ctx_new(b, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        state = {"lang": "it", "view": "map", "mode": "lessons", "courseVer": 2, "current": ids.index("boss1"), "curId": "boss1", "stars": {i: 2 for i in ids[: ids.index("boss1")]}, "bytes": 0}
        m.add_init_script(f"localStorage.setItem('palestra-python-v3', {json.dumps(json.dumps(state))})")
        mp = m.new_page()
        mp.goto(URL)
        enter(mp)
        mp.wait_for_selector(".tr-folder", timeout=20000)
        mp.wait_for_timeout(500)
        over = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        ok(over <= 0, f"phone map: no sideways scroll ({over})")
        mp.screenshot(path=f"{shots}/g7_phone_map.png")
        mp.click("#map-go")
        mp.wait_for_timeout(400)
        over = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        ok(over <= 0, f"phone level: no sideways scroll ({over})")
        mp.screenshot(path=f"{shots}/g8_phone_level.png")
        mp.emulate_media(color_scheme="dark")
        mp.click("#tab-lessons")
        mp.wait_for_timeout(300)
        over = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        ok(over <= 0, f"phone worlds: no sideways scroll ({over})")
        mp.screenshot(path=f"{shots}/g9_phone_dark_worlds.png")
        into_python(mp)
        mp.wait_for_timeout(300)
        mp.screenshot(path=f"{shots}/g10_phone_dark_explorer.png")
        mp.click("#tab-lab")
        mp.wait_for_timeout(300)
        over = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        ok(over <= 0, f"phone lab: no sideways scroll ({over})")
        mp.screenshot(path=f"{shots}/g11_phone_dark_lab.png", full_page=True)
        m.close()
        for lid, shot in (("ifblock", "g13_phone_order"), ("ripasso1", "g14_phone_review"), ("divmod", "g15_phone_fill")):
            cx, pg = seed_ctx(lid, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
            if lid == "ifblock":
                for el in pg.query_selector_all(".ord-pool .ord-ln")[:3]:
                    pg.query_selector(".ord-pool .ord-ln").click()
                pg.click('[data-op="in"]')
            if lid == "ripasso1":
                pg.click('[data-q="0"]')
            pg.wait_for_timeout(300)
            over = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            ok(over <= 0, f"phone {lid}: no sideways scroll ({over})")
            pg.evaluate("document.getElementById('quest').scrollIntoView()")
            pg.screenshot(path=f"{shots}/{shot}.png")
            cx.close()
        ok(not errors, "no page errors at the end: " + "; ".join(errors[:4]))
        b.close()
finally:
    srv.terminate()

print("\nGAME:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
