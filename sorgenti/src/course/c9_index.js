
/* ---------- The Python world: folders, files and the full list of levels ---------- */
const LESSONS = [].concat(C00, C01, C02, C03, C04, C05, C06, CBONUS);
const PY_WORLDS = [
  { id: "w0", dir: { it: "00_inizio", en: "00_start" }, mascot: "cursy", levels: ["print", "how", "errors", "rules", "comments", "ripasso0", "build0", "boss0"],
    it: { name: "Prima di iniziare", tag: "Come legge Python, print e le regole" }, en: { name: "Before you start", tag: "How Python reads, print and the rules" } },
  { id: "w1", dir: { it: "01_basi", en: "01_basics" }, mascot: "bit", levels: ["var", "num", "update", "cambia", "divmod", "fstr", "typeof", "types", "input", "ripasso1", "build1", "boss1"],
    it: { name: "Le basi", tag: "Variabili, conti, tipi e input" }, en: { name: "The basics", tag: "Variables, math, types and input" } },
  { id: "w2", dir: { it: "02_decisioni", en: "02_decisions" }, mascot: "graffa", levels: ["bool", "ifblock", "ifelse", "if", "elifq", "textcmp", "logic", "parity", "ripasso2", "build2", "boss2"],
    it: { name: "Decisioni", tag: "Vero, falso, if e blocchi" }, en: { name: "Decisions", tag: "True, false, if and blocks" } },
  { id: "w3", dir: { it: "03_cicli", en: "03_loops" }, mascot: "pip", levels: ["for", "step", "rangeq", "count", "list", "listlen", "listmod", "listmore", "loop", "best", "index", "enumzip", "grid", "while", "whilein", "continue", "ripasso3", "build3", "boss3"],
    it: { name: "Ripetere", tag: "Cicli, contatori e liste" }, en: { name: "Repeating", tag: "Loops, counters and lists" } },
  { id: "w4", dir: { it: "04_funzioni", en: "04_functions" }, mascot: "graffa", levels: ["str", "strmeth", "splitjoin", "vowels", "strsearch", "builtins", "def0", "params", "def", "retq", "tuple", "build4a", "fcall", "pgzwin", "pgzkeys", "pgzclick", "ripasso4", "build4", "boss4"],
    it: { name: "Testo e funzioni", tag: "Stringhe, def, return e tuple, poi la finestra del gioco" }, en: { name: "Text and functions", tag: "Strings, def, return and tuples, then the game window" } },
  { id: "w5", dir: { it: "05_strumenti", en: "05_tools" }, mascot: "floppy", levels: ["dict", "dictget", "dictloop", "dictkeys", "dictq", "try", "retry", "raisefinally", "mod", "build5a", "math", "fmt", "imports", "comp", "sets", "sortkey", "ripasso5", "build5", "boss5"],
    it: { name: "Strumenti", tag: "Dizionari, errori, moduli e insiemi" }, en: { name: "Tools", tag: "Dictionaries, errors, modules and sets" } },
  { id: "w6", dir: { it: "06_file_e_oggetti", en: "06_files_and_objects" }, mascot: "pip", levels: ["files", "filelines", "class", "method", "classq", "state", "build6a", "objlist", "ripasso6", "final", "boss6"],
    it: { name: "File e oggetti", tag: "File, classi e sfida finale" }, en: { name: "Files and objects", tag: "Files, classes and final challenge" } },
  { id: "bonus", dir: { it: "07_librerie", en: "07_libraries" }, mascot: "bit", levels: ["pip", "build7", "build8", "numpy", "plot"],
    it: { name: "Librerie", tag: "pip, il gioco con pygame, numpy e grafici" }, en: { name: "Libraries", tag: "pip, the game with pygame, numpy and charts" } }
];
/* Every level is a file inside its folder: [Italian, English]. The number in front comes from the level's
   position in the folder (bosses have none), so a new level renumbers the files after it by itself. */
