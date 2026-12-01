/* ---------- The SQL world: folders, files and levels ---------- */
const SQL_LESSONS = [].concat(
  typeof SQL_C00 !== "undefined" ? SQL_C00 : [],
  typeof SQL_C01 !== "undefined" ? SQL_C01 : [],
  typeof SQL_C02 !== "undefined" ? SQL_C02 : [],
  typeof SQL_C03 !== "undefined" ? SQL_C03 : [],
  typeof SQL_C04 !== "undefined" ? SQL_C04 : [],
  typeof SQL_C05 !== "undefined" ? SQL_C05 : [],
  typeof SQL_C06 !== "undefined" ? SQL_C06 : [],
  typeof SQL_C07 !== "undefined" ? SQL_C07 : []
);
/* Every folder of the SQL world; a folder is in the path once all its lessons are written */
const SQL_FOLDERS = [
  { id: "s0", dir: { it: "00_tabelle", en: "00_tables" }, mascot: "nocciola", levels: ["s_db", "s_cols", "s_prev0", "s_err", "s_rip0", "s_build0", "s_boss0"],
    it: { name: "Tabelle", tag: "Cos'è un database, SELECT e le colonne" }, en: { name: "Tables", tag: "What a database is, SELECT and the columns" } },
  { id: "s1", dir: { it: "01_filtri", en: "01_filters" }, mascot: "bit", levels: ["s_where", "s_text", "s_andor", "s_prev1", "s_inbet", "s_like", "s_null", "s_rip1", "s_build1", "s_boss1"],
    it: { name: "Filtri", tag: "WHERE, confronti, testo e valori vuoti" }, en: { name: "Filters", tag: "WHERE, comparisons, text and empty values" } },
  { id: "s2", dir: { it: "02_ordine", en: "02_sorting" }, mascot: "graffa", levels: ["s_order", "s_limit", "s_distinct", "s_prev2", "s_calc", "s_textfn", "s_coalesce", "s_rip2", "s_build2", "s_boss2"],
    it: { name: "Ordine e calcoli", tag: "ORDER BY, LIMIT, DISTINCT e i conti" }, en: { name: "Sorting and maths", tag: "ORDER BY, LIMIT, DISTINCT and calculations" } },
  { id: "s3", dir: { it: "03_contare", en: "03_counting" }, mascot: "nocciola", levels: ["s_count", "s_agg", "s_group", "s_prev3", "s_having", "s_dates", "s_rip3", "s_build3", "s_boss3"],
    it: { name: "Contare", tag: "COUNT, SUM, AVG, GROUP BY, HAVING e le date" }, en: { name: "Counting", tag: "COUNT, SUM, AVG, GROUP BY, HAVING and dates" } },
  { id: "s4", dir: { it: "04_unire", en: "04_joins" }, mascot: "pip", levels: ["s_keys", "s_join", "s_prev4", "s_left", "s_joingroup", "s_rip4", "s_build4", "s_boss4"],
    it: { name: "Più tabelle", tag: "Le chiavi, JOIN e LEFT JOIN" }, en: { name: "Several tables", tag: "Keys, JOIN and LEFT JOIN" } },
  { id: "s5", dir: { it: "05_modificare", en: "05_changing" }, mascot: "floppy", levels: ["s_insert", "s_update", "s_delete", "s_prev5", "s_trans", "s_create", "s_rules", "s_alter", "s_index", "s_rip5", "s_build5", "s_boss5"],
    it: { name: "Cambiare i dati", tag: "INSERT, UPDATE, DELETE, transazioni e tabelle" }, en: { name: "Changing data", tag: "INSERT, UPDATE, DELETE, transactions and tables" } },
  { id: "s6", dir: { it: "06_sottoquery", en: "06_subqueries" }, mascot: "nocciola", levels: ["s_sub", "s_subin", "s_exists", "s_case", "s_prev6", "s_union", "s_with", "s_view", "s_rank", "s_rip6", "s_build6", "s_boss6"],
    it: { name: "Domande dentro domande", tag: "Sottoquery, EXISTS, UNION, WITH, viste e posizioni" }, en: { name: "Questions inside questions", tag: "Subqueries, EXISTS, UNION, WITH, views and rankings" } },
  { id: "s7", dir: { it: "07_python", en: "07_python" }, mascot: "pip", levels: ["s_py", "s_pyloop", "s_pyparams", "s_pysave", "s_pymany", "s_pyerror", "s_prev7", "s_build7"],
    it: { name: "SQL e Python", tag: "sqlite3: il programma che ricorda" }, en: { name: "SQL and Python", tag: "sqlite3: the program that remembers" } }
];
const SQL_BY_ID = Object.fromEntries(SQL_LESSONS.map((l) => [l.id, l]));
const SQL_WORLDS = SQL_FOLDERS.filter((w) => w.levels.every((id) => SQL_BY_ID[id]));
Object.assign(FILE_BASE, {
  s_db: ["database.sql", "database.sql"], s_cols: ["colonne.sql", "columns.sql"], s_prev0: ["prevedi_select.sql", "predict_select.sql"],
  s_err: ["errori.sql", "errors.sql"], s_rip0: ["ripasso.sql", "review.sql"], s_build0: ["costruisci_cartellone.sql", "build_board.sql"],
  s_boss0: ["boss_punteggio.sql", "boss_score.sql"],
  s_where: ["where.sql", "where.sql"], s_text: ["testo.sql", "text.sql"], s_andor: ["and_or_not.sql", "and_or_not.sql"],
  s_prev1: ["prevedi_where.sql", "predict_where.sql"], s_inbet: ["in_between.sql", "in_between.sql"], s_like: ["like.sql", "like.sql"],
  s_null: ["null.sql", "null.sql"], s_rip1: ["ripasso.sql", "review.sql"], s_build1: ["costruisci_ricerca.sql", "build_search.sql"],
  s_boss1: ["boss_chi_cera.sql", "boss_who_was_there.sql"],
  s_order: ["order_by.sql", "order_by.sql"], s_limit: ["limit.sql", "limit.sql"], s_distinct: ["distinct.sql", "distinct.sql"],
  s_prev2: ["prevedi_ordine.sql", "predict_order.sql"], s_calc: ["calcoli.sql", "maths.sql"], s_textfn: ["funzioni_testo.sql", "text_functions.sql"], s_coalesce: ["coalesce.sql", "coalesce.sql"],
  s_rip2: ["ripasso.sql", "review.sql"], s_build2: ["costruisci_classifica.sql", "build_leaderboard.sql"], s_boss2: ["boss_moneta.sql", "boss_coin.sql"],
  s_count: ["count.sql", "count.sql"], s_agg: ["somme_medie.sql", "sums_averages.sql"], s_group: ["group_by.sql", "group_by.sql"],
  s_prev3: ["prevedi_gruppi.sql", "predict_groups.sql"], s_having: ["having.sql", "having.sql"], s_dates: ["date.sql", "dates.sql"], s_rip3: ["ripasso.sql", "review.sql"],
  s_build3: ["costruisci_statistiche.sql", "build_stats.sql"], s_boss3: ["boss_movente.sql", "boss_motive.sql"],
  s_keys: ["chiavi.sql", "keys.sql"], s_join: ["join.sql", "join.sql"], s_prev4: ["prevedi_join.sql", "predict_join.sql"],
  s_left: ["left_join.sql", "left_join.sql"], s_joingroup: ["join_e_gruppi.sql", "join_and_groups.sql"], s_rip4: ["ripasso.sql", "review.sql"],
  s_build4: ["costruisci_record.sql", "build_records.sql"], s_boss4: ["boss_tessera.sql", "boss_card.sql"],
  s_insert: ["insert.sql", "insert.sql"], s_update: ["update.sql", "update.sql"], s_delete: ["delete.sql", "delete.sql"],
  s_prev5: ["prevedi_modifiche.sql", "predict_changes.sql"], s_trans: ["transazioni.sql", "transactions.sql"], s_create: ["create_table.sql", "create_table.sql"],
  s_alter: ["alter_table.sql", "alter_table.sql"], s_rules: ["regole_check.sql", "check_rules.sql"], s_index: ["indici.sql", "indexes.sql"], s_rip5: ["ripasso.sql", "review.sql"],
  s_build5: ["costruisci_tornei.sql", "build_tournaments.sql"], s_boss5: ["boss_copia.sql", "boss_backup.sql"],
  s_sub: ["sottoquery.sql", "subqueries.sql"], s_subin: ["in_select.sql", "in_select.sql"], s_exists: ["exists.sql", "exists.sql"], s_union: ["union.sql", "union.sql"], s_with: ["with.sql", "with.sql"], s_case: ["case.sql", "case.sql"],
  s_prev6: ["prevedi_sottoquery.sql", "predict_subqueries.sql"], s_view: ["viste.sql", "views.sql"], s_rank: ["posizioni.sql", "rankings.sql"],
  s_rip6: ["grande_ripasso.sql", "big_review.sql"], s_build6: ["costruisci_posizioni.sql", "build_rankings.sql"], s_boss6: ["boss_alibi.sql", "boss_alibi.sql"],
  s_py: ["sqlite3.py", "sqlite3.py"], s_pyloop: ["righe.py", "rows.py"], s_pyparams: ["parametri.py", "parameters.py"],
  s_pysave: ["salvare.py", "saving.py"], s_pymany: ["executemany.py", "executemany.py"], s_pyerror: ["integrity_error.py", "integrity_error.py"], s_prev7: ["prevedi_python.py", "predict_python.py"], s_build7: ["costruisci_memoria.py", "build_memory.py"]
});
/* An SQL lesson: "check" holds what the task asks to write (must: [{re, it, en}]), the rest is compared with the
   solution on the databases by the app. "order" levels give their solution in lines. Folder 07 is Python (engine "py").
   Every SQL lesson needs the full Python (SQLite is inside it): on the basic one they can be skipped. */
