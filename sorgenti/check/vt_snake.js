/* Learner variants that must pass (or fail) a level: node variant_test.js */
const { execFileSync } = require("child_process");
const D = require("./load.js")();
const { pgzPre } = require("./pgzpre.js");
/* input() answers from a list, without printing the prompt (like the app) */
const PRE = (inputs) => (inputs && inputs.length ? `import builtins as _b\n_q = ${JSON.stringify(inputs)}\n_b.input = lambda p="": _q.pop(0)\n` : "");
const py = (code, inputs) => {
  try { const raw = execFileSync("python3", ["-c", PRE(inputs) + pgzPre(code) + code], { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 20000 }); return { out: D.norm(raw), raw, err: null }; }
  catch (e) { return { out: D.norm(e.stdout || ""), raw: e.stdout || "", err: ((e.stderr || "").trim().split("\n").pop()) || "x" }; }
};
let fails = 0;
/* a game level is played with its sample answers (and the loaded dice, if it has them) */
function verdict(id, lang, src) {
  const l = D.LESSON_BY_ID[id], d = l[lang], inputs = d.sample || l.sample || [];
  const rig = l.rig ? "import random\nrandom.randint = lambda a, b: " + l.rig + "\n" : "";
  const r = py(rig + src, inputs);
  if (r.err) return { pass: false, why: "error: " + r.err };
  const ctx = { inputs, images: 0, out: r.out, src };
  if (!d.check(r.out, src, ctx)) return { pass: false, why: d.why ? d.why(r.out, src, ctx) : "check" };
  for (const tc of (d.tests ? d.tests(src) : []).filter(Boolean)) {
    const t = py(tc.code, tc.inputs);
    if (t.err || !tc.ok(t.out, t.raw)) return { pass: false, why: "test: " + tc.desc + (t.err ? " (" + t.err + ")" : "") };
  }
  return { pass: true };
}
function expect(id, lang, src, pass, label) {
  const v = verdict(id, lang, src);
  const ok = v.pass === pass;
  if (!ok) fails++;
  console.log((ok ? "ok   " : "FAIL ") + `${id}/${lang} ${label}` + (v.why ? ` -> ${v.why}` : ""));
}
/* Snake's build levels: other ways that work, and the usual slips */
D.useProject("snake");
const SN = (id) => D.LESSON_BY_ID[id].it.solution;
expect("build0", "it", SN("build0").replace('print("       S N A K E")', 'print("Snake")'), true, "snake cover: the title as a word");
expect("build0", "it", SN("build0").replace('print("#   o o o O       @    #")\n', ""), false, "snake cover: the field without the snake");
expect("build1", "it", SN("build1").replace("x = (x + destra) % larghezza", "x = x + destra\nx = x % larghezza"), true, "snake 1: % on a line of its own");
expect("build1", "it", SN("build1").replace("% larghezza", "% 9"), false, "snake 1: the wrong width for %");
expect("build2", "it", SN("build2").replace("if x < 0 or x >= larghezza or y < 0 or y >= altezza:", "if not (0 <= x < larghezza and 0 <= y < altezza):"), true, "snake 2: the field checked with not");
expect("build2", "it", SN("build2").replace("x >= larghezza", "x > larghezza").replace("y >= altezza", "y > altezza"), false, "snake 2: > instead of >= at the edges");
expect("build3", "it", SN("build3").replace("corpo.remove(corpo[0])", "del corpo[0]"), true, "snake 3: the tail taken away with del");
expect("build3", "it", SN("build3").replace('        print("Usa w, a, s o d.")\n', "        mossa = mossa\n"), false, "snake 3: a wrong letter without a message");
expect("build3", "it", SN("build3").replace("mela = mele[mangiate]", "mela = mele[0]"), false, "snake 3: always the first apple");
expect("build4a", "it", SN("build4a").replace('    if cella in corpo:\n        return "coda"\n    return ""', '    elif cella in corpo:\n        return "coda"\n    else:\n        return ""'), true, "snake 4: if, elif, else in scontro");
expect("build4a", "it", SN("build4a").replace(".strip().lower()", ".lower()"), false, "snake 4: spaces around the move not taken away");
expect("build4", "it", SN("build4").replace("    if key == keys.UP and dy != 1:", "    if key == keys.UP:").replace("    elif key == keys.LEFT and dx != 1:", "    elif key == keys.LEFT:"), false, "snake 5: going back into its own neck");
expect("build4", "it", SN("build4").replace("clock.schedule_interval(passo, 0.2)", "clock.schedule_interval(passo, 0.25)"), false, "snake 5: a step every 0.25 seconds");
expect("build4", "it", SN("build4").replace("clock.schedule_interval(passo, 0.2)", "clock.schedule_interval(passo(), 0.2)"), false, "snake 5: the step called instead of handed to the clock");
expect("build5a", "it", SN("build5a").replace("    while True:\n        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]\n        if cella not in corpo:\n            return cella",
  "    cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]\n    while cella in corpo:\n        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]\n    return cella"), true, "snake 6: while the cell is in the body");
