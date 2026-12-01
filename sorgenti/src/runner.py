import sys, ast, builtins, traceback, linecache, random, json, io, os, base64, types, re

os.environ.setdefault("MPLBACKEND", "AGG")
# the terminal on the page shows colours (rich, colorama...) and is 80 columns wide, like a real one
os.environ.setdefault("FORCE_COLOR", "1")
os.environ.setdefault("COLUMNS", "80")
os.environ.setdefault("PYTHON_COLORS", "0")   # Python's own tracebacks stay plain: the app explains them
from js import ppEmit

# Pygame Zero for the games (src/pgz.py, put here by build.py): loaded the first time a program imports pgzrun
_PGZ_SRC = "__PGZ_SRC__"
_PGZ_FILE = "<pgz>"


def _pgz():
    m = sys.modules.get("_pp_pgz")
    if m is None:
        m = types.ModuleType("_pp_pgz")
        exec(compile(_PGZ_SRC, _PGZ_FILE, "exec"), m.__dict__)
        sys.modules["_pp_pgz"] = m
    return m


# SQL for the second world (src/sqlrun.py, put here by build.py): a .sql file runs as a small program that imports it
_SQL_SRC = "__SQL_SRC__"


def _sql():
    # made again for every new runner (a Python that starts again), so it reports to this one
    m = sys.modules.get("_pp_sql")
    if m is None or getattr(m, "_runner", None) is not _st:
        m = types.ModuleType("_pp_sql")
        exec(compile(_SQL_SRC, "<sql>", "exec"), m.__dict__)
        m._runner = _st
        m.RT = {"emit": _emit, "st": _st}
        sys.modules["_pp_sql"] = m
    return m


# The databases a program opens with sqlite3 stay open after it ends (the terminal still sees its variables), but
# one left halfway, with a change not committed or a result half read, would keep the file busy and the next program
# would stop with "database is locked". So they're closed before the next program, before a file is put back, and when
# Python starts again: what wasn't committed is lost, as it would be when a program ends on a computer.
_PP_DBS = []    # the connections opened by programs
_PP_CURS = []   # weak references to their cursors: one with a result half read keeps the file busy even once closed


def _pp_close_dbs():
    while _PP_CURS:
        cur = _PP_CURS.pop()()
        if cur is not None:
            try:
                cur.close()
            except Exception:
                pass
    while _PP_DBS:
        con = _PP_DBS.pop()
        try:
            con.close()
        except Exception:
            pass


def _pp_track_dbs():
    import weakref
    m = sys.modules.get("sqlite3")
    if m is None or getattr(m.connect, "_pp_owner", None) is _st:
        return
    # a runner that starts again in the same Python finds the last one's connect: its databases are closed, and
    # SQLite's own connect is wrapped again for this one
    last = getattr(m.connect, "_pp_close", None)
    if last is not None:
        last()
    real = getattr(m.connect, "__wrapped__", m.connect)

    class Connection(m.Connection):
        # every cursor is made here, so it's known (execute and the others make theirs here too, as SQLite's do)
        def cursor(self, *a, **k):
            cur = super().cursor(*a, **k)
            if len(_PP_CURS) > 500:
                _PP_CURS[:] = [r for r in _PP_CURS if r() is not None]
            _PP_CURS.append(weakref.ref(cur))
            return cur

        def execute(self, *a, **k):
            return self.cursor().execute(*a, **k)

        def executemany(self, *a, **k):
            return self.cursor().executemany(*a, **k)

        def executescript(self, *a, **k):
            return self.cursor().executescript(*a, **k)
    Connection.__module__, Connection.__qualname__ = "sqlite3", "Connection"

    def connect(*a, **k):
        if len(a) < 6 and "factory" not in k:
            k["factory"] = Connection
        con = real(*a, **k)
        _PP_DBS.append(con)
        return con
    connect.__wrapped__ = real
    connect.__doc__ = real.__doc__
    connect._pp_owner = _st
    connect._pp_close = _pp_close_dbs
    m.connect = connect


class _NeedInput(BaseException):
    pass


_st = {"skip": 0, "pos": 0, "out": [], "inputs": [], "need": None, "silent": False, "images": 0}


def _emit(kind, s):
    n = 1 if kind == "img" else len(s)
    start = _st["pos"]
    _st["pos"] = start + n
    if kind == "out":
        _st["out"].append(s)
    elif kind == "img":
        _st["images"] += 1
    if _st["silent"] or _st["pos"] <= _st["skip"]:
        return
    if kind != "img" and start < _st["skip"]:
        s = s[_st["skip"] - start:]
    ppEmit(kind, s)


class _Stream(io.TextIOBase):
    def __init__(self, kind):
        super().__init__()
        self._kind = kind

    def writable(self):
        return True

    def write(self, s):
        s = str(s)
        if s:
            _emit(self._kind, s)
        return len(s)

    def flush(self):
        pass

    def isatty(self):
        return False

    @property
    def encoding(self):
        return "utf-8"


