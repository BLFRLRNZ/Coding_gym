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
/* part 11 of every project, written with pygame: what every game's loop has to do, then each game's own pieces */
const PGV = (project, pairs, lang) => {
  D.useProject(project);
  return pairs.reduce((s, [a, b]) => {
    if (!s.includes(a)) throw new Error(`${project} build8: ${JSON.stringify(a)} not found`);
    return s.split(a).join(b);
  }, D.LESSON_BY_ID.build8[lang || "it"].solution);
};
const PG_ALL = [
  [[["    pygame.display.flip()\n", ""]], false, "no flip: nothing shows"],
  [[["pygame.display.flip()", "pygame.display.update()"]], true, "display.update() instead of flip()"],
  [[["        if evento.type == pygame.QUIT:\n            in_corso = False\n", "        if evento.type == pygame.QUIT:\n            print(\"X\")\n"]], false, "the X doesn't end the loop"],
  [[["            if evento.key == pygame.K_ESCAPE:\n                in_corso = False\n", "            if evento.key == pygame.K_ESCAPE:\n                print(\"Esc\")\n"]], false, "Esc doesn't end the loop"],
  [[["orologio.tick(60)", "orologio.tick(30)"]], false, "the loop at 30 times a second"],
  [[["\npygame.quit()", ""]], false, "no pygame.quit() after the loop"]
];
const PG_OWN = {
  tetris: [
    [[["    if not pausa:\n        attesa += passati\n        if attesa >= intervallo:\n            attesa -= intervallo\n            scendi()\n        if len(lampo) > 0:\n            resto_lampo -= passati\n            if resto_lampo <= 0:\n                dopo_il_lampo()", "    attesa += passati\n    if attesa >= intervallo:\n        attesa -= intervallo\n        scendi()\n    if len(lampo) > 0:\n        resto_lampo -= passati\n        if resto_lampo <= 0:\n            dopo_il_lampo()"]], true, "the time runs in the pause too (scendi stops the piece anyway)"],
    [[["            resto_lampo -= passati\n", ""]], false, "the flash never ends"],
    [[["            scendi()\n        if len(lampo) > 0:", "            scendi()\n            scendi()\n        if len(lampo) > 0:"]], false, "two rows at every fall"],
    [[["pygame.display.set_caption(TITLE)\n", ""]], false, "no title", "en"]],
  breakout: [
    [[["    tasti = pygame.key.get_pressed()\n", "    tasti = {pygame.K_LEFT: False, pygame.K_RIGHT: False}\n"]], false, "the arrows held down never read"],
    [[["schermo.fill(\"#1c0f0d\")", "schermo.fill((28, 15, 13))"]], true, "the background as (red, green, blue)"],
    [[["    clock.tick(60)", "    clock.tick(60)\n    update_game()"]], false, "update_game twice every time round: the ball goes twice as fast", "en"]],
  mines: [
    [[["    if button == 3:", "    if button == pygame.BUTTON_RIGHT:"]], true, "the right button as pygame.BUTTON_RIGHT"],
    [[["    if attesa >= 1000:\n        attesa -= 1000", "    if attesa >= 100:\n        attesa -= 100"]], false, "ten seconds every second"],
    [[["            clic(evento.pos, evento.button)", "            clic(evento.pos, 1)"]], false, "every click is a left click"]],
  snake: [
    [[['velocita = {"lenta": 250, "media": 150, "veloce": 80}', 'velocita = {"lenta": 0.25, "media": 0.15, "veloce": 0.08}']], false, "the speeds still in seconds"],
    [[["    if stato == \"gioco\":\n        attesa += passati\n        if attesa >= intervallo:\n            attesa -= intervallo\n            passo()", "    attesa += passati\n    if attesa >= intervallo:\n        attesa -= intervallo\n        passo()"]], false, "the snake moves in the pause and in the menu"],
    [[["        stato = \"gioco\"\n        attesa = 0\n", "        stato = \"gioco\"\n"]], false, "after the pause the step doesn't start again from 0"]],
  maze: [
    [[["    if attesa >= 500:\n        attesa -= 500", "    if attesa >= 1000:\n        attesa -= 1000"]], false, "the ghosts every second"],
    [[["        muovi_fantasmi()", "        muovi_fantasmi()\n        muovi_fantasmi()"]], false, "the ghosts two steps at a time"]],
  memory: [
    [[["            resto_copri = 1000", "            resto_copri = 0"]], false, "the cards covered straight away"],
    [[["    if tempo >= 1000:\n        tempo -= 1000", "    if tempo >= 2000:\n        tempo -= 2000"]], false, "a second every two"]],
  connect4: [
    [[["            mossa_computer()", "            print(\"tocca al computer\")"]], false, "the computer never moves"],
    [[["attesa_computer = 500", "attesa_computer = 400"]], true, "the computer a bit quicker"]],
  "2048": [
    [[["for grandezza in [24, 28, 36, 42, 52, 64]:", "for grandezza in [24, 28, 36]:"]], false, "no fonts for the tiles' digits"],
    [[["    orologio.tick(60)\n", "    passati = orologio.tick(60)\n"]], true, "the milliseconds kept in a variable"]],
  guess: [
    [[["    righe.append([domanda + testo, \"#f2c14e\"])\n", ""]], false, "the answers not written"],
    [[["\"#ef5350\"]", "\"#dbe3f1\"]"]], false, "out of range not red"],
    [[["    if stato == \"fine\":\n        return\n", ""]], false, "the keys still write after the end"],
    [[["    elif evento.key == pygame.K_BACKSPACE:\n        scritto = scritto[:-1]\n", ""]], false, "no Backspace"],
    [[["CARATTERE = pygame.font.SysFont(\"dejavusansmono, couriernew, menlo\", 20)", "CARATTERE = pygame.font.SysFont(\"monospace\", 20)"]], true, "SysFont with another name"],
    [[["        if pygame.time.get_ticks() // 500 % 2 == 0:\n", "        if True:\n"]], false, "the cursor doesn't blink"],
    [[["    elif len(scritto) < 20:\n        scritto += evento.unicode", "    elif len(scritto) < 20:\n        scritto += pygame.key.name(evento.key)"]], false, "the letters from pygame.key.name (Shift would write «left shift»)"],
    [[["    elif text == \"yes\":", "    elif text == \"y\":"]], false, "y instead of yes to play again", "en"]]
};
for (const project of ["tetris", "breakout", "mines", "snake", "maze", "memory", "connect4", "2048", "guess"]) {
  const all = project === "guess" ? PG_ALL.filter(([pairs]) => !pairs[0][0].includes("K_ESCAPE")) : PG_ALL;
  for (const [pairs, pass, label, lang] of all.concat(PG_OWN[project])) {
    let src = PGV(project, pairs, lang);
    expect("build8", lang || "it", src, pass, `${project} 11: ${label}`);
  }
}
D.useProject("guess");
console.log(fails ? `VARIANTS: ${fails} problem(s)` : "VARIANTS: ALL OK");
process.exitCode = fails ? 1 : 0;
