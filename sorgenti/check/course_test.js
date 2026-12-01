/* Course test: every level is run with real Python (CPython) and checked; then the static audits P1-P7.
   The build levels are checked for every project that has its own (PROJECT_BUILDS), each in its place in the path.
   node course_test.js [id ...]   (ids limit the Python runs; the audits always look at the whole course) */
const { execFileSync } = require("child_process");
/* programs that write files (the 06 levels) write them here, not among the tests */
const RUN_DIR = require("path").join(__dirname, ".pyrun");
require("fs").mkdirSync(RUN_DIR, { recursive: true });
const D = require("./load.js")();
const { audit } = require("./audit.js");
const { pgzPre, isGame, isPygame, played } = require("./pgzpre.js");
const only = process.argv.slice(2);
let fails = 0, runs = 0;
const bad = (m) => { fails++; console.log("FAIL", m); };

/* input() answers from a list, without printing the prompt (like the app); an exhausted list stops the program */
const PRE = (inputs) => `import builtins as _b\n_q = ${JSON.stringify(inputs || [])}\ndef _inp(p=""):\n    if not _q:\n        raise EOFError("no more input")\n    return _q.pop(0)\n_b.input = _inp\n`;
const PRE_LINES = 7;
function py(code, inputs) {
  runs++;
  try { const raw = execFileSync("python3", ["-c", PRE(inputs) + pgzPre(code) + code], { cwd: RUN_DIR, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 15000 }); return { out: D.norm(raw), raw, err: null }; }
  catch (e) { return { out: D.norm(e.stdout || ""), raw: e.stdout || "", err: ((e.stderr || "").trim().split("\n").pop()) || "timeout", stderr: e.stderr || "" }; }
}
const ctxOf = (inputs, out, src, images) => ({ inputs: inputs || [], images: images || 0, out, src });
const imagesOf = (src) => (/plt\.show\s*\(/.test(src) ? 1 : 0);

function runTests(tag, d, src, label) {
  if (!d.tests) return;
  const ts = d.tests(src).filter(Boolean);
  if (!ts.length) bad(`${tag} tests empty for the ${label}`);
  for (const tc of ts) {
    const r = py(tc.code, tc.inputs);
    if (r.err || !tc.ok(r.out, r.raw)) bad(`${tag} test failed on the ${label}: ${tc.desc} -> ${JSON.stringify(r.out)} ${r.err || ""}`);
  }
}
/* true if a program passes the main check and all the hidden tests */
function passes(d, src, inputs) {
  const r = py(src, inputs);
  if (r.err) return false;
  if (!d.check(r.out, src, ctxOf(inputs, r.out, src, imagesOf(src)))) return false;
  for (const tc of (d.tests ? d.tests(src) : []).filter(Boolean)) { const t = py(tc.code, tc.inputs); if (t.err || !tc.ok(t.out, t.raw)) return false; }
  return true;
}

const ids = D.WORLDS.flatMap((w) => w.levels);
const order = D.LEVELS.map((x) => x.id);
/* "Indovina il numero" with the whole course, then every other project's own build levels in their places */
for (const project of Object.keys(D.PROJECT_BUILDS)) {
const now = D.useProject(project);
if (now !== project) bad(`useProject(${project}) gave ${now}`);
const pre = project === "guess" ? "" : project + ":";
for (const l of D.LESSONS) {
  /* the SQL world has its own test (sql_test.js) */
  if (D.worldOf(l.id) === "sql") continue;
  if (pre && !D.SLOT_LEVELS.includes(l.id)) continue;
  if (only.length && !only.includes(l.id)) continue;
  if (!ids.includes(l.id)) bad(`${l.id} is not in any folder`);
  if (D.SLOT_LEVELS.includes(l.id) && l.project !== project && D.PROJECT_BUILDS[project][l.id]) bad(`${pre}${l.id} isn't marked as ${project}'s`);
  for (const lang of ["it", "en"]) {
    const d = l[lang], tag = `${pre}${l.id}/${lang}`;
    if (!d || !d.title || !d.task) { bad(tag + " missing title or task"); continue; }
    if (!D.FILES[l.id]) bad(tag + " has no file name");
    /* theory examples run (or fail on purpose) */
    (d.theory || []).filter((b) => typeof b !== "string").forEach((b, k) => {
      const r = py(played(b.code), ["7", "7", "7", "stop", "esci", "exit"]);
      if (!!r.err !== !!b.error) bad(`${tag} example ${k}: ${r.err || "no error but error expected"}`);
    });
    if (l.kind === "quiz") {
      if (!Array.isArray(d.quiz) || !d.quiz.length) { bad(tag + " quiz without questions"); continue; }
      if (!!l.review !== (d.quiz.length >= 3)) { if (l.review) bad(tag + " a review needs at least 3 questions"); }
      d.quiz.forEach((q, k) => {
        const qt = `${tag} q${k + 1}`;
        if (q.spot) {
          const n = q.code.split("\n").length;
          if (!(q.correct >= 0 && q.correct < n)) bad(qt + " spot line out of range");
          else if (!q.code.split("\n")[q.correct].trim()) bad(qt + " the right line is empty");
          /* "Python stops with a XError on line N": the question tells the truth */
          const at = (q.q || "").match(/\b(?:riga|line) (\d+)/), kind = (q.q || "").match(/\b(\w+Error)\b/);
          if (at && /si ferma|stops/.test(q.q)) {
            const r = py(q.code, q.inputs || ["20"]);
            const lines = [...(r.stderr || "").matchAll(/line (\d+)/g)].map((x) => +x[1] - PRE_LINES - (pgzPre(q.code) ? 1 : 0));
            if (!r.err) bad(qt + " the program doesn't stop with an error");
            else if (lines.pop() !== +at[1]) bad(`${qt} the error isn't on line ${at[1]}: ${r.err}`);
            else if (kind && !r.err.startsWith(kind[1])) bad(`${qt} the error isn't a ${kind[1]}: ${r.err}`);
          }
          return;
        }
        if (new Set(q.options).size !== q.options.length) bad(qt + " duplicate options");
        if (!(q.correct >= 0 && q.correct < q.options.length)) bad(qt + " correct out of range");
        if (!q.explain) bad(qt + " no explanation");
        if (!q.code) return;
        const r = py(q.code, q.inputs);
        if (q.err) { if (!r.err) bad(qt + " should raise an error"); if (q.out !== undefined && r.out !== q.out) bad(`${qt} output before the error ${JSON.stringify(r.out)} != ${JSON.stringify(q.out)}`); }
        else if (r.err || r.out !== q.options[q.correct]) bad(`${qt} answer ${JSON.stringify(q.options[q.correct])} != ${JSON.stringify(r.out)} ${r.err || ""}`);
      });
      if (l.it.quiz.length !== l.en.quiz.length) bad(l.id + " quiz length differs between languages");
      /* questions that say which folder they come from: one per folder, never from a later one; a review
         that promises a question for every folder must cover them all */
      const folders = d.quiz.map((q) => q.folder).filter((f) => f != null);
      if (folders.length) {
        const here = D.WORLDS.findIndex((w) => w.levels.includes(l.id));
        if (folders.length !== d.quiz.length) bad(tag + " only some questions say their folder");
        if (new Set(folders).size !== folders.length) bad(tag + " two questions from the same folder");
        if (folders.some((f) => !(f >= 0 && f <= here))) bad(tag + " a question from a folder that comes later");
        const every = (d.theory || []).some((b) => typeof b === "string" && /ogni cartella|each folder/i.test(b));
        if (every && folders.length !== here + 1) bad(`${tag} promises one question per folder but has ${folders.length} for ${here + 1} folders`);
      }
      continue;
    }
    if (!d.hints || d.hints.length !== 2) bad(tag + " needs 2 hints");
    if (!!l.it.tests !== !!l.en.tests) bad(tag + " tests only in one language");
    const sample = d.sample || l.sample || [];
    /* games with a random secret are played here with loaded dice, like their hidden tests */
    const rig = l.rig ? "import random\nrandom.randint = lambda a, b: " + l.rig + "\n" : "";
    const r = py(rig + d.solution, sample);
    if (r.err) { bad(`${tag} solution error: ${r.err}`); continue; }
    if (isGame(d.solution) || isPygame(d.solution)) { const g = py(played(rig + d.solution), sample); if (g.err) bad(`${tag} the solution's game stops: ${g.err}`); }
    const ctx = ctxOf(sample, r.out, d.solution, imagesOf(d.solution));
    if (!d.check(r.out, d.solution, ctx)) bad(`${tag} solution rejected; output=${JSON.stringify(r.out)}`);
    if (d.expect) { const ex = d.expect(ctx); if (ex !== r.out) bad(`${tag} expect ${JSON.stringify(ex)} != solution output ${JSON.stringify(r.out)}`); }
    else if (!d.why && !["plot"].includes(l.id)) bad(`${tag} has neither expect nor why`);
    runTests(tag, d, d.solution, "solution");
    if (l.kind === "order") {
      if (!d.lines || d.lines.length < 3) bad(tag + " order needs lines");
      const flat = d.lines.map((x) => x.trim()).join("\n");
      if (l.indent && flat !== d.solution && passes(d, flat, sample)) bad(tag + " passes even without indentation");
      const rev = d.lines.slice().reverse().join("\n");
      if (passes(d, rev, sample)) bad(tag + " passes in reverse order");
      if (l.it.lines.length !== l.en.lines.length) bad(l.id + " order lines differ in number between languages");
    } else {
      if (d.starter === undefined) bad(tag + " no starter");
      const fill = /___/.test(d.starter || "");
      if (!fill && passes(d, d.starter || "pass", sample)) bad(`${tag} starter already passes`);
    }
  }
}

/* Static audits on the whole course, in play order, with this project's build levels */
const { problems } = audit(D.LESSONS, order);
for (const p of problems) bad(pre + p);
}
D.useProject("guess");
/* structure */
for (const id of ids) if (!D.LESSON_BY_ID[id]) bad("folder level without lesson: " + id);
if (new Set(ids).size !== ids.length) bad("duplicate level in folders");
for (const w of D.WORLDS) {
  if (w.id === "bonus") continue;
  const b = w.levels.filter((id) => D.LESSON_BY_ID[id].boss);
  if (b.length !== 1 || w.levels[w.levels.length - 1] !== b[0]) bad("folder boss must be last: " + w.id);
  const has = (f) => w.levels.some((id) => f(D.LESSON_BY_ID[id]));
  if (!has((x) => x.build) && w.id !== "w6") bad("folder without a build level: " + w.id);
  if (!has((x) => x.review)) bad("folder without a review: " + w.id);
  if (!has((x) => x.kind === "quiz" && !x.review) && w.id !== "w0") bad("folder without a predict quiz: " + w.id);
}
console.log(`\n${D.LESSONS.length} lessons, ${runs} Python runs`);
console.log(fails ? `COURSE: ${fails} problem(s)` : "COURSE: ALL OK");
process.exit(fails ? 1 : 0);
