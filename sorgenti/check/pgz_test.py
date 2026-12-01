"""Pygame Zero in Arcode, tested with real CPython: the runner (with pgz.py inside, as build.py puts it)
runs game programs, then the test plays steps with keys, clicks and time, and reads the drawing commands."""
import sys, types, json, pathlib

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parent / "src"
REAL_OUT = sys.stdout
events = []
js = types.ModuleType("js")
js.ppEmit = lambda kind, text: events.append((kind, text))
sys.modules["js"] = js

runner = (SRC / "runner.py").read_text().replace('"__PGZ_SRC__"', json.dumps((SRC / "pgz.py").read_text())).replace('"__SQL_SRC__"', json.dumps((SRC / "sqlrun.py").read_text()))
g = {"__name__": "runner"}
exec(runner, g)
run = lambda **p: json.loads(g["_pp_run"](json.dumps(dict({"mode": "file", "filename": "gioco.py"}, **p))))
frame = lambda dt=1 / 60, ev=(): json.loads(g["_pp_frame"](json.dumps({"dt": dt, "events": list(ev)})))
fails = 0


def check(cond, msg):
    global fails
    if not cond:
        fails += 1
        print("FAIL", msg, file=REAL_OUT)


def kinds(cmds):
    return [c[0] for c in cmds]


GAME = '''import pgzrun

WIDTH = 300
HEIGHT = 200
TITLE = "Prova"

x = 100
y = 50
tasti = []

def draw():
    screen.fill((10, 20, 30))
    screen.draw.filled_rect(Rect((x, y), (20, 20)), "red")
    screen.draw.text("x = " + str(x), (5, 5), color="yellow", fontsize=30)

def update():
    global x
    if keyboard.right:
        x += 2

def on_key_down(key):
    global y
    if key == keys.DOWN:
        y += 10
    tasti.append(key.name)
    print("tasto", key)

pgzrun.go()
'''

# 1. the program runs, then the window opens with its size, title and hooks
events.clear()
r = run(src=GAME)
check(r["status"] == "game", f"game status {r}")
check(r.get("game") == {"w": 300, "h": 200, "title": "Prova", "hooks": ["draw", "on_key_down", "update"]}, f"game info {r.get('game')}")
f = frame()
check(f["status"] == "ok" and kinds(f["cmds"]) == ["fill", "rect", "text"], f"first frame {f}")
check(f["cmds"][0] == ["fill", "rgb(10,20,30)", None], f"fill {f['cmds'][0]}")
check(f["cmds"][1] == ["rect", 100, 50, 20, 20, "red", True, 0], f"rect {f['cmds'][1]}")
t = f["cmds"][2]
check(t[:5] == ["text", "x = 100", 5, 5, "topleft"] and t[5]["c"] == "yellow" and t[5]["s"] == 30, f"text {t}")
check(f["wait"] == 0, "a game with update() wants every step")

# 2. keys: held down for update(), on_key_down(key) with pygame's numbers
events.clear()
f = frame(ev=[{"t": "down", "key": "arrowright"}])
check(f["cmds"][1][1] == 102, f"keyboard.right moves x {f['cmds'][1]}")
check(f["out"] == "tasto 1073741903\n", f"key printed as pygame's number {f['out']!r}")
check(("out", "tasto 1073741903\n") in events or "".join(t for k, t in events) == "tasto 1073741903\n", f"print goes to the terminal {events}")
f = frame()
check(f["cmds"][1][1] == 104, "the key is still held")
f = frame(ev=[{"t": "up", "key": "arrowright"}, {"t": "down", "key": "arrowdown"}])
check(f["cmds"][1][1] == 104 and f["cmds"][1][2] == 60, f"released right, pressed down {f['cmds'][1]}")
f = frame(ev=[{"t": "down", "key": "a", "unicode": "a"}, {"t": "down", "key": " "}, {"t": "down", "key": "è"}])
check(g["_ns"]["tasti"] == ["RIGHT", "DOWN", "A", "SPACE", "UNKNOWN"], f"key names {g['_ns']['tasti']}")
f = frame(ev=[{"t": "blur"}])
check(f["status"] == "ok", "blur releases the keys")

# 3. the REPL sees the game's variables after the window closes
check(g["_ns"]["x"] == 104 and g["_ns"]["y"] == 60, "the program's variables stay")

