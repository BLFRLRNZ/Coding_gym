/* The SQL world's course test: every lesson in both languages runs on SQLite (CPython, the app's own sqlrun.py).
   - code levels: the solution runs and passes its own check on every copy of the database; the starter doesn't pass;
     the solution's result changes on the hidden copies (else a value written by hand would pass: only a warning)
   - examples run (or fail on purpose), quizzes have their parts, "order" levels' lines make the solution
   - audits: P1 every SQL keyword is taught before it's used; P3 no solution line in the theory's examples;
     P4 no solution line in the hints; folder 07's Python lessons run with real Python and their hidden tests
   node sql_test.js [id ...] */
const { execFileSync } = require("child_process");
const path = require("path");
const D = require("./load.js")();
const only = process.argv.slice(2);
let fails = 0;
const warns = [];
const bad = (m) => { fails++; console.log("FAIL", m); };
const jobs = [], after = [];
const job = (j, then) => { jobs.push(j); after.push(then); };
const levels = D.SQL_WORLDS.flatMap((w) => w.levels);
const copies = (key, lang) => D.SQL_DBS[key].copies.map((_, k) => D.sqlSetup(key, lang, k));
const KW = (src) => {
  const bare = String(src).replace(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"(?:[^"]|"")*"/g, " ");
  /* a function counts when it's called, with its bracket: as a column's name it's just a name */
  const words = [...bare.matchAll(/([A-Za-z_]+)(\s*\()?/g)].map((m) => [m[1].toUpperCase(), !!m[2]]);
  return new Set(words.filter(([w, call]) => D.SQL_KW.has(w) || (call && D.SQL_FN.has(w))).map(([w]) => w));
};
/* the keywords every level may use: those taught in the levels before it and in itself */
const taught = new Set();
const sqlLines = (src) => String(src).split("\n").map((l) => l.trim()).filter((l) => l.length > 14 && !/^--/.test(l));

