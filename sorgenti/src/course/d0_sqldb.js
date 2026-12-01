/* ================= The SQL world: databases, programs and checks =================
   The .sql files run on SQLite inside the Python engine (src/sqlrun.py, the module _pp_sql). Every lesson names its
   database: "sala" (the arcade: players, games, matches), "caso" (the evening of the rigged record), "casocopia" (the
   same with the night's backup) or "casofix" (the evening once the record is put right). Each one is written here in both languages; the checks also use
   hidden copies with other data (generated from a seed), so a query must work on any data, not just on these. */

/* Values that change with the language (names of people don't) */
const SQL_EN = {
  "Roma": "Rome", "Milano": "Milan", "Torino": "Turin", "Napoli": "Naples", "Bologna": "Bologna",
  "Indovina il numero": "Guess the number", "Labirinto": "Maze", "Forza 4": "Connect Four", "Campo minato": "Minesweeper",
  "azione": "action", "logica": "logic", "memoria": "memory", "moneta": "coin", "fine": "end"
};
const sqlVal = (v, lang) => (lang === "en" && typeof v === "string" && SQL_EN[v] ? SQL_EN[v] : v);
const sqlLit = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");

/* Tables: [italian, english] names; columns [italian, english, type]; a type can name another table as {table} */
const SQL_T = {
  giocatori: { name: ["giocatori", "players"], cols: [["id", "id", "INTEGER PRIMARY KEY"], ["nome", "name", "TEXT"], ["citta", "city", "TEXT"],
    ["nascita", "born", "INTEGER"], ["monete", "coins", "INTEGER"]] },
  giochi: { name: ["giochi", "games"], cols: [["id", "id", "INTEGER PRIMARY KEY"], ["titolo", "title", "TEXT"], ["tipo", "kind", "TEXT"],
    ["difficolta", "difficulty", "INTEGER"], ["gettoni", "tokens", "INTEGER"]] },
  partite: { name: ["partite", "matches"], cols: [["id", "id", "INTEGER PRIMARY KEY"], ["giocatore", "player", "INTEGER REFERENCES {giocatori}(id)"],
    ["gioco", "game", "INTEGER REFERENCES {giochi}(id)"], ["punti", "score", "INTEGER"], ["giorno", "day", "TEXT"]] },
  serata: { name: ["serata", "evening"], cols: [["id", "id", "INTEGER PRIMARY KEY"], ["ora", "time", "TEXT"], ["giocatore", "player", "TEXT"],
    ["gioco", "game", "TEXT"], ["punti", "score", "INTEGER"]] },
  ingressi: { name: ["ingressi", "entries"], cols: [["giocatore", "player", "TEXT"], ["entrata", "came_in", "TEXT"], ["uscita", "went_out", "TEXT"]] },
  cabinato: { name: ["cabinato", "cabinet"], cols: [["id", "id", "INTEGER PRIMARY KEY"], ["ora", "time", "TEXT"], ["evento", "event", "TEXT"], ["tessera", "card", "INTEGER"]] },
  tessere: { name: ["tessere", "cards"], cols: [["numero", "number", "INTEGER PRIMARY KEY"], ["giocatore", "player", "TEXT"]] },
  copia: { name: ["copia", "backup"], cols: [["id", "id", "INTEGER PRIMARY KEY"], ["ora", "time", "TEXT"], ["giocatore", "player", "TEXT"],
    ["gioco", "game", "TEXT"], ["punti", "score", "INTEGER"]] }
};
const sqlTable = (t, lang) => SQL_T[t].name[lang === "en" ? 1 : 0];
const sqlCol = (t, c, lang) => { const col = SQL_T[t].cols.find((x) => x[0] === c); return col ? col[lang === "en" ? 1 : 0] : c; };

/* The arcade. The nine games of Arcode (the same in every copy, so their ids can be named in a task); players and
   matches are the lesson's. "Indovina il numero" has never been played; Fabio and Nico have never played. */