# 4. errors inside a hook stop the game and point at the learner's line, without pgz's own lines
BAD = GAME.replace('screen.draw.filled_rect(Rect((x, y), (20, 20)), "red")', 'screen.draw.filled_rect(Rect((x, y), (20, 20)), "rosso")')
run(src=BAD)
f = frame()
check(f["status"] == "error" and f["name"] == "ValueError" and f["line"] == 13, f"color error line {f.get('name')} {f.get('line')}")
check("invalid color name: 'rosso'" in f["tb"] and "<pgz>" not in f["tb"], f"clean traceback {f['tb']!r}")
check('File "gioco.py", line 13, in draw' in f["tb"], f"traceback shows the line {f['tb']!r}")
check(kinds(f["cmds"]) == ["fill"], "what was drawn before the error is painted")
f = frame()
check(f["status"] == "quit", "after an error the game is over")

BAD2 = GAME.replace("        y += 10", "        y += 'dieci'")
run(src=BAD2)
frame()
f = frame(ev=[{"t": "down", "key": "arrowdown"}])
check(f["status"] == "error" and f["name"] == "TypeError" and f["line"] == 24, f"error in on_key_down {f}")

# 5. rect() wants a Rect, like Pygame Zero; positions must be numbers
run(src=GAME.replace("Rect((x, y), (20, 20))", "(x, y, 20, 20)"))
f = frame()
check(f["status"] == "error" and "requires a rect" in f["tb"] and f["line"] == 13, f"tuple instead of Rect {f.get('tb')}")
run(src=GAME.replace('(5, 5), color="yellow"', '(5, "5"), color="yellow"'))
f = frame()
check(f["status"] == "error" and f["name"] == "TypeError" and "pos must be a number" in f["tb"], f"string position {f.get('tb')}")
run(src=GAME.replace("x = 100", "x = float('nan')"))
f = frame()
check(f["status"] == "error" and f["name"] == "ValueError", f"NaN can't be drawn {f.get('tb')}")

# 6. hooks take only Pygame Zero's parameter names
run(src=GAME.replace("def on_key_down(key):", "def on_key_down(tasto):"))
r = run(src=GAME.replace("def on_key_down(key):", "def on_key_down(tasto):"))
check(r["status"] == "error" and r["name"] == "TypeError" and "on_key_down() can only take key, mod, unicode, not 'tasto'" in r["tb"], f"wrong hook parameter {r}")
r = run(src=GAME.replace("def update():", "def update(dt, extra):"))
check(r["status"] == "error" and "not 'extra'" in r["tb"], f"extra update parameter {r.get('tb')}")
r = run(src=GAME.replace("WIDTH = 300", 'WIDTH = "300"'))
check(r["status"] == "error" and "WIDTH must be a number" in r["tb"], f"WIDTH as text {r.get('tb')}")

# 7. without pgzrun.go() no window opens, and the app explains why
r = run(src=GAME.replace("pgzrun.go()\n", ""))
check(r["status"] == "ok" and r.get("hint") == "go", f"missing go() {r}")
r = run(src=GAME.replace("import pgzrun\n", "").replace("pgzrun.go()\n", ""))
check(r["status"] == "ok" and r.get("hint") == "import", f"missing import {r}")
r = run(src="def update(punti):\n    return punti + 1\nprint(update(1))")
check(r["status"] == "ok" and "hint" not in r and r["out"] == "2\n", f"not a game {r}")

# 8. update(dt), the clock, mouse, exit()
CLOCK = '''import pgzrun
WIDTH = 100
HEIGHT = 100
tempo = 0
colpi = []
mosse = []
def tick():
    colpi.append(round(tempo, 2))
def update(dt):
    global tempo
    tempo += dt
def on_mouse_down(pos, button):
    colpi.append((pos, button.name))
    if button == mouse.RIGHT:
        exit()
def on_mouse_move(pos, rel, buttons):
    mosse.append((pos, rel, sorted(b.name for b in buttons)))
clock.schedule_interval(tick, 0.5)
pgzrun.go()
'''
r = run(src=CLOCK)
check(r["status"] == "game" and r["game"]["hooks"] == ["on_mouse_down", "on_mouse_move", "update"], f"clock game {r}")
for _ in range(6):
    frame(dt=0.2)
