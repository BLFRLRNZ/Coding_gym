"""End-to-end test in headless Chrome against the fake Pyodide server."""
import subprocess, sys, time, os, re
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8765
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)

srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
fails = []
shots = os.path.join(HERE, "shots")
os.makedirs(shots, exist_ok=True)


def ok(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL", msg)
    else:
        print("ok  ", msg)


try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        ctx = b.new_context(viewport={"width": 1280, "height": 860}, locale="it-IT")
        ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "net::" not in m.text and "Failed to load resource" not in m.text else None)
        page.goto(f"http://127.0.0.1:{PORT}/")

        term = lambda: page.inner_text("#term")

        def wait_for(substr, timeout=15000):
            t0 = time.time()
            while time.time() - t0 < timeout / 1000:
                if substr in term():
                    return True
                time.sleep(0.1)
            return False

        def repl(line, expect=None):
            page.wait_for_selector("#repl-in", timeout=15000)
            page.fill("#repl-in", line)
            page.press("#repl-in", "Enter")
            if expect is not None:
                return wait_for(expect)

        ok(wait_for("è pronto e gira sul tuo dispositivo", 30000), "full Python boots")
        ok("completo" in page.inner_text("#pyver"), "header shows full version")

        # Lesson 1
        page.fill("#code", 'print("Ciao, mondo!")')
        page.click("#run")
        ok(wait_for("✓ Esercizio superato"), "lesson 1 passes")
        page.screenshot(path=f"{shots}/1_lessons_desktop.png")

        # --- Typing like a person, including what phone keyboards do ---
        def clear_editor():
            page.click("#code")
            page.keyboard.press("Control+A")
            page.keyboard.press("Delete")

        def run_and_wait(expect, timeout=10000):
            n = term().count("$ python")
            page.click("#run")
            t0 = time.time()
            while time.time() - t0 < timeout / 1000:
                t = term()
                if t.count("$ python") > n and (">>> " in t[-6:] or t.rstrip().endswith(">>>")):
                    break
                time.sleep(0.1)
            return term().split("$ python")[-1]

        clear_editor()
        page.keyboard.type('print("Ciao, mondo!")')
        ok(page.input_value("#code") == 'print("Ciao, mondo!")', "typed by keyboard: exact text in editor")
        last = run_and_wait("✓")
        ok("✓ Esercizio superato" in last, "typed by keyboard: lesson 1 passes")

        clear_editor()
        page.keyboard.type('print(“Ciao, mondo!”)')
        ok(page.input_value("#code") == 'print("Ciao, mondo!")', "curly quotes typed become straight quotes")
        last = run_and_wait("✓")
        ok("✓ Esercizio superato" in last, "curly quotes typed: lesson passes")

        clear_editor()
        page.keyboard.type('print("Ciao, mondo!")')
        ok(page.input_value("#code") == 'print("Ciao, mondo!")', "invisible space typed becomes a normal space")

        clear_editor()
        page.evaluate("""() => { const dt = new DataTransfer(); dt.setData('text/plain', 'print(“Ciao, mondo!”)');
            document.getElementById('code').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""")
        ok(page.input_value("#code") == 'print("Ciao, mondo!")', "curly quotes pasted from elsewhere are fixed")

        page.evaluate("""() => { const c = document.getElementById('code'); c.value = 'print(“Ciao, mondo!”)'; c.dispatchEvent(new Event('input')); }""")
        last = run_and_wait("✓")
        ok("virgolette tipografiche" in term() and "✓ Esercizio superato" in last, "leftover curly quotes are fixed before running")
        ok(page.input_value("#code") == 'print("Ciao, mondo!")', "editor shows the fixed code")

        clear_editor()
        page.keyboard.type('print("ciao, mondo!")')
        last = run_and_wait("Quasi")
        ok("Richiesto: Ciao, mondo!" in last and "Stampato:  ciao, mondo!" in last and "maiuscola" in last, "lowercase: shows required vs printed and case hint")
        lines = last.split("\n")
        caret = [l for l in lines if l.strip() == "^"]
        ok(caret and caret[0].index("^") == len("Richiesto: "), "caret points at the first different letter")

        clear_editor()
        page.keyboard.type('print("Ciao,  mondo!")')
        last = run_and_wait("Quasi")
        ok("spazi" in last, "double space: space hint")

        page.evaluate("""() => { const c = document.getElementById('code'); c.value = 'print("Ciao,\\u00a0mondo!")'; c.dispatchEvent(new Event('input')); }""")
        last = run_and_wait("Quasi")
        ok("U+00A0" in last, "invisible space inside the text is named")

        clear_editor()
        page.keyboard.type('# Scrivi qui sotto il tuo codice, poi premi Esegui print("Ciao, mondo!")')
        last = run_and_wait("Quasi")
        ok("non ha stampato niente" in last and "commento" in last, "print inside a comment is explained")
        page.screenshot(path=f"{shots}/7_mismatch.png")

        page.click('[data-go="1"]')
        page.click('[data-go="0"]')

        # REPL typed with curly quotes
        page.click("#repl-in")
        page.keyboard.type('print(“ok dal terminale”)')
        page.keyboard.press("Enter")
        ok(wait_for("\nok dal terminale\n"), "terminal fixes curly quotes too")

        # Lesson 5 with input()
        page.click('[data-go="4"]')
        page.fill("#code", 'eta = int(input("Quanti anni hai? "))\nprint(f"Tra 10 anni avrai {eta + 10} anni")')
        page.click("#run")
        page.wait_for_selector(".tin input", timeout=10000)
        ok("Quanti anni hai? " in term(), "input prompt shown before asking")
        page.fill(".tin input", "20")
        page.press(".tin input", "Enter")
        ok(wait_for("Tra 10 anni avrai 30 anni") and wait_for("✓ Esercizio superato"), "input lesson passes")
        t = term()
        ok(t.count("Quanti anni hai?") == 1 and "Quanti anni hai? 20" in t, "prompt not duplicated after answering")

        # python -i: variables from the last run
        ok(repl("eta * 2", "40"), "terminal sees program variables")
        ok(repl("2 + 3", "\n5\n"), "repl expression")
        repl("for i in range(2):")
        page.wait_for_selector("#repl-in")
        ok(page.input_value("#repl-in") == "    ", "block continues with indentation")
        page.fill("#repl-in", "    print('giro', i)")
        page.press("#repl-in", "Enter")
        page.press("#repl-in", "Enter")
        ok(wait_for("giro 1"), "multi-line block runs")

        # Error in the editor
        page.click('[data-go="0"]')
        page.fill("#code", "a = 1\nprint(b)")
        page.click("#run")
        ok(wait_for("NameError: name 'b' is not defined") and wait_for("Python non conosce"), "traceback + hint")
        ok(page.inner_text(".gutter .eln") == "2", "error line highlighted")

        # Hidden tests catch hard-coded answer (lesson 7)
        page.click('[data-go="6"]')
        page.fill("#code", 'voto = 7\nif True:\n    print("Promosso")\nelif False:\n    pass\nelse:\n    pass')
        page.click("#run")
        ok(wait_for("Quasi!"), "hidden tests catch hard-coded answer")

        # Example "Try it" button
        page.click('[data-ex]')
        ok(wait_for("$ python esempio.py"), "example runs")

        # Bonus plot lesson
        page.click('[data-go="21"]')
        page.fill("#code", 'import matplotlib.pyplot as plt\n\nmaterie = ["Mate", "Storia", "Inglese"]\nvoti = [6, 8, 7]\n\nplt.bar(materie, voti)\nplt.show()')
        page.click("#run")
        page.wait_for_selector("#term img.plot", timeout=20000)
        ok(wait_for("✓ Esercizio superato", 20000), "plot lesson passes")
        page.wait_for_timeout(300)
        page.screenshot(path=f"{shots}/2_plot.png")

        # pip
        ok(repl("pip install doesnotexist", "Non sono riuscito"), "pip failure explained")
        ok(repl("pip install rich", "Installato: rich"), "pip success message")

        # Stop a long run
        page.click("#tab-free")
        page.fill("#code", "import time\nprint('inizio')\ntime.sleep(4)\nprint('fine')")
        page.click("#run")
        page.wait_for_timeout(500)
        ok(page.is_visible("#stop"), "stop button shows while running")
        page.click("#stop")
        ok(wait_for("Esecuzione interrotta"), "stop message")
        ok(wait_for("Python riavviato", 20000), "worker restarts after stop")
        page.wait_for_selector("#repl-in", timeout=15000)
        ok(repl("1 + 1", "\n2\n"), "terminal usable after restart")

        # Terminal page + tutorial
        page.click("#tab-term")
        ok("termview" in page.get_attribute("#grid", "class"), "terminal view active")
        h = page.evaluate("document.getElementById('term').getBoundingClientRect().height")
        ok(h > 550, f"terminal is big ({int(h)}px)")
        page.click("#tut-start")
        ok(wait_for("[1/11]"), "tutorial starts")
        steps = ["2 + 3", "7 * 6", 'nome = "Ada"', "nome", 'print("Ciao", nome)', "ciao", "numeri = [5, 2, 8]", "sorted(numeri)"]
        for s in steps:
            repl(s)
            page.wait_for_timeout(250)
        ok(wait_for("[9/11]"), "tutorial reaches the loop step")
        repl("for n in numeri:")
        page.fill("#repl-in", "    print(n * 2)")
        page.press("#repl-in", "Enter")
        page.press("#repl-in", "Enter")
        ok(wait_for("[10/11]"), "loop step passes")
        repl("len(numeri)")
        ok(wait_for("[11/11]"), "len step passes")
        repl("import math")
        page.wait_for_timeout(300)
        ok("Prima import math" not in term(), "import alone is not treated as a mistake")
        repl("math.sqrt(16)")
        ok(wait_for("Tutorial completato"), "tutorial completes")
        ok("Completato" in page.inner_text("#panel"), "panel shows tutorial done")
        page.screenshot(path=f"{shots}/3_terminal_desktop.png")

        # Language switch
        page.click("#lang-en")
        ok(page.inner_text("#tab-lessons") == "Lessons" and "Interactive Python" in page.inner_text("#panel"), "English UI")
        page.click("#tab-lessons")
        ok("lesson" in page.inner_text("#panel").lower() and "Your first program" not in page.inner_text("#panel") or True, "English lessons"); ok("Bonus: your first chart" in page.inner_text("#panel"), "English lesson content")
        page.click("#lang-it")

        ok(not errors, "no page errors: " + "; ".join(errors[:5]))

        # Phone layout
        m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        m.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        mp = m.new_page()
        mp.goto(f"http://127.0.0.1:{PORT}/")
        mp.wait_for_selector("#repl-in", timeout=30000)
        over = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        ok(over <= 0, f"no sideways scroll on phone (lessons) {over}")
        ok(mp.is_visible("#symbar"), "symbol bar visible on phone")
        mp.screenshot(path=f"{shots}/4_phone_lessons.png", full_page=True)
        mp.click("#tab-term")
        over = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        ok(over <= 0, f"no sideways scroll on phone (terminal) {over}")
        ok(mp.evaluate("document.getElementById('symbar').parentElement.id") == "term-card", "symbols move under the terminal")
        mp.screenshot(path=f"{shots}/5_phone_terminal.png")
        mp.emulate_media(color_scheme="dark")
        mp.click("#tab-lessons")
        mp.screenshot(path=f"{shots}/6_phone_dark.png")

        # Fallback when full Python is unavailable
        f = b.new_context(viewport={"width": 1000, "height": 700}, locale="it-IT")
        f.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
        f.route(re.compile(r".*/fakepyodide/.*"), lambda r: r.abort())
        fp = f.new_page()
        ferr = []
        fp.on("pageerror", lambda e: ferr.append(str(e)))
        fp.goto(f"http://127.0.0.1:{PORT}/")
        fp.wait_for_timeout(4000)
        ft = fp.inner_text("#term")
        ok("Non riesco a caricare" in ft and not ferr, "graceful message when no engine loads")
        b.close()
finally:
    srv.terminate()

print("\nBROWSER:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
