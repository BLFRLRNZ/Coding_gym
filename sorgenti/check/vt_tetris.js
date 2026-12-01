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
D.useProject("tetris");
const TETV = (id, pairs, lang) => pairs.reduce((s, [a, b]) => {
  if (!s.includes(a)) throw new Error(`tetris ${id}: ${JSON.stringify(a)} not found`);
  return s.split(a).join(b);
}, D.LESSON_BY_ID[id][lang || "it"].solution);
const TET_VARIANTS = [
  ["build0", [['print("         TETRIS")', 'print("Tetris")']], true, "cover: the title in small letters"],
  ["build0", [['print("<! . . . . . .!>")', 'print("<!            !>")']], true, "cover: empty squares as spaces"],
  ["build0", [['print("<!============!>")\n', ""]], false, "cover: no bottom"],
  ["build0", [['print("<! .[][][] . .!>")\nprint("<! . .[] . . .!>")', 'print("<! . . . . . .!>")\nprint("<! . . . . . .!>")'], ['print("<![] . . . .[]!>")\nprint("<![][] .[][][]!>")', 'print("<! . . . . . .!>")\nprint("<! . . . . . .!>")']], false, "cover: no squares"],
  ["build0", [["<!", "|"], ["!>", "|"]], false, "cover: the well without <! and !>"],
  ["build0", [['print("         TETRIS")\n', ""]], false, "cover: no title", "en"],
  ["build1", [["colonna = colonna + passi\nriga = riga + discesa\n", ""], ["{colonna}, riga {riga}", "{colonna + passi}, riga {riga + discesa}"]], true, "1: the sums inside the f-string"],
  ["build1", [["rotazione = (rotazione + giri) % 4", "rotazione = giri % 4"]], true, "1: the rotation from the turns only"],
  ["build1", [["{abs(passi)}", "{passi}"]], false, "1: the arrows without abs"],
  ["build1", [["{giri // 4}", "{giri % 4}"]], false, "1: the full turns with %"],
  ["build1", [["rotazione = (rotazione + giri) % 4", "rotazione = (rotazione + giri) % 3"]], false, "1: the rotation with % 3"],
  ["build2", [["if colonna < 0 or colonna > 4 or riga < 0 or riga > 6:", "if not (0 <= colonna <= 4 and 0 <= riga <= 6):"]], true, "2: the well checked with not"],
  ["build2", [['            colonna -= 1\n            print(f"Va a sinistra, nella colonna {colonna}.")', '            print(f"Va a sinistra, nella colonna {colonna - 1}.")']], true, "2: the new column worked out in the f-string"],
  ["build2", [["    if riga == 6:", "    if riga == 7:"]], false, "2: the bottom one row too low"],
  ["build2", [["        if colonna == 4:", "        if colonna == 5:"]], false, "2: the right edge one column too far"],
  ["build2", [['    if riga == 6:\n        print("Tocca il fondo: si ferma qui.")\n    else:\n        print(f"Scende nella riga {riga + 1}.")', 'if riga == 6:\n    print("Tocca il fondo: si ferma qui.")\nelse:\n    print(f"Scende nella riga {riga + 1}.")']], false, "2: the fall even out of the well"],
  ["build3", [["        riga += 1", "        riga = riga + 1"]], true, "3: riga = riga + 1"],
  ["build3", [["            if [c - colonna, r - riga] in pezzo or pozzo[r][c] == 1:", "            if pozzo[r][c] == 1 or [c - colonna, r - riga] in pezzo:"]], true, "3: the two checks of a square the other way round"],
  ["build3", [["                for k in range(r, 0, -1):\n                    pozzo[k] = pozzo[k - 1]\n                pozzo[0] = [0, 0, 0, 0, 0, 0]", "                pozzo[r] = [0, 0, 0, 0, 0, 0]"]], false, "3: the full row emptied, the rows above don't come down"],
  ["build3", [["        if c < 0 or c >= larghezza or pozzo[riga + q[1]][c] == 1:", "        if pozzo[riga + q[1]][c] == 1:"]], false, "3: the piece goes through the edges"],
  ["build3", [['\n        for q in pezzo:\n            if pozzo[q[1]][colonna + q[0]] == 1:\n                fine = "Il pozzo è pieno: partita finita."', ""]], false, "3: the game never ends"],
  ["build3", [["        n = (n + 1) % len(pezzi)", "        n = 0"]], false, "3: always the bar"],
  ["build4a", [["    for q in pezzo:\n        c = colonna + q[0]\n        r = riga + q[1]\n        if c < 0 or c >= 6 or r >= 8 or pozzo[r][c] == 1:\n            return False\n    return True", "    ok = True\n    for q in pezzo:\n        c = colonna + q[0]\n        r = riga + q[1]\n        if c < 0 or c >= 6 or r >= 8 or pozzo[r][c] == 1:\n            ok = False\n    return ok"]], true, "4: entra with a variable"],
  ["build4a", [["    alto = 0\n    for q in pezzo:\n        if q[1] >= alto:\n            alto = q[1] + 1", "    ys = []\n    for q in pezzo:\n        ys.append(q[1])\n    alto = max(ys) + 1"]], true, "4: alto with max"],
  ["build4a", [["        girato.append([alto - 1 - q[1], q[0]])", "        girato.append([q[1], q[0]])"]], false, "4: ruota mirrors the piece instead of turning it"],
  ["build4a", [['    elif mossa == "w" and entra(pozzo, ruota(pezzo), colonna, riga):', '    elif mossa == "w":']], false, "4: the piece turns even when it doesn't fit"],
  ["build4a", [["    return tolte", "    return 0"]], false, "4: togli_righe doesn't say how many rows it took away"],
  ["build4a", [["        if c < 0 or c >= 6 or r >= 8 or pozzo[r][c] == 1:", "        if c < 0 or c >= 6 or pozzo[r][c] == 1:"]], false, "4: entra without the bottom"],
  ["build4", [['"#4dd0e1"', '"#4DD0E1"'], ['"#150f24"', '"#150F24"']], true, "5: the colours in capitals"],
  ["build4", [["    for q in pezzo:\n        quadretto(colonna + q[0], riga + q[1], COLORI[tipo])", "    for q in pezzo:\n        screen.draw.filled_rect(Rect((196 + (colonna + q[0]) * 21, 13 + (riga + q[1]) * 21), (18, 18)), COLORI[tipo])"]], true, "5: the falling piece drawn without quadretto"],
  ["build4", [["clock.schedule_interval(scendi, 0.5)", "clock.schedule_interval(scendi, 1)"]], false, "5: a row every second"],
  ["build4", [["(18, 18)", "(19, 19)"]], false, "5: squares 19 wide"],
  ["build4", [["    tipo = (tipo + 1) % 7", "    tipo = 0"]], false, "5: always the bar"],
  ["build4", [['        if "" not in pozzo[r]:', "        if len(pozzo[r]) == 0:"]], false, "5: the full rows never go"],
  ["build4", [['    if stato != "gioco":\n        return\n', ""]], false, "5: the game goes on after the end"],
  ["build4", [["    elif key == keys.UP and entra(pozzo, ruota(pezzo), colonna, riga):", "    elif key == keys.UP:"]], false, "5: the piece turns even when it doesn't fit"],
  ["build5a", [["        while entra(pozzo, pezzo, colonna, riga + 1):\n            riga += 1\n        scendi()", "        while entra(pozzo, pezzo, colonna, riga + 1):\n            scendi()\n        scendi()"]], true, "6: the drop with scendi"],
  ["build5a", [["    tipo = prossimo\n    prossimo = random.randint(0, 6)", "    tipo = random.randint(0, 6)\n    prossimo = random.randint(0, 6)"]], false, "6: the falling piece isn't the one shown"],
  ["build5a", [["            riga += 1\n        scendi()\n", "            riga += 1\n"]], false, "6: Space doesn't lock the piece"],
  ["build5a", [["        quadretto(13 + q[0], 2 + q[1], COLORI[prossimo])", "        quadretto(12 + q[0], 2 + q[1], COLORI[prossimo])"]], false, "6: the next piece out of its box"],
  ["build5", [["            punti += PUNTI[tolte]", "            punti = punti + PUNTI[tolte]"]], true, "7: punti = punti + ..."],
  ["build5", [["        righe += tolte\n        if tolte > 0:\n            punti += PUNTI[tolte]", "        righe += tolte\n        punti += PUNTI.get(tolte, 0)"]], true, "7: the points with get"],
  ["build5", [["            punti += PUNTI[tolte]", "            punti += 40 * tolte"]], false, "7: every row 40 points"],
  ["build5", [["    global pozzo, prossimo, righe, punti, stato\n", "    global pozzo, prossimo, righe, punti, stato, record\n"], ["    righe = 0\n    punti = 0\n", "    righe = 0\n    punti = 0\n    record = 0\n"]], false, "7: the record back to 0 at every game"],
  ["build5", [["PUNTI = {1: 40, 2: 100, 3: 300, 4: 1200}", "PUNTI = {1: 100, 2: 200, 3: 300, 4: 400}"]], false, "7: the wrong points"],
  ["build6a", [["        if self.entra(self.quadretti, self.colonna + dc, self.riga + dr):\n            self.colonna += dc\n            self.riga += dr\n            return True\n        return False", "        if not self.entra(self.quadretti, self.colonna + dc, self.riga + dr):\n            return False\n        self.colonna += dc\n        self.riga += dr\n        return True"]], true, "8: muovi with not"],
  ["build6a", [["        if self.entra(self.quadretti, self.colonna + dc, self.riga + dr):\n            self.colonna += dc\n            self.riga += dr\n            return True\n        return False", "        self.colonna += dc\n        self.riga += dr\n        return True"]], false, "8: muovi without the check"],
  ["build6a", [["        while self.entra(self.quadretti, self.colonna, self.riga + 1):", "        while self.entra(self.quadretti, self.colonna, self.riga + 2):"]], false, "8: cadi stops a row too early"],
  ["build6a", [["        self.colonna = 3", "        self.colonna = 4"]], false, "8: the piece starts in column 4"],
  ["final", [["max(0.1, 0.55 - 0.05 * livello)", "max(0.1, 0.5 - 0.05 * (livello - 1))"]], true, "9: the interval written another way"],
  ["final", [["            clock.schedule(dopo_il_lampo, 0.3)", "            dopo_il_lampo()"]], false, "9: no flash"],
  ["final", [["        clock.unschedule(scendi)\n        clock.schedule_interval(scendi, max(0.1, 0.55 - 0.05 * livello))\n", ""]], false, "9: the pieces never fall faster"],
  ["final", [["    punti += PUNTI[tolte] * livello", "    punti += PUNTI[tolte]"]], false, "9: the points don't grow with the level"],
  ["final", [["    clock.unschedule(scendi)\n    clock.schedule_interval(scendi, 0.5)\n    nuovo_pezzo()", "    nuovo_pezzo()"], ["nuova_partita()\npgzrun.go()", "nuova_partita()\nclock.schedule_interval(scendi, 0.5)\npgzrun.go()"]], false, "9: a new game keeps the old speed"],
  ["build7", [["    if key == keys.ESCAPE:\n        exit()\n", ""]], false, "10: no way out with Esc"],
  ["build7", [["    if stato != \"gioco\" or len(lampo) > 0 or pausa:", "    if stato != \"gioco\" or len(lampo) > 0:"]], false, "10: the piece falls in the pause"],
  ["build7", [["    if pausa:\n        return\n", ""]], false, "10: the keys work in the pause"],
  ["build7", [['    screen.draw.text("Su: gira", (24, 278), fontsize=20, color="#dbe3f1")\n', ""]], false, "10: a key not written"],
  ["build7", [['TITLE = "Tetris by Ada"\n', ""]], false, "10: no title", "en"]
];
for (const [id, pairs, pass, label, lang] of TET_VARIANTS) expect(id, lang || "it", TETV(id, pairs, lang), pass, "tetris " + label);
D.useProject("guess");
console.log(fails ? `VARIANTS: ${fails} problem(s)` : "VARIANTS: ALL OK");
process.exitCode = fails ? 1 : 0;