expect("build5a", "it", SN("build5a").replace("random.randint(0, larghezza - 1)", "random.randint(0, larghezza)"), false, "snake 6: the apple can go out of the field");
expect("build5", "it", SN("build5").replace('record = {"lenta": 0, "media": 0, "veloce": 0}', "record = {nome: 0 for nome in velocita}"), true, "snake 7: the records made with a comprehension");
expect("build5", "it", SN("build5").replace("    if punti > record[livello]:\n        record[livello] = punti", "    record[livello] = punti"), false, "snake 7: the record overwritten even when lower");
expect("build6a", "it", SN("build6a").replace("        if dx != -self.dx or dy != -self.dy:", "        if [dx, dy] != [-self.dx, -self.dy]:"), true, "snake 8: the opposite direction compared as lists");
expect("build6a", "it", SN("build6a").replace("        if not cresce:\n            self.corpo.remove(self.corpo[0])", "        self.corpo.remove(self.corpo[0])"), false, "snake 8: the snake never grows");
expect("final", "it", SN("final").replace('            return Mela(cella, random.choice([ROSSA, ROSSA, DORATA]))', '            colore = random.choice([ROSSA, ROSSA, DORATA])\n            return Mela(cella, colore)'), true, "snake 9: the colour in a variable first");
expect("final", "it", SN("final").replace("        intervallo = max(0.05, intervallo - 0.01)\n        clock.unschedule(passo)\n        clock.schedule_interval(passo, intervallo)\n", "        intervallo = max(0.05, intervallo - 0.01)\n"), false, "snake 9: the interval changes but the step isn't started again with it");
expect("final", "it", SN("final").replace("            self.punti = 3", "            self.punti = 2"), false, "snake 9: a gold apple worth 2");
expect("build4", "it", SN("build4").replace('            quadretto(corpo[k], "#6fd39a")\n        else:\n            quadretto(corpo[k], "#4fb57e")', '            quadretto(corpo[k], "#6fd39a")\n        else:\n            quadretto(corpo[k], "#6fd39a")'), false, "snake 5: the body all one green, no stripes");
expect("build4", "it", SN("build4").replace("    for k in range(len(corpo)):", "    for k in range(len(corpo) - 1):"), true, "snake 5: the stripes without the head, drawn on its own anyway");
expect("build4", "it", SN("build4").replace("            if (x + y) % 2 == 1:\n", "            if (x + y) % 2 == 0:\n"), true, "snake 5: the chessboard the other way round (still 120 squares)");
expect("build4", "it", SN("build4").replace('    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")\n', ""), false, "snake 5: one eye only");
expect("build4", "it", SN("build4").replace("CELLA = 30\n", "CELLA = 20\n"), false, "snake 5: the old 20-pixel squares");
expect("build4", "it", SN("build4").replace('    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)', '    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (24, 24)), colore)'), false, "snake 5: a square apple");
expect("build7", "it", SN("build7").replace("    if key == keys.ESCAPE:\n        exit()\n", ""), false, "snake 10: no way out with Esc");
expect("build7", "en", D.LESSON_BY_ID.build7.en.solution.replace('TITLE = "Snake by Ada"\n', ""), false, "snake 10: no title");
console.log(fails ? `VARIANTS: ${fails} problem(s)` : "VARIANTS: ALL OK");
