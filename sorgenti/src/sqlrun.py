"""Arcode's SQL, the second world. A .sql file runs on an SQLite database one statement at a time, and every result is
shown as a table. The checks run the learner's statements and the solution's on the lesson's database and on hidden
ones with other data, and compare what comes out. Inside the app the runner loads this file as the module _pp_sql
and sets RT; the tests on a computer load it the same way, without RT, and get text instead of tables."""
import sqlite3, json, os, re

# Set by the runner: {"emit": function(kind, text), "st": the runner's state}. Without it the results are printed
# and an error stops the program, as a Python error would.
RT = None
MAX_ROWS = 200
# The databases kept open for the sqlite> prompt, one per key (the lesson's database, in each language)
_cons = {}


def _open(*a, **k):
    # SQLite's own connect: the runner wraps sqlite3.connect to close the programs' connections, not these
    return getattr(sqlite3.connect, "__wrapped__", sqlite3.connect)(*a, **k)


class SqlError(Exception):
    def __init__(self, msg, line):
        super().__init__(f"line {line}: {msg}")
        self.msg, self.line = msg, line


def split(src):
    """The statements of a script: [(line of its first word, line where its text begins, text)]. Quotes, comments
    and the ; that closes each statement are followed by hand, so two statements on one line are two. The last one
    may lack its ;"""
    out, n = [], len(src)
    i, line, seg, seg_line, start = 0, 1, 0, 1, None
    while i < n:
        c = src[i]
        if c == "\n":
            line += 1
            i += 1
        elif c in " \t\r\f":
            i += 1
        elif src.startswith("--", i):
            j = src.find("\n", i)
            i = n if j < 0 else j
        elif src.startswith("/*", i):
            j = src.find("*/", i + 2)
            end = n if j < 0 else j + 2
            line += src.count("\n", i, end)
            i = end
        else:
            if start is None:
                start = line
            if c in "'\"`[":
                close, j = ("]" if c == "[" else c), i + 1
                while j < n:
                    if src[j] == close:
                        if close != "]" and src.startswith(close * 2, j):
                            j += 2
                            continue
                        break
                    j += 1
                line += src.count("\n", i, min(j, n))
                i = min(j + 1, n)
            elif c == ";":
                out.append((start, seg_line, src[seg:i + 1]))
                seg, seg_line, start = i + 1, line, None
                i += 1
            else:
                i += 1
    if start is not None:
        out.append((start, seg_line, src[seg:]))
    return out


def _bare(text):
    """The statement without strings, comments and what's inside brackets: to look at its own words"""
    t = re.sub(r"--[^\n]*|/\*.*?(\*/|$)|'(?:[^']|'')*'?|\"(?:[^\"]|\"\")*\"?", " ", text, flags=re.S)
    prev = None
    while prev != t:
        prev, t = t, re.sub(r"\([^()]*\)", " ", t)
    return t


def first_word(text):
    m = re.search(r"[A-Za-z]+", _bare(text))
    return m.group(0).upper() if m else ""


def err_line(e, start, seg_line, text):
    """The line of an error: where the word it names is, else where the statement starts"""
    msg = str(e)
    if "incomplete input" in msg:
        return seg_line + text.rstrip().count("\n")
    m = re.search(r'near "(.*?)": syntax error|no such (?:column|table|function): ([\w.]+)|ambiguous column name: ([\w.]+)'
                  r'|unrecognized token: "(.*?)"|table (\w+) has no column named (\w+)', msg, re.S)
    if m:
        tok = m.group(6) or next((g for g in m.groups() if g), "")
        k = text.find(tok)
        if k < 0:
            k = text.lower().find(tok.lower())
        if k >= 0 and tok.strip():
            return seg_line + text.count("\n", 0, k)
    return start


def _cell(v):
    if v is None:
        return "NULL"
    if isinstance(v, bytes):
        return "x'" + v.hex() + "'"
    if isinstance(v, float) and v == int(v) and abs(v) < 1e15:
        return f"{v:.1f}"
    return str(v)


