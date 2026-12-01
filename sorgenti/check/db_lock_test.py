"""The databases a program leaves open don't block the next one: the runner (real CPython, with sqlrun.py inside as
build.py puts it) closes the connections and cursors of the last program before a new one, before a file is put back
and when Python starts again; the terminal still sees them until then."""
import json, sys, types, os, tempfile, time, pathlib

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parent / "src"
js = types.ModuleType("js")
js.ppEmit = lambda kind, text: None
sys.modules["js"] = js
REAL = sys.stdout
runner = (SRC / "runner.py").read_text().replace('"__PGZ_SRC__"', json.dumps((SRC / "pgz.py").read_text())).replace('"__SQL_SRC__"', json.dumps((SRC / "sqlrun.py").read_text()))
os.chdir(tempfile.mkdtemp(prefix="arcode-lock-"))
g = {"__name__": "runner"}
exec(compile(runner, "runner.py", "exec"), g)
import sqlite3

c = sqlite3.connect("sala_giochi.db")
c.executescript("CREATE TABLE t (x INTEGER); INSERT INTO t VALUES (1);")
c.commit()
c.close()
fails = 0


def ok(cond, msg):
    global fails
    if not cond:
        fails += 1
    REAL.write(("ok   " if cond else "FAIL ") + msg + "\n")


def run(src, mode="file", inputs=None):
    t0 = time.time()
    r = json.loads(g["_pp_run"](json.dumps({"src": src, "filename": "p.py", "mode": mode, "inputs": inputs or []})))
    return r, time.time() - t0


OPEN = 'import sqlite3\ncon = sqlite3.connect("sala_giochi.db")\n'
COUNT = OPEN + 'print(con.execute("SELECT COUNT(*) FROM t").fetchone()[0])\n'
SAVE = OPEN + 'con.execute("INSERT INTO t VALUES (5)")\ncon.commit()\nprint("saved")\n'

r, _ = run(OPEN + 'con.execute("INSERT INTO t VALUES (2)")\nprint("no commit")\n')
ok(r["status"] == "ok", "a program that forgets commit runs")
r, _ = run('print(con.execute("SELECT COUNT(*) FROM t").fetchone()[0])', mode="repl")
ok(r["out"].strip() == "2", "the terminal still sees its connection, with its change")
r, secs = run(SAVE)
ok(r["status"] == "ok" and secs < 2, f"the next program saves without waiting ({secs:.2f}s, {r.get('name')})")
r, _ = run(COUNT)
ok(r["out"].strip() == "2", "the change that wasn't committed is lost, the saved one stays")
run(OPEN + 'cur = con.execute("SELECT x FROM t")\nprint(cur.fetchone())\n')
r, secs = run(SAVE)
ok(r["status"] == "ok" and secs < 2, f"a result half read doesn't block the next program ({secs:.2f}s)")
run(OPEN + 'con.execute("INSERT INTO t VALUES (9)")\n')
g["_pp_files_put"](g["_pp_files_get"](), True)
r, secs = run(SAVE)
ok(r["status"] == "ok" and secs < 2, "putting the files back closes the open connections first")
run(OPEN + 'con.execute("DELETE FROM t")\n')
# a .sql file after a Python program that left a change pending
prog = 'import sqlite3, json, _pp_sql\n_pp_sql.run(json.loads(%s), %s)\n' % (json.dumps(json.dumps({"key": "file:sala_giochi.db", "path": "sala_giochi.db", "setup": ""})), json.dumps("INSERT INTO t VALUES (7);"))
r, secs = run(prog, mode="sql")
ok(r["status"] == "ok" and secs < 2, f"a .sql file after it isn't blocked either ({secs:.2f}s, {r.get('tb', '')[-80:]})")
r, _ = run(COUNT)
ok(r["out"].strip() == "5", f"the deletion left pending is lost, the .sql file's row is saved ({r['out'].strip()})")
r, _ = run(OPEN + 'con.execute("SELECT * FROM nessuna")\n')
ok(r["line"] == 3 and "runner" not in r["tb"] and "no such table" in r["tb"], "an error inside execute points at the program's line")
r, _ = run(OPEN + 'print(type(con).__name__, isinstance(con, sqlite3.Connection))\nwith con:\n    con.executemany("INSERT INTO t VALUES (?)", [[10], [11]])\nprint(con.execute("SELECT COUNT(*) FROM t").fetchone()[0])\n')
ok(r["out"].split() == ["Connection", "True", "7"], f"the connection behaves as SQLite's own ({r['out'].split()})")
g["_pp_reset"]()
r, secs = run(SAVE)
ok(r["status"] == "ok" and secs < 2, "after Python starts again nothing is left open")
# a new runner in the same Python (sqlite3 already wrapped by the last one): it closes the last one's databases and
# keeps track of its own
run(OPEN + 'con.execute("INSERT INTO t VALUES (12)")\n')
g = {"__name__": "runner"}
exec(compile(runner, "runner.py", "exec"), g)
r, secs = run(SAVE)
ok(r["status"] == "ok" and secs < 2, f"a runner that starts again closes the last one's databases ({secs:.2f}s)")
run(OPEN + 'con.execute("INSERT INTO t VALUES (13)")\n')
r, secs = run(SAVE)
ok(r["status"] == "ok" and secs < 2, f"and keeps track of its own ({secs:.2f}s)")
r, _ = run(COUNT)
ok(r["out"].strip() == "10", f"only the committed rows are there ({r['out'].strip()})")
print("\nDB LOCK:", "ALL OK" if not fails else f"{fails} problem(s)", file=REAL)
sys.exit(1 if fails else 0)
