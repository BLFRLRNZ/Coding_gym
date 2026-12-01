/* A game level checked the way the course checks do it, with Python on the computer: a sample level whose
   hidden tests play the game without a screen (gtcase + pgzrun._tester()). The right program passes; each
   wrong one fails on the test that describes what it gets wrong. */
const { execFileSync } = require("child_process");
const D = require("./load.js")();
const { pgzPre } = require("./pgzpre.js");
let fails = 0;
const bad = (m) => { fails++; console.log("FAIL", m); };
const py = (code) => {
  try { return { out: D.norm(execFileSync("python3", ["-c", pgzPre(code) + code], { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 15000 })), err: null }; }
  catch (e) { return { out: D.norm(e.stdout || ""), err: ((e.stderr || "").trim().split("\n").pop()) || "timeout" }; }
};

const LEVEL = {
  check: (o, c) => /pgzrun\.go\(\)/.test(c) && /def draw\(/.test(c),
  tests: (c) => [
    D.gtcase(c, "_t.step()\nprint(len(_t.rects('red')))", (o) => o === "1", "c'è un quadrato rosso"),
    D.gtcase(c, "_t.step()\nx0 = _t.rects('red')[0][0]\n_t.hold('right', 10)\nprint(_t.rects('red')[0][0] > x0)", (o) => o === "True", "tenendo premuto → il quadrato va a destra"),
    D.gtcase(c, "_t.step()\nx0 = _t.rects('red')[0][0]\n_t.hold('left', 10)\nprint(_t.rects('red')[0][0] < x0)", (o) => o === "True", "tenendo premuto ← il quadrato va a sinistra"),
    D.gtcase(D.RIG("7") + c, "_t.step()\n_t.tap('space')\nprint(_t.var('punti'))", (o) => o === "7", "Spazio aggiunge ai punti un numero a caso", { rand: true }),
    D.gtcase(c, "_t.step()\n_t.wait(2)\nprint(_t.var('secondi'))", (o) => o === "2", "ogni secondo il tempo cresce di 1")
  ]
};
const GOOD = `import pgzrun
import random

WIDTH = 300
HEIGHT = 200
x = 100
punti = 0
secondi = 0

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((x, 90), (20, 20)), "red")
    screen.draw.text(str(punti), (5, 5))

def update():
    global x
    if keyboard.left:
        x -= 3
    if keyboard.right:
        x += 3

def on_key_down(key):
    global punti
    print("tasto", key.name)
    if key == keys.SPACE:
        punti += random.randint(1, 10)

def conta():
    global secondi
    secondi += 1

clock.schedule_interval(conta, 1)
pgzrun.go()
`;
/* what the check says about a program: "pass", or the first test it fails */
function verdict(src) {
  const r = py(src);
  if (r.err) return "error: " + r.err;
  if (!LEVEL.check(r.out, src)) return "check";
  const ts = LEVEL.tests(src).filter(Boolean);
  if (!ts.every((tc) => tc.game)) return "not marked as game tests";
  for (const tc of ts) {
    const t = py(tc.code);
    if (t.err || !tc.ok(t.out)) return tc.desc + (t.err ? " (" + t.err + ")" : "");
  }
  return "pass";
}
const cases = [
  ["the right program", GOOD, "pass"],
  ["only goes right", GOOD.replace("        x -= 3", "        x += 0"), "tenendo premuto ← il quadrato va a sinistra"],
  ["doesn't move", GOOD.replace(/def update\(\):[\s\S]*?x \+= 3\n/, ""), "tenendo premuto → il quadrato va a destra"],
  ["wrong colour name", GOOD.replace('"red"', '"rosso"'), "c'è un quadrato rosso (ValueError: invalid color name: 'rosso')"],
  ["always 1 point", GOOD.replace("random.randint(1, 10)", "1"), "Spazio aggiunge ai punti un numero a caso"],
  ["the clock every 2 seconds", GOOD.replace("schedule_interval(conta, 1)", "schedule_interval(conta, 2)"), "ogni secondo il tempo cresce di 1"],
  ["no pgzrun.go()", GOOD.replace("pgzrun.go()\n", ""), "check"],
  ["the game's prints don't disturb the check", GOOD.replace('print("tasto", key.name)', 'print("tasto", key.name, "\\n7\\nTrue")'), "pass"],
  ["nor what the program prints before the game", GOOD.replace("import random\n", 'import random\nprint("Benvenuto!")\nprint(1)\n'), "pass"],
  ["a program that stops before the game", GOOD.replace("pgzrun.go()\n", "pgzrun.go()\nexit()\n"), "c'è un quadrato rosso"]
];
for (const [name, src, want] of cases) {
  const got = verdict(src);
  if (got !== want) bad(`${name}: ${JSON.stringify(got)} instead of ${JSON.stringify(want)}`);
}
/* the tests of a program that isn't there (null) are dropped, like the other hidden tests */
if (D.gtcase(null, "print(1)", () => true, "x") !== null) bad("gtcase(null) should give null");
console.log(fails ? `GAME LEVEL: ${fails} FAILED` : "GAME LEVEL: ALL OK");
process.exit(fails ? 1 : 0);
