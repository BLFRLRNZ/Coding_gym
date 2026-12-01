const fs = require("fs"), vm = require("vm");
const src = fs.readFileSync(__dirname + "/../src/data.js", "utf8");
const ctx = { console, btoa: (s) => Buffer.from(s, "binary").toString("base64"), atob: (s) => Buffer.from(s, "base64").toString("binary"), crypto: require("crypto").webcrypto, TextEncoder, TextDecoder };
vm.createContext(ctx);
vm.runInContext(src + "\nthis.LEVELS = LEVELS; this.LB = LESSON_BY_ID; this.WORLDS = WORLDS; this.FILES = FILES;", ctx);
const strip = (h) => String(h).replace(/<pre>/g, "\n").replace(/<\/p>\s*<p>/g, "\n").replace(/<li>/g, "\n - ").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
const lang = process.argv[2] || "it";
let cur = -1;
for (const L of ctx.LEVELS) {
  if (L.w !== cur) { cur = L.w; const W = ctx.WORLDS[L.w]; console.log(`\n\n######## ${W.dir[lang]} — ${W[lang].name} (${W[lang].tag})`); }
  const les = ctx.LB[L.id], d = les[lang];
  console.log(`\n=== [${L.id}] ${ctx.FILES[L.id][lang === "en" ? 1 : 0]} — ${d.title}${les.boss ? " (BOSS)" : ""}${les.kind ? " kind=" + les.kind : ""}${d.kind ? " kind=" + d.kind : ""}`);
  const keys = Object.keys(d).filter((k) => !["title", "theory", "task", "starter", "solution", "hint", "check"].includes(k));
  if (keys.length) console.log("  other keys:", keys.join(", "));
  for (const part of d.theory || []) {
    if (typeof part === "string") console.log(strip(part));
    else if (part.code) console.log("```\n" + part.code + "\n```");
    else console.log("[part]", JSON.stringify(part).slice(0, 400));
  }
  if (d.quiz || les.quiz) console.log("QUIZ:", JSON.stringify(d.quiz || les.quiz).slice(0, 1500));
  console.log("--- COMPITO:", strip(d.task || ""));
  if (d.starter) console.log("--- STARTER:\n" + d.starter);
  if (d.solution) console.log("--- SOLUZIONE:\n" + d.solution);
  if (d.hint) console.log("--- HINT:", strip(d.hint));
  if (les.inputs || d.inputs) console.log("--- INPUTS:", String(JSON.stringify(les.inputs || d.inputs)));
  if (les.tests || d.tests) console.log("--- TESTS:", String(typeof (les.tests || d.tests) === "function" ? (les.tests || d.tests) : JSON.stringify(les.tests || d.tests)).slice(0, 700));
  const lk = Object.keys(les).filter((k) => !["id", "it", "en"].includes(k));
  if (lk.length) console.log("  lesson keys:", lk.join(", "));
}
