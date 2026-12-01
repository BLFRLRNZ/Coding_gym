/* The static audits for every project (each with its own build levels in their places): node audit_all.js */
const D = require("./load.js")();
const { audit } = require("./audit.js");
let n = 0;
for (const project of Object.keys(D.PROJECT_BUILDS)) {
  D.useProject(project);
  const order = D.LEVELS.map((x) => x.id);
  const { problems } = audit(D.LESSONS, order);
  for (const p of problems) { n++; console.log(project + ": " + p); }
}
D.useProject("guess");
console.log(n ? `${n} problems` : "AUDIT (all projects): ALL OK");