ns = g["_ns"]
# like Pygame Zero, the clock runs before update(): at 0.5 s update() has counted 0.4 s
check(ns["colpi"] == [0.4, 0.8], f"schedule_interval every 0.5 s {ns['colpi']}")
frame(ev=[{"t": "mdown", "pos": [10.7, 20.2], "button": 1}, {"t": "move", "pos": [15, 25]}, {"t": "mup", "pos": [15, 25], "button": 1}])
check(ns["colpi"][-1] == ((10, 20), "LEFT"), f"click position and button {ns['colpi']}")
check(ns["mosse"] == [((15, 25), (5, 5), ["LEFT"])], f"move with the button held {ns['mosse']}")
f = frame(ev=[{"t": "mdown", "pos": [1, 1], "button": 3}])
check(f["status"] == "quit", f"exit() closes the window {f}")

# 9. a game without update(): draw() only when something happens, and the app may wait
STILL = '''import pgzrun
volte = 0
def draw():
    global volte
    volte += 1
    screen.clear()
def on_mouse_down(pos):
    pass
pgzrun.go()
'''
run(src=STILL)
f = frame()
check(f["wait"] == -1 and f["cmds"] == [["fill", "#000000", None]], f"still game, first frame {f}")
f = frame()
check(f["cmds"] == [] and g["_ns"]["volte"] == 1, "no draw() when nothing happened")
frame(ev=[{"t": "mdown", "pos": [0, 0], "button": 1}])
check(g["_ns"]["volte"] == 2, "draw() after a click")

# 10. input() can't wait inside a game; top-level input before the game still works
run(src=GAME.replace("    print(\"tasto\", key)", "    nome = input(\"nome? \")"))
frame()
f = frame(ev=[{"t": "down", "key": "a"}])
check(f["status"] == "error" and f["name"] == "RuntimeError" and f["line"] == 26 and "on_key_down()" in f["tb"] and "_input" not in f["tb"], f"input in a hook {f}")
r = run(src='nome = input("Come ti chiami? ")\n' + GAME, inputs=["Ada"])
check(r["status"] == "game" and g["_ns"]["nome"] == "Ada", f"input before the window {r['status']}")

# 11. the names work without the window too (hidden tests), and in pgzero.builtins
r = run(src="from pgzero.builtins import *\nr = Rect(0, 0, 10, 10)\nprint(r.colliderect(Rect(5, 5, 10, 10)), keys.A, mouse.LEFT)", mode="test", filename="test.py")
check(r["status"] == "ok" and r["out"] == "True 97 1\n", f"builtins {r}")

# 12. pgz pieces directly
pgz = sys.modules["_pp_pgz"]
R = pgz.Rect
a = R(10, 10, 20, 20)
check(a.right == 30 and a.bottom == 30 and a.center == (20, 20), "rect edges")
a.center = (50, 50)
check((a.x, a.y) == (40, 40), "rect center setter")
check(a.collidepoint(40, 40) and not a.collidepoint(60, 60), "collidepoint edges")
check(R(0, 0, 10, 10).colliderect((10, 0, 5, 5)) is False, "touching rects don't collide")
check(R(-5, 0, 10, 10).clamp(R(0, 0, 100, 100)) == R(0, 0, 10, 10), "clamp")
check(R(0, 0, 10, 10).union(R(20, 20, 5, 5)) == (0, 0, 25, 25), "union")
check(R((1, 2), (3, 4)) == R(1, 2, 3, 4) and R([1, 2, 3, 4]) == R(1, 2, 3, 4), "rect constructors")
check(pgz.color("green") == "#00ff00" and pgz.color("Dark Blue") == "darkblue" and pgz.color((1, 2, 3, 255)) == "rgba(1,2,3,1.000)", "colours")
for bad in ["rosso", (300, 0, 0), (1, 2), "#12345"]:
    try:
        pgz.color(bad)
        check(False, f"bad colour accepted {bad!r}")
    except ValueError:
        pass
c = pgz.Clock()
seen = []
c.schedule(lambda: seen.append("a"), 1)
c.schedule_unique(lambda: seen.append("b"), 0.5)
f1 = lambda: seen.append("u")
c.schedule_unique(f1, 2)
c.schedule_unique(f1, 3)
c.tick(2.5)
check(seen == ["b", "a"], f"clock order {seen}")
c.tick(1)
check(seen == ["b", "a", "u"] and c.next_in() is None, f"schedule_unique keeps one {seen}")
check(pgz.keys.A == 97 and pgz.keys.K_0 == 48 and pgz.keys.SPACE == 32 and chr(pgz.keys.Z) == "z", "pygame key numbers")
check(repr(pgz.keys.LEFT) == "<keys.LEFT: 1073741904>" and str(pgz.keys.LEFT) == "1073741904", "key repr")