sys.stdout = _Stream("out")
sys.stderr = _Stream("err")


def _input(prompt=""):
    prompt = str(prompt)
    if prompt:
        _emit("prompt", prompt)
    if _st["inputs"]:
        v = _st["inputs"].pop(0)
        _emit("echo", v + "\n")
        return v
    _st["need"] = prompt
    raise _NeedInput()


builtins.input = _input
_RUNNER_FILE = _input.__code__.co_filename


def _fresh_ns():
    return {"__name__": "__main__", "__builtins__": builtins}


_ns = _fresh_ns()


def _pp_show(*args, **kwargs):
    import matplotlib.pyplot as plt
    for num in plt.get_fignums():
        fig = plt.figure(num)
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=110, bbox_inches="tight")
        _emit("img", base64.b64encode(buf.getvalue()).decode("ascii"))
    plt.close("all")


def _pp_prep_mpl():
    try:
        import matplotlib
        matplotlib.use("agg")
        import matplotlib.pyplot as plt
        plt.show = _pp_show
    except Exception:
        pass


def _format_error(e, filename):
    name = type(e).__name__
    if isinstance(e, SyntaxError):
        text = "".join(traceback.format_exception_only(type(e), e))
        line = e.lineno if e.filename == filename else None
        return text, name, line
    tb = e.__traceback__
    while tb is not None and tb.tb_frame.f_code.co_filename != filename:
        tb = tb.tb_next
    if tb is None:
        tb = e.__traceback__
    te = traceback.TracebackException(type(e), e, tb)
    # Pygame Zero's lines and the runner's own don't help the learner: the traceback ends at their line
    te.stack = traceback.StackSummary.from_list([f for f in te.stack if f.filename not in (_PGZ_FILE, _RUNNER_FILE)])
    text = "".join(te.format())
    line = None
    t = tb
    while t is not None:
        if t.tb_frame.f_code.co_filename == filename:
            line = t.tb_lineno
        t = t.tb_next
    return text, name, line


# The hidden tests of the games load the dice (random.randint = ...): the module is shared between runs,
# so the original functions are put back before every program and after every test
_RANDOM_ORIG = {k: getattr(random, k) for k in ("randint", "randrange", "choice", "choices", "random", "uniform", "shuffle", "sample", "seed")}


def _restore_random():
    for k, v in _RANDOM_ORIG.items():
        setattr(random, k, v)


def _pp_reset():
    global _ns, _game
    _pp_close_dbs()
    _ns = _fresh_ns()
    _game = None
    if "_pp_sql" in sys.modules:
        sys.modules["_pp_sql"].reset()


# The database files (*.db) of the working folder: the app keeps a copy of them in the learner's progress and puts
# them back when Python starts again, so what a program saved in a database is still there the next time
_DB_NAME = re.compile(r"[\w\-. ]{1,60}\.db")


def _pp_files_get():
    out = {}
    for name in sorted(os.listdir(".")):
        if _DB_NAME.fullmatch(name) and os.path.isfile(name) and os.path.getsize(name) <= 2000000:
            with open(name, "rb") as f:
                out[name] = base64.b64encode(f.read()).decode("ascii")
    return json.dumps(out)


def _pp_files_put(payload, replace=False):
    _pp_close_dbs()
    files = json.loads(payload)
    if replace:
        for name in os.listdir("."):
            if _DB_NAME.fullmatch(name) and os.path.isfile(name) and name not in files:
                os.remove(name)
    for name, b64 in files.items():
        if _DB_NAME.fullmatch(name) and (replace or not os.path.exists(name)):
            with open(name, "wb") as f:
                f.write(base64.b64decode(b64))
    if "_pp_sql" in sys.modules:
        sys.modules["_pp_sql"].reset()
    return "ok"


def _pp_files_del(name):
    _pp_close_dbs()
    if _DB_NAME.fullmatch(name) and os.path.isfile(name):
        os.remove(name)
    return "ok"


# The game whose window is open: the program has run, and the app now asks for one step at a time (_pp_frame)
_game = None
_game_file = None


def _game_hint(ns, src, game):
    """Why a game didn't open its window: pgzrun.go() is missing at the end, or import pgzrun at the top;
    with pygame, a window was opened but there's no loop to keep it going."""
    if isinstance(game, _pgz().PyGame):
        return "pgloop" if game.window is not None else None
    if game is not None:
        return "go"
    f = ns.get("draw")
    if isinstance(f, types.FunctionType) and f.__code__.co_argcount == 0 and "screen." in src:
        return "import"
    return None


