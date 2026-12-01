/* Extra checks for the review: things used in a level that only that same level introduces, hidden tests the task
   doesn't announce, lessons with many new things, examples the theory asks to change. */
const D = require("./load.js")();
const { tokensOf } = require("./audit.js");
const order = D.LEVELS.map((l) => l.id);
const taughtAt = {};
order.forEach((id, k) => (D.LESSON_BY_ID[id].teaches || []).forEach((t) => { if (!(t in taughtAt)) taughtAt[t] = k; }));
const strip = (h) => String(h).replace(/<[^>]+>/g, " ");
console.log("== 1. Quiz questions that use something introduced only in that same level ==");
order.forEach((id, k) => {
  const l = D.LESSON_BY_ID[id];
  if (l.kind !== "quiz") return;
  const d = l.it, prose = (d.theory || []).filter((b) => typeof b === "string").map(strip).join(" ");
  d.quiz.forEach((q, i) => {
    if (!q.code) return;
    const fresh = [...tokensOf(q.code)].filter((t) => taughtAt[t] === k);
    if (fresh.length) console.log(`  ${id} Q${i + 1}: ${fresh.join(", ")}`);
  });
});
console.log("\n== 2. Hidden tests not announced in the task ==");
const announce = /verificher|prover|altri valori|altri punteggi|altre parole|più temperature|tanti numeri|dadi/i;
order.forEach((id) => {
  const l = D.LESSON_BY_ID[id], d = l.it;
  if (!d.tests || !d.solution) return;
  const n = d.tests(d.solution).filter(Boolean).length;
  if (n && !announce.test(strip(d.task))) console.log(`  ${id} (${n} test)`);
});
console.log("\n== 3. New things per level (3 or more) ==");
order.forEach((id) => { const t = D.LESSON_BY_ID[id].teaches || []; if (t.length >= 3) console.log(`  ${id}: ${t.length} -> ${t.join(", ")}`); });
console.log("\n== 4. Theory that asks to change an example (examples are editable: a list, not a problem) ==");
order.forEach((id) => {
  const l = D.LESSON_BY_ID[id];
  const prose = (l.it.theory || []).filter((b) => typeof b === "string").map(strip).join(" ");
  const m = prose.match(/[^.]*\b(Prova a cambiare|cambia|modifica)[^.]*\./i);
  if (m) console.log(`  ${id} [${l.kind || "code"}]: ${m[0].trim()}`);
});
console.log("\n== 5. Levels without hidden tests (code levels) ==");
console.log("  " + order.filter((id) => { const l = D.LESSON_BY_ID[id]; return l.kind !== "quiz" && !l.it.tests; }).join(", "));
console.log("\n== 6. Spot questions that ask which line to fix ==");
order.forEach((id) => { const l = D.LESSON_BY_ID[id]; if (l.kind === "quiz") l.it.quiz.forEach((q, i) => { if (q.spot) console.log(`  ${id} Q${i + 1}: ${q.q}`); }); });
