/* Only the static audits, quickly: node audit_run.js */
const D = require("./load.js")();
const { audit } = require("./audit.js");
const order = D.WORLDS.flatMap((w) => w.levels);
const { problems } = audit(D.LESSONS, order);
for (const p of problems) console.log(p);
console.log(problems.length ? `${problems.length} problems` : "AUDIT: ALL OK");
