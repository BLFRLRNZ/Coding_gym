const { execFileSync } = require("child_process");
/* Unit tests of the engine pieces (the course itself is checked by course_test.js) */
const D = require("./load.js")();
let fails = 0;
const py = (src, stdin = "") => {
  try { return { out: execFileSync("python3", ["-c", src], { input: stdin, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }), err: null }; }
  catch (e) { return { out: e.stdout || "", err: (e.stderr || "").trim().split("\n").pop() }; }
};
const bad = (msg) => { fails++; console.log("FAIL", msg); };

// UI keys parity
const ki = Object.keys(D.UI.it).sort().join(), ke = Object.keys(D.UI.en).sort().join();
if (ki !== ke) bad("UI keys differ between it/en");
if (Object.keys(D.ERR_HINTS.it).sort().join() !== Object.keys(D.ERR_HINTS.en).sort().join()) bad("ERR_HINTS keys differ");

// projects: complete in both languages, one is ready ("Indovina il numero")
{
  const ids = new Set();
  for (const pr of D.PROJECTS) {
    if (ids.has(pr.id)) bad("project id twice: " + pr.id);
    ids.add(pr.id);
    if (!(pr.diff >= 1 && pr.diff <= 3) || !["term", "window"].includes(pr.where) || !/^#[0-9a-f]{6}$/i.test(pr.color)) bad("project fields: " + pr.id);
    for (const lang of ["it", "en"]) {
      const d = pr[lang];
      if (!d || !d.name || !d.tag || !Array.isArray(d.learn) || d.learn.length < 3 || d.learn.length > 6) bad(`project ${pr.id}/${lang} incomplete`);
    }
    if (D.PROJECT_BY_ID[pr.id] !== pr) bad("PROJECT_BY_ID " + pr.id);
  }
  if (!D.PROJECT_BY_ID.guess || !D.PROJECT_BY_ID.guess.ready) bad("Indovina il numero must be ready");
  if (D.PDIFF.it.length !== 4 || D.PDIFF.en.length !== 4) bad("PDIFF");
  const m = D.mergeStates({ project: "guess", stars: {} }, { project: "snake", stars: {} });
  if (m.project !== "guess") bad("merge keeps the project already chosen");
  if (D.mergeStates({ stars: {} }, { project: "guess", stars: {} }).project !== "guess") bad("merge takes the other copy's project");
}
// the parts map: twelve slots in course order, every project with a part for each, in both languages
{
  const order = D.WORLDS.flatMap((w) => w.levels);
  if (D.PART_SLOTS.length !== 12) bad("twelve part slots");
  let last = -1;
  for (const sl of D.PART_SLOTS) {
    if (sl.level === null) { if (sl.w !== D.WORLDS.length - 1) bad("the last part is in the last folder"); continue; }
    const at = order.indexOf(sl.level);
    if (at < 0) bad("slot level missing: " + sl.level);
    if (!D.WORLDS[sl.w].levels.includes(sl.level)) bad(`slot ${sl.id} isn't in folder ${sl.w}`);
    if (!D.LESSON_BY_ID[sl.level].build) bad(`slot ${sl.id} is not a build level`);
    if (at <= last) bad("slots out of course order at " + sl.id);
    last = at;
  }
  for (const lang of ["it", "en"]) if (D.PART_RULE[lang].length !== D.WORLDS.length) bad("a rule for every folder " + lang);
  for (const pr of D.PROJECTS) {
    const parts = D.PROJECT_PARTS[pr.id];
    if (!parts) { bad("no parts for " + pr.id); continue; }
    for (const lang of ["it", "en"]) {
      if (!Array.isArray(parts[lang]) || parts[lang].length !== 12) { bad(`parts ${pr.id}/${lang}: twelve`); continue; }
      parts[lang].forEach(([title, what], i) => {
        if (!title || !what || title.length > 32 || what.length > 150) bad(`part ${pr.id}/${lang} ${i}: ${title} (${(what || "").length})`);
      });
    }
    for (const id of parts.built || []) if (!D.PART_SLOTS.some((sl) => sl.id === id)) bad("built part unknown: " + id);
    if (!pr.ready && (parts.built || []).length) bad("a coming-soon project has built parts: " + pr.id);
  }
  for (const pr of D.PROJECTS) if (D.PROJECT_PARTS[pr.id].built.length !== 12) bad(pr.id + " has all twelve parts");
  /* the lessons the projects needed are in the course, where the parts map wants them */
  const after = (w, a, b) => { const lv = D.WORLDS[w].levels; return lv.indexOf(b) === lv.indexOf(a) + 1; };
  const before = (w, a, b) => { const lv = D.WORLDS[w].levels; return lv.indexOf(a) >= 0 && lv.indexOf(a) < lv.indexOf(b); };
  if (!before(3, "index", "grid") || !before(3, "grid", "build3")) bad("grids come after index in 03, before part 3");
  if (!after(4, "fcall", "pgzwin") || !after(4, "pgzwin", "pgzkeys") || !after(4, "pgzkeys", "pgzclick")) bad("the window levels come after fcall in 04");
  if (D.WORLDS[4].levels.indexOf("pgzclick") > D.WORLDS[4].levels.indexOf("build4")) bad("the window comes before part 5");
  for (const id of ["pgzwin", "pgzkeys", "pgzclick", "build7"]) if (D.LESSON_BY_ID[id].needs !== "full") bad(id + " needs the full Python");
}
// every project's build levels: useProject puts them in the slots, with their own file names, and back
{
  const fake = (id, part, from) => ({ id, build: true, part, from, teaches: [], file: ["serpente_" + part + ".py", "snake_" + part + ".py"],
    it: { title: "Serpente " + part, theory: [], task: "x", solution: "print(" + part + ")", hints: ["a", "b"], check: () => true, expect: String(part) },
    en: { title: "Snake " + part, theory: [], task: "x", solution: "print(" + part + ")", hints: ["a", "b"], check: () => true, expect: String(part) } });
  D.addProjectBuilds("zz", [fake("build1", 1), fake("build2", 2, "build1")]);
  const guess1 = D.LESSON_BY_ID.build1, file1 = D.FILES.build1.slice();
  if (D.useProject("zz") !== "zz") bad("useProject zz");
  if (D.LESSON_BY_ID.build1.it.title !== "Serpente 1" || D.LESSONS.find((l) => l.id === "build1") !== D.LESSON_BY_ID.build1) bad("the project's lesson goes in the slot");
  if (D.LESSON_BY_ID.build2.it.starter !== "print(1)\n\n") bad("a project's part starts from its own part before");
  if (D.LESSON_BY_ID.build3 !== D.PROJECT_BUILDS.guess.build3 || D.LESSON_BY_ID.build3.project !== "guess") bad("a slot without the project's lesson keeps Indovina il numero's");
  if (!/^\d\d_serpente_1\.py$/.test(D.FILES.build1[0]) || !/^\d\d_snake_1\.py$/.test(D.FILES.build1[1])) bad("the project's file names: " + D.FILES.build1);
  if (D.codeKey("build1", "it") !== "it:zz:build1" || D.codeKey("build3", "en") !== "en:guess:build3" || D.codeKey("for", "it") !== "it:for") bad("codeKey per project");
  if (D.LEVELS.map((l) => l.id).join() !== D.WORLDS.flatMap((w) => w.levels).join()) bad("the path doesn't move with the project");
  if (D.useProject("nope") !== "guess") bad("an unknown project falls back to Indovina il numero");
  if (D.LESSON_BY_ID.build1 !== guess1 || D.FILES.build1.join() !== file1.join()) bad("back to Indovina il numero");
  delete D.PROJECT_BUILDS.zz;
}
// drafts of older versions of the course: the changed tasks' go, the build levels' move to "Indovina il numero"
{
  const v6 = () => ({ courseVer: 6, code: { "it:build1": "B1", "it:build0": "card", "en:final": "F", "it:for": "for" }, codeAt: { "it:build1": 5, "en:final": 6 },
    won: { "it:build1": "W1" }, attempt: { build0: { hints: 1 }, build1: { hints: 2 } } });
  const u = D.upgradeDrafts(v6());
  if (JSON.stringify(Object.keys(u.code).sort()) !== JSON.stringify(["en:guess:final", "it:for", "it:guess:build1"]) || u.codeAt["it:guess:build1"] !== 5 || u.won["it:guess:build1"] !== "W1") bad("upgradeDrafts 6 -> 7: " + JSON.stringify(u));
  if (u.attempt.build0 || !u.attempt.build1) bad("upgradeDrafts: the changed task's attempts go");
  const v2 = D.upgradeDrafts({ courseVer: 2, code: { "it:build3": "x", "it:var": "v" } });
  if (JSON.stringify(v2.code) !== JSON.stringify({ "it:var": "v" })) bad("upgradeDrafts 2 -> 7 drops build3 (changed in 3): " + JSON.stringify(v2.code));
  if (Object.keys(D.upgradeDrafts({ code: { "it:var": "v" } }).code).length) bad("before version 2 nothing is kept");
  const v7 = D.upgradeDrafts({ courseVer: 7, code: { "it:snake:build4": "s", "en:snake:build8": "p", "it:tetris:build4": "t", "it:snake:build3": "k" }, won: { "it:snake:final": "w" } });
  if (JSON.stringify(Object.keys(v7.code).sort()) !== JSON.stringify(["it:snake:build3", "it:tetris:build4"]) || Object.keys(v7.won).length) bad("upgradeDrafts 7 -> 8: Snake's window parts, drawn again like the preview, lose their drafts, and nothing else " + JSON.stringify(v7));
  const m = D.mergeStates({ courseVer: D.COURSE_VER, stars: {}, code: { "it:guess:build1": "mine" }, codeAt: { "it:guess:build1": 9 } }, Object.assign(v6(), { stars: {} }));
  if (m.code["it:guess:build1"] !== "mine" || m.code["en:guess:final"] !== "F" || m.code["it:build0"] || m.code["it:build1"] || m.won["it:guess:build1"] !== "W1") bad("merging a backup of version 6 " + JSON.stringify(m.code));
  const n = D.mergeStates({ courseVer: D.COURSE_VER, stars: {} }, { courseVer: D.COURSE_VER + 1, stars: {}, code: { "it:x:y": "z" } });
  if (Object.keys(n.code).length) bad("a newer version's drafts are left alone");
}
// colours read from rich's codes, and why a Pygame Zero program isn't a game yet
{
  const raw = "\x1b[31mFuori\x1b[0m e \x1b[1;32mDentro\x1b[0m \x1b[95mViola\x1b[0m niente \x1b[38;5;200mAltro\x1b[0m";
  const got = ["Fuori", "Dentro", "Viola", "niente", "Altro", "assente"].map((x) => String(D.colourOf(raw, x)));
  if (got.join() !== "red,green,magenta,null,other,undefined") bad("colourOf: " + got);
  if (D.pgzWhy("import pgzrun\ndef draw():\n    pass\npgzrun.go()\n", "it") !== null) bad("pgzWhy on a whole game");
  if (!/import pgzrun/.test(D.pgzWhy("def draw():\n    pass\npgzrun.go()\n", "it"))) bad("pgzWhy: the import");
  if (!/pgzrun\.go/.test(D.pgzWhy("import pgzrun\ndef draw():\n    pass\n    pgzrun.go()\n", "en"))) bad("pgzWhy: go() indented");
}
// free examples compile
for (const ex of D.EXAMPLES) for (const lang of ["it", "en"]) {
  /* an .sql example: SQLite itself says whether every statement is complete */
  if (/\.sql$/.test(ex[lang].file)) { const q = py("import sqlite3,sys; s = sys.stdin.read(); assert sqlite3.complete_statement(s), 'incomplete'", ex[lang].code); if (q.err) bad(`example ${ex[lang].file}: ${q.err}`); continue; }
  const r = py("import ast,sys; ast.parse(sys.stdin.read())", ex[lang].code);
  if (r.err) bad(`example ${ex[lang].file} parse error ${r.err}`);
}
// replay pipeline in real Python
{
  const entries = [{ code: "import random\nx = random.randint(1, 1000)\nprint('hidden')", inputs: [] }];
  const prefix = D.buildPrefix(123, entries);
  const a = py(prefix + D.wrapExpr("x"));
  const b = py(prefix + D.wrapExpr("x"));
  const strip = (o) => o.slice(o.indexOf(D.SENT) + D.SENT.length).trim();
  if (a.err || strip(a.out) !== strip(b.out) || !/^\d+$/.test(strip(a.out))) bad("replay not deterministic: " + a.out + " / " + b.out + " " + a.err);
  const c = py(prefix + D.wrapExpr('"ciao"'));
  if (strip(c.out) !== "'ciao'") bad("expression echo wrong: " + strip(c.out));
  const d = py(prefix + D.wrapExpr("y = 5"));
  if (!/SyntaxError/.test(d.err || "")) bad("statement should not compile as expression");
  const e = py(prefix + D.wrapExpr('print("hi")'));
  if (strip(e.out) !== "hi") bad("print in repl echoes None: " + JSON.stringify(strip(e.out)));
}
// bracket depth
const bd = [["print(1", 1], ["print(1)", 0], ['x = "("', 0], ["d = {", 1], ["# (", 0], ['s = """abc', 1]];
for (const [s, n] of bd) if (D.bracketDepth(s) !== n) bad(`bracketDepth(${s}) = ${D.bracketDepth(s)} != ${n}`);
// highlight sanity
const h = D.highlight('def f(x):\n    # nota\n    return f"{x}" + \'a\' + 3.5  # ok\ns = """multi\nline"""\nprint(True)');
for (const want of ['<span class="t-k">def</span>', '<span class="t-f">f</span>', '<span class="t-c"># nota</span>', '<span class="t-s">f&quot;{x}&quot;</span>', '<span class="t-n">3.5</span>', '<span class="t-s">&quot;&quot;&quot;multi\nline&quot;&quot;&quot;</span>', '<span class="t-b">print</span>', '<span class="t-v">True</span>'])
  if (!h.includes(want)) bad("highlight missing " + want);
const plain = h.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
if (plain !== 'def f(x):\n    # nota\n    return f"{x}" + \'a\' + 3.5  # ok\ns = """multi\nline"""\nprint(True)') bad("highlight changed the text");

// smart quotes and mismatch explanations
const fx = [
  ['print(“Ciao, mondo!”)', 'print("Ciao, mondo!")'],
  ["print(‘ciao’)", "print('ciao')"],
  ['print("Ciao, mondo!”)', 'print("Ciao, mondo!")'],
  ['print("Lui disse “ciao”")', 'print("Lui disse “ciao”")'],
  ["print(\"l’albero\")", "print(\"l’albero\")"],
  ['# commento “x”\nprint(“a”)', '# commento “x”\nprint("a")'],
  ['x\u00a0= 1', 'x = 1'],
  ['s = """“a”"""', 's = """“a”"""'],
  ['print(f“{x}”)', 'print(f"{x}")'],
  ['print("a\\"b")', 'print("a\\"b")'],
  ['print("ok")', 'print("ok")']
];
for (const [a, b] of fx) if (D.fixSmartQuotes(a) !== b) bad(`fixSmartQuotes(${JSON.stringify(a)}) = ${JSON.stringify(D.fixSmartQuotes(a))}`);
for (const [a] of fx.slice(0, 3)) { const r = py(D.fixSmartQuotes(a).replace("{x}", "x")); if (r.err && !/NameError/.test(r.err)) bad("fixed code still fails: " + a + " " + r.err); }
if (D.cleanTyped("“ab” ‘c’\u00a0d\u200b") !== '"ab" \'c\' d') bad("cleanTyped " + JSON.stringify(D.cleanTyped("“ab” ‘c’\u00a0d\u200b")));
const m1 = D.describeMismatch("Ciao, mondo!", "ciao, mondo!", "");
if (m1.kind !== "diff" || m1.col !== 0 || !m1.hints.includes("caseHint")) bad("case mismatch " + JSON.stringify(m1));
const m2 = D.describeMismatch("Ciao, mondo!", "Ciao,  mondo!", "");
if (m2.col !== 6 || !m2.hints.includes("spaceHint")) bad("space mismatch " + JSON.stringify(m2));
const m3 = D.describeMismatch("Ciao, mondo!", "Ciao,\u00a0mondo!", "");
if (m3.special !== "U+00A0" || m3.col !== 5) bad("nbsp mismatch " + JSON.stringify(m3));
const m4 = D.describeMismatch("Ciao, mondo!", "", '# Scrivi qui print("Ciao, mondo!")');
if (m4.kind !== "nothing" || !m4.hints.includes("inComment")) bad("comment mismatch " + JSON.stringify(m4));
const m5 = D.describeMismatch("3\n2\n1\nVia!", "3\n2\n1", "");
if (m5.kind !== "fewerLines" || m5.a !== "Via!") bad("fewer lines " + JSON.stringify(m5));
const m6 = D.describeMismatch("4", "4\n4", "");
if (m6.kind !== "moreLines") bad("more lines " + JSON.stringify(m6));
const m7 = D.describeMismatch("Sara: 9", "Sara:9", "");
if (m7.col !== 5 || !m7.hints.includes("spaceHint")) bad("missing space " + JSON.stringify(m7));
// game structure
const ALLW = D.PY_WORLDS.concat(D.SQL_WORLDS);
const ids = ALLW.flatMap((w) => w.levels);
if (new Set(ids).size !== ids.length) bad("duplicate level in worlds");
for (const l of D.LESSONS) if (!ids.includes(l.id)) bad("lesson not in any world: " + l.id);
/* quiz texts used by the app */
for (const l of D.LESSONS) if (l.kind === "quiz") for (const lang of ["it", "en"]) for (const q of l[lang].quiz) {
  if (!q.spot && (!Array.isArray(q.options) || q.options.length < 2)) bad(`${l.id}/${lang} question without options`);
  if (q.spot && !q.code) bad(`${l.id}/${lang} spot question without code`);
  if (!q.explain) bad(`${l.id}/${lang} question without explanation`);
}
for (const id of ids) if (!D.LESSON_BY_ID[id]) bad("world level without lesson: " + id);
for (const w of ALLW) { if (!D.MASCOTS[w.mascot] || !D.MASCOT_LINES[w.mascot]) bad("mascot missing " + w.mascot);
  const b = w.levels.filter((id) => D.LESSON_BY_ID[id].boss); if (w.id !== "bonus" && w.id !== "s7" && (b.length !== 1 || w.levels[w.levels.length - 1] !== b[0])) bad("world boss must be last: " + w.id); }
for (const k in D.MASCOT_LINES) for (const lang of ["it", "en"]) for (const kind of ["hello", "run", "pass", "fail", "error"]) if (!(D.MASCOT_LINES[k][lang][kind] || []).length) bad(`lines ${k}/${lang}/${kind}`);
for (const k in D.MASCOTS) for (const e of ["i", "h", "t", "o"]) { const F = D.pxCompose(D.MASCOTS[k], e, false); if (F.filter(Boolean).length < 200) bad("sprite too empty " + k + e); }
const st = { done: 5, stars: { a: 3 } };
if (D.decodeSave(D.encodeSave(st)).state.stars.a !== 3) bad("save roundtrip");
if (D.decodeSave(D.encodeSave({ s: "Metà è già" })).state.s !== "Metà è già") bad("save unicode");
let threw = false; try { D.decodeSave("PP3:xyz"); } catch (e) { threw = true; } if (!threw) bad("bad save accepted");
if (D.rankOf(0) !== 0 || D.rankOf(D.RANKS[1].at - 1) !== 0 || D.rankOf(D.RANKS[1].at) !== 1 || D.rankOf(D.RANKS[3].at) !== 3 || D.rankOf(99999) !== D.RANKS.length - 1) bad("ranks");
/* each folder's rank needs its boss: two stars on everything before the boss is not enough, the boss on top of it is */
{
  let n = 0;
  D.WORLDS.forEach((w, wi) => {
    if (w.id === "bonus") return;
    n += w.levels.length;
    const before = D.LEVELS.slice(0, n - 1).reduce((a, l) => a + D.bytesFor(l, 2, 0), 0);
    const after = before + D.bytesFor(D.LEVELS[n - 1], 1, 0);
    if (D.rankOf(before) >= wi + 2 || D.rankOf(after) < wi + 2) bad(`rank of folder ${w.id}: ${before} / ${after}`);
  });
}
for (let i = 1; i < D.RANKS.length; i++) if (!(D.RANKS[i].at > D.RANKS[i - 1].at) || !D.RANKS[i].it || !D.RANKS[i].en) bad("rank order " + i);
if (D.starsFor("code", {}) !== 3 || D.starsFor("code", { hint: true }) !== 2 || D.starsFor("code", { hint: true, sol: true }) !== 1) bad("stars code");
if (D.starsFor("quiz", {}, 1) !== 3 || D.starsFor("quiz", { wrong: 1 }, 1) !== 2 || D.starsFor("quiz", { wrong: 2 }, 1) !== 1) bad("stars quiz");
if (D.starsFor("quiz", { wrong: 2 }, 4) !== 2 || D.starsFor("quiz", { wrong: 3 }, 4) !== 1 || D.starsFor("quiz", { wrong: 1 }, 5) !== 2) bad("stars review");
/* every rank can be reached: two stars everywhere gets to the top rank by the end of the last folder */
{
  const main = D.PY_LEVELS.filter((l) => D.PY_WORLDS[l.w].id !== "bonus").concat(D.SQL_LEVELS.filter((l) => D.SQL_WORLDS[l.w].id !== "s7"));
  const two = main.reduce((a, l) => a + D.bytesFor(l, 2, 0), 0);
  if (D.rankOf(two) !== D.RANKS.length - 1) bad("top rank not reachable with two stars: " + two);
  const one = main.reduce((a, l) => a + D.bytesFor(l, 1, 0), 0);
  if (D.rankOf(one) === D.RANKS.length - 1) bad("top rank too easy: one star everywhere gets it");
}
const LANGS_NOT_READY = () => D.LANGS.filter((L) => !L.ready).map((L) => L.id);
/* worlds: SQL opens with Python's part 7 (or once it has stars of its own); the switch refills the path */
if (!D.worldOpen("python", {}) || D.worldOpen("sql", {}) || !D.worldOpen("sql", { build5: 1 }) || !D.worldOpen("sql", { s_db: 2 }) || D.worldOpen("web", { build5: 3 })) bad("worldOpen");
if (D.useWorld("sql") !== "sql" || D.LEVELS[0].id !== "s_db" || D.WORLDS[0].id !== "s0" || D.WORLDS.length !== D.SQL_WORLDS.length) bad("useWorld sql");
if (D.useWorld("nowhere") !== "python" || D.LEVELS[0].id !== D.PY_LEVELS[0].id || D.WORLDS[0].id !== D.PY_WORLDS[0].id) bad("useWorld back to python");
if (D.worldOf("s_build7") !== "sql" || D.worldOf("build5") !== "python") bad("worldOf");
/* the Lab's command "sblocca mondi" opens every world that's ready; one not ready stays closed */
D.UNLOCK.worlds = true;
if (!D.worldOpen("sql", {}) || LANGS_NOT_READY().some((id) => D.worldOpen(id, {}))) bad("worlds opened by the Lab's command");
D.UNLOCK.worlds = false;
if (D.worldOpen("sql", {})) bad("the worlds close again with the command undone");
/* folder 07: a run passes when it prints what the solution prints on the same data; the hidden tests split there */
{
  const M = D.SQLPY_MARK, sp = D.sqlTwinSplit;
  if (JSON.stringify(sp(`a\nb\n${M}\na\nb`)) !== JSON.stringify(["a\nb", "a\nb"]) || sp("a\nb") !== null || JSON.stringify(sp(`a\n${M}`)) !== JSON.stringify(["a", ""])) bad("sqlTwinSplit");
  const d = D.LESSON_BY_ID.s_py.it, sol = d.solution, out = "[('Carla', 300), ('Paolo', 260), ('Giulia', 210)]\nCarla";
  if (!d.check(out, sol, { twin: out }) || d.check(out, sol, { twin: out + "!" }) || d.check(out, sol, { twin: null })) bad("folder 07 check against the solution's output");
  if (d.check(out, "import sqlite3\nprint(1)", { twin: out })) bad("folder 07 check without what the task asks");
  if (!/input\(\)/.test(d.why(out, sol, { twin: null, twinStatus: "need_input" })) || !/sala_giochi\.db/.test(d.why(out, sol, { twin: null, twinStatus: "error" }))) bad("folder 07 why without the solution's output");
  if (d.expect({ twin: out }) !== out || d.expect({}) !== null) bad("folder 07 expect");
  if (D.LESSON_BY_ID.s_py.sql || !D.LESSON_BY_ID.s_db.sql || D.LESSON_BY_ID.s_py.needs !== "full") bad("folder 07 lessons are Python that needs the full engine");
  if (!/^\d\d_\w+\.py$/.test(D.FILES.s_py[0]) || !/^\d\d_\w+\.sql$/.test(D.FILES.s_db[0])) bad("folder 07 file names");
  const snap = D.sqlPySnapProgram('{"sala_giochi.db": "AAAA"}', "print(1)");
  if (!snap.endsWith("print(1)") || !snap.includes("base64.b64decode")) bad("sqlPySnapProgram");
}
/* the scenes: each one has an existing world and mascot; seen on one device is seen everywhere; the font has every
   character the SQL scene writes, 5 rows of the same width; Pip has a sad face; a prop gets its outline */
{
  for (const id in D.SCENES) if (!D.LANGS.some((L) => L.id === id) || !D.MASCOTS[D.SCENES[id].mascot]) bad("scene " + id);
  const m = D.mergeStates({ stars: {}, scenes: {} }, { stars: {}, scenes: { sql: true, x: "yes" } });
  if (m.scenes.sql !== true || "x" in m.scenes) bad("merge: a scene seen elsewhere counts, junk doesn't");
  if (D.mergeStates({ stars: {}, scenes: { sql: true } }, { stars: {} }).scenes.sql !== true) bad("merge keeps a scene seen here");
  for (const ch of "0123456789GAME OVER?") {
    const g = D.FONT5[ch];
    if (!g || g.length !== 5 || g.some((r) => r.length !== g[0].length || /[^#.]/.test(r))) bad("FONT5 " + ch);
  }
  if (D.pxCompose(D.MASCOTS.pip, "s").join() === D.pxCompose(D.MASCOTS.pip, "i").join()) bad("Pip's sad face");
  const F = D.pxProp((l) => { for (let y = 10; y < 20; y++) for (let x = 10; x < 20; x++) l[y * D.PX_W + x] = "#c9a26b"; });
  if (F.length !== D.PX_W * 34 || F[9 * D.PX_W + 12] !== "#1b2433" || !F[15 * D.PX_W + 15]) bad("pxProp: outline and fill");
}
/* ___ to fill in stands out */
if (!D.highlight("x = a ___ 2").includes('<span class="t-blank">___</span>')) bad("blank not highlighted");
if (D.highlight("__init__").includes("t-blank")) bad("dunder marked as blank");
const maxB = D.LEVELS.reduce((a, l) => a + D.bytesFor(l, 3, 0), 0);
console.log("max bytes", maxB, "levels", D.LEVELS.length);
console.log(fails ? `${fails} problem(s)` : `ALL OK · ${D.LESSONS.length} lessons × 2 languages`);