const FILE_BASE = {
  print: ["primo_programma.py", "first_program.py"], how: ["prevedi_print.py", "predict_print.py"], rules: ["regole.py", "rules.py"],
  comments: ["commenti.py", "comments.py"], errors: ["errori.py", "errors.py"], ripasso0: ["ripasso.py", "review.py"],
  build0: ["costruisci_copertina.py", "build_cover.py"], boss0: ["boss_benvenuto.py", "boss_welcome.py"], var: ["variabili.py", "variables.py"],
  num: ["numeri.py", "numbers.py"], update: ["aggiornare.py", "updating.py"], cambia: ["prevedi_valori.py", "predict_values.py"],
  divmod: ["resto.py", "remainder.py"], fstr: ["fstring.py", "fstrings.py"], typeof: ["tipi.py", "types.py"],
  types: ["conversioni.py", "conversions.py"], input: ["input.py", "input.py"], ripasso1: ["ripasso.py", "review.py"],
  build1: ["costruisci_gioco.py", "build_game.py"], boss1: ["boss_calcolo.py", "boss_math.py"], bool: ["vero_falso.py", "true_false.py"],
  ifblock: ["primo_if.py", "first_if.py"], ifelse: ["else.py", "else.py"], if: ["piu_casi.py", "many_cases.py"],
  elifq: ["prevedi_elif.py", "predict_elif.py"], logic: ["and_or_not.py", "and_or_not.py"], textcmp: ["testo.py", "text.py"],
  parity: ["pari_dispari.py", "even_odd.py"], ripasso2: ["ripasso.py", "review.py"], build2: ["costruisci_gioco.py", "build_game.py"],
  boss2: ["boss_termometro.py", "boss_thermometer.py"], for: ["for.py", "for.py"], step: ["passo.py", "step.py"],
  rangeq: ["prevedi_range.py", "predict_range.py"], count: ["contare.py", "counting.py"], list: ["liste.py", "lists.py"],
  listlen: ["len_e_in.py", "len_and_in.py"], listmod: ["modificare.py", "changing.py"], listmore: ["altri_metodi.py", "more_methods.py"], loop: ["scorrere.py", "looping.py"], best: ["il_migliore.py", "the_best.py"],
  index: ["posizioni.py", "positions.py"], enumzip: ["enumerate_zip.py", "enumerate_zip.py"], grid: ["griglie.py", "grids.py"], while: ["while.py", "while.py"], whilein: ["break.py", "break.py"], continue: ["continue.py", "continue.py"],
  ripasso3: ["ripasso.py", "review.py"], build3: ["costruisci_gioco.py", "build_game.py"], boss3: ["boss_scontrino.py", "boss_receipt.py"],
  str: ["testo.py", "text.py"], strmeth: ["metodi.py", "methods.py"], splitjoin: ["split_join.py", "split_join.py"], strsearch: ["cercare.py", "searching.py"], vowels: ["vocali.py", "vowels.py"], builtins: ["funzioni_pronte.py", "ready_made_functions.py"],
  def0: ["def.py", "def.py"], params: ["parametri.py", "parameters.py"], def: ["return.py", "return.py"],
  retq: ["prevedi_return.py", "predict_return.py"], tuple: ["tuple.py", "tuples.py"], fcall: ["insieme.py", "together.py"], pgzwin: ["finestra.py", "window.py"], pgzkeys: ["tasti.py", "keys.py"],
  pgzclick: ["clic_e_tempo.py", "clicks_and_time.py"], ripasso4: ["ripasso.py", "review.py"],
  build4a: ["costruisci_verdetto.py", "build_verdict.py"], build4: ["costruisci_partita.py", "build_play.py"], boss4: ["boss_funzioni.py", "boss_functions.py"], dict: ["dizionari.py", "dicts.py"],
  dictget: ["chiavi.py", "keys.py"], dictloop: ["contare.py", "counting.py"], dictkeys: ["chiavi_valori.py", "keys_values.py"], dictq: ["prevedi_dizionari.py", "predict_dicts.py"],
  try: ["try.py", "try.py"], retry: ["chiedere_ancora.py", "ask_again.py"], raisefinally: ["raise_finally.py", "raise_finally.py"], mod: ["moduli_random.py", "random_module.py"], imports: ["importare.py", "importing.py"], math: ["moduli_math.py", "math_module.py"], fmt: ["formato.py", "formatting.py"],
  comp: ["liste_veloci.py", "comprehensions.py"], sets: ["insiemi.py", "sets.py"], sortkey: ["ordinare_key.py", "sorting_key.py"], ripasso5: ["ripasso.py", "review.py"], build5a: ["costruisci_dadi.py", "build_dice.py"], build5: ["costruisci_livelli.py", "build_levels.py"],
  boss5: ["boss_rubrica.py", "boss_phonebook.py"], files: ["file.py", "files.py"], filelines: ["righe_file.py", "file_lines.py"], class: ["classi.py", "classes.py"], method: ["metodi.py", "methods.py"],
  classq: ["prevedi_oggetti.py", "predict_objects.py"], state: ["stato.py", "state.py"], objlist: ["squadra.py", "team.py"],
  ripasso6: ["grande_ripasso.py", "big_review.py"], build6a: ["costruisci_giocatore.py", "build_player.py"], final: ["sfida_finale.py", "final_challenge.py"], boss6: ["boss_contatore.py", "boss_counter.py"],
  pip: ["pip_install.py", "pip_install.py"], build7: ["costruisci_colori.py", "build_colours.py"], build8: ["costruisci_pygame.py", "build_pygame.py"],
  numpy: ["numpy.py", "numpy.py"], plot: ["grafici.py", "charts.py"]
};
const FILES = {};
/* the folders of every world (the SQL world adds its own) */
const FILE_WORLDS = [PY_WORLDS];
/* a project's build level can have file names of its own (file: [Italian, English]) */
function nameFiles(byId) {
  for (const w of FILE_WORLDS.flat()) w.levels.forEach((id, k) => {
    const own = (byId && byId[id] && byId[id].file) || FILE_BASE[id];
    FILES[id] = own.map((f) => (f.startsWith("boss_") ? f : String(k + 1).padStart(2, "0") + "_" + f));
  });
}
nameFiles(null);
/* Normalise: a fixed expected output becomes a function; an "order" level's solution is its lines; a part of the
   game starts from the solution of the part before (the app uses the learner's own code when there is one) */
function readyLessons(list) {
  const byId = Object.fromEntries(list.map((l) => [l.id, l]));
  for (const l of list) for (const lang of ["it", "en"]) {
    const d = l[lang];
    if (typeof d.expect === "string") { const v = d.expect; d.expect = () => v; }
    if (l.kind === "order" && !d.solution) d.solution = d.lines.join("\n");
    if (l.from && d.starter === undefined) d.starter = byId[l.from][lang].solution + "\n\n";
  }
  return byId;
}
const LESSON_FROM = readyLessons(LESSONS);
