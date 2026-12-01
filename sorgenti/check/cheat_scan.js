/* Which levels can be passed by printing the expected text by hand? (report only) */
const { execFileSync } = require("child_process");
/* programs that write files (the 06 levels) write them here, not among the tests */
const RUN_DIR = require("path").join(__dirname, ".pyrun");
require("fs").mkdirSync(RUN_DIR, { recursive: true });
const D = require("./load.js")();
const PRE = (inputs) => `import builtins as _b\n_q = ${JSON.stringify(inputs || [])}\ndef _inp(p=""):\n    if not _q:\n        raise EOFError("no more input")\n    return _q.pop(0)\n_b.input = _inp\n`;
const { pgzPre } = require("./pgzpre.js");
const py = (code, inputs) => { try { const raw = execFileSync("python3", ["-c", PRE(inputs) + pgzPre(code) + code], { cwd: RUN_DIR, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 15000 }); return { out: D.norm(raw), raw, err: null }; } catch (e) { return { out: D.norm(e.stdout || ""), raw: e.stdout || "", err: "x" }; } };
const weak = [];
/* the whole course with the first project, then the Build levels of every other project */
const scan = (list, tag) => { for (const l of list) {
  if (l.kind === "quiz" || l.kind === "order") continue;
  const d = l.it, sample = d.sample || l.sample || [];
  const rig = l.rig ? "import random\nrandom.randint = lambda a, b: " + l.rig + "\n" : "";
  const r = py(rig + d.solution, sample);
  if (r.err) continue;
  /* the cheat: same inputs asked, then the expected text printed as a constant */
  const asks = (d.solution.match(/input\s*\(/g) || []).length ? sample.map(() => "input()").join("\n") + "\n" : "";
  const cheat = asks + r.out.split("\n").map((x) => "print(" + JSON.stringify(x) + ")").join("\n");
  const c = py(cheat, sample);
  const ctx = { inputs: sample, images: 0, out: c.out, src: cheat };
  let ok = !c.err && d.check(c.out, cheat, ctx);
  if (ok) for (const tc of (d.tests ? d.tests(cheat) : []).filter(Boolean)) { const t = py(tc.code, tc.inputs); if (t.err || !tc.ok(t.out, t.raw)) { ok = false; break; } }
  if (ok) weak.push(l.id + (tag ? " (" + tag + ")" : l.boss ? " (boss)" : ""));
} };
scan(D.LESSONS, "");
for (const p of Object.keys(D.PROJECT_BUILDS).slice(1)) { D.useProject(p); scan(D.LESSONS.filter((l) => l.build), p); }
D.useProject(Object.keys(D.PROJECT_BUILDS)[0]);
console.log(weak.length ? "Hard-coding passes: " + weak.join(", ") : "No level passes with hard-coded output");