def text_table(cols, rows, total):
    cells = [[_cell(v) for v in r] for r in rows]
    w = [max([len(c)] + [len(r[k]) for r in cells]) for k, c in enumerate(cols)]
    lines = [" | ".join(c.ljust(w[k]) for k, c in enumerate(cols)), "-+-".join("-" * x for x in w)]
    lines += [" | ".join(r[k].ljust(w[k]) for k in range(len(cols))) for r in cells]
    lines.append(f"({total} {'row' if total == 1 else 'rows'})")
    return "\n".join(x.rstrip() for x in lines)


def _json(v):
    if isinstance(v, bytes):
        return "x'" + v.hex() + "'"
    if isinstance(v, float) and v != v:
        return None
    return v


def connect(setup=None, path=None):
    """A database: a file (made from setup the first time) or a new one in memory filled by setup. Every statement
    is saved as soon as it runs, as in SQLite's own terminal."""
    if path:
        fresh = not os.path.exists(path)
        con = _open(path, isolation_level=None)
        if fresh and setup:
            con.executescript(setup)
    else:
        con = _open(":memory:", isolation_level=None)
        if setup:
            con.executescript(setup)
    return con


def _name_of(text):
    m = re.search(r"\b(?:TABLE|VIEW|INDEX|TRIGGER)\s+(?:IF\s+(?:NOT\s+)?EXISTS\s+)?[\"`\[]?(\w+)", _bare(text), re.I)
    return m.group(1) if m else ""


def exec_script(con, src):
    """Runs the statements in order and shows what each one gives. Stops at the first error: in the app it's left in
    the runner's state (message and line), in the tests it's raised."""
    for start, seg_line, text in split(src):
        try:
            cur = con.execute(text)
            if cur.description is not None:
                cols = [d[0] for d in cur.description]
                rows = cur.fetchmany(MAX_ROWS + 1)
                more = len(rows) > MAX_ROWS
                total = len(rows) + (len(cur.fetchall()) if more else 0)
                rows = rows[:MAX_ROWS]
                if RT:
                    RT["emit"]("table", json.dumps({"cols": cols, "rows": [[_json(v) for v in r] for r in rows],
                                                    "n": total, "more": more, "line": start}))
                else:
                    print(text_table(cols, rows, total))
            else:
                verb = first_word(text)
                info = {"verb": verb, "n": cur.rowcount if cur.rowcount >= 0 else None, "name": _name_of(text), "line": start}
                if RT:
                    RT["emit"]("sqlinfo", json.dumps(info))
                else:
                    print(f"-- {verb} {info['name'] or ''} {'' if info['n'] is None else info['n']}".rstrip())
        except sqlite3.Error as e:
            line = err_line(e, start, seg_line, text)
            if RT:
                RT["st"]["sqlerr"] = {"msg": str(e), "line": line}
                return False
            raise SqlError(str(e), line) from None
    return True


def finish(con):
    """A file that ends with a transaction still open (BEGIN without COMMIT): as in SQLite, its changes are lost"""
    if con.in_transaction:
        con.rollback()
        return True
    return False


def run(db, src):
    """Runs a .sql file. db: {"key": name of the database, "setup": its script, "path": a file instead}. A database in
    memory starts again from its script every time, and stays open afterwards for the sqlite> prompt."""
    path, key = db.get("path"), db.get("key")
    con = connect(db.get("setup"), path)
    try:
        if exec_script(con, src) and finish(con) and RT:
            RT["emit"]("sqlinfo", json.dumps({"verb": "OPEN", "n": None, "name": None, "line": 0}))
        finish(con)
    finally:
        if path or not key:
            con.close()
        else:
            old = _cons.pop(key, None)
            if old is not None:
                old.close()
            _cons[key] = con


def repl(db, src):
    """What's typed after sqlite>: on the same database as the statements before (a file is opened every time)"""
    path, key = db.get("path"), db.get("key") or "-"
    if path:
        con = connect(db.get("setup"), path)
        try:
            exec_script(con, src)
        finally:
            con.close()
        return
    con = _cons.get(key)
    if con is None:
        con = _cons[key] = connect(db.get("setup"))
    exec_script(con, src)