const SALA_GAMES = [[1, "Indovina il numero", "logica", 1, 1], [2, "Labirinto", "azione", 1, 1], [3, "Memory", "memoria", 1, 1],
  [4, "Snake", "azione", 2, 2], [5, "Forza 4", "logica", 2, 1], [6, "2048", "logica", 2, 2], [7, "Breakout", "azione", 2, 2],
  [8, "Campo minato", "logica", 3, 2], [9, "Tetris", "azione", 3, 3]];
const SALA = {
  giocatori: [[1, "Ada", "Torino", 2009, 120], [2, "Bruno", "Roma", 1987, 45], [3, "Carla", "Milano", 2011, 300], [4, "Dario", "Napoli", 2008, 80],
    [5, "Elena", "Roma", 2012, 150], [6, "Fabio", null, 1995, 20], [7, "Giulia", "Torino", 2010, 210], [8, "Hugo", "Milano", 1979, 60],
    [9, "Irene", "Bologna", 2013, 95], [10, "Luca", "Roma", 2007, 0], [11, "Marta", "Napoli", 2009, 175], [12, "Nico", null, 2014, 30],
    [13, "Olga", "Bologna", 1990, 140], [14, "Paolo", "Milano", 2010, 260], [15, "Rita", "Torino", 2006, 55], [16, "Sara", "Roma", 2011, 190]],
  giochi: SALA_GAMES,
  partite: [[1, 1, 7, 2991, "2026-02-15"], [2, 9, 3, 705, "2026-02-18"], [3, 16, 6, 17240, "2026-02-18"], [4, 2, 5, 72, "2026-02-18"],
    [5, 7, 6, 18840, "2026-02-18"], [6, 10, 4, 384, "2026-02-20"], [7, 5, 7, 1865, "2026-02-20"], [8, 7, 6, 12710, "2026-02-20"],
    [9, 10, 6, 3940, "2026-02-21"], [10, 15, 9, 26010, "2026-02-21"], [11, 1, 7, 2771, "2026-02-21"], [12, 7, 2, 521, "2026-02-25"],
    [13, 14, 3, 367, "2026-02-26"], [14, 4, 3, 999, "2026-02-27"], [15, 9, 6, 17080, "2026-02-27"], [16, 3, 4, 534, "2026-02-28"],
    [17, 15, 6, 4830, "2026-02-28"], [18, 7, 4, 90, "2026-03-01"], [19, 7, 3, 363, "2026-03-01"], [20, 2, 6, 13580, "2026-03-01"],
    [21, 10, 9, 36610, "2026-03-01"], [22, 5, 9, 7690, "2026-03-03"], [23, 15, 7, 2687, "2026-03-03"], [24, 9, 4, 122, "2026-03-04"],
    [25, 8, 9, 35290, "2026-03-05"], [26, 16, 7, 2050, "2026-03-06"], [27, 15, 4, 235, "2026-03-09"], [28, 3, 6, 12370, "2026-03-11"],
    [29, 8, 6, 14010, "2026-03-11"], [30, 9, 9, 35610, "2026-03-11"], [31, 15, 9, 28850, "2026-03-11"], [32, 16, 4, 557, "2026-03-12"],
    [33, 9, 2, 318, "2026-03-13"], [34, 14, 6, 2900, "2026-03-14"], [35, 2, 7, 2503, "2026-03-14"], [36, 8, 5, 52, "2026-03-15"],
    [37, 8, 6, 19150, "2026-03-16"], [38, 16, 8, 921, "2026-03-16"], [39, 16, 2, 141, "2026-03-16"], [40, 8, 2, 478, "2026-03-18"],
    [41, 4, 9, 13370, "2026-03-18"], [42, 3, 7, 1179, "2026-03-19"], [43, 14, 7, 1149, "2026-03-20"], [44, 11, 5, 66, "2026-03-20"],
    [45, 1, 5, 31, "2026-03-21"], [46, 5, 6, 2620, "2026-03-22"], [47, 14, 6, 16250, "2026-03-22"], [48, 2, 4, 535, "2026-03-22"],
    [49, 1, 2, 479, "2026-03-23"], [50, 13, 9, 39270, "2026-03-23"], [51, 11, 9, 4970, "2026-03-24"], [52, 8, 2, 186, "2026-03-26"],
    [53, 2, 4, 308, "2026-03-27"], [54, 5, 3, 762, "2026-03-28"], [55, 3, 8, 345, "2026-03-28"], [56, 15, 6, 15160, "2026-03-29"],
    [57, 7, 7, 1722, "2026-03-29"], [58, 13, 5, 45, "2026-03-29"], [59, 15, 9, 9170, "2026-03-29"], [60, 14, 7, 2251, "2026-03-30"]]
};