# 13. text options for the painter
s = pgz.Screen(100, 100)
s.draw.text("Ciao\nmondo", center=(50, 50), fontsize=40, color=(255, 0, 0), background="black", owidth=1, ocolor="white", align="center", width=80)
s.draw.textbox("Punti", R(0, 0, 50, 20), color="gold")
check(s.cmds[0][:5] == ["text", "Ciao\nmondo", 50, 50, "center"], f"text anchor {s.cmds[0]}")
check(s.cmds[0][5] == {"c": "rgb(255,0,0)", "s": 40, "bg": "black", "al": "center", "lh": 1.0, "w": 80, "ow": 1, "oc": "white"}, f"text options {s.cmds[0][5]}")
check(s.cmds[1] == ["textbox", "Punti", 0, 0, 50, 20, {"c": "gold", "s": 24, "lh": 1.0}], f"textbox {s.cmds[1]}")
try:
    s.draw.text("x", (0, 0), colour="red")
    check(False, "unknown text option accepted")
except TypeError as e:
    check("colour" in str(e), "unknown text option named")

# 14. the screenless player for the checks (hidden tests run the program, then play it)
TG = """import pgzrun
WIDTH = 300
HEIGHT = 200
TITLE = "Prova"
x = 100
punti = 0
def draw():
    screen.fill("navy")
    screen.draw.filled_rect(Rect((x, 50), (20, 20)), "red")
    screen.draw.circle((150, 100), 10, "yellow")
    screen.draw.text("Punti: " + str(punti), (5, 5))
def update():
    global x
    if keyboard.right:
        x += 2
def on_key_down(key):
    global punti
    if key == keys.SPACE:
        punti += 1
        print("salto")
    if key == keys.ESCAPE:
        exit()
def on_mouse_down(pos):
    global x
    x = pos[0]
def tick():
    global punti
    punti += 10
clock.schedule(tick, 1)
pgzrun.go()
"""
SCRIPT = """
import pgzrun as _pz
_t = _pz._tester()
_t.step()
print(_t.size, _t.title, _t.hooks, _t.started)
print(_t.rects("red"), _t.circles(), _t.texts(), _t.background())
_t.hold("right", 10)
print(_t.var("x"))
_t.tap("space")
print(_t.var("punti"), repr(_t.printed))
_t.click((40, 60))
print(_t.var("x"), _t.rects("red"), _t.rects("blue"))
_t.wait(1)
print(_t.var("punti"), _t.text(), _t.shapes())
_t.tap(keys.ESCAPE)
print(_t.over)
"""
WANT = ["(300, 200) Prova ['draw', 'on_key_down', 'on_mouse_down', 'update'] True",
        "[(100, 50, 20, 20)] [(150, 100, 10)] ['Punti: 0'] navy",
        "120", "1 'salto\\n'", "40 [(40, 50, 20, 20)] []", "11 Punti: 11 {'rect': 1, 'circle': 1, 'text': 1}", "True"]
r = run(src=TG + SCRIPT, mode="test", filename="test.py")
check(r["status"] == "ok" and r["out"].splitlines() == WANT, f"tester in the browser's runner {r}")
# the same with plain Python, as the course checks run it on the computer
import subprocess
PRE = ("import sys as _s, importlib.util as _u\n_sp = _u.spec_from_file_location('_pp_pgz', %r)\n_m = _u.module_from_spec(_sp)\n"
       "_sp.loader.exec_module(_m)\n_s.modules['_pp_pgz'] = _m\n_m.Game(globals()).install()\n") % str(SRC / "pgz.py")
loc = subprocess.run([sys.executable, "-c", PRE + TG + SCRIPT], capture_output=True, text=True)
check(loc.returncode == 0 and loc.stdout.splitlines() == WANT, f"tester with plain Python {loc.stdout!r} {loc.stderr[-300:]!r}")
# an error in the game reaches the check with the learner's line
r = run(src=TG.replace('"red"', '"rosso"') + SCRIPT, mode="test", filename="test.py")
check(r["status"] == "error" and r["name"] == "ValueError" and r["line"] == 9, f"error while tested {r.get('name')} {r.get('line')}")
# a program without pgzrun.go() can still be checked, and says so
r = run(src=TG.replace("pgzrun.go()\n", "") + "\nimport pgzrun as _pz\n_t = _pz._tester()\nprint(_t.started)", mode="test", filename="test.py")
check(r["status"] == "ok" and r["out"] == "False\n", f"started is False without go() {r}")

print("PGZ ALL OK" if not fails else f"PGZ {fails} FAILED", file=REAL_OUT)
sys.exit(1 if fails else 0)
