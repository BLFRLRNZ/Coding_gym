"""The Python levels added by the review (blocks 4 and 5), played in the real app with the fake Pyodide: each lesson
gets its solution and must give three stars, each review its right answers (running the new questions' code too);
then a program that reads the record file but prints the variables must be stopped by the hidden test that changes
the file. The page is served to this test only (its own port, its own copy of the HTML), so it can run beside the
other suites."""
import subprocess, sys, os, re, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8798
URL = f"http://127.0.0.1:{PORT}/"
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
NEW = ["listmore", "enumzip", "continue", "ripasso3", "splitjoin", "strsearch", "tuple", "ripasso4", "dictkeys", "raisefinally",
       "fmt", "sets", "sortkey", "ripasso5", "files", "filelines"]
INFO = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')();
const ids = D.PY_LEVELS.map((l) => l.id);
console.log(JSON.stringify({ ids, quiz: Object.fromEntries(ids.filter((id) => D.LESSON_BY_ID[id].kind === 'quiz').map((id) =>
  [id, D.LESSON_BY_ID[id].it.quiz.map((q) => ({ correct: q.correct, code: !!q.code, spot: !!q.spot, out: q.options ? q.options[q.correct] : null }))])) }))"""],
    cwd=HERE, text=True))
fails = []


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok   " if cond else "FAIL ") + msg, flush=True)


with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(locale="it-IT", viewport={"width": 1280, "height": 900})
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    c.route(URL, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    others = [i for i in INFO["ids"] if i not in NEW]
    st = {"lang": "it", "view": "lessons", "mode": "lessons", "courseVer": 8, "project": "guess", "world": "python",
          "stars": {i: 3 for i in others}, "unlock": {"worlds": False, "levels": True}}
    c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(st)) + ")")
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
    term = lambda: pg.inner_text("#term")

    def open_level(lid):
        pg.evaluate("document.getElementById('cele').hidden = true")
        pg.evaluate(f"goLesson(LEVELS.findIndex((l) => l.id === {json.dumps(lid)}))")
        pg.wait_for_function(f"S.curId === {json.dumps(lid)} && S.view === 'lessons'", timeout=5000)

    for lid in NEW:
        open_level(lid)
        if lid in INFO["quiz"]:
            for k, q in enumerate(INFO["quiz"][lid]):
                pg.click(f'#quest [data-q="{q["correct"]}"]')
                pg.wait_for_selector("#q-next", timeout=5000)
                if q["code"] and not q["spot"]:
                    n0 = len(term())
                    pg.click("#q-run")
                    pg.wait_for_function("!running", timeout=20000)
                    ok(q["out"] in term()[n0:], f"{lid} q{k + 1}: running it prints {q['out']!r}")
                pg.click("#q-next")
        else:
            pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", pg.evaluate("lesson().solution"))
            pg.click("#run")
        try:
            pg.wait_for_selector("#cele:not([hidden])", timeout=45000)
        except Exception:
            ok(False, f"{lid}: no celebration; the terminal ends with: {term()[-400:]!r}")
            continue
        ok(pg.evaluate(f"S.stars[{json.dumps(lid)}] || 0") == 3, f"{lid}: passed with three stars")
        pg.wait_for_function("!running", timeout=5000)
    # the record must be read back from the file: printing the variables is caught by the hidden test
    open_level("files")
    cheat = 'nome = "Ada"\npunti = 40\n\nwith open("record.txt", "w") as f:\n    f.write(f"{nome} {punti}")\n\nwith open("record.txt", "r") as f:\n    pezzi = f.read().split()\nprint(f"Record: {nome} con {punti} punti")'
    pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", cheat)
    n0 = len(term())
    pg.click("#run")
    pg.wait_for_function("!running", timeout=45000)
    pg.wait_for_timeout(500)
    out = term()[n0:]
    ok(not pg.is_visible("#cele"), "the program that prints the variables doesn't pass")
    ok("Ugo 7" in out, f"the terminal says which hidden test failed: {out[-300:]!r}")
    ok(not errs, f"no page errors {errs[:3]}")
    b.close()
srv.terminate()
print("\nNEW PYTHON LEVELS:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