/* A small random generator with a seed: the hidden copies are always the same */
function sqlRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const SALA_NAMES = ["Alba", "Bea", "Ciro", "Dina", "Elio", "Ezio", "Fede", "Gaia", "Gino", "Ines", "Ivo", "Lara", "Leo", "Mara", "Max",
  "Mirko", "Nadia", "Noemi", "Omar", "Pia", "Remo", "Rocco", "Sofia", "Teo", "Tina", "Ugo", "Vanni", "Zoe"];
const SALA_CITIES = ["Roma", "Milano", "Torino", "Napoli", "Bologna"];
/* score range of every game but the first (the one nobody plays changes from copy to copy) */
const SALA_RANGE = { 1: [1, 10], 2: [120, 980], 3: [200, 1000], 4: [50, 640], 5: [10, 99], 6: [1100, 19800], 7: [300, 3000], 8: [100, 990], 9: [2400, 45600] };
function salaCopy(seed) {
  const r = sqlRng(seed), pick = (a) => a[Math.floor(r() * a.length)], int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const names = SALA_NAMES.slice().sort(() => r() - 0.5).slice(0, int(14, 18)).sort();
  /* coins and years all different: an order on them never ties */
  const coins = new Set(), years = new Set();
  const players = names.map((nm, i) => {
    let c; do { c = int(0, 64) * 5; } while (coins.has(c)); coins.add(c);
    let y; do { y = int(1975, 2015); } while (years.has(y)); years.add(y);
    return [i + 1, nm, SALA_CITIES[i % 5], y, c];
  });
  /* every city twice or more, one or two without a city; then shuffled */
  const nulls = int(1, 2);
  for (let k = 0; k < nulls; k++) players[players.length - 1 - k][2] = null;
  const cities = players.map((p) => p[2]).sort(() => r() - 0.5);
  players.forEach((p, i) => { p[2] = cities[i]; });
  /* one game nobody plays (not Snake or Tetris), one or two players who never play */
  const idle = pick([1, 2, 3, 5, 8]);
  const lazy = new Set(players.slice().sort(() => r() - 0.5).slice(0, int(1, 2)).map((p) => p[0]));
  const games = [2, 3, 4, 5, 6, 7, 8, 9, 1].filter((g) => g !== idle);
  const active = players.filter((p) => !lazy.has(p[0]));
  const used = new Set(), rows = [];
  const total = int(45, 70);
  for (let k = 0; k < total; k++) {
    const pl = k < active.length * 2 ? active[k % active.length][0] : pick(active)[0];
    const g = k < games.length * 2 ? games[k % games.length] : pick(games);
    const [lo, hi] = SALA_RANGE[g];
    let s; do { s = int(lo, hi); if (g === 6 || g === 9) s = Math.floor(s / 10) * 10; } while (used.has(s)); used.add(s);
    const d = new Date(Date.UTC(2026, 1, 15 + int(0, 44)));
    rows.push([pl, g, s, d.toISOString().slice(0, 10)]);
  }
  rows.sort((a, b) => (a[3] < b[3] ? -1 : a[3] > b[3] ? 1 : 0));
  return { giocatori: players, giochi: SALA_GAMES, partite: rows.map((x, i) => [i + 1].concat(x)) };
}

/* The evening of 14 March. Roles: C the Tetris champion (framed), V who did it, U whose card was used, A and B
   inside at 22:41, E1 and E2 gone before, D arrived after. tetris: V's Tetris scores (fewer than C's record). The
   match of 22:41 was played with U's card for TRUE points; then it was changed to C with FAKE points. */