def schema(db):
    """The tables of a database, their columns and how many rows: for the Lab's side bar"""
    con = connect(db.get("setup"), db.get("path"))
    try:
        out = []
        for (name,) in con.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").fetchall():
            cols = [r[1] for r in con.execute(f'PRAGMA table_info("{name}")')]
            out.append({"name": name, "cols": cols, "n": con.execute(f'SELECT COUNT(*) FROM "{name}"').fetchone()[0]})
        print(json.dumps(out))
    finally:
        con.close()


def reset():
    for con in _cons.values():
        try:
            con.close()
        except Exception:
            pass
    _cons.clear()


def make_file(path, setup):
    """A new database file filled by setup (an old file with that name is replaced)"""
    if os.path.exists(path):
        os.remove(path)
    con = _open(path)
    con.executescript(setup)
    con.close()


def ensure_file(path, setup):
    """The file is made only if it isn't there: what was saved in it stays"""
    if not os.path.exists(path):
        make_file(path, setup)


# ---------- The checks ----------

def _nv(v):
    """A value as the checks compare it: numbers as numbers (3 is 3.0), rounded to six decimals"""
    if isinstance(v, bool):
        return float(v)
    if isinstance(v, (int, float)):
        return round(float(v), 6)
    return v


def _key(v):
    if v is None:
        return (0, 0)
    if isinstance(v, float):
        return (1, v)
    if isinstance(v, str):
        return (2, v)
    return (3, repr(v))


def _row(r):
    return tuple(_nv(v) for v in r)


def _sort(rows):
    return sorted(rows, key=lambda r: tuple(_key(v) for v in r))


def _ordered(text):
    return bool(re.search(r"\bORDER\s+BY\b", _bare(text), re.I))


def results(con, src):
    """The tables a script gives, in order; an error is raised with its line"""
    out = []
    for start, seg_line, text in split(src):
        try:
            cur = con.execute(text)
        except sqlite3.Error as e:
            raise SqlError(str(e), err_line(e, start, seg_line, text)) from None
        if cur.description is not None:
            out.append({"cols": [d[0] for d in cur.description], "rows": [_row(r) for r in cur.fetchall()],
                        "ordered": _ordered(text), "line": start})
    return out


def state(con, tables):
    """The tables named (or all of them) after the statements: columns and rows"""
    if not tables:
        return {}
    if tables == "all":
        tables = [r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]
    out = {}
    for t in tables:
        if not con.execute("SELECT 1 FROM sqlite_master WHERE type IN ('table', 'view') AND lower(name) = lower(?)", (t,)).fetchone():
            out[t] = None
            continue
        cur = con.execute(f'SELECT * FROM "{t}"')
        out[t] = {"cols": [d[0] for d in cur.description], "rows": _sort([_row(r) for r in cur.fetchall()]), "schema": _schema(con, t)}
    return out


def _affinity(t):
    """SQLite's own rule for what a declared type means: INT is INTEGER, VARCHAR is TEXT..."""
    t = (t or "").upper()
    if "INT" in t:
        return "INTEGER"
    if any(k in t for k in ("CHAR", "CLOB", "TEXT")):
        return "TEXT"
    if not t or "BLOB" in t:
        return "BLOB"
    if any(k in t for k in ("REAL", "FLOA", "DOUB")):
        return "REAL"
    return "NUMERIC"


def _schema(con, t):
    """How a table is made: for each column its type, whether it's required, its default, whether it's the key and
    whether it allows no duplicates"""
    uniq = set()
    for idx in con.execute(f'PRAGMA index_list("{t}")').fetchall():
        if idx[2]:
            cols = [r[2] for r in con.execute(f'PRAGMA index_info("{idx[1]}")').fetchall()]
            if len(cols) == 1:
                uniq.add(cols[0].lower())
    out = []
    for cid, name, typ, notnull, dflt, pk in con.execute(f'PRAGMA table_info("{t}")').fetchall():
        out.append({"name": name.lower(), "type": _affinity(typ), "notnull": bool(notnull), "default": None if dflt is None else re.sub(r"\s+", "", str(dflt)),
                    "pk": bool(pk), "unique": name.lower() in uniq and not pk})
    return out


