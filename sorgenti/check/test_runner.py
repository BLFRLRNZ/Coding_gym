"""Exercises the in-browser runner with real CPython, using a fake `js` module."""
import sys, types, json

REAL_OUT = sys.stdout
events = []
js = types.ModuleType("js")
js.ppEmit = lambda kind, text: events.append((kind, text))
sys.modules["js"] = js

g = {"__name__": "runner"}
exec(open(sys.argv[1]).read(), g)
run = lambda **p: json.loads(g["_pp_run"](json.dumps(p)))
fails = 0


def check(cond, msg):
    global fails
    if not cond:
        fails += 1
        print("FAIL", msg, file=REAL_OUT)


def shown():
    return "".join(t if k != "img" else "[IMG]" for k, t in events)


# 1. plain program
events.clear()
r = run(src='print("ciao")\nprint(1 + 2)', filename="lezione.py", mode="file")
check(r["status"] == "ok" and r["out"] == "ciao\n3\n", f"plain run {r}")
check(shown() == "ciao\n3\n", f"plain shown {shown()!r}")

# 2. input with re-run: transcript must look like one continuous run
src = 'import random\nn = random.randint(1, 1000)\nprint("start", n)\nnome = input("Nome? ")\nprint("Ciao", nome)\neta = int(input("Anni? "))\nprint(eta + 10, n)'
events.clear()
r1 = run(src=src, filename="p.py", mode="file", inputs=[], skip=0, seed=42)
check(r1["status"] == "need_input" and r1["prompt"] == "Nome? ", f"first need {r1}")
r2 = run(src=src, filename="p.py", mode="file", inputs=["Ada"], skip=r1["pos"], seed=42)
check(r2["status"] == "need_input" and r2["prompt"] == "Anni? ", f"second need {r2}")
r3 = run(src=src, filename="p.py", mode="file", inputs=["Ada", "20"], skip=r2["pos"], seed=42)
check(r3["status"] == "ok", f"final {r3}")
transcript = shown()
lines = transcript.split("\n")
check(lines[0].startswith("start ") and transcript.count("start") == 1, f"no duplicated output {transcript!r}")
check("Nome? Ada\nCiao Ada\nAnni? 20\n30 " in transcript, f"input transcript {transcript!r}")
check(lines[-2].endswith(lines[0].split()[1]), f"random stable across re-runs {transcript!r}")
check(r3["out"].startswith("start") and "Nome?" not in r3["out"], "out excludes prompts")
kinds = [k for k, _ in events]
check("echo" in kinds and "prompt" in kinds, "echo/prompt kinds")

# 3. python -i: variables from file available in REPL
events.clear()
r = run(src="eta", filename="<stdin>", mode="repl")
check(r["status"] == "ok" and shown() == "20\n", f"repl sees file vars {shown()!r}")
events.clear()
r = run(src="'testo'", filename="<stdin>", mode="repl")
check(shown() == "'testo'\n", f"repr echo {shown()!r}")
events.clear()
r = run(src="x = 5", filename="<stdin>", mode="repl")
check(r["status"] == "ok" and shown() == "", "assignment silent")
events.clear()
r = run(src="for i in range(3):\n    print(i)", filename="<stdin>", mode="repl")
check(shown() == "0\n1\n2\n", f"block {shown()!r}")
events.clear()
r = run(src='print("a")', filename="<stdin>", mode="repl")
check(shown() == "a\n", f"print returns None silently {shown()!r}")
events.clear()
r = run(src="x * 2\nx + 1", filename="<stdin>", mode="repl")
check(shown() == "6\n", f"multi-statement shows last expr {shown()!r}")