function caseDb(o, fixed) {
  const { C, V, U, A, B, E1, E2, D } = o.who, card = o.card;
  const ev = [["20:35", C, "Tetris", o.champ], ["20:48", E1, "Memory", 640], ["21:02", E2, "Snake", 290]];
  const vt = ["21:05", "21:34", "22:02", "22:20"].slice(0, o.tetris.length);
  o.tetris.forEach((s, k) => ev.push([vt[k], V, "Tetris", s]));
  ev.push(["21:12", A, "Snake", 420], ["21:20", C, "Breakout", 2100], ["21:47", B, "2048", 8400], ["22:15", U, "Snake", 380],
    ["22:28", A, "Memory", 720], ["22:38", U, "Snake", 455], ["22:40", B, "Breakout", 1850], ["22:41", U, "Tetris", o.truth],
    ["22:44", A, "Campo minato", 610]);
  ev.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const real = ev.map((e, i) => [i + 1].concat(e));
  const rigged = real.map((r) => (r[1] === "22:41" && r[3] === "Tetris" ? [r[0], r[1], C, "Tetris", o.fake] : r));
  const cab = [["20:30", "moneta", card.C], ["20:35", "fine", card.C]];
  vt.forEach((t) => { const [h, m] = t.split(":").map(Number), st = h * 60 + m - 7; cab.push([`${String(Math.floor(st / 60)).padStart(2, "0")}:${String(st % 60).padStart(2, "0")}`, "moneta", card.V], [t, "fine", card.V]); });
  cab.push(["22:31", "moneta", card.U], ["22:41", "fine", card.U]);
  cab.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const entries = [[C, "20:20", "21:30"], [E2, "20:25", "21:15"], [E1, "20:40", "22:10"], [V, "20:55", "23:00"], [A, "21:00", "22:58"],
    [B, "21:40", "22:55"], [U, "22:05", "22:59"], [D, "22:50", "23:00"]];
  const cards = Object.entries(card).map(([k, n]) => [n, o.who[k]]).sort((a, b) => a[0] - b[0]);
  return { serata: fixed ? real : rigged, ingressi: entries, cabinato: cab.map((c, i) => [i + 1].concat(c)), tessere: cards, copia: real };
}
const CASE_MAIN = { who: { C: "Zeno", V: "Vera", U: "Ugo", A: "Ada", B: "Bruno", E1: "Carla", E2: "Sara", D: "Dario" },
  card: { C: 3, E1: 5, E2: 7, V: 8, A: 9, B: 11, U: 12, D: 14 }, champ: 45200, tetris: [31800, 36500, 38900], truth: 39800, fake: 999999 };
const CASE_COPIES = [
  { who: { C: "Ivo", V: "Lia", U: "Teo", A: "Nora", B: "Remo", E1: "Gaia", E2: "Omar", D: "Pia" },
    card: { C: 4, E1: 6, E2: 2, V: 10, A: 13, B: 1, U: 15, D: 7 }, champ: 44100, tetris: [29900, 33400, 35100, 41300], truth: 37700, fake: 888888 },
  { who: { C: "Mia", V: "Elio", U: "Bea", A: "Ciro", B: "Tina", E1: "Max", E2: "Leo", D: "Zoe" },
    card: { C: 9, E1: 3, E2: 12, V: 5, A: 2, B: 14, U: 6, D: 11 }, champ: 42800, tetris: [30100, 38200, 27600], truth: 36100, fake: 990000 }
];

/* Which tables each database has, and its data in every copy (0 = the lesson's, then the hidden ones) */
const SQL_DBS = {
  sala: { file: ["sala_giochi.db", "arcade.db"], tables: ["giocatori", "giochi", "partite"], copies: [SALA, salaCopy(7), salaCopy(33)] },
  caso: { file: ["caso.db", "case.db"], tables: ["serata", "ingressi", "cabinato", "tessere"],
    copies: [caseDb(CASE_MAIN), caseDb(CASE_COPIES[0]), caseDb(CASE_COPIES[1])] },
  /* the night's backup appears in folder 05, when there's a changed row to find and put right */
  casocopia: { file: ["caso.db", "case.db"], tables: ["serata", "ingressi", "cabinato", "tessere", "copia"],
    copies: [caseDb(CASE_MAIN), caseDb(CASE_COPIES[0]), caseDb(CASE_COPIES[1])] },
  casofix: { file: ["caso.db", "case.db"], tables: ["serata", "ingressi", "cabinato", "tessere"],
    copies: [caseDb(CASE_MAIN, true), caseDb(CASE_COPIES[0], true), caseDb(CASE_COPIES[1], true)] }
};
const sqlDbFile = (key, lang) => SQL_DBS[key].file[lang === "en" ? 1 : 0];