for (const id of levels) {
  const l = D.LESSON_BY_ID[id];
  if (!l) { bad("level without lesson " + id); continue; }
  for (const w of l.teaches || []) taught.add(String(w).toUpperCase());
  if (only.length && !only.includes(id)) continue;
  if (l.engine === "py") continue;   /* folder 07: below */
  if (!l.sql) bad(`${id} isn't marked as SQL`);
  if (!D.SQL_DBS[l.db]) { bad(`${id} has no database (${l.db})`); continue; }
  if (!/\.sql$/.test(D.FILES[id][0]) || !/\.sql$/.test(D.FILES[id][1])) bad(`${id} file names aren't .sql`);
  for (const lang of ["it", "en"]) {
    const d = l[lang], tag = `${id}/${lang}`, dbs = copies(l.db, lang);
    if (!d || !d.title || !d.task || !Array.isArray(d.theory)) { bad(tag + " missing title, task or theory"); continue; }
    /* P6: what a level teaches is named in its explanation */
    const prose = d.theory.filter((b) => typeof b === "string").join(" ");
    for (const tk of l.teaches || []) if (!(/^\w+$/.test(tk) ? new RegExp("\\b" + tk + "\\b").test(prose) : prose.includes(tk))) bad(`${tag} P6 teaches ${tk} without naming it`);
    /* examples */
    d.theory.filter((b) => typeof b !== "string").forEach((b, k) => {
      job({ op: "run", setup: dbs[0], src: b.code }, (r) => { if (!!r.err !== !!b.error) bad(`${tag} example ${k}: ${r.err || "no error but one expected"}`); });
      for (const w of KW(b.code)) if (!taught.has(w)) bad(`${tag} P1 example uses ${w} before it's taught`);
    });
    if (l.kind === "quiz") {
      for (const q of d.quiz || []) {
        if (!q.explain) bad(`${tag} question without explanation`);
        if (q.spot) { if (!q.code || q.correct == null || !q.code.split("\n")[q.correct]) bad(`${tag} spot question without its line`); }
        else if (!Array.isArray(q.options) || q.options.length < 2 || !(q.correct >= 0 && q.correct < q.options.length)) bad(`${tag} question without options`);
        if (q.code && !q.spot) job({ op: "run", setup: dbs[0], src: q.code }, (r) => { if (r.err && !q.error) bad(`${tag} quiz code fails: ${r.err}`); });
        /* a question that shows a result table: the right option is exactly the result */
        if (q.table && q.code) job({ op: "run", setup: dbs[0], src: q.code }, (r) => {
          const tb = r.tables && r.tables[r.tables.length - 1];
          const txt = tb ? D.sqlTextTable(tb.cols, tb.rows) : "";
          if (txt !== q.options[q.correct]) bad(`${tag} the right option isn't the result:\n${txt}\n---\n${q.options[q.correct]}`);
          q.options.forEach((o, k) => { if (k !== q.correct && o === txt) bad(`${tag} a wrong option is the result too`); });
        });
        for (const w of KW(q.code || "")) if (!taught.has(w)) bad(`${tag} P1 quiz uses ${w} before it's taught`);
      }
      /* a review: three questions at least; when they say their folder, one per folder and never a later one; one that
         promises a question for every folder covers them all, this one included */
      if (l.review && (d.quiz || []).length < 3) bad(tag + " a review needs at least 3 questions");
      const folders = (d.quiz || []).map((q) => q.folder).filter((f) => f != null);
      if (folders.length) {
        const here = D.SQL_WORLDS.findIndex((w) => w.levels.includes(id));
        if (folders.length !== d.quiz.length) bad(tag + " only some questions say their folder");
        if (new Set(folders).size !== folders.length) bad(tag + " two questions from the same folder");
        if (folders.some((f) => !(f >= 0 && f <= here))) bad(tag + " a question from a folder that comes later");
        const every = d.theory.some((b) => typeof b === "string" && /ogni cartella|each folder/i.test(b));
        if (every && folders.length !== here + 1) bad(`${tag} promises one question per folder but has ${folders.length} for ${here + 1} folders`);
      }
      if (l.it.quiz.length !== l.en.quiz.length) bad(`${id} quiz length differs between languages`);
      continue;
    }
    const sol = d.solution;
    if (!sol) { bad(tag + " no solution"); continue; }
    if (l.kind === "order" && sol !== d.lines.join("\n")) bad(`${tag} order: solution isn't its lines`);
    for (const w of KW(sol)) if (!taught.has(w)) bad(`${tag} P1 solution uses ${w} before it's taught`);
    for (const w of KW(d.starter || "")) if (!taught.has(w)) bad(`${tag} P1 starter uses ${w} before it's taught`);
    if (!d.check("", sol)) bad(`${tag} the solution doesn't have what the task asks: ${d.why("", sol)}`);
    /* P3, P4 */
    const lines = sqlLines(sol);
    d.theory.filter((b) => typeof b !== "string").forEach((b) => { const ex = b.code.split("\n").map((x) => x.trim()); for (const ln of lines) if (ex.includes(ln)) bad(`${tag} P3 the theory's example holds a solution line: ${ln}`); });
    for (const h of d.hints || []) for (const ln of lines) if (h.includes(ln)) bad(`${tag} P4 a hint holds a solution line: ${ln}`);
    if ((d.hints || []).length < 2) bad(`${tag} needs two hints`);
    job({ op: "run", setup: dbs[0], src: sol }, (r) => { if (r.err) bad(`${tag} solution fails: ${r.err}`); });
    const cmp = D.sqlCmp(l, lang);
    job({ op: "compare", dbs, src: sol, solution: sol, opts: cmp }, (r) => { if (!r.ok) bad(`${tag} the solution doesn't pass its own check: ${JSON.stringify(r)}`); });
    if (d.starter && d.starter.trim()) job({ op: "compare", dbs, src: d.starter, solution: sol, opts: cmp }, (r) => { if (r.ok) bad(`${tag} the starter already passes`); });
    /* the tables the check compares exist once the solution has run, in this language too (else nothing is compared) */
    if (Array.isArray(cmp.state)) job({ op: "state", setup: dbs[0], src: sol, tables: cmp.state }, (r) => {
      for (const t of cmp.state) if (!r.have || !r.have[t]) bad(`${tag} the check compares ${t}, which isn't there after the solution`);
    });
    /* a value written by hand: the hidden copies must give another result */
    let base = null;
    dbs.forEach((setup, k) => job({ op: "run", setup, src: sol }, (r) => {
      const v = JSON.stringify(r.tables);
      if (k === 0) base = v;
      else if (v === base && !l.same && l.cmp?.results !== "none") warns.push(`${tag} copy ${k} gives the same result`);
      if (r.tables && r.tables.some((tb) => !tb.rows.length) && !l.empty) bad(`${tag} copy ${k}: an empty result`);
    }));
  }
}
/* folder 07: Python lessons, run with the module and their hidden tests */
const SQLMOD = path.join(__dirname, "..", "src", "sqlrun.py");
const MODPRE = `import sys as _s, types as _t\n_m = _t.ModuleType("_pp_sql"); exec(compile(open(${JSON.stringify(SQLMOD)}).read(), "<sql>", "exec"), _m.__dict__); _s.modules["_pp_sql"] = _m\ndel _s, _t, _m\n`;
function py(code, inputs) {
  const pre = `import builtins as _b\n_q = ${JSON.stringify(inputs || [])}\ndef _inp(p=""):\n    if not _q:\n        raise EOFError("no more input")\n    return _q.pop(0)\n_b.input = _inp\n`;
  try { return { out: D.norm(execFileSync("python3", ["-c", MODPRE + pre + code], { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 15000 })), err: null }; }
  catch (e) { return { out: D.norm(e.stdout || ""), err: ((e.stderr || "").trim().split("\n").pop()) || "timeout" }; }
}
for (const id of levels) {
  const l = D.LESSON_BY_ID[id];
  if (!l || l.engine !== "py" || (only.length && !only.includes(id))) continue;
  if (l.sql) bad(`${id} is Python but marked as SQL`);
  if (!/\.py$/.test(D.FILES[id][0]) || !/\.py$/.test(D.FILES[id][1])) bad(`${id} file names aren't .py`);
  for (const lang of ["it", "en"]) {
    const d = l[lang], tag = `${id}/${lang}`;
    const run = (src, inputs) => py(D.sqlPyPrelude(lang) + src, inputs);
    if (!d || !d.title || !d.task || !Array.isArray(d.theory)) { bad(tag + " missing title, task or theory"); continue; }
    /* the program opens the arcade's file of its language */
    const file = D.sqlDbFile("sala", lang), other = D.sqlDbFile("sala", lang === "it" ? "en" : "it");
    const texts = [d.solution || "", d.starter || "", ...d.theory.filter((b) => typeof b !== "string").map((b) => b.code), ...(d.quiz || []).map((q) => q.code || "")];
    if (texts.some((x) => x.includes(other))) bad(`${tag} opens the other language's file (${other})`);
    /* examples run on the arcade (with their answers) */
    d.theory.filter((b) => typeof b !== "string").forEach((b, k) => {
      const r = run(b.code, b.inputs || []);
      if (!!r.err !== !!b.error) bad(`${tag} example ${k}: ${r.err || "no error but one expected"}`);
      if (!b.code.includes(file)) bad(`${tag} example ${k} doesn't open ${file}`);
    });
    if (l.kind === "quiz") {
      for (const [k, q] of (d.quiz || []).entries()) {
        if (!q.explain) bad(`${tag} q${k + 1} without explanation`);
        if (!Array.isArray(q.options) || new Set(q.options).size !== q.options.length || !(q.correct >= 0 && q.correct < q.options.length)) { bad(`${tag} q${k + 1} options`); continue; }
        if (!q.code) continue;
        const r = run(q.code, q.inputs || []);
        if (r.err || r.out !== q.options[q.correct]) bad(`${tag} q${k + 1} answer ${JSON.stringify(q.options[q.correct])} != ${JSON.stringify(r.out)} ${r.err || ""}`);
      }
      if (l.it.quiz.length !== l.en.quiz.length) bad(`${id} quiz length differs between languages`);
      continue;
    }
    if (!d.hints || d.hints.length !== 2) bad(tag + " needs 2 hints");
    /* P4: no line of the solution in the hints */
    for (const line of sqlLines(d.solution)) if (d.hints.some((h) => h.includes(line))) bad(`${tag} P4 a hint holds the solution line ${line}`);
    const sample = d.sample || l.sample || [];
    const r = run(d.solution, sample);
    if (r.err) { bad(`${tag} solution fails: ${r.err}`); continue; }
    /* the app compares a run with the solution on the same data and answers: here both start from the arcade */
    const ctx = (out, src) => ({ inputs: sample, out, src, twin: r.out, twinStatus: "ok" });
    if (!d.check(r.out, d.solution, ctx(r.out, d.solution))) bad(`${tag} solution fails its check: ${d.why(r.out, d.solution, ctx(r.out, d.solution))}`);
    if (d.expect(ctx(r.out, d.solution)) !== r.out) bad(`${tag} expect isn't the solution's output`);
    const tests = (d.tests ? d.tests(d.solution) : []).filter(Boolean);
    if (tests.length < 2) bad(`${tag} needs hidden tests on other copies`);
    for (const tc of tests) {
      const t = py(tc.code, tc.inputs);
      if (t.err || !tc.ok(t.out)) { bad(`${tag} hidden test fails on the solution: ${tc.desc} -> ${JSON.stringify(t.out)} ${t.err || ""}`); continue; }
      /* a copy where the solution prints what it prints on the lesson's data can't catch values written by hand */
      const two = D.sqlTwinSplit(t.out);
      if (!tc.inputs.length || tc.inputs.join("|") === sample.concat(sample).join("|")) { if (two && two[0] === r.out) warns.push(`${tag} hidden test "${tc.desc}" prints what the lesson prints`); }
    }
    /* the output written by hand (with what the task asks for) doesn't pass the hidden tests */
    const fake = d.solution.split("\n").filter((x) => /^(import|\w+\s*=\s*(int\()?input\()/.test(x)).join("\n") + `\ncon = sqlite3.connect("${file}")\n` +
      `# .fetchall() .fetchone() .commit() for a, b in x: INSERT INTO t VALUES (?) WHERE x = ?\nprint(${JSON.stringify(r.out)})\n`;
    const f = run(fake, sample);
    if (!f.err && d.check(f.out, fake, ctx(f.out, fake)) && (d.tests ? d.tests(fake) : []).filter(Boolean).every((tc) => { const t = py(tc.code, tc.inputs); return !t.err && tc.ok(t.out); })) bad(`${tag} the output written by hand passes`);
    if (d.starter === undefined) bad(tag + " no starter");
    else {
      const s = run(d.starter || "pass", sample);
      const pass = !s.err && d.check(s.out, d.starter, ctx(s.out, d.starter)) && (d.tests ? d.tests(d.starter) : []).filter(Boolean).every((tc) => { const t = py(tc.code, tc.inputs); return !t.err && tc.ok(t.out); });
      if (pass) bad(`${tag} the starter already passes`);
    }
  }
}
const res = JSON.parse(execFileSync("python3", [path.join(__dirname, "sql_jobs.py")], { input: JSON.stringify(jobs), encoding: "utf8", maxBuffer: 1 << 28 }));
res.forEach((r, k) => { if (r.crash) bad("crash: " + r.crash + " " + JSON.stringify(jobs[k]).slice(0, 200)); else after[k](r); });
for (const w of warns) console.log("warn", w);
console.log(`${levels.length} SQL levels, ${jobs.length} SQLite jobs`);
console.log(fails ? `SQL COURSE: ${fails} problem(s)` : "SQL COURSE: ALL OK");
process.exit(fails ? 1 : 0);