def _pp_run(payload):
    global _ns, _game, _game_file
    _game = None
    p = json.loads(payload)
    src, filename, mode = p["src"], p["filename"], p["mode"]
    _st.update(skip=int(p.get("skip") or 0), pos=0, out=[], inputs=list(p.get("inputs") or []),
               need=None, silent=bool(p.get("silent")), images=0, sqlerr=None)
    linecache.cache[filename] = (len(src), None, src.splitlines(True), filename)
    # a new program (or a .sql file): the databases the last one left open are closed first
    if mode in ("file", "sql"):
        _pp_close_dbs()
    if "sqlite3" in src or "_pp_sql" in src:
        try:
            import sqlite3
            _pp_track_dbs()
        except ImportError:
            pass
    if "_pp_sql" in src:
        _sql()
    # a program (or a hidden test) may move to another folder: the next one starts again from here
    try:
        cwd = os.getcwd()
    except OSError:
        cwd = None
    if mode != "repl":
        _restore_random()
    if p.get("seed") is not None:
        random.seed(p["seed"])
    if mode == "repl":
        ns = _ns
    else:
        ns = _fresh_ns()
        plt = sys.modules.get("matplotlib.pyplot")
        if plt is not None:
            plt.close("all")
    # import pgzrun gives the program Pygame Zero's names; pgzrun.go() opens the window after the last line
    game = None
    if mode != "repl" and re.search(r"\b(pgzrun|pgzero)\b", src):
        game = _pgz().Game(ns)
        game.install()
    elif mode != "repl" and _pgz().uses_pygame(src):
        # pygame: the program's own loop runs a frame at a time once the window is open
        game = _pgz().PyGame(ns, src)
        game.install()
    status, err, info, hint = "ok", None, None, None
    try:
        if mode == "repl":
            tree = ast.parse(src, filename, "exec")
            last = None
            if tree.body and isinstance(tree.body[-1], ast.Expr):
                last = ast.Expression(tree.body.pop().value)
            if tree.body:
                exec(compile(tree, filename, "exec"), ns)
            if last is not None:
                value = eval(compile(last, filename, "eval"), ns)
                if value is not None:
                    builtins._ = value
                    print(repr(value))
        elif isinstance(game, _pgz().PyGame):
            exec(game.compile(src, filename), ns)
        else:
            exec(compile(src, filename, "exec"), ns)
    except _NeedInput:
        status = "need_input"
    except SystemExit:
        pass
    except BaseException as e:
        status = "error"
        err = _format_error(e, filename)
    finally:
        if cwd:
            try:
                os.chdir(cwd)
            except OSError:
                pass
    if _st["need"] is not None:
        status = "need_input"
    # an SQL statement that failed: the app shows its message and the line of the .sql file
    if _st.get("sqlerr") and status == "ok":
        status = "error"
        err = ("SQLError: " + _st["sqlerr"]["msg"] + "\n", "SQLError", _st["sqlerr"]["line"])
    if mode == "file" and status == "ok":
        if game is not None and game.started:
            try:
                info = game.setup()
                status, _game, _game_file = "game", game, filename
            except Exception as e:
                status, err = "error", _format_error(e, filename)
        else:
            hint = _game_hint(ns, src, game)
    if mode == "file" and status != "need_input":
        _ns = ns
    if mode == "test":
        _restore_random()
    res = {"status": status, "out": "".join(_st["out"]), "pos": _st["pos"], "images": _st["images"]}
    if status == "need_input":
        res["prompt"] = _st["need"]
    if err:
        res["tb"], res["name"], res["line"] = err
    if info:
        res["game"] = info
    if hint:
        res["hint"] = hint
    return json.dumps(res)


def _pp_frame(payload):
    """One step of the open game: the app sends the time passed and the keys and clicks, and gets the drawing."""
    global _game
    p = json.loads(payload)
    _st.update(skip=0, pos=0, out=[], inputs=[], need=None, silent=False, images=0)
    g = _game
    if g is None:
        return json.dumps({"status": "quit", "cmds": [], "out": "", "wait": -1})
    status, err, cmds = "ok", None, []
    try:
        cmds, alive = g.step(float(p.get("dt") or 0), p.get("events") or [])
        if not alive:
            status = "quit"
    except _NeedInput as e:
        r = RuntimeError("input() can't wait for an answer while the game is running: read the keys with "
                         + ("pygame.event.get()" if isinstance(g, _pgz().PyGame) else "on_key_down()"))
        r.__traceback__ = e.__traceback__
        status, err, cmds = "error", _format_error(r, _game_file), g.screen.cmds
    except BaseException as e:
        status, err, cmds = "error", _format_error(e, _game_file), g.screen.cmds
    res = {"status": status, "cmds": cmds, "out": "".join(_st["out"]), "wait": g.wait(), "fps": getattr(g, "fps", None)}
    if err:
        res["tb"], res["name"], res["line"] = err
    if status != "ok":
        _game = None
    return json.dumps(res)