/* The script that builds a database: its tables, then its rows */
const SQL_SETUPS = {};
function sqlSetup(key, lang, copy = 0) {
  const k = key + ":" + lang + ":" + copy;
  if (SQL_SETUPS[k]) return SQL_SETUPS[k];
  const db = SQL_DBS[key], data = db.copies[copy];
  const out = db.tables.map((t) => {
    const name = sqlTable(t, lang);
    const cols = SQL_T[t].cols.map((c) => `${c[lang === "en" ? 1 : 0]} ${c[2].replace(/\{(\w+)\}/g, (_, x) => sqlTable(x, lang))}`).join(", ");
    const rows = data[t].map((r) => "(" + r.map((v) => sqlLit(sqlVal(v, lang))).join(", ") + ")");
    return `CREATE TABLE ${name} (${cols});\n` + (rows.length ? `INSERT INTO ${name} VALUES\n${rows.join(",\n")};\n` : "");
  }).join("");
  return (SQL_SETUPS[k] = out);
}

/* ---------- The programs that run SQL in the Python engine ---------- */
/* Python takes a JSON string as it is: the setup and the statements travel inside one */
const pyStr = (s) => JSON.stringify(String(s));
/* the database of a lesson (in memory, from its script) or of the Lab (a file that remembers) */
const sqlLessonDb = (key, lang) => ({ key: key + ":" + lang, setup: sqlSetup(key, lang) });
const sqlFileDb = (lang) => ({ key: "file:" + sqlDbFile("sala", lang), path: sqlDbFile("sala", lang), setup: sqlSetup("sala", lang) });
const sqlProgram = (fn, db, src) => `import sqlite3, json, _pp_sql\n_pp_sql.${fn}(json.loads(${pyStr(JSON.stringify(db))}), ${pyStr(src)})\n`;
const sqlRunProgram = (src, db) => sqlProgram("run", db, src);
const sqlReplProgram = (src, db) => sqlProgram("repl", db, src);
/* What a check compares, in the lesson's language: the tables to look at after the statements are named in Italian;
   the database's own have their English names, the ones the lesson creates are matched by the order of CREATE in
   the two solutions */
function sqlCmp(lv, lang) {
  const cmp = Object.assign({}, lv.cmp || {});
  if (!Array.isArray(cmp.state) || lang === "it") return cmp;
  const made = (src) => [...String(src).matchAll(/\bCREATE\s+(?:TABLE|VIEW)\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)/gi)].map((m) => m[1]);
  const it = made(lv.it.solution), en = made(lv.en.solution);
  cmp.state = cmp.state.map((t) => (SQL_T[t] ? sqlTable(t, lang) : it.indexOf(t) >= 0 && en[it.indexOf(t)] ? en[it.indexOf(t)] : t));
  return cmp;
}
/* The check: the learner's statements and the solution's on the lesson's database and the hidden ones */
function sqlCheckProgram(lv, src, lang) {
  const db = SQL_DBS[lv.db], dbs = db.copies.map((_, k) => sqlSetup(lv.db, lang, k));
  return `import sqlite3, json, _pp_sql\n_pp_sql.check(*json.loads(${pyStr(JSON.stringify([dbs, src, lv[lang].solution, sqlCmp(lv, lang)]))}))\n`;
}
/* The lessons of folder 07 are Python programs that open the arcade's file: their hidden tests run in a folder of
   their own, on a new copy of it (copy 0 is the lesson's) */
const sqlPyPrelude = (lang, copy = 0) => `import os as _os, tempfile as _tf, _pp_sql\n_os.chdir(_tf.mkdtemp())\n_pp_sql.make_file(${pyStr(sqlDbFile("sala", lang))}, ${pyStr(sqlSetup("sala", lang, copy))})\ndel _os, _tf\n`;
/* What a program of folder 07 prints depends on the database, which the learner can change in the Lab: so it's
   compared with what the solution prints on the same data. In the app the solution runs on a copy of the learner's
   file as it was before the run, with the same answers (sqlPySnapProgram). A hidden test does it in one program, on a
   new copy of the arcade: the solution first, in a namespace of its own, then a marker, then the learner's program on
   another new copy of the same data; "after" adds lines that look into the database once each one has finished */