# 4. errors
r = run(src="a = 1\nprint(b)", filename="lezione.py", mode="file")
check(r["status"] == "error" and r["name"] == "NameError" and r["line"] == 2, f"name error {r}")
check(r["tb"].startswith("Traceback") and 'File "lezione.py", line 2' in r["tb"] and "_pp_run" not in r["tb"], f"clean traceback {r['tb']}")
check("print(b)" in r["tb"], "traceback shows source line")
r = run(src='print("x"', filename="lezione.py", mode="file")
check(r["status"] == "error" and r["name"] == "SyntaxError" and r["line"] == 1, f"syntax {r}")
r = run(src="if True:\nprint(1)", filename="lezione.py", mode="file")
check(r["name"] == "IndentationError" and r["line"] == 2, f"indent {r}")
r = run(src="def f(n):\n    return 10 / n\n\nprint(f(0))", filename="lezione.py", mode="file")
check(r["name"] == "ZeroDivisionError" and r["line"] == 2 and r["tb"].count('File "lezione.py"') == 2, f"nested {r['tb']}")
r = run(src="f(0)", filename="<stdin>", mode="repl")
check(r["name"] == "ZeroDivisionError" and 'File "<stdin>"' in r["tb"], f"repl calls file func {r['tb']}")
r = run(src="int('abc')", filename="<stdin>", mode="repl")
check(r["name"] == "ValueError", "value error")

# 5. silent tests and inputs in tests
events.clear()
r = run(src="print(2)", filename="test.py", mode="test", silent=True)
check(r["out"] == "2\n" and shown() == "", "silent run hides output")
r = run(src="x = input()", filename="test.py", mode="test", silent=True)
check(r["status"] == "need_input", "input in test needs input")

# 6. bare except swallowing the input request still asks for input
r = run(src="try:\n    v = input('? ')\nexcept:\n    v = 'x'\nprint(v)", filename="p.py", mode="file")
check(r["status"] == "need_input", f"bare except {r}")

# 7. stderr and exit
events.clear()
r = run(src="import sys\nprint('e', file=sys.stderr)\nexit()\nprint('no')", filename="p.py", mode="file")
check(r["status"] == "ok" and ("err", "e") in events and "no" not in shown(), f"stderr/exit {events}")

# 8. reset clears REPL
g["_pp_reset"]()
r = run(src="eta", filename="<stdin>", mode="repl")
check(r["name"] == "NameError", "reset")

# 9. matplotlib show -> image event
g["_pp_prep_mpl"]()
events.clear()
r = run(src="import matplotlib.pyplot as plt\nplt.bar(['a','b'], [1,2])\nplt.show()\nprint('ok')", filename="p.py", mode="file")
imgs = [t for k, t in events if k == "img"]
check(r["status"] == "ok" and r["images"] == 1 and len(imgs) == 1 and len(imgs[0]) > 1000, f"plot {r}")
# image + input re-run: the image must not be emitted twice
events.clear()
s2 = "import matplotlib.pyplot as plt\nplt.plot([1,2])\nplt.show()\nv = input('? ')\nprint(v)"
a = run(src=s2, filename="p.py", mode="file", seed=1)
b = run(src=s2, filename="p.py", mode="file", seed=1, inputs=["z"], skip=a["pos"])
check(sum(1 for k, _ in events if k == "img") == 1 and shown().endswith("? z\nz\n"), f"img not duplicated {shown()[-40:]!r}")

# 10. numpy repr
events.clear()
run(src="import numpy as np\nnp.array([1, 2]) * 2", filename="<stdin>", mode="repl")
check(shown() == "array([2, 4])\n", f"numpy {shown()!r}")

# 11. colours: the terminal says it has them, so rich writes its codes (and the app's tests read them); Python's own
#     tracebacks stay plain
events.clear()
import pip._vendor.rich as _rich
sys.modules["rich"] = _rich
r = run(src='import os\nfrom rich import print\nprint("[green]Bravo![/green]")\nprint(os.environ["COLUMNS"])', filename="c.py", mode="file")
check(r["status"] == "ok" and "\x1b[32mBravo!\x1b[0m" in r["out"] and shown() == r["out"], f"rich colours {r['out']!r}")
r = run(src="x = 1 / 0", filename="c.py", mode="file")
check(r["status"] == "error" and "\x1b" not in r.get("tb", ""), f"plain traceback {r.get('tb')!r}")
del sys.modules["rich"]

print(f"runner: {'ALL OK' if not fails else str(fails) + ' problem(s)'}", file=REAL_OUT)