function readySql(list) {
  for (const l of list) {
    l.needs = "full";
    const needs = l.must || [];
    if (l.engine === "py") {
      /* folder 07: a Python program passes when it has what the task asks for and prints what the solution prints
         on the same database with the same answers (the app works that out: ctx.twin) */
      if (l.kind !== "quiz") for (const lang of ["it", "en"]) {
        const d = l[lang];
        d.twin = true;
        d.check = (o, c, x) => needs.every((n) => n.re.test(c)) && !!x && x.twin != null && o === x.twin;
        d.why = (o, c, x) => { const n = needs.find((y) => !y.re.test(c)); return n ? n[lang] : !x || x.twin == null ? sqlPyNoTwin(lang, x && x.twinStatus) : null; };
        d.expect = (x) => (x && x.twin != null ? x.twin : null);
      }
      continue;
    }
    l.sql = true;
    for (const lang of ["it", "en"]) {
      const d = l[lang];
      if (l.kind === "order" && !d.solution) d.solution = d.lines.join("\n");
      d.check = (o, c) => needs.every((n) => n.re.test(c));
      d.why = (o, c) => { const n = needs.find((x) => !x.re.test(c)); return n ? n[lang] : null; };
    }
  }
}
readySql(SQL_LESSONS);
LESSONS.push(...SQL_LESSONS.filter((l) => SQL_WORLDS.some((w) => w.levels.includes(l.id))));
FILE_WORLDS.push(SQL_WORLDS);
nameFiles(null);