const SQLPY_MARK = "~~ arcode: il tuo programma ~~";
const sqlTwinSplit = (o) => {
  const s = String(o), i = s.indexOf(SQLPY_MARK);
  return i < 0 ? null : [s.slice(0, i).replace(/\n$/, ""), s.slice(i + SQLPY_MARK.length).replace(/^\n/, "")];
};
function sqlPyTwin(lang, copy, sol, code, inputs, desc, after = "", before = "") {
  if (code == null) return null;
  const end = (c) => c.replace(/\s*$/, "\n") + (after ? after.replace(/\s*$/, "\n") : "");
  /* "before": lines that prepare the copy (a table with some rows already in it), run before each of the two */
  const start = sqlPyPrelude(lang, copy) + (before ? before.replace(/\s*$/, "\n") : "");
  return tcase(start + `exec(compile(${pyStr(end(sol))}, "<soluzione>", "exec"), {"__name__": "__main__"})\nprint(${pyStr(SQLPY_MARK)})\n` +
    start + end(code),
    (o) => { const p = sqlTwinSplit(o); return !!p && p[0] === p[1]; }, desc, { inputs: inputs.concat(inputs), twin: true });
}
const sqlPySnapProgram = (snap, sol) => `def _pp_snap(files):\n    import os, tempfile, json, base64\n    os.chdir(tempfile.mkdtemp())\n    for n, d in json.loads(files).items():\n        with open(n, "wb") as f:\n            f.write(base64.b64decode(d))\n_pp_snap(${pyStr(snap)})\ndel _pp_snap\n` + sol;
/* when the solution can't run on the learner's data: the program asked for fewer answers, or the file changed too much */
const SQLPY_NOTWIN = {
  it: { need_input: "Il programma deve fare le domande della consegna con input(), nello stesso ordine: con le tue risposte, alla soluzione ne mancava una.",
    error: (f) => `Non riesco a provare la soluzione sul tuo database: forse ${f} è cambiato troppo nel Lab. Puoi farlo ripartire da capo dal riquadro Database del Lab.` },
  en: { need_input: "The program must ask the task's questions with input(), in the same order: with your answers, the solution was missing one.",
    error: (f) => `I can't try the solution on your database: maybe ${f} changed too much in the Lab. You can start it again from scratch in the Lab's Database box.` }
};
const sqlPyNoTwin = (lang, status) => (status === "need_input" ? SQLPY_NOTWIN[lang].need_input : SQLPY_NOTWIN[lang].error(sqlDbFile("sala", lang)));

/* SQL's own words, for the colours and for the checks of what each lesson teaches */
const SQL_KW = new Set(("SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN ORDER BY ASC DESC LIMIT OFFSET DISTINCT AS GROUP HAVING " +
  "JOIN INNER LEFT RIGHT FULL OUTER CROSS ON USING INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX DROP ALTER ADD COLUMN " +
  "PRIMARY KEY FOREIGN REFERENCES UNIQUE DEFAULT CHECK CASE WHEN THEN ELSE END EXISTS UNION ALL WITH OVER PARTITION IF BEGIN COMMIT " +
  "ROLLBACK TRANSACTION INTEGER TEXT REAL BLOB NUMERIC AUTOINCREMENT COLLATE NOCASE RECURSIVE EXCEPT INTERSECT ROWS RANGE PRAGMA EXPLAIN QUERY PLAN").split(" "));
const SQL_FN = new Set("COUNT SUM AVG MIN MAX ROUND ABS UPPER LOWER LENGTH SUBSTR TRIM REPLACE COALESCE IFNULL INSTR RANK DENSE_RANK ROW_NUMBER CAST DATE STRFTIME RANDOM PRINTF".split(" "));
const SQL_CONST = new Set(["NULL", "TRUE", "FALSE", "CURRENT_DATE", "CURRENT_TIME"]);
