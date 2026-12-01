/* Readable dump of the whole course for a review: node review_dump.js it|en > file */
const D = require("./load.js")();
const lang = process.argv[2] || "it";
const strip = (h) => String(h).replace(/<pre class="term-sample">/g, "\n[TERMINALE]\n").replace(/<\/pre>/g, "\n[/TERMINALE]").replace(/<\/p>\s*<p>/g, "\n").replace(/<li>/g, "\n - ").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
const ind = (s, p = "    ") => String(s).split("\n").map((l) => p + l).join("\n");
let cur = -1, n = 0;
for (const L of D.LEVELS) {
  if (L.w !== cur) { cur = L.w; const W = D.WORLDS[L.w]; console.log(`\n\n################ ${W.dir[lang]} — ${W[lang].name} (${W[lang].tag})`); }
  n++;
  const les = D.LESSON_BY_ID[L.id], d = les[lang];
  const flags = [les.kind || "code", les.review && "review", les.build && "build", les.boss && "BOSS", les.indent && "indent", les.needs && "needs:" + les.needs, les.rig && "rig:" + les.rig].filter(Boolean).join(" ");
  console.log(`\n=== #${n} [${L.id}] ${D.fileName(L.id, lang)} — ${d.title}   {${flags}}  teaches: ${(les.teaches || []).join(", ") || "-"}`);
  console.log("TEORIA:");
  for (const part of d.theory || []) {
    if (typeof part === "string") console.log(ind(strip(part)));
    else console.log(ind("```" + (part.error ? " (errore voluto)" : "") + "\n" + part.code + "\n```"));
  }
  console.log("COMPITO: " + strip(d.task || ""));
  if (d.quiz) d.quiz.forEach((q, k) => {
    console.log(`  Q${k + 1}${q.spot ? " (tocca la riga)" : ""}: ${q.q || "(Cosa stampa?)"}`);
    if (q.code) console.log(ind(q.code, "      | "));
    if (q.options) q.options.forEach((o, i) => console.log(`      ${i === q.correct ? "*" : "-"} ${JSON.stringify(o)}`));
    if (q.spot) console.log(`      riga giusta: ${q.correct + 1}`);
    console.log(`      spiegazione: ${q.explain}`);
  });
  if (d.lines) console.log("RIGHE (ordine giusto):\n" + ind(d.lines.join("\n"), "      | "));
  if (d.starter !== undefined && les.kind !== "order") console.log("STARTER:" + (d.starter.trim() ? "\n" + ind(d.starter.replace(/\n$/, ""), "      | ") : " (vuoto)"));
  if (d.solution && les.kind !== "order") console.log("SOLUZIONE:\n" + ind(d.solution, "      | "));
  (d.hints || []).forEach((h, i) => console.log(`AIUTO ${i + 1}: ${h}`));
  const sample = d.sample || les.sample;
  if (sample) console.log("INPUT DI PROVA: " + JSON.stringify(sample));
  if (d.tests && d.solution) { try { const ts = d.tests(d.solution).filter(Boolean); ts.forEach((tc) => console.log(`TEST NASCOSTO: ${tc.desc}${tc.inputs ? " inputs=" + JSON.stringify(tc.inputs) : ""}${tc.rand ? " (dadi)" : ""}`)); } catch (e) { console.log("TEST: errore " + e.message); } }
  if (d.check) console.log("CHECK: " + String(d.check).replace(/\s+/g, " ").slice(0, 260));
  if (d.why) console.log("WHY: " + String(d.why).replace(/\s+/g, " ").slice(0, 200));
}
