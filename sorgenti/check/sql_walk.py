"""The whole SQL world walked in the real app, as a learner would: from Python's part 7 into SQL, then every level in
order. Lessons get their solution and Run (answering the questions of the ones that ask), quizzes their right answers
(running the code of each question too), and every level must give its stars and open the next one, which before was
closed. Nothing is set by hand but the editor's text."""
import subprocess, sys, os, re, json, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8794
html = open(os.path.join(HERE, "index.html")).read()
html = html.replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
URL = f"http://127.0.0.1:{PORT}/"
shots = os.path.join(HERE, "shots", "sqlwalk")
os.makedirs(shots, exist_ok=True)
PY = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().PY_LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
SQL = json.loads(subprocess.check_output(["node", "-e", """const D = require('./load.js')();
console.log(JSON.stringify(D.SQL_LEVELS.map((lv) => { const l = D.LESSON_BY_ID[lv.id];
  return { id: lv.id, quiz: l.kind === 'quiz' ? l.it.quiz.map((q) => ({ correct: q.correct, code: !!q.code, spot: !!q.spot, out: l.engine === 'py' && q.options ? q.options[q.correct] : null })) : null,
           sample: l.it.sample || l.sample || [], py: l.engine === 'py', title: l.it.title }; })))"""], cwd=HERE, text=True))
fails, done = [], []


def ok(cond, msg):
    if not cond:
        fails.append(msg)
    print(("ok   " if cond else "FAIL ") + msg, flush=True)


def term(pg):
    return pg.inner_text("#term")


with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(locale="it-IT", viewport={"width": 1280, "height": 900})
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    st = {"lang": "it", "view": "worlds", "mode": "lessons", "courseVer": 8, "project": "snake", "world": "python",
          "stars": {i: 3 for i in PY[:PY.index("build6a")]}, "scenes": {"sql": True}}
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
    py_place = pg.evaluate("S.curId")
    pg.click('.cart[data-world="sql"]')
    pg.wait_for_selector("#map-go", timeout=5000)
    pg.click("#map-go")
    pg.wait_for_selector(".dbbox", timeout=5000)
    t0 = time.time()
    for i, lv in enumerate(SQL):
        lid = lv["id"]
        at = pg.evaluate("S.curId")
        if at != lid:
            ok(False, f"{lid}: the app is at {at}")
            break
        if i + 1 < len(SQL):
            ok(not pg.evaluate(f"unlocked({i + 1})"), f"{lid}: the next level is closed before this one is done")
        if lv["quiz"]:
            for k, q in enumerate(lv["quiz"]):
                pg.click(f'#quest [data-q="{q["correct"]}"]')
                pg.wait_for_selector("#q-next", timeout=5000)
                if q["code"]:
                    before = pg.locator("#term .err").count()
                    n0 = len(term(pg))
                    pg.click("#q-run")
                    pg.wait_for_function("!running", timeout=20000)
                    new = term(pg)[n0:]
                    # a question that asks for the wrong line runs into that very error; the others run clean
                    ok((pg.locator("#term .err").count() > before) == q["spot"], f"{lid} q{k + 1}: its code " + ("stops at the error to find" if q["spot"] else "runs without errors"))
                    if q["out"] is not None:
                        ok(q["out"] in new, f"{lid} q{k + 1}: running it prints the right answer {q['out']!r}")
                pg.click("#q-next")
        else:
            pg.evaluate("s => { const c = document.getElementById('code'); c.value = s; c.dispatchEvent(new Event('input')); }", pg.evaluate("lesson().solution"))
            pg.click("#run")
            for v in lv["sample"]:
                pg.wait_for_selector("#term form.tin input", timeout=15000)
                pg.fill("#term form.tin input", v)
                pg.press("#term form.tin input", "Enter")
        try:
            pg.wait_for_selector("#cele:not([hidden])", timeout=45000)
        except Exception:
            ok(False, f"{lid}: no celebration; the terminal ends with: {term(pg)[-400:]!r}")
            pg.screenshot(path=f"{shots}/fail_{lid}.png")
            break
        stars = pg.evaluate(f"S.stars[{json.dumps(lid)}] || 0")
        ok(stars == 3, f"{lid} ({lv['title']}): passed with {stars} stars")
        done.append(lid)
        if pg.is_visible("#cele-next"):
            pg.click("#cele-next")
        else:
            ok("Hai finito il mondo SQL! Nel mondo Python ti aspetta ancora" in pg.inner_text("#cele"), "the last level says SQL is done and Python still waits")
            ok("Era l'ultimo del mondo SQL." in term(pg), "the terminal says it was the last level of the SQL world")
            pg.screenshot(path=f"{shots}/end.png")
            pg.click("#cele-other")
            pg.wait_for_selector("#map-go", timeout=5000)
            at_py = pg.evaluate("[S.world, S.curId, S.view]")
            ok(at_py == ["python", py_place, "map"], f"its button goes back to Python's map, where the learner was {at_py}")
        pg.wait_for_function("!running", timeout=5000)
    ok(len(done) == len(SQL), f"every SQL level passed: {len(done)} of {len(SQL)} in {time.time() - t0:.0f}s")
    ok(pg.evaluate("SQL_LEVELS.every((l) => S.stars[l.id] === 3)"), "the saved progress has three stars on each")
    ok(not errs, f"no page errors {errs[:3]}")
    b.close()
srv.terminate()
print("\nSQL WALK:", "ALL OK" if not fails else f"{len(fails)} problem(s)")
sys.exit(1 if fails else 0)
