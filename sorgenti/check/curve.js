const fs = require("fs"), vm = require("vm");
const src = fs.readFileSync(__dirname + "/../src/data.js", "utf8");
const ctx = { console, btoa: (s) => Buffer.from(s, "binary").toString("base64"), atob: (s) => Buffer.from(s, "base64").toString("binary"), crypto: require("crypto").webcrypto, TextEncoder, TextDecoder };
vm.createContext(ctx);
vm.runInContext(src + "\nthis.LEVELS = LEVELS; this.LB = LESSON_BY_ID;", ctx);
const lines = (s) => String(s || "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
for (const L of ctx.LEVELS) {
  const les = ctx.LB[L.id], d = les.it;
  const start = lines(d.starter), sol = lines(d.solution);
  const pool = [...start]; let write = 0;
  for (const l of sol) { const i = pool.indexOf(l); if (i >= 0) pool.splice(i, 1); else write++; }
  const kind = les.kind === "quiz" ? "quiz" : start.length && sol.length - write > 0 ? (les.boss ? "boss-fix" : "modifica") : "scrivi";
  console.log([L.id, kind, write, sol.length].join("\t"));
}