def _plain(r):
    return [None if v is None else (int(v) if isinstance(v, float) and v == int(v) and abs(v) < 1e15 else v) for v in r]


def _rows_diff(exp, got):
    """One expected row that's missing and one row that shouldn't be there"""
    left = list(got)
    missing = None
    for r in exp:
        if r in left:
            left.remove(r)
        elif missing is None:
            missing = r
    extra = next((r for r in left), None)
    return {"missing": None if missing is None else _plain(missing), "extra": None if extra is None else _plain(extra)}


def diff_results(exp, got, opts):
    mode = opts.get("results", "all")
    if mode == "none":
        return None
    if mode == "last":
        if not got:
            return {"why": "noresult"}
        exp, got = exp[-1:], got[-1:]
    if len(exp) != len(got):
        return {"why": "results", "exp": len(exp), "got": len(got)}
    for i, (e, g) in enumerate(zip(exp, got)):
        base = {"table": i, "count": len(exp), "line": g["line"]}
        if len(e["cols"]) != len(g["cols"]):
            return dict(base, why="cols", exp=e["cols"], got=g["cols"])
        if opts.get("names") and [c.lower() for c in e["cols"]] != [c.lower() for c in g["cols"]]:
            return dict(base, why="names", exp=e["cols"], got=g["cols"])
        if len(e["rows"]) != len(g["rows"]):
            return dict(base, why="rows", exp=len(e["rows"]), got=len(g["rows"]), **_rows_diff(e["rows"], g["rows"]))
        if _sort(e["rows"]) != _sort(g["rows"]):
            return dict(base, why="values", **_rows_diff(e["rows"], g["rows"]))
        ordered = opts.get("order", e["ordered"])
        if ordered and e["rows"] != g["rows"]:
            k = next(j for j in range(len(e["rows"])) if e["rows"][j] != g["rows"][j])
            return dict(base, why="order", at=k + 1, exp=_plain(e["rows"][k]), got=_plain(g["rows"][k]))
    return None


def diff_state(exp, got, schema=False):
    for t, e in exp.items():
        g = got.get(t)
        if e is None:
            continue
        if g is None:
            return {"why": "notable", "name": t}
        if [c.lower() for c in e["cols"]] != [c.lower() for c in g["cols"]]:
            return {"why": "statecols", "name": t, "exp": e["cols"], "got": g["cols"]}
        if schema:
            for ec, gc in zip(e["schema"], g["schema"]):
                for k in ("type", "pk", "notnull", "default", "unique"):
                    if ec[k] != gc[k]:
                        return {"why": "schema", "name": t, "col": ec["name"], "rule": k, "exp": ec[k], "got": gc[k]}
        if e["rows"] != g["rows"]:
            return dict({"why": "state", "name": t, "exp": len(e["rows"]), "got": len(g["rows"])}, **_rows_diff(e["rows"], g["rows"]))
    return None


def compare(dbs, learner, solution, opts=None):
    """The learner's statements against the solution's, on every database in turn (the first is the lesson's)"""
    opts = opts or {}
    for k, setup in enumerate(dbs):
        ecn = connect(setup)
        exp = results(ecn, solution)
        finish(ecn)
        est = state(ecn, opts.get("state"))
        ecn.close()
        gcn = connect(setup)
        try:
            got = results(gcn, learner)
        except SqlError as e:
            gcn.close()
            return {"ok": False, "db": k, "why": "error", "msg": e.msg, "line": e.line}
        finish(gcn)
        gst = state(gcn, opts.get("state"))
        gcn.close()
        d = diff_results(exp, got, opts) or diff_state(est, gst, opts.get("schema"))
        if d:
            d.update(ok=False, db=k)
            return d
    return {"ok": True}


def check(dbs, learner, solution, opts=None):
    print(json.dumps(compare(dbs, learner, solution, opts)))
