
/* ================= App ================= */
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const code = $("code"), hl = $("hl"), hlPre = $("hlpre"), gutter = $("gutter"), term = $("term"), panel = $("panel");
const grid = $("grid"), editorCard = $("editor-card"), termCard = $("term-card"), symbar = $("symbar");
const runBtn = $("run"), stopBtn = $("stop"), copyBtn = $("copy"), resetBtn = $("reset"), expandBtn = $("expand"), tutBtn = $("tut-btn");
const RUNNER_SRC = $("py-runner").textContent;
const WORKER_SRC = $("py-worker").textContent;
const PYODIDE_URLS = ["https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"];
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
const hostTheme = root.getAttribute("data-theme");
const uid = () => Math.random().toString(36).slice(2, 10);
const rnd = () => Math.floor(Math.random() * 1e9);

/* ---------- State ---------- */
/* Every account has its own progress on this device; without an account you play as a guest */
function loadAccounts() {
  try { const a = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "null"); if (a && a.users && typeof a.users === "object") return a; } catch (e) {}
  return { current: null, users: {} };
}
let ACC = loadAccounts();
if (ACC.current && !ACC.users[ACC.current]) ACC.current = null;
function saveAccounts() { try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(ACC)); } catch (e) {} }
const storeKey = () => stateKeyFor(ACC.current);
function readState(key) { try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v && typeof v === "object" ? v : null; } catch (e) { return null; } }
function defaultLang() { try { return (navigator.language || "it").toLowerCase().startsWith("it") ? "it" : "en"; } catch (e) { return "it"; } }
const DEFAULTS = () => ({ lang: defaultLang(), mode: "lessons", view: "worlds", world: "python", current: 0, stars: {}, attempt: {}, bytes: 0, code: {}, won: {}, programs: [], active: null,
  fontSize: 14, theme: "auto", sound: true, intro: true, tutorialDone: false, lastBackup: null, project: null, pip: [], places: {}, dbfiles: {}, dbAt: 0,
  unlock: { worlds: false, levels: false }, scenes: {} });
let S = DEFAULTS();
function sanitize() {
  if (!["it", "en"].includes(S.lang)) S.lang = "it";
  if (!["lessons", "free"].includes(S.mode)) S.mode = "lessons";
  if (S.view === "free" || S.view === "term") S.view = "lab";
  if (!["worlds", "map", "lessons", "lab"].includes(S.view)) S.view = "worlds";
  for (const k of ["stars", "attempt", "code", "won", "places", "dbfiles"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
  for (const k in S.stars) if (!LESSON_BY_ID[k] || !(S.stars[k] >= 1 && S.stars[k] <= 3)) delete S.stars[k];
  /* what the Lab's special commands opened, for this account */
  const u = S.unlock && typeof S.unlock === "object" ? S.unlock : {};
  S.unlock = { worlds: u.worlds === true, levels: u.levels === true };
  UNLOCK.worlds = S.unlock.worlds; UNLOCK.levels = S.unlock.levels;
  /* the scenes already seen (a world's first opening has one) */
  const sc = S.scenes && typeof S.scenes === "object" && !Array.isArray(S.scenes) ? S.scenes : {};
  S.scenes = {};
  for (const k in sc) if (sc[k] === true && SCENES[k]) S.scenes[k] = true;
  /* the world being played: one that's ready and open (SQL opens after Python's part 7) */
  if (!worldOpen(S.world, S.stars)) S.world = "python";
  useWorld(S.world);
  for (const k in S.places) if (typeof S.places[k] !== "string") delete S.places[k];
  for (const k in S.dbfiles) if (!/^[\w\-. ]{1,60}\.db$/.test(k) || typeof S.dbfiles[k] !== "string") delete S.dbfiles[k];
  if (!(S.dbAt >= 0)) S.dbAt = 0;
  if (!(S.bytes >= 0)) S.bytes = 0;
  /* the project: one that exists and is ready; whoever already had progress was building "Indovina il numero" */
  if (!(PROJECT_BY_ID[S.project] && PROJECT_BY_ID[S.project].ready)) S.project = Object.keys(S.stars).length ? "guess" : null;
  /* its lessons go in the build levels ("Indovina il numero"'s until one is chosen) */
  useProject(S.project || "guess");
  if (!S.codeAt || typeof S.codeAt !== "object") S.codeAt = {};
  if (!Array.isArray(S.pip)) S.pip = [];
  S.pip = S.pip.filter((x) => typeof x === "string" && /^[\w.\-\[\]=<>!~]{1,60}$/.test(x)).slice(-20);
  /* A new version of the course: stars stay, but drafts and attempts of the changed tasks go. Before version 2
     every task changed; after it, COURSE_CHANGED lists the levels of each version */
  let moved = false;
  if (S.courseVer !== COURSE_VER) {
    const old = S.courseVer;
    moved = !(old >= 2) && (old !== undefined || Object.keys(S.code).length > 0 || Object.keys(S.stars).length > 0);
    if (moved) S.curId = null;
    if (!(old > COURSE_VER)) upgradeDrafts(S);
    S.courseVer = COURSE_VER;
  }
  /* bytes always follow from the stars (first pass + every star), so they can't drift */
  S.bytes = totalBytes(S.stars);
  /* The level in progress is remembered by its id, so new levels can be added before it */
  const at = S.curId ? LEVELS.findIndex((l) => l.id === S.curId) : -1;
  if (at >= 0) S.current = at;
  else if (moved || !(S.current >= 0 && S.current < LEVELS.length)) S.current = maxUnlocked();
  if (!unlocked(S.current)) S.current = maxUnlocked();
  S.curId = LEVELS[S.current].id;
  if (!Array.isArray(S.programs)) S.programs = [];
  S.programs = S.programs.filter((p) => p && typeof p.code === "string" && typeof p.name === "string");
  if (!S.programs.length) { const ex = EXAMPLES[0][S.lang]; S.programs.push({ id: uid(), name: ex.file, code: ex.code }); }
  if (!S.programs.some((p) => p.id === S.active)) S.active = S.programs[0].id;
  if (!(S.fontSize >= 11 && S.fontSize <= 22)) S.fontSize = 14;
  if (!["auto", "light", "dark"].includes(S.theme)) S.theme = "auto";
  S.sound = S.sound !== false;
  S.intro = S.intro !== false;
  if (!(S.termH >= 120 && S.termH <= 1600)) S.termH = 210;
}
(function loadState() {
  try {
    const v3 = readState(storeKey());
    if (v3) { Object.assign(S, v3); return; }
    if (ACC.current) return;
    /* Older versions: keep only the Playground programs and the preferences */
    const v2 = JSON.parse(localStorage.getItem("palestra-python-v2") || "null");
    if (v2 && typeof v2 === "object") for (const k of ["lang", "programs", "active", "fontSize", "theme", "tutorialDone"]) if (v2[k] !== undefined) S[k] = v2[k];
  } catch (e) {}
})();
function save(fromSync) {
  S.updatedAt = Date.now();
  try { localStorage.setItem(storeKey(), JSON.stringify(S)); } catch (e) {}
  if (!fromSync) scheduleSync();
}

const ui = { hint: 0, sol: false, order: null, renaming: false, confirmDel: false, quiz: null, mexpr: "i", msay: "", exCode: {}, settings: { code: false, confirm: false, msg: "" } };
const t = (k, ...a) => { const v = UI[S.lang][k]; return typeof v === "function" ? v(...a) : v; };
const level = () => LEVELS[S.current];
const item = () => LESSON_BY_ID[level().id];
const lesson = () => item()[S.lang];
const isQuiz = () => S.mode === "lessons" && item().kind === "quiz";
const isOrder = () => S.mode === "lessons" && item().kind === "order";
/* Quizzes and "order" levels are played inside the quest box, without the editor */
const noEditor = () => isQuiz() || isOrder();
const activeProgram = () => S.programs.find((p) => p.id === S.active) || S.programs[0];
const termFocus = () => S.view === "lab" && ui.labFocus === "term";
/* On basic Python (Skulpt, when the full one can't load) the levels that need the full one don't block the path */
let skipFull = false;
const passable = (lv) => !!S.stars[lv.id] || (skipFull && LESSON_BY_ID[lv.id].needs === "full");
function maxUnlocked() { let i = 0; while (i < LEVELS.length - 1 && passable(LEVELS[i])) i++; return i; }
/* Levels open in order; a level already completed always stays open (new levels can appear before it); with the
   Lab's command "sblocca livelli" they're all open */
const unlocked = (k) => UNLOCK.levels || k <= maxUnlocked() || !!S.stars[LEVELS[k].id];
const worldMascot = (lv) => lv.boss ? "papera" : WORLDS[lv.w].mascot;
/* The levels of a world, whichever is being played */
const worldLevels = (id) => (id === "sql" ? SQL_LEVELS : PY_LEVELS);
/* At the end of a world: another open world that still has levels to do (SQL done, Python's parts 8–9 still there) */
const otherWorld = () => LANGS.find((L) => L.ready && L.id !== S.world && worldOpen(L.id, S.stars) && worldLevels(L.id).some((lv) => !S.stars[lv.id])) || null;
/* The line of a level passed: the last one of a world says so, naming the world when another one still waits */
function passLine() {
  const last = S.current === LEVELS.length - 1, other = last ? otherWorld() : null;
  return t("pass", last, other ? LANGS.find((L) => L.id === S.world)[S.lang].name : null);
}
/* Into another world: the level reached in the one left is remembered, the other world starts where it was left */
function enterWorld(id) {
  if (!worldOpen(id, S.stars)) return false;
  if (S.view === "lessons") persistEditor();
  if (S.curId) S.places[S.world] = S.curId;
  S.world = useWorld(id);
  const at = S.places[S.world] ? LEVELS.findIndex((l) => l.id === S.places[S.world]) : -1;
  S.current = at >= 0 && unlocked(at) ? at : maxUnlocked();
  S.curId = LEVELS[S.current].id;
  ui.open = null; ui.autoW = null; ui.sel = undefined; ui.quiz = null; ui.order = null; ui.msay = ""; ui.mexpr = "i"; ui.hint = 0; ui.sol = false;
  save();
  /* the first time in a world with a scene, its mascot tells it */
  if (SCENES[id] && !S.scenes[id]) playScene(id);
  return true;
}
/* Is the code at hand SQL? A level of the SQL world (not folder 07's Python) or a .sql file of the Lab */
const isSqlName = (name) => /\.sql$/i.test(name || "");
const sqlNow = () => (S.mode === "free" ? isSqlName(activeProgram().name) : !!(LESSON_BY_ID[level().id] || {}).sql);
/* The database SQL works on: the lesson's (from its script, in memory) or the Lab's file, which remembers */
const sqlDbNow = () => (S.mode === "free" ? sqlFileDb(S.lang) : sqlLessonDb(item().db || "sala", S.lang));
const sqlDbName = () => (S.mode === "free" ? sqlDbFile("sala", S.lang) : sqlDbFile(item().db || "sala", S.lang));
const attempt = (id) => (S.attempt[id] = S.attempt[id] || {});
sanitize();

/* ---------- Runtime state ---------- */
let pyReady = false, pyStatus = "loading", engine = null, pyVersion = "", running = false, stopReq = false;
let pendingInput = null, inputSeq = 0, lastChar = "\n", errLine = 0, lastErr = 0, lastField = null;
let repl = { seed: rnd(), entries: [] };
let promptRow = null, replInput = null, replBuf = [], replBlock = false;
const hist = []; let histIdx = 0, histDraft = "";
let tut = { active: false, step: 0 };
const TUT_SKIP = ["salta", "skip"], TUT_EXIT = ["esci", "exit", "quit"];

/* ---------- Static text, theme, font ---------- */
function applyStatic() {
  root.lang = S.lang;
  document.title = t("title");
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-th]").forEach((el) => { el.innerHTML = t(el.dataset.th); });
  document.querySelectorAll("[data-ta]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.ta));
    if (el.tagName === "BUTTON") el.title = t(el.dataset.ta);
  });
  $("kbdhint").textContent = t("kbd", isMac);
  $("pyver").textContent = pyStatus === "full" ? t("py_full", pyVersion) : pyStatus === "basic" ? t("py_basic") : t("py_" + pyStatus);
  $("sound").setAttribute("aria-pressed", S.sound);
  $("sound").title = t(S.sound ? "soundOn" : "soundOff");
  $("sound").setAttribute("aria-label", t(S.sound ? "soundOn" : "soundOff"));
  $("sound").classList.toggle("muted", !S.sound);
  $("open-settings").title = t("settings");
  $("open-settings").setAttribute("aria-label", t("settings"));
  renderRank();
  renderAcctBtn();
  $("note").textContent = engine === "pyodide" ? t("noteFull") : t("note");
  updateRunUI();
  updateFileName();
  applyContext(true);
}
function applyTheme() {
  if (S.theme === "auto") { if (hostTheme) root.setAttribute("data-theme", hostTheme); else root.removeAttribute("data-theme"); }
  else root.setAttribute("data-theme", S.theme);
}
function applyFont() { root.style.setProperty("--code-size", S.fontSize + "px"); }
function setLang(l) {
  if (l === S.lang) return;
  persistEditor();
  S.lang = l; save();
  ui.msay = ""; ui.order = null;
  applyStatic(); renderPanel();
  if (S.view === "lessons") loadEditor();
}

/* ---------- Zoom ---------- */
/* Double-tap zoom is off everywhere (CSS touch-action). Pinch zoom stays allowed only on the terminal. */
const inTerminal = (e) => !!(e.target && e.target.closest && e.target.closest("#term-card"));
document.addEventListener("gesturestart", (e) => { if (!inTerminal(e)) e.preventDefault(); }, { passive: false });
document.addEventListener("touchmove", (e) => { if (e.touches && e.touches.length > 1 && !inTerminal(e)) e.preventDefault(); }, { passive: false });
/* iPhone zooms in when you tap a text field with small text: a maximum scale stops that, and pinching still works on iPhone */
if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
  const vp = document.querySelector('meta[name="viewport"]');
  if (vp && !/maximum-scale/.test(vp.content)) vp.content += ", maximum-scale=1";
}

/* ---------- Editor ---------- */
/* code is coloured as the language it's in: SQL for the SQL levels and the .sql files, Python otherwise */
const paintCode = (src) => (sqlNow() ? highlightSql(src) : highlight(src));
function refreshEditor() { hl.innerHTML = paintCode(code.value) + "\n"; renderGutter(); syncScroll(); }
function renderGutter() {
  const n = code.value.split("\n").length;
  let h = "";
  for (let i = 1; i <= n; i++) h += (i === errLine ? `<span class="eln">${i}</span>` : i) + "\n";
  gutter.innerHTML = h;
}
function syncScroll() {
  hlPre.scrollTop = code.scrollTop; hlPre.scrollLeft = code.scrollLeft;
  gutter.scrollTop = code.scrollTop;
}
function deleteSelection(el) {
  el.focus();
  let ok = false;
  try { ok = document.execCommand("delete", false); } catch (e) {}
  if (!ok) {
    el.setRangeText("", el.selectionStart, el.selectionEnd, "end");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}
function insertAt(el, text) {
  if (!text) { if (el.selectionStart !== el.selectionEnd) deleteSelection(el); return; }
  el.focus();
  let ok = false;
  try { ok = document.execCommand("insertText", false, text); } catch (e) {}
  if (!ok) {
    el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}
function updateFileName() {
  $("fname").textContent = S.mode === "free" ? activeProgram().name : curFile();
}
/* A part of the game starts from the part before: the learner's own code, if they passed it, else its solution */
function ownCarry(id) {
  const from = LESSON_BY_ID[id].from, own = from && S.stars[from] ? S.won[codeKey(from, S.lang)] : null;
  return typeof own === "string" && own.trim() ? own : null;
}
function starterFor(id) {
  const own = ownCarry(id);
  return own ? own.replace(/\s*$/, "\n\n") : LESSON_BY_ID[id][S.lang].starter;
}
function loadEditor() {
  if (stageEl && !gameNow) closeStage();   /* a game screen left open on an error belongs to the program before */
  if (S.mode === "free") code.value = activeProgram().code;
  else if (noEditor()) code.value = "";
  else {
    const key = codeKey(level().id, S.lang);
    code.value = S.code[key] !== undefined ? S.code[key] : starterFor(level().id);
  }
  errLine = 0;
  code.scrollTop = 0; code.scrollLeft = 0;
  applyContext();
  refreshEditor();
  updateFileName();
}
function persistEditor() {
  if (S.mode === "free") { const p = activeProgram(); if (p && p.code !== code.value) { p.code = code.value; p.mtime = Date.now(); } }
  else if (!noEditor()) {
    const k = codeKey(level().id, S.lang);
    if (S.code[k] !== code.value) { S.code[k] = code.value; S.codeAt[k] = Date.now(); }
  }
  save();
}
let saveTimer;
code.addEventListener("input", () => {
  if (errLine) errLine = 0;
  refreshEditor();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistEditor, 300);
});
code.addEventListener("scroll", syncScroll);
code.addEventListener("click", () => {
  if (S.mode !== "lessons" || code.selectionStart !== code.selectionEnd) return;
  const v = code.value, at = code.selectionStart, re = /_{3,}/g;
  let m;
  while ((m = re.exec(v)) && m.index <= at) if (at <= m.index + m[0].length) { code.setSelectionRange(m.index, m.index + m[0].length); return; }
});
code.addEventListener("focus", () => { lastField = code; });

function smartNewline(el = code) {
  const v = el.value, s = el.selectionStart;
  const ls = v.lastIndexOf("\n", s - 1) + 1;
  const line = v.slice(ls, s);
  let ind = line.match(/^[ \t]*/)[0];
  if (/:\s*(#.*)?$/.test(line)) ind += "    ";
  else if (/^\s*(return|break|continue|pass|raise)\b/.test(line) && ind.length >= 4) ind = ind.slice(4);
  insertAt(el, "\n" + ind);
}
function indentSelection(dedent, el = code) {
  const v = el.value, s = el.selectionStart, e = el.selectionEnd;
  if (!dedent && s === e) { insertAt(el, "    "); return; }
  const ls = v.lastIndexOf("\n", s - 1) + 1;
  const blockEnd = e > s && v[e - 1] === "\n" ? e - 1 : e;
  let le = v.indexOf("\n", blockEnd);
  if (le < 0) le = v.length;
  const block = v.slice(ls, le);
  const out = block.split("\n").map((l) => dedent ? l.replace(/^ {1,4}/, "") : "    " + l).join("\n");
  if (out === block) return;
  el.setSelectionRange(ls, le);
  insertAt(el, out);
  if (s === e) { const pos = Math.max(ls, s + (out.length - block.length)); el.setSelectionRange(pos, pos); }
  else el.setSelectionRange(ls, ls + out.length);
}
code.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); runEditor(); return; }
  if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) { e.preventDefault(); persistEditor(); return; }
  if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); indentSelection(e.shiftKey); return; }
  if (e.key === "Enter" && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault(); smartNewline(); return;
  }
  if (e.key === "Backspace" && code.selectionStart === code.selectionEnd) {
    const s = code.selectionStart, ls = code.value.lastIndexOf("\n", s - 1) + 1;
    const before = code.value.slice(ls, s);
    if (before.length >= 4 && /^ +$/.test(before) && before.length % 4 === 0) {
      e.preventDefault(); code.setSelectionRange(s - 4, s); deleteSelection(code);
    }
  }
});
code.addEventListener("beforeinput", (e) => {
  if (e.inputType === "insertLineBreak" && e.cancelable) { e.preventDefault(); smartNewline(); }
});
/* Straight quotes while typing: curly quotes and odd spaces from the keyboard are swapped as they arrive */
function guardTyping(el) {
  el.addEventListener("beforeinput", (e) => {
    if (e.inputType === "insertText" && e.data && TYPED_FIX.test(e.data) && e.cancelable) {
      e.preventDefault();
      insertAt(el, cleanTyped(e.data));
    }
  });
  el.addEventListener("input", (e) => {
    const ty = e.inputType || "";
    if (!ty.startsWith("insert") || ty === "insertFromPaste" || ty === "insertFromDrop") return;
    const end = el.selectionEnd;
    if (end == null || el.selectionStart !== end) return;
    const start = Math.max(0, end - 40);
    const chunk = el.value.slice(start, end);
    if (!TYPED_FIX.test(chunk)) return;
    const fixed = cleanTyped(chunk);
    el.setRangeText(fixed, start, end, "end");
    if (el === code) refreshEditor();
  }, true);
  el.addEventListener("paste", (e) => {
    const cd = e.clipboardData || window.clipboardData;
    const txt = cd ? cd.getData("text") : "";
    if (!txt || /\n/.test(txt) && el !== code) return;
    const fixed = fixSmartQuotes(txt.replace(/\r/g, ""));
    if (fixed === txt) return;
    e.preventDefault();
    insertAt(el, fixed);
  });
}
guardTyping(code);

copyBtn.onclick = () => {
  const done = () => { copyBtn.textContent = t("copied"); setTimeout(() => { copyBtn.textContent = t("copy"); }, 1500); };
  const fallback = () => { code.focus(); code.select(); };
  try { navigator.clipboard.writeText(code.value).then(done, fallback); } catch (e) { fallback(); }
};
resetBtn.onclick = () => {
  if (running || S.mode === "free" || noEditor()) return;
  code.focus(); code.select();
  insertAt(code, starterFor(level().id));
  persistEditor();
};

/* Quick symbols for phone keyboards: Python's, or SQL's words and signs */
const SYMS = ["⇥", "(", ")", ":", '"', "'", "[", "]", "{", "}", "=", "+", "-", "*", "/", "<", ">", "#", "_", ",", ".", "%"];
const SYMS_SQL = ["SELECT ", "FROM ", "WHERE ", "*", ",", "'", "=", "<", ">", ";", "(", ")", "AND ", "OR ", "ORDER BY ", "GROUP BY ", "JOIN ", "ON ", "AS ", "%", "_", "."];
const symHtml = (list) => list.map((s) => `<button type="button" data-s="${escHtml(s)}"${s.length > 2 ? ' class="word"' : ""}>${escHtml(s.trim())}</button>`).join("");
symbar.innerHTML = symHtml(SYMS);
/* The symbols, the terminal's hint and the prompt follow the language at hand */
let ctxSql = false;
function applyContext(force) {
  const sql = sqlNow();
  if (sql === ctxSql && !force) return;
  ctxSql = sql;
  symbar.innerHTML = symHtml(sql ? SYMS_SQL : SYMS);
  const th = document.querySelector(".thint"); if (th) th.textContent = t(sql ? "sqlTermHint" : "termHint");
  if (promptRow && !replBuf.length) { const ps = promptRow.querySelector(".ps"); if (ps) ps.textContent = sql ? t("sqlPs") : ">>> "; }
}
symbar.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
symbar.addEventListener("mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
symbar.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  let el = lastField && document.body.contains(lastField) && !lastField.disabled ? lastField : null;
  if (!el) el = termFocus() ? (pendingInput ? pendingInput.el : replInput) : code;
  if (el) insertAt(el, b.dataset.s === "⇥" ? "    " : b.dataset.s);
});

/* ---------- Terminal ---------- */
function scrollTerm() { term.scrollTop = term.scrollHeight; }
function termWrite(text, cls, css) {
  if (!text) return;
  if (cls || css) { const sp = document.createElement("span"); if (cls) sp.className = cls; if (css) sp.style.cssText = css; sp.textContent = text; term.appendChild(sp); }
  else term.appendChild(document.createTextNode(text));
  lastChar = text[text.length - 1];
  while (term.childNodes.length > 6000 && term.firstChild !== promptRow) term.removeChild(term.firstChild);
  scrollTerm();
}
/* Colours in a program's output, as in a real terminal: the ANSI codes that rich, colorama and the like write.
   The state carries over from one write to the next, and starts again with every program; an escape cut in two by
   the writes waits for its other half. */
const ANSI_COLS = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
let ansi = null, ansiCarry = "";
const ansiReset = () => { ansi = null; ansiCarry = ""; };
function termOut(text, cls) {
  text = ansiCarry + text; ansiCarry = "";
  if (!ansi && !text.includes("\x1b")) { termWrite(text, cls); return; }
  text = text.replace(/\x1b\][^\x07\x1b]*(\x07|\x1b\\)/g, "");   /* links and window titles: not shown */
  const cut = /\x1b(\[[0-9;]*)?$/.exec(text);
  if (cut) { ansiCarry = cut[0]; text = text.slice(0, cut.index); }
  const re = /\x1b\[([0-9;]*)([A-Za-z])/g;
  let at = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > at) ansiWrite(text.slice(at, m.index), cls);
    if (m[2] === "m") ansiSgr(m[1]);
    at = re.lastIndex;
  }
  if (at < text.length) ansiWrite(text.slice(at).replace(/\x1b/g, ""), cls);
}
/* 256 colours: the 16 named ones, a 6x6x6 cube, 24 greys */
function ansi256(n) {
  if (!(n >= 0 && n <= 255)) return null;
  if (n < 16) return null;
  if (n >= 232) { const v = 8 + (n - 232) * 10; return `rgb(${v},${v},${v})`; }
  const k = n - 16, c = (x) => (x ? 55 + x * 40 : 0);
  return `rgb(${c(Math.floor(k / 36))},${c(Math.floor(k / 6) % 6)},${c(k % 6)})`;
}
function ansiSgr(params) {
  const ps = params === "" ? [0] : params.split(";").map((x) => parseInt(x, 10) || 0);
  const a = ansi || {};
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    if (p === 0) for (const k of Object.keys(a)) delete a[k];
    else if (p === 1) a.b = 1; else if (p === 2) a.d = 1; else if (p === 3) a.i = 1; else if (p === 4) a.u = 1; else if (p === 7) a.r = 1;
    else if (p === 22) { delete a.b; delete a.d; } else if (p === 23) delete a.i; else if (p === 24) delete a.u; else if (p === 27) delete a.r;
    else if ((p >= 30 && p <= 37) || (p >= 90 && p <= 97)) { a.fg = (p >= 90 ? "ab-" : "a-") + ANSI_COLS[p % 10]; delete a.fgc; }
    else if ((p >= 40 && p <= 47) || (p >= 100 && p <= 107)) { a.bg = "ak-" + ANSI_COLS[p % 10]; delete a.bgc; }
    else if (p === 39) { delete a.fg; delete a.fgc; } else if (p === 49) { delete a.bg; delete a.bgc; }
    else if (p === 38 || p === 48) {
      const fg = p === 38, named = ps[i + 1] === 5 && ps[i + 2] < 16 ? ps[i + 2] : -1;
      const css = ps[i + 1] === 5 ? ansi256(ps[i + 2]) : ps[i + 1] === 2 ? `rgb(${ps[i + 2] & 255},${ps[i + 3] & 255},${ps[i + 4] & 255})` : null;
      i += ps[i + 1] === 5 ? 2 : ps[i + 1] === 2 ? 4 : 0;
      if (named >= 0) { if (fg) { a.fg = (named >= 8 ? "ab-" : "a-") + ANSI_COLS[named % 8]; delete a.fgc; } else { a.bg = "ak-" + ANSI_COLS[named % 8]; delete a.bgc; } }
      else if (css) { if (fg) { a.fgc = css; delete a.fg; } else { a.bgc = css; delete a.bg; } }
    }
  }
  ansi = Object.keys(a).length ? a : null;
}
function ansiWrite(text, cls) {
  const a = ansi;
  if (!a) { termWrite(text, cls); return; }
  const c = [cls, a.fg, a.bg, a.b && "a-bold", a.d && "a-dim", a.i && "a-it", a.u && "a-ul", a.r && "a-rev"].filter(Boolean).join(" ");
  termWrite(text, c, (a.fgc ? "color:" + a.fgc + ";" : "") + (a.bgc ? "background:" + a.bgc : ""));
}
function termImage(b64) {
  newline();
  const img = document.createElement("img");
  img.className = "plot"; img.alt = t("imgAlt"); img.src = "data:image/png;base64," + b64;
  img.onload = scrollTerm;
  term.appendChild(img);
  lastChar = "\n";
  scrollTerm();
}
function newline() { if (lastChar !== "\n") termWrite("\n"); }
/* An SQL result: a real table in the terminal, numbers on the right, empty values as NULL */
function termTable(d) {
  newline();
  const box = document.createElement("div"); box.className = "sqlres";
  const cell = (v) => (v === null ? '<td class="null">NULL</td>' : typeof v === "number" ? `<td class="num">${escHtml(String(v))}</td>` : `<td>${escHtml(String(v))}</td>`);
  box.innerHTML = `<div class="sqlwrap"><table><thead><tr>${d.cols.map((c) => `<th>${escHtml(c)}</th>`).join("")}</tr></thead>
    <tbody>${d.rows.map((r) => `<tr>${r.map(cell).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="sqlmeta">${escHtml(t("sqlRows", d.n))}${d.more ? " · " + escHtml(t("sqlMore", d.rows.length)) : ""}</div>`;
  term.appendChild(box);
  lastChar = "\n";
  while (term.childNodes.length > 6000 && term.firstChild !== promptRow) term.removeChild(term.firstChild);
  scrollTerm();
}
function makeInput(aria) {
  const inp = document.createElement("input");
  inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocapitalize", "off");
  inp.setAttribute("autocorrect", "off"); inp.setAttribute("spellcheck", "false");
  inp.setAttribute("enterkeyhint", "send"); inp.setAttribute("aria-label", aria);
  inp.addEventListener("focus", () => { lastField = inp; });
  return inp;
}
/* Waits for a line typed into the terminal; resolves null if the run is stopped */
function askLine(prompt, echo) {
  return new Promise((resolve) => {
    if (prompt) termWrite(String(prompt));
    const f = document.createElement("form"); f.className = "tin";
    const inp = makeInput(t("inputAria")); inp.id = "term-input-" + (++inputSeq);
    f.appendChild(inp); term.appendChild(f);
    pendingInput = { el: inp, form: f, cancel: () => resolve(null) };
    scrollTerm();
    inp.focus({ preventScroll: true });
    f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const v = inp.value;
      f.remove(); pendingInput = null;
      if (echo) { termWrite(v, "typed"); termWrite("\n"); }
      resolve(v);
    });
  });
}

/* Interactive prompt (>>>) */
function showPrompt(cont = false, prefill = "") {
  if (promptRow || !pyReady || running) return;
  newline();
  const f = document.createElement("form"); f.className = "prow";
  const ps = document.createElement("span"); ps.className = "ps"; ps.textContent = sqlNow() ? t(cont ? "sqlPsCont" : "sqlPs") : cont ? "... " : ">>> ";
  const inp = makeInput(t("replAria")); inp.id = "repl-in"; inp.value = prefill;
  guardTyping(inp);
  f.append(ps, inp); term.appendChild(f);
  promptRow = f; replInput = inp;
  f.addEventListener("submit", (ev) => { ev.preventDefault(); submitRepl(); });
  inp.addEventListener("keydown", replKeys);
  inp.addEventListener("paste", replPaste);
  scrollTerm();
}
function hidePrompt() { if (promptRow) { promptRow.remove(); promptRow = null; replInput = null; } }
function focusPrompt() { if (replInput) replInput.focus({ preventScroll: true }); }
function commitPromptLine(extra = "") {
  const ps = promptRow.querySelector(".ps").textContent, v = replInput.value;
  hidePrompt();
  termWrite(ps, "ps"); termWrite(v + extra, "typed"); termWrite("\n");
  return v;
}
const endsBlock = (l) => /:\s*(#.*)?$/.test(l);
const indentOf = (l) => l.match(/^[ \t]*/)[0];
function submitRepl() {
  if (!replInput || running) return;
  const wasFocused = document.activeElement === replInput;
  const line = commitPromptLine().replace(/\s+$/, "");
  const again = (cont, prefill) => { showPrompt(cont, prefill); if (wasFocused) focusPrompt(); };
  /* SQL: a statement goes on over several lines until its ; (a .command is one line) */
  if (sqlNow()) {
    if (!line.trim() && !replBuf.length) { again(false, ""); return; }
    replBuf.push(line);
    const all = replBuf.join("\n");
    if (/^\s*\./.test(all) || /;\s*(--[^\n]*)?$/.test(all.trim())) { replBuf = []; runRepl(all, wasFocused); return; }
    again(true, ""); return;
  }
  if (!replBuf.length) {
    if (!line.trim()) { again(false, ""); return; }
    if (endsBlock(line)) { replBuf = [line]; replBlock = true; again(true, indentOf(line) + "    "); return; }
    if (bracketDepth(line) > 0 || /\\$/.test(line)) { replBuf = [line]; replBlock = false; again(true, ""); return; }
    runRepl(line, wasFocused); return;
  }
  if (replBlock) {
    if (!line.trim()) { const src = replBuf.join("\n"); replBuf = []; runRepl(src, wasFocused); return; }
    replBuf.push(line);
    again(true, indentOf(line) + (endsBlock(line) ? "    " : ""));
    return;
  }
  replBuf.push(line);
  const src = replBuf.join("\n");
  if (bracketDepth(src) > 0 || /\\$/.test(line)) { again(true, ""); return; }
  if (endsBlock(line)) { replBlock = true; again(true, indentOf(replBuf[0]) + "    "); return; }
  replBuf = []; runRepl(src, wasFocused);
}
function replKeys(e) {
  const inp = e.currentTarget;
  if (e.key === "ArrowUp" && hist.length) {
    e.preventDefault();
    if (histIdx === hist.length) histDraft = inp.value;
    histIdx = Math.max(0, histIdx - 1); inp.value = hist[histIdx];
  } else if (e.key === "ArrowDown" && hist.length) {
    e.preventDefault();
    histIdx = Math.min(hist.length, histIdx + 1);
    inp.value = histIdx === hist.length ? histDraft : hist[histIdx];
  } else if (e.key === "Tab") {
    e.preventDefault(); insertAt(inp, "    ");
  } else if (e.ctrlKey && (e.key === "c" || e.key === "C") && inp.selectionStart === inp.selectionEnd) {
    e.preventDefault();
    commitPromptLine("^C");
    termWrite("KeyboardInterrupt\n", "err");
    replBuf = []; showPrompt(); focusPrompt();
  } else if (e.ctrlKey && (e.key === "l" || e.key === "L")) {
    e.preventDefault(); clearTerminal(); focusPrompt();
  } else if (e.key === "Backspace" && inp.selectionStart === inp.selectionEnd) {
    const before = inp.value.slice(0, inp.selectionStart);
    if (before.length >= 4 && /^ +$/.test(before) && before.length % 4 === 0) {
      e.preventDefault(); inp.setSelectionRange(inp.selectionStart - 4, inp.selectionStart); deleteSelection(inp);
    }
  }
}
function replPaste(e) {
  const txt = (e.clipboardData || window.clipboardData).getData("text");
  if (!txt || !/\n/.test(txt)) return;
  e.preventDefault();
  const v = replInput.value;
  const full = fixSmartQuotes((replBuf.length ? replBuf.join("\n") + "\n" : "") + (v + txt).replace(/\r/g, "").replace(/\s+$/, ""));
  hidePrompt(); replBuf = [];
  full.split("\n").forEach((l, i) => { termWrite(i ? "... " : ">>> ", "ps"); termWrite(l, "typed"); termWrite("\n"); });
  runRepl(full, true);
}
function clearTerminal() {
  if (running) return;
  hidePrompt(); replBuf = [];
  term.textContent = ""; lastChar = "\n";
  showPrompt();
}
term.addEventListener("click", (e) => {
  const sel = window.getSelection && window.getSelection();
  if (sel && !sel.isCollapsed) return;
  if (e.target.closest("input")) return;
  const el = pendingInput ? pendingInput.el : replInput;
  if (el) el.focus({ preventScroll: true });
});
term.addEventListener("keydown", (e) => {
  if (running && e.ctrlKey && (e.key === "c" || e.key === "C")) {
    const el = e.target;
    if (el.tagName === "INPUT" && el.selectionStart !== el.selectionEnd) return;
    e.preventDefault(); stopRun();
  }
});
$("clear").onclick = clearTerminal;
$("restart").onclick = async () => {
  if (running || !pyReady) return;
  hidePrompt(); replBuf = []; newline();
  if (engine === "pyodide") { running = true; updateRunUI(); await workerCall({ t: "reset" }); running = false; updateRunUI(); }
  else repl = { seed: rnd(), entries: [] };
  termWrite(t("restarted") + "\n", "dim");
  showPrompt();
};

/* ---------- Full Python: Pyodide in a worker ---------- */
let worker = null, workerURL = null, callSeq = 0, pendingCall = null;
function startWorker(url) {
  return new Promise((resolve) => {
    let w;
    try { w = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }))); }
    catch (e) { resolve(false); return; }
    let settled = false;
    const settle = (ok) => { if (settled) return; settled = true; clearTimeout(timer); if (!ok) w.terminate(); resolve(ok); };
    const timer = setTimeout(() => settle(false), 120000);
    w.onmessage = (e) => {
      const m = e.data;
      if (m.t === "ready") { worker = w; pyVersion = m.version; pipHere = new Set(); w.onmessage = onWorkerMessage; w.onerror = onWorkerError; settle(true); }
      else if (m.t === "fail") settle(false);
    };
    w.onerror = (ev) => { if (ev && ev.preventDefault) ev.preventDefault(); settle(false); };
    w.postMessage({ t: "init", url, runner: RUNNER_SRC });
  });
}
function onWorkerMessage(e) {
  const m = e.data;
  if (m.t === "emit") handleEmit(m.kind, m.text);
  else if (m.t === "pkg") { if (pendingCall && !pendingCall.silent) { newline(); termWrite(m.text + "\n", "dim"); } }
  else if (m.t === "done") finishCall(m.id, m.res);
}
function onWorkerError(ev) {
  if (ev && ev.preventDefault) ev.preventDefault();
  finishCall(null, { status: "error", tb: String((ev && ev.message) || "Worker error") + "\n", name: "Error", out: "", images: 0 });
}
function handleEmit(kind, text) {
  /* while a game window is open, what the game prints goes under its window */
  if (gameNow) { if (kind !== "img") gameNow.outBuf += text; return; }
  if (kind === "img") { termImage(text); return; }
  if (kind === "table") { try { termTable(JSON.parse(text)); } catch (e) {} return; }
  if (kind === "sqlinfo") { try { const d = JSON.parse(text); newline(); termWrite(t("sqlInfo", d.verb, d.n, d.name) + "\n", "sqlinfo"); } catch (e) {} return; }
  if (kind === "echo") termWrite(text, "typed");
  else termOut(text, kind === "err" ? "err" : null);
}
function finishCall(id, res) {
  if (!pendingCall || (id != null && pendingCall.id !== id)) return;
  const p = pendingCall; pendingCall = null;
  if (p.timer) clearTimeout(p.timer);
  p.resolve(res);
}
function workerCall(msg, timeout = 0) {
  return new Promise((resolve) => {
    if (!worker) { resolve({ status: "stopped", out: "", images: 0 }); return; }
    const id = ++callSeq;
    pendingCall = {
      id, resolve, silent: !!msg.silent,
      timer: timeout ? setTimeout(() => { finishCall(id, { status: "timeout", out: "", images: 0 }); restartWorker(true); }, timeout) : null
    };
    worker.postMessage(Object.assign({}, msg, { id }));
  });
}
async function restartWorker(announce) {
  if (worker) worker.terminate();
  worker = null; pyReady = false; updateRunUI();
  if (announce) { newline(); termWrite(t("restarting") + "\n", "dim"); }
  const ok = await startWorker(workerURL);
  pyReady = ok; updateRunUI();
  if (ok) await putDbFiles(true);
  if (!ok) termWrite(t("loadFail") + "\n", "err");
  else if (announce) termWrite(t("restartedStop") + "\n", "dim");
  if (!running) showPrompt();
}
/* Runs code; when the program asks for input, it asks here and runs again with the answers so far */
/* Hidden tests pass their answers up front (preset): a test that asks for more just fails */
async function pyExec(src, filename, mode, { silent = false, inputs: preset = null, beforeRerun = null } = {}) {
  await ensurePip(src, silent);
  const seed = rnd(), inputs = preset ? preset.slice() : [];
  let skip = 0;
  for (;;) {
    const res = await workerCall({ t: "run", src, filename, mode, inputs, skip, seed, silent }, silent ? 5000 : 0);
    if (res.status === "need_input" && !silent && !stopReq) {
      if (stageEl) closeStage();   /* the answer is typed in the terminal */
      const v = await askLine("", false);
      if (v === null) return { status: "stopped", out: "", inputs, images: 0 };
      inputs.push(v); skip = res.pos;
      if (beforeRerun) await beforeRerun();
      continue;
    }
    res.inputs = inputs;
    return res;
  }
}

/* ---------- Basic Python: Skulpt (fallback) ---------- */
const SK_SOURCES = [
  ["https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js", "https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js"],
  ["https://unpkg.com/skulpt@1.2.0/dist/skulpt.min.js", "https://unpkg.com/skulpt@1.2.0/dist/skulpt-stdlib.js"]
];
function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = () => rej(new Error(src));
    document.head.appendChild(s);
  });
}
async function loadSkulpt() {
  for (const [a, b] of SK_SOURCES) {
    try { if (!window.Sk) await loadScript(a); await loadScript(b); if (window.Sk && Sk.builtinFiles) return true; } catch (e) {}
  }
  return !!window.Sk;
}
function readFile(x) {
  if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[x] === undefined) throw "File not found: '" + x + "'";
  return Sk.builtinFiles.files[x];
}
/* With muted:true, output stays hidden until the marker is printed (used to replay earlier terminal input). */
async function execRaw(source, { muted = false, replay = [], silent = false, limit = 10000, feed = null } = {}) {
  let out = "", isMuted = muted, mbuf = "";
  const inputs = [], rp = replay.slice(), fd = feed ? feed.slice() : null;
  const emit = (s) => { out += s; if (!silent) termWrite(s); };
  Sk.configure({
    output: (txt) => {
      txt = String(txt);
      if (isMuted) {
        mbuf += txt;
        const k = mbuf.indexOf(SENT);
        if (k >= 0) { isMuted = false; const rest = mbuf.slice(k + SENT.length); mbuf = ""; if (rest) emit(rest); }
        else if (mbuf.length > SENT.length * 4) mbuf = mbuf.slice(-SENT.length);
        return;
      }
      emit(txt);
    },
    read: readFile,
    inputfun: (p) => {
      if (isMuted) return Promise.resolve(rp.length ? rp.shift() : "");
      if (fd) { if (fd.length) return Promise.resolve(fd.shift()); throw new Sk.builtin.EOFError("EOF when reading a line"); }
      if (silent) return Promise.resolve("");
      return askLine(p, true).then((v) => {
        if (v === null) throw new Error("stop");
        inputs.push(v);
        if (window.Sk) Sk.execStart = Date.now();
        return v;
      });
    },
    inputfunTakesPrompt: true,
    __future__: Sk.python3,
    killableWhile: true,
    killableFor: true,
    yieldLimit: 100,
    execLimit: limit
  });
  Sk.execLimit = limit;
  Sk.execStart = Date.now();
  let err = null;
  try { await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, source, true)); }
  catch (e) { err = e; }
  if (pendingInput) { pendingInput.form.remove(); pendingInput = null; }
  return { out, err, inputs, stillMuted: isMuted, stopped: stopReq };
}
function errInfo(e) {
  let name = "Error", msg = "", line = null;
  try { if (e && e.tp$name) name = e.tp$name; else if (e && typeof e === "object" && e.constructor && e.constructor.name) name = e.constructor.name; } catch (x) {}
  try { msg = String(e && e.toString ? e.toString() : e); } catch (x) { msg = String(e); }
  const m = msg.match(/ on line (\d+)/);
  if (m) line = +m[1];
  if (line == null) { try { const tb = e.traceback; if (tb && tb.length && tb[0].lineno) line = tb[0].lineno; } catch (x) {} }
  msg = msg.replace(/ on line \d+/, "");
  if (!msg.startsWith(name)) msg = name + ": " + msg;
  return { name, msg, line };
}
async function skExec(src, label, mode, { silent = false, inputs: preset = null } = {}) {
  if (mode === "test") {
    const r = await execRaw(src + "\n", { silent: true, limit: 4000, feed: preset || [] });
    const res = { status: r.stopped ? "stopped" : r.err ? "error" : "ok", out: r.out, inputs: [], images: 0 };
    if (r.err && !r.stopped) { const info = errInfo(r.err); res.name = info.name; res.tb = info.msg; if (info.name === "EOFError") res.status = "need_input"; else if (info.name === "TimeLimitError") res.status = "timeout"; }
    return res;
  }
  const seed = mode === "file" ? rnd() : repl.seed;
  const entries = mode === "file" ? [] : repl.entries;
  const prefix = buildPrefix(seed, entries), off = lineCount(prefix);
  const replay = entries.flatMap((e) => e.inputs);
  let r = null, wrapped = false;
  if (mode === "repl" && !/^\s/.test(src)) {
    r = await execRaw(prefix + wrapExpr(src), { muted: true, replay });
    if (r.err && !r.stopped && r.stillMuted && /SyntaxError|IndentationError/.test(errInfo(r.err).name)) r = null;
    else wrapped = true;
  }
  if (!r && !stopReq) r = await execRaw(prefix + src + "\n", { muted: true, replay });
  if (!r) return { status: "stopped", out: "", inputs: [], images: 0 };
  const res = { status: "ok", out: r.out, inputs: r.inputs, images: 0 };
  if (r.stopped) res.status = "stopped";
  else if (r.err) {
    const info = errInfo(r.err);
    if (mode === "repl" && r.stillMuted && (info.line == null || info.line <= off)) {
      repl = { seed: rnd(), entries: [] };
      res.status = "reset";
      return res;
    }
    const adj = info.line != null ? info.line - off - (wrapped ? 1 : 0) : 0;
    let tb = /SyntaxError|IndentationError|TabError/.test(info.name) ? "" : "Traceback (most recent call last):\n";
    if (adj >= 1) {
      tb += `  File "${label}", line ${adj}\n`;
      const ln = src.split("\n")[adj - 1];
      if (ln && ln.trim()) tb += "    " + ln.trim() + "\n";
    }
    tb += info.msg + "\n";
    Object.assign(res, { status: "error", tb, name: info.name, line: adj >= 1 ? adj : null });
  }
  if (mode === "file") repl = res.status === "ok" ? { seed, entries: [{ code: src, inputs: r.inputs }] } : { seed: rnd(), entries: [] };
  else if (res.status === "ok") repl.entries.push({ code: src, inputs: r.inputs });
  return res;
}

/* ---------- Running code (both engines) ---------- */
const engineRun = (src, label, mode, opts) => engine === "pyodide" ? pyExec(src, label, mode, opts) : skExec(src, label, mode, opts);
function report(res, mode, fromEditor) {
  newline();
  if (res.status === "stopped" || res.status === "timeout") {
    termWrite(mode === "repl" ? "KeyboardInterrupt\n" : t("interrupted") + "\n", mode === "repl" ? "err" : "fail");
    return "stopped";
  }
  if (res.status === "reset") { termWrite(t("replReset") + "\n", "dim"); return "reset"; }
  /* a run that works takes away the mark of the error before (after a pip install the code doesn't change) */
  if (res.status !== "error") { if (fromEditor && errLine) { errLine = 0; renderGutter(); } return "ok"; }
  if (res.name === "SQLError") return reportSql(res, fromEditor);
  const lines = String(res.tb || res.name || "Error").replace(/\s+$/, "").split("\n");
  const last = lines.pop();
  if (lines.length) termWrite(lines.join("\n") + "\n", "dim");
  termWrite(last + "\n", "err");
  const h = errHint(res.name, last);
  if (h) termWrite("→ " + h + "\n", "why");
  lastErr = res.line >= 1 ? res.line : 0;
  if (fromEditor && res.line >= 1) { errLine = res.line; renderGutter(); }
  return "error";
}
function reportSql(res, fromEditor) {
  const msg = String(res.tb || "").replace(/^SQLError:\s*/, "").trim();
  const src = sqlShown, ln = res.line >= 1 && src ? (src.split("\n")[res.line - 1] || "") : "";
  if (ln.trim()) termWrite(t("sqlErrLine", res.line) + " " + ln.trim() + "\n", "dim");
  termWrite(t("sqlErr") + ": " + msg + "\n", "err");
  const h = sqlHint(msg, S.lang, ln);
  if (h) termWrite("→ " + h + "\n", "why");
  lastErr = res.line >= 1 && src ? res.line : 0;
  if (fromEditor && lastErr) { errLine = lastErr; renderGutter(); }
  return "error";
}
/* The explanation under an error: the error's own, or a more precise one when the message says more */
function errHint(name, last) {
  if (/[“”„‟‘’‚‛]/.test(last) || /U\+(201[89ABCDEF])/.test(last)) return t("smartErr");
  if (/U\+(00A0|200[0-9AB]|202F|205F|3000|FEFF)/.test(last) || /non-printable/.test(last)) return t("invisibleErr");
  const g = GAME_ERRS.find(([re]) => re.test(last));
  if (g) return t(g[1]);
  /* a library that isn't installed: the pip line to write, with the name to install (not always the imported one) */
  const mod = /No module named '([\w.]+)'/.exec(last);
  if (mod && engine === "pyodide") { const m = mod[1].split(".")[0]; return t("pipHint", PIP_NAMES[m] || m); }
  return ERR_HINTS[S.lang][name] || "";
}
const PIP_NAMES = { PIL: "pillow", sklearn: "scikit-learn", bs4: "beautifulsoup4", yaml: "pyyaml", cv2: "opencv-python", dateutil: "python-dateutil" };
function begin() { running = true; stopReq = false; hidePrompt(); replBuf = []; ansiReset(); updateRunUI(); }
function end(refocus) {
  running = false; updateRunUI(); showPrompt();
  if (refocus) focusPrompt();
}
function updateRunUI() {
  runBtn.disabled = running || !pyReady;
  runBtn.textContent = running ? t("running") : t("run");
  stopBtn.hidden = !running;
  resetBtn.hidden = S.mode === "free" || noEditor();
  questEl.querySelectorAll("[data-run]").forEach((b) => { b.disabled = running || !pyReady; });
  expandBtn.textContent = S.view === "lab" ? t(termFocus() ? "focusBoth" : "focusTerm") : t("expand");
  expandBtn.setAttribute("aria-label", S.view === "lab" ? expandBtn.textContent : t("expandAria"));
  expandBtn.title = expandBtn.getAttribute("aria-label");
  tutBtn.hidden = S.view !== "lab" || tut.active;
}
function stopRun() {
  if (!running) return;
  stopReq = true;
  if (gameNow) { stopGame(gameNow); return; }
  if (pendingInput) { const p = pendingInput; pendingInput = null; p.form.remove(); p.cancel(); }
  if (engine === "pyodide") {
    if (pendingCall) { finishCall(null, { status: "stopped", out: "", images: 0 }); restartWorker(true); }
  } else if (window.Sk) Sk.execLimit = 1;
}
stopBtn.onclick = stopRun;

/* ---------- Pygame Zero games: the program runs in the worker, the page paints its window ---------- */
/* The page drives the game: at most 60 steps a second, each one sending the time passed and the keys and clicks,
   and painting what draw() drew. A step that doesn't come back in time means the program is stuck in a loop. */
const GAME_FPS = 60, GAME_STUCK_MS = 4000, GAME_OUT_SHOWN = 8000, GAME_OUT_KEPT = 200000;
const GAME_FONT = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';
const GAME_MONO = 'ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace';
const GAME_ANCHOR = { topleft: [0, 0], midtop: [0.5, 0], topright: [1, 0], midleft: [0, 0.5], center: [0.5, 0.5], midright: [1, 0.5], bottomleft: [0, 1], midbottom: [0.5, 1], bottomright: [1, 1] };
const GAME_UNI = { Enter: "\r", Backspace: "\b", Tab: "\t", Escape: "\x1b", Delete: "\x7f" };
/* errors that come from the game's own rules get an explanation of their own */
const GAME_ERRS = [
  [/invalid color (name|argument)/, "gameColor"], [/input\(\) can't wait/, "gameInput"], [/requires a rect to draw/, "gameRect"],
  [/\(\) (can only take|takes no parameters)/, "gameHook"], [/must be a pair of numbers/, "gamePos"],
  [/(WIDTH|HEIGHT) must be a number/, "gameSize"], [/aren't available in Arcode|Actor needs image files/, "gameMissing"],
  [/the clock needs a function/, "gameClock"], [/keyboard has no key called/, "gameKeyboard"]
];
let gameNow = null;
const gameFits = new Map();

/* pygame's key names: letters and digits as on the keyboard's labels, the other keys by name */
function gameKeyName(e) {
  const k = e.key || "";
  if (e.code === "ShiftRight") return "rshift";
  if (k.length === 1) {
    const lo = k.toLowerCase();
    if (/^[a-z0-9 ]$/.test(lo)) return lo;
    const m = /^(?:Key([A-Z])|Digit([0-9]))$/.exec(e.code || "");
    return m ? (m[1] || m[2]).toLowerCase() : lo;
  }
  return k.toLowerCase();
}
const gameMod = (e) => (e.shiftKey ? 1 : 0) | (e.ctrlKey ? 64 : 0) | (e.altKey ? 256 : 0);

function gamePaint(ctx, cmds, W, H) {
  for (const c of cmds) {
    ctx.save();
    try { gameCmd(ctx, c, W, H); } catch (e) {}
    ctx.restore();
  }
}
function gameCmd(ctx, c, W, H) {
  const k = c[0];
  if (k === "fill") {
    if (c[2]) { const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[2]); ctx.fillStyle = gr; }
    else ctx.fillStyle = c[1];
    ctx.fillRect(0, 0, W, H);
  } else if (k === "line") {
    const [, x1, y1, x2, y2, col, wd] = c;
    if (wd < 1) return;
    const o = wd % 2 ? 0.5 : 0;
    ctx.strokeStyle = col; ctx.lineWidth = wd;
    ctx.beginPath(); ctx.moveTo(x1 + o, y1 + o); ctx.lineTo(x2 + o, y2 + o); ctx.stroke();
  } else if (k === "circle") {
    /* like pygame, an outline grows inwards from the radius */
    const [, x, y, r, col, filled, wd] = c;
    if (r <= 0) return;
    ctx.beginPath();
    if (filled || wd <= 0 || wd >= r) { ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
    else { ctx.arc(x, y, r - wd / 2, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.stroke(); }
  } else if (k === "rect") {
    const [, x, y, w, h, col, filled, wd] = c;
    if (w <= 0 || h <= 0) return;
    if (filled || wd <= 0 || wd * 2 >= Math.min(w, h)) {
      /* on whole screen pixels: squares side by side (walls, tiles, bricks) meet without a thin seam when the game
         is scaled */
      const t = ctx.getTransform();
      ctx.fillStyle = col;
      if (t.b || t.c) { ctx.fillRect(x, y, w, h); return; }
      const x0 = Math.round(t.a * x + t.e), y0 = Math.round(t.d * y + t.f);
      const x1 = Math.max(x0 + 1, Math.round(t.a * (x + w) + t.e)), y1 = Math.max(y0 + 1, Math.round(t.d * (y + h) + t.f));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.setTransform(t);
    }
    else { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.strokeRect(x + wd / 2, y + wd / 2, w - wd, h - wd); }
  } else if (k === "poly") {
    const [, pts, col, filled, wd] = c;
    if (pts.length < 2) return;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    if (filled || wd <= 0) { ctx.fillStyle = col; ctx.fill(); }
    else { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.stroke(); }
  } else if (k === "text") gameText(ctx, c[1], c[2], c[3], c[4], c[5]);
  else if (k === "textbox") gameTextbox(ctx, c[1], c[2], c[3], c[4], c[5], c[6]);
}
/* Pygame Zero's text: fontsize as in pygame (whose default font is drawn at 0.6875 of it), anchors, wrapping, effects;
   f: "mono" for a pygame SysFont with letters all the same width, drawn at its own size */
function gameFont(ctx, s, f) {
  if (f === "mono") { const px = Math.max(1, s); ctx.font = `${px}px ${GAME_MONO}`; return px; }
  const px = Math.max(1, s * 0.6875); ctx.font = `bold ${px}px ${GAME_FONT}`; return px;
}
function gameWrap(ctx, text, maxW) {
  const out = [];
  for (const line of String(text).split("\n")) {
    if (maxW == null) { out.push(line); continue; }
    let cur = "";
    for (const word of line.split(" ")) {
      const next = cur ? cur + " " + word : word;
      if (cur && ctx.measureText(next).width > maxW) { out.push(cur); cur = word; } else cur = next;
    }
    out.push(cur);
  }
  return out;
}
function gameText(ctx, text, x, y, anchor, o) {
  const px = gameFont(ctx, o.s, o.f);
  const lines = gameWrap(ctx, text, o.w);
  const lineH = px * 1.2 * (o.lh == null ? 1 : o.lh);
  const widths = lines.map((l) => ctx.measureText(l).width);
  const bw = Math.max(0, ...widths), bh = lineH * (lines.length - 1) + px * 1.2;
  const [hx, vy] = GAME_ANCHOR[anchor] || [0, 0];
  const al = o.al || (hx === 0.5 ? "center" : hx === 1 ? "right" : "left");
  if (o.a != null) ctx.globalAlpha = o.a;
  if (o.an) { ctx.translate(x, y); ctx.rotate(-o.an * Math.PI / 180); ctx.translate(-x, -y); }
  const left = x - bw * hx, top = y - bh * vy;
  if (o.bg) { ctx.fillStyle = o.bg; ctx.fillRect(left, top, bw, bh); }
  ctx.textBaseline = "middle";
  const each = (fn) => lines.forEach((l, i) => fn(l, al === "center" ? left + (bw - widths[i]) / 2 : al === "right" ? left + bw - widths[i] : left, top + i * lineH + px * 0.6));
  if (o.sh) { const dx = o.sh[0] * o.s / 18, dy = o.sh[1] * o.s / 18; ctx.fillStyle = o.sc; each((l, lx, ly) => ctx.fillText(l, lx + dx, ly + dy)); }
  if (o.ow) { ctx.strokeStyle = o.oc; ctx.lineWidth = 2 * o.ow * o.s / 24; ctx.lineJoin = "round"; each((l, lx, ly) => ctx.strokeText(l, lx, ly)); }
  ctx.fillStyle = o.c;
  each((l, lx, ly) => ctx.fillText(l, lx, ly));
}
/* textbox: the biggest text that fits the rect, centred */
function gameTextbox(ctx, text, x, y, w, h, o) {
  if (w <= 0 || h <= 0) return;
  const key = [text, w, h, o.lh].join("\u0000");
  let s = gameFits.get(key);
  if (s == null) {
    const fits = (n) => {
      const px = gameFont(ctx, n, o.f), lines = gameWrap(ctx, text, w);
      return px * 1.2 * (o.lh == null ? 1 : o.lh) * (lines.length - 1) + px * 1.2 <= h && lines.every((l) => ctx.measureText(l).width <= w);
    };
    let lo = 1, hi = Math.ceil(h / 0.6875 / 1.2) + 1;
    while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (fits(mid)) lo = mid; else hi = mid - 1; }
    s = lo;
    if (gameFits.size > 300) gameFits.clear();
    gameFits.set(key, s);
  }
  gameText(ctx, text, x + w / 2, y + h / 2, "center", Object.assign({}, o, { s, w }));
}
function gameFlushOut(g) {
  if (!g.outBuf) return;
  /* under the game, plain text: the colour codes go */
  g.shown = (g.shown + g.outBuf.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "")).slice(-GAME_OUT_SHOWN);
  g.outBuf = "";
  const first = g.outEl.hidden;
  g.outEl.textContent = g.shown;
  g.outEl.hidden = false;
  g.outEl.scrollTop = g.outEl.scrollHeight;
  if (first) stageGrow();
}
function stopGame(g) {
  g.stop = true;
  if (g.wake) g.wake(performance.now());
  /* a step that doesn't come back: the program is stuck, and only restarting Python stops it */
  if (pendingCall && g.sent && performance.now() - g.sent > 250) {
    finishCall(null, { status: "stopped", out: "", images: 0 });
    restartWorker(true);
  }
}

/* ---------- The game screen: in place of the terminal, or over the whole screen ---------- */
/* It opens when a game starts and closes when the game ends. After an error it stays open on the last picture,
   with the error explained and a button that takes the editor to the line. On a phone it opens over the whole
   screen; on a computer in place of the terminal, with the editor still in sight. */
let stageEl = null, stageMode = "win", stageFS = false, stageGame = null, stageRO = null, lastRun = null;
const stageWantsFull = () => (ui.stageFull != null ? ui.stageFull : coarse || window.innerWidth <= 900);
const stageQ = (sel) => stageEl.querySelector(sel);
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

function openStage(info) {
  if (!stageEl) {
    stageEl = document.createElement("div");
    stageEl.className = "stage";
    stageEl.innerHTML =
      `<div class="sbar"><span class="stitle"></span><span class="ssize"></span><span class="sstate"></span><span class="sbtns">` +
      ["pause", "restart", "pad", "full", "close"].map((k) => `<button type="button" class="sbtn${k === "close" ? " close" : ""}" data-s="${k}"></button>`).join("") +
      `</span></div><div class="sview"><canvas tabindex="0"></canvas><div class="sveil" hidden></div><div class="sfocus" hidden></div></div>` +
      `<pre class="sout" hidden></pre>`;
    stageEl.addEventListener("click", stageClick);
    /* Ctrl+C stops the game from anywhere on its screen, as in the terminal */
    stageEl.addEventListener("keydown", (e) => { if (running && e.ctrlKey && (e.key === "c" || e.key === "C")) { e.preventDefault(); stopRun(); } });
    stageQ(".sview").addEventListener("pointerdown", (e) => { if (e.target === e.currentTarget && gameNow) gameNow.cv.focus({ preventScroll: true }); });
    if (window.ResizeObserver) { stageRO = new ResizeObserver(() => requestAnimationFrame(stageFit)); stageRO.observe(stageQ(".sview")); }
    stageMode = stageWantsFull() ? "full" : "win";
    mountStage();
  }
  stageEl.classList.remove("dead");
  const veil = stageQ(".sveil");
  veil.hidden = true; veil.innerHTML = "";
  stageQ(".stitle").textContent = info.title;
  stageQ(".ssize").textContent = info.w + " × " + info.h;
  const out = stageQ(".sout");
  out.hidden = true; out.textContent = "";
  stageQ(".sfocus").textContent = t("gameFocus");
  stageEl.setAttribute("aria-label", t("stageAria", info.title));
}
function mountStage() {
  const full = stageMode === "full";
  stageEl.classList.toggle("full", full);
  stageEl.setAttribute("role", full ? "dialog" : "region");
  if (full) stageEl.setAttribute("aria-modal", "true"); else stageEl.removeAttribute("aria-modal");
  if (full) { document.body.appendChild(stageEl); term.hidden = false; }
  else { termCard.insertBefore(stageEl, term); term.hidden = true; }
  /* over the whole screen the page behind can't be reached, and doesn't scroll */
  wrapEl.inert = full;
  root.classList.toggle("staged", full);
  stageGrow();
  stageLabels();
  requestAnimationFrame(stageFit);
}
/* In the page the terminal grows to make room for the game (the editor keeps its minimum) */
function stageGrow() {
  if (!stageEl || stageMode !== "win" || grid.classList.contains("termview") || !stageGame) { termCard.style.height = ""; return; }
  /* room for the game, and for the pause or the error over it */
  const pad = stageEl.querySelector(".spad");
  const need = Math.max(stageGame.h, stageEl.classList.contains("dead") ? 300 : 200) + 110 + (stageQ(".sout").hidden ? 0 : 80) + (pad && !pad.hidden ? 190 : 0);
  termCard.style.height = `max(var(--term-h), min(${need}px, 78vh))`;
}
function closeStage() {
  if (!stageEl) return;
  leaveRealFullscreen();
  if (stageRO) { stageRO.disconnect(); stageRO = null; }
  stageEl.remove();
  stageEl = null; stageGame = null;
  term.hidden = false;
  termCard.style.height = "";
  wrapEl.inert = false;
  root.classList.remove("staged");
  scrollTerm();
}
function setStageMode(m, fromButton) {
  if (!stageEl || m === stageMode) return;
  ui.stageFull = m === "full";
  if (m === "win") leaveRealFullscreen();
  stageMode = m;
  mountStage();
  /* the real full screen (no browser bars) where the browser allows it: not on iPhone */
  if (m === "full" && fromButton) enterRealFullscreen();
  if (gameNow) gameNow.cv.focus({ preventScroll: true });
}
function enterRealFullscreen() {
  const el = stageEl, req = el && (el.requestFullscreen || el.webkitRequestFullscreen);
  if (!req || fsElement()) return;
  stageFS = true;
  try { const p = req.call(el, { navigationUI: "hide" }); if (p && p.catch) p.catch(() => { stageFS = false; }); } catch (e) { stageFS = false; }
}
function leaveRealFullscreen() {
  const was = stageFS;
  stageFS = false;
  if (!was || !fsElement()) return;
  const ex = document.exitFullscreen || document.webkitExitFullscreen;
  try { const p = ex && ex.call(document); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
function onFullscreenChange() {
  if (fsElement()) return;
  const was = stageFS;
  stageFS = false;
  /* Esc left the full screen: on a computer the game goes back to its place in the page */
  if (was && stageEl && stageMode === "full" && !coarse) setStageMode("win");
}
document.addEventListener("fullscreenchange", onFullscreenChange);
document.addEventListener("webkitfullscreenchange", onFullscreenChange);
/* switching app or tab pauses the game, so you don't come back to a lost game */
document.addEventListener("visibilitychange", () => { if (document.hidden && gameNow && !gameNow.stop) setPaused(gameNow, true); });

/* drawn icons: the same on every phone and computer (some symbols are missing from fonts, or become emoji) */
const SICONS = {
  pause: '<rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/>',
  play: '<path d="M4.5 2.9v10.2c0 .5.5.8.9.5l8-5.1c.4-.3.4-.8 0-1.1l-8-5.1c-.4-.2-.9 0-.9.6z" fill="currentColor"/>',
  restart: '<path d="M13 8.5A5 5 0 1 1 11.3 4.3" /><path d="M12.5 1.8v3.3H9.2"/>',
  full: '<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/>',
  win: '<path d="M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5"/>',
  close: '<path d="M4 4l8 8M12 4l-8 8"/>',
  check: '<path d="M3 8.5l3.2 3.2L13 4.8"/>',
  arrow: '<path d="M8 3.2l5.6 7.6H2.4z" fill="currentColor" stroke="none"/>',
  pad: '<path d="M5.4 4.8h5.2a3.4 3.4 0 0 1 3.3 4.2l-.7 2.7a1.5 1.5 0 0 1-2.6.6L9.4 11H6.6l-1.2 1.3a1.5 1.5 0 0 1-2.6-.6L2.1 9a3.4 3.4 0 0 1 3.3-4.2z"/><path d="M5 6.9v2.2M3.9 8h2.2"/><circle cx="10.8" cy="8" r=".7" fill="currentColor" stroke="none"/>'
};
const sIcon = (k) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SICONS[k]}</svg>`;
function stageLabels() {
  if (!stageEl) return;
  const g = gameNow, paused = !!(g && g.paused);
  const set = (k, icon, label, aria) => {
    const b = stageQ(`[data-s="${k}"]`);
    b.innerHTML = sIcon(icon) + `<span class="sl">${escHtml(label)}</span>`;
    b.title = aria || label; b.setAttribute("aria-label", aria || label);
  };
  set("pause", paused ? "play" : "pause", t(paused ? "sResume" : "sPause"));
  set("restart", "restart", t("sRestart"));
  set("full", stageMode === "full" ? "win" : "full", t(stageMode === "full" ? "sWindow" : "sFull"));
  /* on a level, closing the game is what starts the check: the button says so */
  const checks = !!(lastRun && lastRun.lessonCheck && g);
  set("close", checks ? "check" : "close", t(checks ? "sCloseCheck" : "sClose"), t(checks ? "gameCloseCheck" : "gameClose"));
  const cb = stageQ('[data-s="close"]');
  cb.classList.toggle("checks", checks);
  if (checks) cb.insertAdjacentHTML("beforeend", `<span class="sl-short">${escHtml(t("sCheckShort"))}</span>`);
  set("pad", "pad", t("padToggle"), t("padToggleAria"));
  const padBtn = stageQ('[data-s="pad"]');
  padBtn.hidden = !(g && g.pad);
  padBtn.setAttribute("aria-pressed", String(padShown()));
  stageQ('[data-s="pause"]').hidden = !g;
  stageQ(".sstate").textContent = paused ? t("sPaused") : stageEl.classList.contains("dead") ? t("sError") : "";
}
function stageClick(e) {
  const b = e.target.closest("[data-s]");
  if (!b) return;
  const k = b.dataset.s, g = gameNow;
  if (k === "pause") { if (g) setPaused(g, !g.paused); }
  else if (k === "resume") { if (g) setPaused(g, false); }
  else if (k === "restart") restartGame();
  else if (k === "full") setStageMode(stageMode === "full" ? "win" : "full", true);
  else if (k === "pad") { ui.stagePad = !padShown(); applyPad(); }
  else if (k === "close") {
    if (g) { stopRun(); return; }
    const full = stageMode === "full";
    closeStage();
    if (full) termCard.scrollIntoView({ block: "nearest" });
  } else if (k === "line") { closeStage(); gotoLine(+b.dataset.line); }
}
function setPaused(g, on) {
  if (!g || g.stop || g.paused === on || !stageEl) return;
  g.paused = on;
  const veil = stageQ(".sveil");
  if (on) {
    if (g.pad) g.pad.reset();
    g.events.length = 0;
    veil.innerHTML = `<div class="spanel"><b>${escHtml(t("sPaused"))}</b><button type="button" class="btn primary sgo" data-s="resume">${sIcon("play")}${escHtml(t("sResume"))}</button></div>`;
    veil.hidden = false;
    stageQ(".sfocus").hidden = true;
  } else {
    veil.hidden = true;
    g.events.push({ t: "blur" });   /* keys held during the pause count as released */
    g.cv.focus({ preventScroll: true });
  }
  if (g.wake) g.wake(performance.now());
  stageLabels();
}
function restartGame() {
  if (gameNow) { gameNow.restart = true; stopGame(gameNow); }
  else if (!running) rerun();
}
/* runs the last program again: from the editor (with what's in it now), or the same code */
function rerun() {
  if (!lastRun) return;
  if (lastRun.fromEditor) runEditor({ restart: true });
  else runFile(lastRun.src, lastRun.label, { lessonCheck: lastRun.lessonCheck, restart: true });
}
function showStageError(r, fromEditor) {
  if (!stageEl) return;
  stageEl.classList.add("dead");
  const pad = stageEl.querySelector(".spad");
  if (pad) pad.hidden = true;
  const last = String(r.tb || r.name || "Error").replace(/\s+$/, "").split("\n").pop();
  const h = errHint(r.name, last), line = r.line >= 1 ? r.line : 0;
  const veil = stageQ(".sveil");
  veil.innerHTML = `<div class="spanel err" role="alert"><b>${escHtml(line ? t("sErrLine", line) : t("sError"))}</b><code>${escHtml(last)}</code>` +
    (h ? `<p>${escHtml(h)}</p>` : "") + `<div class="srow">` +
    (fromEditor && line ? `<button type="button" class="btn primary" data-s="line" data-line="${line}">${escHtml(t("sGoLine", line))}</button>` : "") +
    `<button type="button" class="btn" data-s="close">${escHtml(t("sClose"))}</button></div></div>`;
  veil.hidden = false;
  stageQ(".sfocus").hidden = true;
  stageLabels();
  stageGrow();
  const first = veil.querySelector("button");
  if (first) first.focus({ preventScroll: true });
}
/* the editor shows the line: scrolled into view, marked in the margin, the cursor at its start */
function gotoLine(n) {
  const lines = code.value.split("\n");
  if (!(n >= 1 && n <= lines.length)) return;
  errLine = n; renderGutter();
  const lh = parseFloat(getComputedStyle(code).lineHeight) || 22;
  code.scrollTop = Math.max(0, (n - 1) * lh - code.clientHeight / 2 + lh);
  syncScroll();
  editorCard.scrollIntoView({ block: "nearest" });
  if (!coarse) {
    let pos = 0;
    for (let i = 0; i < n - 1; i++) pos += lines[i].length + 1;
    pos += lines[n - 1].length - lines[n - 1].trimStart().length;
    code.focus({ preventScroll: true });
    code.setSelectionRange(pos, pos);
  }
}
/* The canvas follows the room it has: never bigger than the game in the page, as big as it fits over the
   whole screen; it's drawn at the screen's real resolution, so text and shapes stay sharp */
function stageFit() {
  const g = stageGame;
  if (!stageEl || !g) return;
  /* a phone held sideways: the controls go to the sides of the game instead of under it */
  stageEl.classList.toggle("pad-side", stageMode === "full" && window.innerWidth > window.innerHeight * 1.15);
  const view = stageQ(".sview"), cv = g.cv;
  let aw = Math.max(40, view.clientWidth - 12);
  const ah = Math.max(40, view.clientHeight - 12);
  /* controls at the sides: the game stays between them */
  const pad = stageEl.querySelector(".spad");
  if (stageEl.classList.contains("pad-side") && pad && !pad.hidden) {
    const side = Math.max(0, ...[...pad.children].map((c) => c.getBoundingClientRect().width)) + 30;
    aw = Math.max(40, aw - 2 * side);
  }
  let k = Math.min(aw / g.w, ah / g.h);
  if (stageMode !== "full") k = Math.min(k, 1);
  const cw = Math.max(20, Math.floor(g.w * k)), ch = Math.max(20, Math.floor(g.h * k));
  cv.style.width = cw + "px"; cv.style.height = ch + "px";
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const bw = Math.min(4096, Math.round(cw * dpr)), bh = Math.min(4096, Math.round(ch * dpr));
  if (cv.width === bw && cv.height === bh) return;
  let keep = null;
  if (g.painted) { keep = document.createElement("canvas"); keep.width = cv.width; keep.height = cv.height; keep.getContext("2d").drawImage(cv, 0, 0); }
  cv.width = bw; cv.height = bh;
  const ctx = g.ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (keep) ctx.drawImage(keep, 0, 0, bw, bh);
  else { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, bw, bh); }
  ctx.setTransform(bw / g.w, 0, 0, bh / g.h, 0, 0);
  g.redraw = true;
}

/* ---------- Controls on the screen: arrows and buttons that reach the game as keys ---------- */
/* Only the keys the game uses, read from its code (keys.LEFT, keyboard.space...): the arrows (or W A S D) as a cross,
   the other keys as round buttons. Shown on touch screens; the bar's button shows or hides them anywhere. */
const PAD_LONG_MS = 450, PAD_SWIPE_PX = 24;
const padShown = () => (ui.stagePad != null ? ui.stagePad : coarse);
function padKeyInfo(n) {
  if (/^[A-Z]$/.test(n)) return { key: n.toLowerCase(), u: n.toLowerCase(), label: n };
  const d = /^K_([0-9])$/.exec(n);
  if (d) return { key: d[1], u: d[1], label: d[1] };
  if (/^F([1-9]|1[0-2])$/.test(n)) return { key: n.toLowerCase(), u: "", label: n };
  const sp = {
    SPACE: [" ", " ", t("padSpace")], RETURN: ["enter", "\r", t("padEnter")], ESCAPE: ["escape", "\x1b", "Esc"], BACKSPACE: ["backspace", "\b", "⌫"],
    TAB: ["tab", "\t", "Tab"], DELETE: ["delete", "\x7f", t("padDel")], LSHIFT: ["shift", "", "Shift"], RSHIFT: ["rshift", "", "Shift"],
    LCTRL: ["control", "", "Ctrl"], LALT: ["alt", "", "Alt"], PLUS: ["+", "+", "+"], MINUS: ["-", "-", "−"], PERIOD: [".", ".", "."],
    COMMA: [",", ",", ","], SLASH: ["/", "/", "/"], EQUALS: ["=", "=", "="], HOME: ["home", "", "Home"], END: ["end", "", "End"]
  }[n];
  return sp ? { key: sp[0], u: sp[1], label: sp[2] } : null;
}
function padPlan(src) {
  const names = [];
  const add = (n) => { if (!names.includes(n)) names.push(n); };
  for (const m of src.matchAll(/\bkeys\.([A-Z][A-Z0-9_]*)/g)) add(m[1]);
  for (const m of src.matchAll(/\bkeyboard\.([A-Za-z][A-Za-z0-9_]*)/g)) add(m[1].toUpperCase());
  /* pygame names the keys K_LEFT, K_SPACE, K_p, K_1 */
  for (const m of src.matchAll(/\bK_([A-Za-z0-9_]+)\b/g)) add(/^\d$/.test(m[1]) ? "K_" + m[1] : m[1].toUpperCase());
  const ARROWS = { LEFT: "arrowleft", RIGHT: "arrowright", UP: "arrowup", DOWN: "arrowdown" }, WASD = { LEFT: "A", RIGHT: "D", UP: "W", DOWN: "S" };
  let dirs = {};
  const taken = new Set();
  for (const d in ARROWS) if (names.includes(d)) { dirs[d] = { key: ARROWS[d], u: "" }; taken.add(d); }
  if (!taken.size && ((names.includes("A") && names.includes("D")) || (names.includes("W") && names.includes("S"))))
    for (const d in WASD) if (names.includes(WASD[d])) { dirs[d] = { key: WASD[d].toLowerCase(), u: WASD[d].toLowerCase() }; taken.add(WASD[d]); }
  let acts = names.filter((n) => !taken.has(n) && !(n in ARROWS)).map(padKeyInfo).filter(Boolean);
  acts = acts.filter((a, i) => acts.findIndex((b) => b.key === a.key) === i).slice(0, 6);
  /* a game that reads the keys without naming any: the arrows and the space bar */
  if (!Object.keys(dirs).length && !acts.length && /def\s+on_key_(down|up)\s*\(|\bkeyboard\b|\bKEYDOWN\b|\bkey\.get_pressed\b/.test(src)) {
    for (const d in ARROWS) dirs[d] = { key: ARROWS[d], u: "" };
    acts = [padKeyInfo("SPACE")];
  }
  /* a game that reads the characters typed (pygame's event.unicode): a line to type them on a phone's keyboard, whose
     button sends them with Enter (so Enter and Backspace need no buttons of their own) */
  const text = /\.unicode\b/.test(src);
  if (text) acts = acts.filter((a) => a.key !== "enter" && a.key !== "backspace");
  return { dirs, acts, text, any: Object.keys(dirs).length + acts.length > 0 || text };
}
function buildPad(g, plan, push) {
  const old = stageEl.querySelector(".spad");
  if (old) old.remove();
  if (!plan.any) return;
  const el = document.createElement("div");
  el.className = "spad";
  const dirs = ["UP", "LEFT", "RIGHT", "DOWN"].filter((d) => plan.dirs[d]);
  const row = dirs.length && dirs.every((d) => d === "LEFT" || d === "RIGHT");
  el.innerHTML = (dirs.length ? `<div class="sdpad${row ? " row" : ""}" role="group" aria-label="${escHtml(t("padArrows"))}">` +
      dirs.map((d) => `<span class="sdir ${d.toLowerCase()}" data-d="${d}">${sIcon("arrow")}</span>`).join("") + `</div>` : "") +
    (plan.text ? `<form class="stext"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="${escHtml(t("padType"))}" aria-label="${escHtml(t("padType"))}"><button type="submit" class="btn primary">${escHtml(t("padSend"))}</button></form>` : "") +
    (plan.acts.length ? `<div class="sacts">` + plan.acts.map((a, i) => `<button type="button" class="sact" tabindex="-1" data-i="${i}">${escHtml(a.label)}</button>`).join("") + `</div>` : "");
  stageEl.appendChild(el);
  /* what is written on the line goes to the game a key at a time, each with its character, then Enter */
  const form = el.querySelector(".stext");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = form.querySelector("input");
    for (const ch of inp.value) {
      const k = /^[a-z0-9]$/i.test(ch) ? ch.toLowerCase() : ch;
      push({ t: "down", key: k, mod: 0, unicode: ch });
      push({ t: "up", key: k, mod: 0 });
    }
    push({ t: "down", key: "enter", mod: 0, unicode: "\r" });
    push({ t: "up", key: "enter", mod: 0 });
    inp.value = "";
  });
  const press = (k) => push({ t: "down", key: k.key, mod: 0, unicode: k.u });
  const release = (k) => push({ t: "up", key: k.key, mod: 0 });
  /* the cross follows the finger: sliding from one arrow to the next releases the first */
  const dpad = el.querySelector(".sdpad");
  let ptr = null, cur = null;
  const setDir = (d, quiet) => {
    if (d === cur) return;
    if (cur) { if (!quiet) release(plan.dirs[cur]); dpad.querySelector(`[data-d="${cur}"]`).classList.remove("on"); }
    cur = d;
    if (d) { press(plan.dirs[d]); dpad.querySelector(`[data-d="${d}"]`).classList.add("on"); }
  };
  const follow = (e) => {
    const r = dpad.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const dead = Math.min(r.width, r.height) * 0.14;
    let d = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > dead) {
      const h = dx < 0 ? "LEFT" : "RIGHT", v = dy < 0 ? "UP" : "DOWN";
      const first = Math.abs(dx) >= Math.abs(dy) ? h : v, second = first === h ? v : h;
      d = plan.dirs[first] ? first : plan.dirs[second] && Math.min(Math.abs(dx), Math.abs(dy)) > dead ? second : null;
    }
    setDir(d);
  };
  if (dpad) {
    dpad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (ptr !== null) return;
      ptr = e.pointerId;
      try { dpad.setPointerCapture(e.pointerId); } catch (x) {}
      follow(e);
    });
    dpad.addEventListener("pointermove", (e) => { if (e.pointerId === ptr) follow(e); });
    const lift = (e) => { if (e.pointerId === ptr) { ptr = null; setDir(null); } };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => dpad.addEventListener(n, lift));
  }
  el.querySelectorAll(".sact").forEach((b) => {
    const k = plan.acts[+b.dataset.i];
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (b.classList.contains("on")) return;
      try { b.setPointerCapture(e.pointerId); } catch (x) {}
      b.classList.add("on");
      press(k);
    });
    const lift = () => { if (b.classList.contains("on")) { b.classList.remove("on"); release(k); } };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => b.addEventListener(n, lift));
  });
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  g.pad = {
    el,
    /* the pause lets everything go: nothing stays pressed */
    reset() { ptr = null; setDir(null, true); el.querySelectorAll(".sact.on").forEach((b) => b.classList.remove("on")); }
  };
  el.hidden = !padShown();
}
function applyPad() {
  const g = stageGame;
  if (!stageEl || !g || !g.pad) return;
  g.pad.el.hidden = !padShown() || stageEl.classList.contains("dead");
  if (g.pad.el.hidden) g.pad.reset();
  stageGrow();
  stageLabels();
  requestAnimationFrame(stageFit);
}

async function playGame(res, fromEditor, src) {
  const info = res.game, W = info.w, H = info.h, hooks = info.hooks || [];
  const mouseHooks = hooks.some((h) => h.startsWith("on_mouse"));
  const plan = padPlan(src || "");
  openStage(info);
  const cv = document.createElement("canvas");
  cv.tabIndex = 0;
  cv.setAttribute("aria-label", t("gameAria", info.title));
  stageQ(".sview canvas").replaceWith(cv);
  /* on a touch screen: a swipe is an arrow for games played with the arrows and without the mouse (2048, Snake);
     with the mouse, a tap is a click and, if the game uses the right button, a long press is a right click (the flag) */
  const swipeDirs = !mouseHooks && Object.keys(plan.dirs).length ? plan.dirs : null;
  const longPress = mouseHooks && /\bmouse\.RIGHT\b|\bbutton\s*==\s*3\b/.test(src || "");
  if (mouseHooks || swipeDirs) cv.style.touchAction = "none";
  const ctx = cv.getContext("2d");
  const hint = stageQ(".sfocus"), outEl = stageQ(".sout");
  const g = gameNow = stageGame = { w: W, h: H, cv, ctx, events: [], stop: false, paused: false, restart: false, wake: null, sent: 0, out: "", outBuf: "", shown: "", outEl, redraw: false, painted: false, pad: null };
  const push = (ev) => { if (!g.paused && g.events.length < 300) g.events.push(ev); };
  buildPad(g, plan, push);
  stageGrow();
  stageFit();
  stageLabels();

  const posOf = (e) => {
    const r = cv.getBoundingClientRect();
    return [Math.floor((e.clientX - r.left) * W / r.width), Math.floor((e.clientY - r.top) * H / r.height)];
  };
  const button = (e) => (e.button === 1 ? 2 : e.button === 2 ? 3 : 1);
  cv.addEventListener("keydown", (e) => {
    if (e.ctrlKey && (e.key === "c" || e.key === "C")) return;   /* the game screen stops the program, as in the terminal */
    if (e.metaKey || e.key === "Tab") return;                                                     /* Tab leaves the game */
    e.preventDefault(); e.stopPropagation();
    if (!e.repeat) push({ t: "down", key: gameKeyName(e), mod: gameMod(e), unicode: e.key.length === 1 ? e.key : (GAME_UNI[e.key] || "") });
  });
  cv.addEventListener("keyup", (e) => {
    if (e.metaKey || e.key === "Tab") return;
    e.preventDefault(); e.stopPropagation();
    push({ t: "up", key: gameKeyName(e), mod: gameMod(e) });
  });
  cv.addEventListener("focus", () => { hint.hidden = true; });
  cv.addEventListener("blur", () => { push({ t: "blur" }); if (!g.stop && !g.paused && !coarse) hint.hidden = false; });
  const moveHook = hooks.includes("on_mouse_move");
  const pushMove = (pos) => { const last = g.events[g.events.length - 1]; if (last && last.t === "move") last.pos = pos; else push({ t: "move", pos }); };
  let touch = null;   /* the finger on the game, for swipes and long presses */
  const ring = (e, cls) => {
    const v = stageQ(".sview").getBoundingClientRect(), el = document.createElement("div");
    el.className = "sring" + (cls ? " " + cls : "");
    el.style.left = (e.clientX - v.left) + "px"; el.style.top = (e.clientY - v.top) + "px";
    stageQ(".sview").appendChild(el);
    return el;
  };
  cv.addEventListener("pointerdown", (e) => {
    cv.focus({ preventScroll: true });
    if (e.pointerType === "touch" && (swipeDirs || longPress)) {
      e.preventDefault();
      if (touch) return;   /* one finger at a time on the game */
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      touch = { id: e.pointerId, x: e.clientX, y: e.clientY, pos: posOf(e), long: false, moved: false, swiped: false, timer: 0, ring: null };
      if (longPress) {
        touch.ring = ring(e);
        touch.timer = setTimeout(() => {
          if (!touch || touch.moved) return;
          touch.long = true;
          touch.ring.classList.add("go");
          push({ t: "mdown", pos: touch.pos, button: 3 });
          try { if (navigator.vibrate) navigator.vibrate(15); } catch (x) {}
        }, PAD_LONG_MS);
      }
      return;
    }
    push({ t: "mdown", pos: posOf(e), button: button(e) });
    if (mouseHooks) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
  });
  cv.addEventListener("pointermove", (e) => {
    if (touch && e.pointerId === touch.id) {
      const dx = e.clientX - touch.x, dy = e.clientY - touch.y, far = Math.hypot(dx, dy);
      if (swipeDirs) {
        if (!touch.swiped && far > PAD_SWIPE_PX) {
          touch.swiped = true;
          const k = swipeDirs[Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "LEFT" : "RIGHT") : (dy < 0 ? "UP" : "DOWN")];
          if (k) { push({ t: "down", key: k.key, mod: 0, unicode: k.u }); setTimeout(() => push({ t: "up", key: k.key, mod: 0 }), 120); }
        }
        return;
      }
      if (!touch.long && !touch.moved && far > 10) {
        clearTimeout(touch.timer);
        touch.moved = true;
        if (touch.ring) { touch.ring.remove(); touch.ring = null; }
        push({ t: "mdown", pos: touch.pos, button: 1 });
      }
      if (touch.moved && moveHook) pushMove(posOf(e));
      return;
    }
    if (moveHook) pushMove(posOf(e));
  });
  const touchEnd = (e, cancel) => {
    if (!touch || e.pointerId !== touch.id) return false;
    clearTimeout(touch.timer);
    const pos = posOf(e), tc = touch;
    touch = null;
    if (tc.ring) { const r = tc.ring; if (tc.long) setTimeout(() => r.remove(), 250); else r.remove(); }
    if (swipeDirs) return true;
    if (tc.long) push({ t: "mup", pos, button: 3 });
    else if (tc.moved) push({ t: "mup", pos, button: 1 });
    else if (!cancel) { push({ t: "mdown", pos: tc.pos, button: 1 }); push({ t: "mup", pos: tc.pos, button: 1 }); }
    return true;
  };
  cv.addEventListener("pointerup", (e) => { if (!touchEnd(e, false)) push({ t: "mup", pos: posOf(e), button: button(e) }); });
  cv.addEventListener("pointercancel", (e) => { touchEnd(e, true); });
  if (mouseHooks) cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    const b = e.deltaY < 0 ? 4 : 5, pos = posOf(e);
    push({ t: "mdown", pos, button: b }); push({ t: "mup", pos, button: b });
  }, { passive: false });
  cv.addEventListener("contextmenu", (e) => e.preventDefault());
  cv.focus({ preventScroll: true });
  if (stageMode === "win") { try { stageEl.scrollIntoView({ block: "nearest" }); } catch (e) {} }

  /* the game loop: a step per frame, at most 60 a second; a game without update() only steps when something happens */
  let last = performance.now(), due = last, wait = 0, wakeAt = 0, r = { status: "ok" };
  for (;;) {
    if (g.paused && !g.stop) {
      await new Promise((ok) => { g.wake = ok; });
      g.wake = null;
      last = due = performance.now();
      continue;
    }
    const now = await new Promise((ok) => { g.wake = ok; requestAnimationFrame(ok); });
    g.wake = null;
    if (g.stop) break;
    if (g.paused || now < due - 2) continue;
    if (g.redraw) { g.redraw = false; g.events.push({ t: "redraw" }); }
    if (wait !== 0 && !g.events.length && (wait < 0 || now < wakeAt)) continue;
    /* at most 60 steps a second; a pygame game may ask for fewer with clock.tick(fps) */
    const fps = Math.min(GAME_FPS, Math.max(1, (r && r.fps) || GAME_FPS));
    due = Math.max(due + 1000 / fps, now - 1000 / fps);
    let dt = Math.min(Math.max(now - last, 0) / 1000, wait === 0 ? Math.max(0.1, 1 / fps) : 1);
    last = now;
    g.sent = performance.now();
    /* a game without update() sleeps between its clock calls: when a key or a click wakes it, its clock first catches up
       with the time gone by, then the event is handled at the moment it came, so what it schedules (cards covered again
       after a second, rows that flash) counts from now and is seen */
    if (wait !== 0 && g.events.length && dt > 0) {
      r = await workerCall({ t: "frame", dt, events: [] }, GAME_STUCK_MS);
      if (r.cmds && r.cmds.length) { gamePaint(ctx, r.cmds, W, H); g.painted = true; }
      if (r.out && g.out.length < GAME_OUT_KEPT) g.out += r.out;
      if (r.status !== "ok") { g.sent = 0; gameFlushOut(g); break; }
      dt = 0;
    }
    r = await workerCall({ t: "frame", dt, events: g.events.splice(0) }, GAME_STUCK_MS);
    g.sent = 0;
    if (r.cmds && r.cmds.length) { gamePaint(ctx, r.cmds, W, H); g.painted = true; }
    if (r.out && g.out.length < GAME_OUT_KEPT) g.out += r.out;
    gameFlushOut(g);
    if (r.status !== "ok") break;
    wait = r.wait == null ? 0 : r.wait;
    if (wait > 0) wakeAt = performance.now() + wait * 1000;
  }
  gameNow = null;
  g.stop = true;
  /* closing the window ends the program normally (as on a computer): the level's check still runs */
  if (r.status === "ok" || r.status === "quit") stopReq = false;
  gameFlushOut(g);
  hint.hidden = true;
  /* what the game printed goes to the terminal too, after what the program printed before the window */
  if (g.out) termWrite(g.out);
  const base = { out: (res.out || "") + g.out, inputs: res.inputs || [], images: res.images || 0, game: info };
  if (r.status === "error") {
    showStageError(r, fromEditor);
    return Object.assign(base, { status: "error", tb: r.tb, name: r.name, line: r.line });
  }
  if (g.restart && r.status === "ok") { stageLabels(); return Object.assign(base, { status: "restart" }); }
  closeStage();
  if (r.status === "timeout") return Object.assign(base, { status: "timeout", stuck: true });
  if (r.status === "stopped") return Object.assign(base, { status: "stopped" });
  return Object.assign(base, { status: "ok" });
}

async function runFile(src, label, { fromEditor = false, lessonCheck = false, restart = false } = {}) {
  if (!pyReady || running) return null;
  if (isSqlName(label)) return runSql(src, label, { fromEditor, lessonCheck });
  /* a game screen left open (after an error) closes; starting over keeps it, to show the new game */
  if (stageEl && !restart) closeStage();
  lastRun = { src, label, fromEditor, lessonCheck };
  begin(); lastErr = 0;
  if (S.view === "lessons") mascotReact("run");
  newline();
  if (term.childNodes.length) termWrite("\n");
  termWrite("$ python " + label + "\n", "cmd");
  if (engine !== "pyodide" && (/\b(pgzrun|pgzero)\b/.test(src) || /^[ \t]*(import|from)[ \t]+pygame\b/m.test(src))) {
    termWrite(t("gameBasic") + "\n", "fail");
    end(false);
    return "error";
  }
  const t0 = performance.now();
  const usesDb = /\bsqlite3\b/.test(src) && engine === "pyodide";
  if (usesDb) await ensureSalaFile();
  /* the database as it was before the run: a program that asks for input starts again from the top with the
     answers, so its database goes back to how it was first (no row saved twice); folder 07 also compares the run
     with the solution on this same copy */
  const snap = usesDb ? await dbSnapshot() : null;
  let res = await engineRun(src, label, "file", snap ? { beforeRerun: () => workerCall({ t: "files", op: "put", args: [snap, true] }) } : undefined);
  if (usesDb) await keepDbFiles();
  /* the program ran and called pgzrun.go(): its window opens, until it's closed */
  if (res.status === "game") res = await playGame(res, fromEditor, src);
  else if (stageEl) closeStage();
  if (res.status === "restart") {
    newline(); termWrite(t("gameRestart") + "\n", "dim");
    end(false);
    rerun();
    return "restart";
  }
  const secs = ((performance.now() - t0) / 1000).toFixed(2);
  const status = report(res, "file", fromEditor);
  if (res.stuck) termWrite("→ " + t("gameStuck") + "\n", "why");
  if (status === "ok") termWrite(t("done", secs) + "\n", "dim");
  if (status === "ok" && res.hint) termWrite("→ " + t(res.hint === "go" ? "gameNoGo" : res.hint === "pgloop" ? "gameNoLoop" : "gameNoImport") + "\n", "why");
  if (lessonCheck && status === "ok") await checkLesson(res, src, snap);
  else if (lessonCheck && status === "error") mascotReact("error");
  else if (S.view === "lessons" && ui.mexpr === "t") mascotReact(null);
  end(false);
  if (usesDb) labDbRefresh();
  return status;
}
/* ---------- SQL: a .sql file runs on its database; in a lesson it's then compared with the solution ---------- */
let sqlShown = "";
async function runSql(src, label, { fromEditor = false, lessonCheck = false } = {}) {
  if (stageEl) closeStage();
  lastRun = { src, label, fromEditor, lessonCheck };
  sqlShown = src;
  begin(); lastErr = 0;
  if (S.view === "lessons") mascotReact("run");
  newline();
  if (term.childNodes.length) termWrite("\n");
  termWrite(t("sqlCmd", sqlDbName(), label) + "\n", "cmd");
  if (engine !== "pyodide") { termWrite(t("sqlBasic") + "\n", "fail"); end(false); return "error"; }
  const db = sqlDbNow(), t0 = performance.now();
  const res = await engineRun(sqlRunProgram(src, db), label, "sql");
  const secs = ((performance.now() - t0) / 1000).toFixed(2);
  const status = report(res, "file", fromEditor);
  if (status === "ok") termWrite(t("done", secs) + "\n", "dim");
  if (db.path) await keepDbFiles();
  if (lessonCheck && status === "ok") await checkSql(src);
  else if (lessonCheck && status === "error") mascotReact("error");
  else if (S.view === "lessons" && ui.mexpr === "t") mascotReact(null);
  end(false);
  if (db.path) labDbRefresh();
  return status;
}
const labDbRefresh = () => { if (S.view === "lab" && ui.labOpen && ui.labOpen.db) labDbFill(); };
/* What the task asks to write, then the learner's statements against the solution's, on the lesson's database and on
   hidden ones with other data */
async function checkSql(src) {
  const L = lesson(), lv = item();
  if (!L.check("", src)) {
    termWrite(t("sqlNotYet") + "\n", "fail");
    const why = L.why("", src); if (why) termWrite("→ " + why + "\n", "why");
    mascotReact("fail"); return;
  }
  termWrite(t("sqlTesting") + "\n", "dim");
  const r = await engineRun(sqlCheckProgram(lv, src, S.lang), "check.py", "test", { silent: true });
  if (stopReq) return;
  let v = null;
  try { v = JSON.parse(String(r.out || "").trim().split("\n").pop()); } catch (e) {}
  if (!v) { newline(); termWrite(t("sqlCheckBroken") + "\n", "fail"); mascotReact("fail"); return; }
  if (!v.ok) { sqlExplain(v); mascotReact("fail"); return; }
  termWrite(passLine() + "\n", "pass");
  S.won[codeKey(level().id, S.lang)] = src;
  completeLevel();
}
function sqlExplain(v) {
  newline();
  termWrite((v.db ? t("sqlHidden") : t("sqlNotYet")) + "\n", "fail");
  const row = (r) => r.map((x) => (x === null ? "NULL" : String(x))).join(" | ");
  const say = (k, ...a) => termWrite("→ " + t(k, ...a) + "\n", "why");
  const list = (a) => a.join(", ");
  if (v.why === "error") say("sqlWhyError", v.msg);
  else if (v.why === "results") say("sqlWhyResults", v.exp, v.got);
  else if (v.why === "noresult") say("sqlWhyNoResult");
  else if (v.why === "cols") say("sqlWhyCols", v.exp.length, list(v.exp), v.got.length, list(v.got));
  else if (v.why === "names") say("sqlWhyNames", list(v.exp), list(v.got));
  else if (v.why === "rows") say("sqlWhyRows", v.exp, v.got);
  else if (v.why === "values") say("sqlWhyValues");
  else if (v.why === "order") say("sqlWhyOrder", v.at, row(v.exp), row(v.got));
  else if (v.why === "notable") say("sqlWhyNoTable", v.name);
  else if (v.why === "statecols") say("sqlWhyStateCols", v.name, list(v.exp), list(v.got));
  else if (v.why === "state") say("sqlWhyState", v.name, v.exp, v.got);
  else if (v.why === "schema") say("sqlWhySchema", v.name, v.col, v.rule, v.exp);
  if (v.count > 1 && v.table != null) say("sqlWhichTable", v.table + 1);
  if (v.missing) say("sqlMissing", row(v.missing));
  if (v.extra) say("sqlExtra", row(v.extra));
  if (v.db) say("sqlHiddenTip");
}
/* After sqlite>: one statement at a time on the same database (the lesson's, or the Lab's file); .tables and .schema
   as in SQLite's own terminal */
async function runSqlRepl(src, refocus) {
  let q = src.trim();
  if (/^\.(help|h)$/i.test(q)) { newline(); termWrite(t("sqlDotHelp") + "\n", "dim"); showPrompt(); if (refocus) focusPrompt(); return; }
  if (/^\.tables?$/i.test(q)) q = "SELECT name FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name;";
  const sm = /^\.schema(?:\s+(\w+))?;?$/i.exec(q);
  if (sm) q = sm[1] ? `SELECT sql FROM sqlite_master WHERE name = '${sm[1]}';` : "SELECT sql FROM sqlite_master WHERE sql IS NOT NULL;";
  if (/^\./.test(q)) { newline(); termWrite(t("sqlDotHelp") + "\n", "dim"); showPrompt(); if (refocus) focusPrompt(); return; }
  if (engine !== "pyodide") { newline(); termWrite(t("sqlBasic") + "\n", "fail"); showPrompt(); return; }
  begin();
  const db = sqlDbNow();
  sqlShown = q;
  const res = await engineRun(sqlReplProgram(q, db), "<stdin>", "sql");
  report(res, "repl", false);
  if (db.path) await keepDbFiles();
  end(refocus);
  if (db.path) labDbRefresh();
}
/* ---------- The databases that remember: the Lab's file (and folder 07's) travels with the progress ---------- */
/* the database files of the working folder as they are now: a JSON of base64 files, to keep, copy or put back */
async function dbSnapshot() {
  if (engine !== "pyodide" || !worker) return null;
  const r = await workerCall({ t: "files", op: "get" });
  return r && r.status === "ok" ? r.data : null;
}
async function keepDbFiles() {
  const data = await dbSnapshot();
  if (data == null) return;
  let files = {};
  try { files = JSON.parse(data); } catch (e) { return; }
  if (JSON.stringify(files) === JSON.stringify(S.dbfiles)) return;
  S.dbfiles = files; S.dbAt = Date.now(); save();
}
async function putDbFiles(replace) {
  if (engine !== "pyodide" || !worker || running) return;
  await workerCall({ t: "files", op: "put", args: [JSON.stringify(S.dbfiles || {}), !!replace] });
}
/* the arcade's file is there before a program opens it (made from the arcade's data the first time) */
async function ensureSalaFile() {
  if (engine !== "pyodide") return;
  await engineRun(`import _pp_sql\n_pp_sql.ensure_file(${pyStr(sqlDbFile("sala", S.lang))}, ${pyStr(sqlSetup("sala", S.lang))})\n`, "<db>", "test", { silent: true });
}
async function runRepl(src, refocus) {
  if (!pyReady || running) return;
  src = fixSmartQuotes(src);
  const word = src.trim().toLowerCase();
  if (!src.includes("\n") && word) { if (hist[hist.length - 1] !== src) hist.push(src); if (hist.length > 100) hist.shift(); }
  histIdx = hist.length; histDraft = "";
  if (sqlNow()) { runSqlRepl(src, refocus); return; }
  if (/^tutorial(\(\))?$/.test(word)) { startTutorial(); return; }
  if (tut.active && TUT_SKIP.includes(word)) { tutSkip(); return; }
  if (tut.active && TUT_EXIT.includes(word)) { tutExit(); return; }
  const pip = src.match(/^\s*[!%]?pip3?\s+install\s+(.+)$/);
  if (pip) { runPip(pip[1]); return; }
  if (src.split("\n").every((l) => !l.trim() || l.trim().startsWith("#"))) { showPrompt(); if (refocus) focusPrompt(); return; }
  begin();
  const res = await engineRun(src, "<stdin>", "repl");
  const status = report(res, "repl", false);
  if (tut.active && status !== "stopped") tutOnResult({ src, out: norm(res.out || ""), status: res.status, name: res.name || "" });
  end(refocus);
}
async function runPip(args) {
  begin();
  const pkgs = args.split(/\s+/).filter((x) => x && !x.startsWith("-"));
  if (engine !== "pyodide") termWrite(t("pipBasic") + "\n", "fail");
  else if (pkgs.length) {
    termWrite(t("pipInstalling", pkgs.join(", ")) + "\n", "dim");
    const res = await workerCall({ t: "pip", pkgs });
    newline();
    if (res.status === "ok") {
      termWrite(t("pipDone", pkgs.join(", ")) + "\n", "pass");
      for (const p of pkgs) { pipHere.add(p); S.pip = S.pip.filter((x) => x !== p).concat([p]).slice(-20); }
      save();
    }
    else if (res.status === "error") {
      termWrite(String(res.tb || "").trim().split("\n").pop() + "\n", "err");
      termWrite("→ " + t("pipFail") + "\n", "why");
    } else report(res, "repl", false);
  }
  end(true);
}
/* What the learner installs with pip stays installed, as on a computer: when Python starts again (Stop, a reload),
   the first program that imports it installs it again by itself */
let pipHere = new Set();
const PIP_IMPORTS = Object.fromEntries(Object.entries(PIP_NAMES).map(([m, p]) => [p, m]));
async function ensurePip(src, silent) {
  if (engine !== "pyodide" || !S.pip.length) return;
  const want = S.pip.filter((p) => {
    if (pipHere.has(p)) return false;
    const base = p.split(/[=<>!~[]/)[0], mod = (PIP_IMPORTS[base.toLowerCase()] || base).replace(/-/g, "_");
    return new RegExp("^[ \\t]*(from|import)[ \\t]+" + mod.replace(/\./g, "\\.") + "\\b", "m").test(src);
  });
  if (!want.length) return;
  if (!silent) { newline(); termWrite(t("pipAgain", want.join(", ")) + "\n", "dim"); }
  /* once per Python: if it can't be installed now (offline), the import error says what to do */
  want.forEach((p) => pipHere.add(p));
  await workerCall({ t: "pip", pkgs: want });
}
async function checkLesson(res, src, snap) {
  const L = lesson();
  const got = norm(res.out || "");
  const ctx = { inputs: res.inputs || [], images: res.images || 0, out: got, src };
  /* folder 07 of SQL: what the solution prints on the same database (as it was before the run) with the same answers */
  if (L.twin) {
    const tw = snap == null ? { status: "error" } : await engineRun(sqlPySnapProgram(snap, L.solution), "test.py", "test", { silent: true, inputs: ctx.inputs });
    if (stopReq) return;
    ctx.twin = tw.status === "ok" ? norm(tw.out || "") : null;
    ctx.twinStatus = tw.status;
  }
  if (!L.check(got, src, ctx)) { explainFail(L, got, src, ctx); mascotReact("fail"); return; }
  /* Hidden tests: the same program with other values or other answers. Tests with loaded dice need the full Python */
  const tests = (L.tests ? L.tests(src) : []).filter((tc) => tc && !(tc.rand && engine !== "pyodide"));
  if (tests.length) {
    termWrite(t(tests.some((tc) => tc.game) ? "testingGame" : "testing") + "\n", "dim");
    for (const tc of tests) {
      const r = await engineRun(tc.code, "test.py", "test", { silent: true, inputs: tc.inputs || [] });
      if (stopReq) return;
      /* ok() sees the output as the learner reads it, and the raw one too (with the colour codes) */
      if (r.status !== "ok" || !tc.ok(norm(r.out || ""), String(r.out || ""))) {
        /* a game was played by the check: the messages say so, and a game error gets its explanation */
        const gm = tc.game ? "Game" : "", last = String(r.tb || r.name || "").trim().split("\n").pop();
        newline(); termWrite(t("testFail" + gm, tc.desc) + "\n", "fail");
        const why = r.status === "need_input" ? t("testMoreInput") : r.status === "timeout" ? t("testTimeout" + gm)
          : r.status === "error" ? t("testError" + gm, last) : "";
        if (why) termWrite("→ " + why + "\n", "why");
        const hint = tc.game && r.status === "error" ? errHint(r.name, last) : "";
        if (hint) termWrite("→ " + hint + "\n", "why");
        /* a test that ran the solution first: what it printed and what the program printed, side by side */
        const two = tc.twin && r.status === "ok" ? sqlTwinSplit(norm(r.out || "")) : null;
        if (two) showMismatch(two[0], two[1], src);
        mascotReact("fail"); return;
      }
    }
  }
  termWrite(passLine() + "\n", "pass");
  /* the code that passed: the next part of the game starts from it */
  S.won[codeKey(level().id, S.lang)] = src;
  completeLevel();
}
/* Shows the learner exactly where their output differs from the required one */
function explainFail(L, got, src, ctx) {
  /* A level can explain in words what is still missing */
  const why = L.why ? L.why(got, src, ctx) : null;
  if (why) { termWrite(t("notYet") + "\n", "fail"); termWrite("→ " + why + "\n", "why"); return; }
  const exp = L.expect ? L.expect(ctx) : null;
  if (exp == null) { termWrite(t("notYet") + "\n", "fail"); return; }
  if (got === exp) { termWrite(t("notYet") + "\n", "fail"); termWrite("→ " + t("outputOkCode") + "\n", "why"); return; }
  termWrite(t("mismatch") + "\n", "fail");
  showMismatch(exp, got, src);
}
/* Where the printed output first differs from the required one: the two lines, and a caret under the difference */
function showMismatch(exp, got, src) {
  const d = describeMismatch(exp, got, src);
  if (d.kind === "nothing") {
    termWrite("→ " + t("nothing") + "\n", "why");
  } else {
    const la = t("expLabel") + ": ", lb = t("gotLabel") + ": ";
    const w = Math.max(la.length, lb.length);
    if (d.kind === "diff") {
      if (d.multi) termWrite(t("lineOf", d.line) + "\n", "dim");
      termWrite(la.padEnd(w)); termWrite(d.a + "\n", "pass");
      termWrite(lb.padEnd(w)); termWrite(d.b + "\n", "typed");
      termWrite(" ".repeat(w + d.col) + "^\n", "err");
      if (d.special) termWrite("→ " + t("specialHint", d.special) + "\n", "why");
    } else {
      termWrite("→ " + t(d.kind) + "\n", "why");
      if (d.kind === "fewerLines") { termWrite(la.padEnd(w)); termWrite(d.a + "\n", "pass"); }
      else { termWrite(lb.padEnd(w)); termWrite(d.b + "\n", "typed"); }
    }
  }
  for (const h of d.hints) termWrite("→ " + t(h) + "\n", "why");
}
/* Replaces the editor text, keeping undo history where the browser allows it */
function replaceEditor(text) {
  const top = code.scrollTop;
  code.focus(); code.select();
  insertAt(code, text);
  code.scrollTop = top;
  refreshEditor();
}
/* ---------- The Lab's special commands, for trying the course: one line alone in the editor, then Run ----------
   "sblocca mondi" opens every world that's ready, "sblocca livelli" every level of every world, "sblocca tutto"
   both; "blocca …" goes back to the normal path (in English: unlock / lock worlds, levels, all). They're kept in
   the account and don't touch the stars. No program is just that line: for Python and SQL it means nothing */
const LAB_CMD = /^\s*(sblocca|blocca|unlock|lock)\s+(mondi|livelli|tutto|worlds|levels|all)\s*$/i;
const LAB_SCENE = /^\s*(scena|scene)\s+(sql)\s*$/i;
function labCommand(src) {
  const sc = LAB_SCENE.exec(src || "");
  if (sc && !running) {
    newline();
    if (term.childNodes.length) termWrite("\n");
    termWrite("$ " + sc[0].trim() + "\n", "cmd");
    termWrite("✓ " + t("cmdScene") + "\n", "pass");
    scrollTerm();
    playScene(sc[2].toLowerCase(), true);
    return true;
  }
  const m = LAB_CMD.exec(src || "");
  if (!m || running) return false;
  const on = /^(sblocca|unlock)$/i.test(m[1]), what = m[2].toLowerCase();
  const worlds = !/^(livelli|levels)$/.test(what), levels = !/^(mondi|worlds)$/.test(what);
  if (worlds) S.unlock.worlds = on;
  if (levels) S.unlock.levels = on;
  UNLOCK.worlds = S.unlock.worlds; UNLOCK.levels = S.unlock.levels;
  /* back to the normal path: a world or a level that's closed again is left for the one reached */
  if (!worldOpen(S.world, S.stars)) enterWorld("python");
  if (!unlocked(S.current)) { S.current = maxUnlocked(); S.curId = LEVELS[S.current].id; }
  save();
  newline();
  if (term.childNodes.length) termWrite("\n");
  termWrite("$ " + m[0].trim() + "\n", "cmd");
  if (worlds) termWrite("✓ " + (on ? t("cmdWorldsOn", LANGS.filter((L) => worldOpen(L.id, S.stars)).map((L) => L[S.lang].name).join(", ")) : t("cmdWorldsOff")) + "\n", "pass");
  if (levels) termWrite("✓ " + t(on ? "cmdLevelsOn" : "cmdLevelsOff") + "\n", "pass");
  termWrite(t("cmdList") + "\n", "dim");
  scrollTerm();
  renderPanel();
  return true;
}
function runEditor(opt) {
  if (termFocus() || noEditor()) return;
  const restart = !!(opt && opt.restart === true);
  sfxUnlock();
  if (S.mode === "free" && labCommand(code.value)) return;
  if (S.mode === "lessons" && /___/.test(lesson().starter || "") && /\b_{3,}\b/.test(code.value)) {
    errLine = code.value.split("\n").findIndex((l) => /\b_{3,}\b/.test(l)) + 1; renderGutter();
    newline(); termWrite(t("fillBlanks") + "\n", "why");
    return;
  }
  const fixed = fixSmartQuotes(code.value);
  if (fixed !== code.value) {
    const pos = code.selectionStart;
    replaceEditor(fixed);
    code.setSelectionRange(Math.min(pos, fixed.length), Math.min(pos, fixed.length));
    newline(); termWrite(t("smartFixed") + "\n", "why");
  }
  persistEditor();
  const label = S.mode === "free" ? activeProgram().name : curFile();
  runFile(code.value, label, { fromEditor: true, lessonCheck: S.mode === "lessons", restart });
}
runBtn.onclick = runEditor;

/* ---------- Terminal tutorial ---------- */
function tutSay(text) { newline(); termWrite(text + "\n", "tut"); }
function tutShowStep() { tutSay(`[${tut.step + 1}/${TUTORIAL.length}] ${TUTORIAL[tut.step][S.lang].say}`); }
function startTutorial() {
  if (running || !pyReady) return;
  ui.labFocus = "term";
  if (S.view !== "lab") setView("lab"); else { updateLayout(); updateRunUI(); placeSymbols(); }
  tut = { active: true, step: 0 };
  hidePrompt(); replBuf = []; newline(); termWrite("\n");
  tutSay(t("tutIntro"));
  tutShowStep();
  updateRunUI(); renderPanel(); showPrompt();
  if (!coarse) focusPrompt();
}
function tutAdvance(msg) {
  if (msg) tutSay(msg);
  tut.step++;
  if (tut.step >= TUTORIAL.length) {
    tut.active = false; S.tutorialDone = true; save();
    tutSay(t("tutFinished"));
  } else tutShowStep();
  updateRunUI();
  if (S.view === "lab") renderPanel();
}
function tutOnResult(r) {
  const st = TUTORIAL[tut.step];
  const v = st.check(r, S.lang);
  if (v === true) tutAdvance("✓ " + st[S.lang].ok);
  else if (v === false) tutSay("→ " + st[S.lang].hint);
}
function tutSkip() { if (running) return; hidePrompt(); tutAdvance(t("tutSkipped")); showPrompt(); focusPrompt(); }
function tutExit() {
  if (running) return;
  hidePrompt(); tut.active = false; tutSay(t("tutExited"));
  updateRunUI(); if (S.view === "lab") renderPanel();
  showPrompt(); focusPrompt();
}
tutBtn.onclick = startTutorial;

/* ---------- Panels ---------- */
function renderPanel() {
  if (S.view === "worlds") renderWorlds();
  else if (S.view === "map") renderMap();
  else if (S.view === "lab") renderLab();
  else renderLevel();
}

function uniqueName(base) {
  if (!S.programs.some((p) => p.name === base)) return base;
  const ext = isSqlName(base) ? ".sql" : ".py", stem = base.slice(0, base.length - ext.length);
  let k = 2; while (S.programs.some((p) => p.name === `${stem}${k}${ext}`)) k++;
  return `${stem}${k}${ext}`;
}
function addProgram(name, src) {
  persistEditor();
  const p = { id: uid(), name: uniqueName(name), code: src };
  S.programs.push(p); S.active = p.id; ui.renaming = false; ui.confirmDel = false;
  save(); renderPanel(); loadEditor();
}
/* Lab: the free space. A dark side bar like the explorer, then editor and terminal */
function renderLab() {
  const act = activeProgram();
  const narrow = matchMedia("(max-width: 900px)").matches;
  const o = ui.labOpen || (ui.labOpen = { files: true, examples: !narrow, guide: !narrow, cheat: false, libs: false, db: S.world === "sql" });
  const sec = (key, title, body, extra = "") => `<section class="side-sec">
    <div class="side-head"><button class="side-toggle" data-sec="${key}" aria-expanded="${!!o[key]}">${svgChev}<span>${title}</span></button>${extra}</div>
    ${o[key] ? `<div class="side-body">${body}</div>` : ""}</section>`;
  const files = S.programs.map((p) => `<button class="tr-row tr-file ${p.id === act.id ? "cur" : "open"}" data-p="${p.id}" ${p.id === act.id ? 'aria-current="true"' : ""}>
      <span class="tr-ic">${isSqlName(p.name) ? svgDb : svgFile}</span><span class="tr-name">${escHtml(p.name)}</span>${p.id === act.id ? `<span class="tr-meta"><span class="tr-cur">●</span></span>` : ""}</button>`).join("");
  let tools;
  if (ui.renaming) tools = `<form class="row" id="ren-f"><input class="field" id="ren-in" value="${escHtml(act.name)}" aria-label="${t("rename")}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn primary tiny" type="submit">${t("save")}</button><button class="btn tiny" type="button" id="ren-x">${t("cancel")}</button></form>`;
  else if (ui.confirmDel) tools = `<div class="confirm"><p>${t("confirmDel", escHtml(act.name))}</p><div class="row"><button class="btn danger tiny" id="del-y">${t("yesDel")}</button><button class="btn tiny" id="del-n">${t("cancel")}</button></div></div>`;
  else tools = `<div class="row"><button class="tbtn" id="p-ren">${t("rename")}</button><button class="tbtn" id="p-del">${t("del")}</button></div>`;
  const exs = EXAMPLES.map((ex, k) => `<button class="tr-row tr-file open" data-open="${k}" title="${escHtml(ex[S.lang].desc)}">
      <span class="tr-ic">${isSqlName(ex[S.lang].file) ? svgDb : svgFile}</span><span class="tr-name">${ex[S.lang].file}</span><span class="tr-title">${ex[S.lang].title}</span><span class="tr-meta">+</span></button>`).join("");
  const N = TUTORIAL.length;
  const tutHtml = tut.active
    ? `<div class="eyebrow">${t("tutStep", tut.step + 1, N)}</div>
       <div class="progress" aria-hidden="true"><i style="width:${(tut.step / N) * 100}%"></i></div>
       <p class="tutnow">${escHtml(TUTORIAL[tut.step][S.lang].say)}</p>
       <div class="row"><button class="tbtn" id="tut-skip">${t("tutSkip")}</button><button class="tbtn" id="tut-exit">${t("tutExit")}</button></div>`
    : `<p>${t("tutDesc", N)}</p>
       ${S.tutorialDone ? `<div class="status ok">${t("tutDoneBadge")}</div>` : ""}
       <div class="row"><button class="btn ${S.tutorialDone ? "" : "primary"} tiny" id="tut-start" ${pyReady ? "" : "disabled"}>${S.tutorialDone ? t("tutRestart") : t("tutStart")}</button></div>`;
  const cmds = t("cmds").map(([k, d]) => `<tr><td>${escHtml(k)}</td><td>${escHtml(d)}</td></tr>`).join("");
  const cheat = S.world === "sql"
    ? CHEAT_SQL.map((r) => `<tr><td>${(r[4] ? highlight : highlightSql)(S.lang === "it" ? r[0] : r[1])}</td><td>${S.lang === "it" ? r[2] : r[3]}</td></tr>`).join("")
    : CHEAT.map((r) => `<tr><td>${highlight(r[0])}</td><td>${S.lang === "it" ? r[1] : r[2]}</td></tr>`).join("");
  const lib = engine === "pyodide" ? t("libFull") : engine === "skulpt" ? t("libBasic") : `<p>${t("py_loading")}</p>`;
  panel.innerHTML = `<div class="side-top"><span class="ide-title">LAB <span>~/lab</span></span></div>
    <p class="side-intro">${t("labIntro")}</p>
    ${sec("files", t("secFiles"), `<div class="tree">${files}</div>${tools}`, `<button class="side-add" id="p-new" aria-label="${t("newProgram")}" title="${t("newProgram")}">+</button>`)}
    ${worldOpen("sql", S.stars) ? sec("db", t("secDb"), `<div class="side-p">${t("dbLabIntro", sqlDbFile("sala", S.lang))}</div><div id="lab-db" class="lab-db"></div>
      <div class="row lab-db-acts">${ui.dbReset ? `<p class="side-p">${t("dbResetQ")}</p><button class="btn danger tiny" id="db-reset-y">${t("dbResetYes")}</button><button class="btn tiny" id="db-reset-n">${t("cancel")}</button>`
        : `<button class="tbtn" id="db-reset">${t("dbReset")}</button>`}</div>`) : ""}
    ${sec("examples", t("secExamples"), `<div class="tree">${exs}</div>`)}
    ${sec("guide", t("secGuide"), `<div class="side-p">${t("guideWhich")}</div><div class="tutcard"><div class="eyebrow tutlabel">${t("tutTitle")}</div>${tutHtml}</div><div class="cheat-wrap"><table class="cheat">${cmds}</table></div>`)}
    ${sec("cheat", t("secCheat"), `<div class="cheat-wrap"><table class="cheat">${cheat}</table></div>`)}
    ${sec("libs", t("secLibs"), `<div class="theory">${lib}</div>`)}`;
  panel.querySelectorAll(".side-toggle").forEach((b) => { b.onclick = () => { o[b.dataset.sec] = !o[b.dataset.sec]; renderLab(); const again = panel.querySelector(`.side-toggle[data-sec="${b.dataset.sec}"]`); if (again) again.focus(); }; });
  panel.querySelectorAll("[data-p]").forEach((b) => {
    b.onclick = () => {
      if (running || b.dataset.p === S.active) return;
      persistEditor(); S.active = b.dataset.p; ui.renaming = false; ui.confirmDel = false;
      if (termFocus()) { ui.labFocus = "both"; updateLayout(); updateRunUI(); placeSymbols(); }
      save(); renderPanel(); loadEditor();
    };
  });
  panel.querySelectorAll("[data-open]").forEach((b) => {
    b.onclick = () => {
      if (running) return;
      const ex = EXAMPLES[+b.dataset.open][S.lang];
      if (termFocus()) { ui.labFocus = "both"; updateLayout(); updateRunUI(); placeSymbols(); }
      addProgram(ex.file, ex.code);
    };
  });
  $("p-new").onclick = () => {
    if (running) return;
    /* in the SQL world a new file is a .sql */
    const nm = S.world === "sql" ? "newNameSql" : "newName";
    let k = 1; while (S.programs.some((p) => p.name === t(nm, k))) k++;
    if (termFocus()) { ui.labFocus = "both"; updateLayout(); updateRunUI(); placeSymbols(); }
    addProgram(t(nm, k), "");
    code.focus();
  };
  if (o.db && $("lab-db")) labDbFill();
  const dr = $("db-reset"); if (dr) dr.onclick = () => { ui.dbReset = true; renderLab(); const y = $("db-reset-y"); if (y) y.focus(); };
  const drn = $("db-reset-n"); if (drn) drn.onclick = () => { ui.dbReset = false; renderLab(); };
  const dry = $("db-reset-y");
  if (dry) dry.onclick = async () => {
    if (running || !pyReady) return;
    ui.dbReset = false;
    const f = sqlDbFile("sala", S.lang);
    delete S.dbfiles[f]; S.dbAt = Date.now(); save();
    if (engine === "pyodide" && worker) { running = true; updateRunUI(); await workerCall({ t: "files", op: "del", args: [f] }); running = false; updateRunUI(); }
    newline(); termWrite(t("dbResetDone") + "\n", "dim");
    renderLab(); showPrompt();
  };
  const pr = $("p-ren"); if (pr) pr.onclick = () => { ui.renaming = true; renderPanel(); const i = $("ren-in"); i.focus(); i.select(); };
  const pd = $("p-del"); if (pd) pd.onclick = () => { ui.confirmDel = true; renderPanel(); };
  const rx = $("ren-x"); if (rx) rx.onclick = () => { ui.renaming = false; renderPanel(); };
  const rf = $("ren-f");
  if (rf) rf.onsubmit = (e) => {
    e.preventDefault();
    let name = $("ren-in").value.trim().replace(/[\\/]/g, "_");
    if (name) {
      /* a name without .py or .sql keeps the file's kind */
      if (!/\.(py|sql)$/i.test(name)) name += isSqlName(act.name) ? ".sql" : ".py";
      if (name !== act.name) act.name = uniqueName(name);
    }
    ui.renaming = false; save(); renderPanel(); updateFileName();
  };
  const dn = $("del-n"); if (dn) dn.onclick = () => { ui.confirmDel = false; renderPanel(); };
  const dy = $("del-y");
  if (dy) dy.onclick = () => {
    if (running) return;
    S.programs = S.programs.filter((p) => p.id !== act.id);
    if (!S.programs.length) S.programs.push({ id: uid(), name: t("newName", 1), code: "" });
    S.active = S.programs[0].id; ui.confirmDel = false;
    save(); renderPanel(); loadEditor();
  };
  const ts = $("tut-start"); if (ts) ts.onclick = startTutorial;
  const tk = $("tut-skip"); if (tk) tk.onclick = tutSkip;
  const tx = $("tut-exit"); if (tx) tx.onclick = tutExit;
}

/* The Lab's database as it is now: its tables, columns and rows (read from the file, which the programs change) */
async function labDbFill() {
  const box = $("lab-db");
  if (!box) return;
  if (engine !== "pyodide" || !pyReady || running) { box.innerHTML = `<p class="side-p">${t(engine === "skulpt" ? "sqlBasic" : "dbLabWait")}</p>`; return; }
  box.innerHTML = `<p class="side-p">${t("dbLabWait")}</p>`;
  running = true; updateRunUI();
  const r = await engineRun(`import sqlite3, json, _pp_sql\n_pp_sql.schema(json.loads(${pyStr(JSON.stringify(sqlFileDb(S.lang)))}))\n`, "<db>", "test", { silent: true });
  running = false; updateRunUI();
  await keepDbFiles();
  let tables = null;
  try { tables = JSON.parse(String(r.out || "").trim().split("\n").pop()); } catch (e) {}
  const now = $("lab-db");
  if (!now) return;
  now.innerHTML = !tables ? "" : !tables.length ? `<p class="side-p">${t("dbLabEmpty")}</p>`
    : `<p class="side-p">${t("dbLabTables")}</p><ul class="lab-db-list">${tables.map((x) => `<li><code>${escHtml(x.name)}</code> <span>(${escHtml(x.cols.join(", "))})</span> <em>${escHtml(t("dbRowsN", x.n))}</em></li>`).join("")}</ul>`;
}

/* ---------- Mascots on canvas ---------- */
function paintMascot(cv, key, e, blink) {
  const c = cv.getContext("2d");
  c.clearRect(0, 0, PX_W, PX_H);
  const F = pxCompose(MASCOTS[key], e, blink);
  for (let i = 0; i < F.length; i++) if (F[i]) { c.fillStyle = F[i]; c.fillRect(i % PX_W, Math.floor(i / PX_W), 1, 1); }
}
function mascotCanvas(key, e, cls) {
  const cv = document.createElement("canvas");
  cv.width = PX_W; cv.height = PX_H;
  cv.className = "px " + (cls || "");
  cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", MASCOTS[key].name);
  paintMascot(cv, key, e, false);
  return cv;
}
const ANIM = { i: "a-bob", h: "a-hop", t: "a-sway", o: "a-shake" };
function pickLine(key, kind, seed) {
  const arr = MASCOT_LINES[key][S.lang][kind];
  const i = seed == null ? Math.floor(Math.random() * arr.length) : Math.abs(seed) % arr.length;
  return arr[i];
}
function hashStr(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; }
/* kind: run | pass | fail | error | qpass | qfail (a quiz answer) | null (back to idle) */
function mascotReact(kind) {
  if (S.view !== "lessons" || S.mode !== "lessons") return;
  const key = worldMascot(level());
  ui.mexpr = { run: "t", pass: "h", fail: "o", error: "o", qpass: "h", qfail: "o" }[kind] || "i";
  if (kind) ui.msay = pickLine(key, kind);
  drawLevelMascot();
}
function drawLevelMascot() {
  const cv = $("lv-mascot"), say = $("lv-say");
  if (!cv) return;
  const key = worldMascot(level());
  paintMascot(cv, key, ui.mexpr, false);
  cv.className = "px " + (ui.mexpr === "i" && MASCOTS[key].blinkBody ? "a-curs" : ANIM[ui.mexpr]);
  if (say) say.textContent = ui.msay;
}
setInterval(() => {
  if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("lv-mascot");
  if (cv && ui.mexpr === "i") {
    const key = worldMascot(level());
    paintMascot(cv, key, "i", true);
    setTimeout(() => { if (ui.mexpr === "i" && $("lv-mascot") === cv) paintMascot(cv, key, "i", false); }, 140);
  }
}, 3600);

/* ---------- Sounds: soft, short, and only after a click ---------- */
let actx = null;
/* Sounds need a tap to start on phones. Every tap keeps the audio awake (iPhones pause it when the app goes to the background). */
function sfxUnlock() {
  if (!S.sound) return null;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== "running") actx.resume().catch(() => {});
    if (!actx.__primed) {
      const b = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource();
      src.buffer = b; src.connect(actx.destination); src.start(0);
      actx.__primed = true;
    }
    return actx;
  } catch (e) { return null; }
}
/* On iPhone the silent switch mutes web sounds unless the page asks for "playback" audio */
function audioSessionFor(play) {
  try { if ("audioSession" in navigator) navigator.audioSession.type = play ? "playback" : "auto"; } catch (e) {}
}
["pointerdown", "touchend", "keydown"].forEach((ev) => document.addEventListener(ev, () => { if (S.sound) sfxUnlock(); }, { passive: true, capture: true }));
function tone(f, at, dur, vol = 0.05, type = "sine") {
  if (!S.sound || !actx) return;
  try {
    audioSessionFor(true);
    if (actx.state !== "running") actx.resume().catch(() => {});
    const o = actx.createOscillator(), g = actx.createGain(), s = actx.currentTime + at;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(vol, s + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(s); o.stop(s + dur + 0.05);
  } catch (e) {}
}
const SFX = {
  pass: () => { tone(523.25, 0, 0.35, 0.09); tone(659.25, 0.12, 0.5, 0.09); },
  star: (i) => tone(880 + i * 110, 0, 0.18, 0.05, "triangle"),
  rank: () => { tone(523.25, 0, 0.3, 0.09); tone(659.25, 0.1, 0.3, 0.09); tone(783.99, 0.2, 0.6, 0.09); },
  right: () => tone(659.25, 0, 0.25, 0.07)
};
$("sound").onclick = () => { S.sound = !S.sound; save(); if (S.sound) { sfxUnlock(); SFX.right(); } else audioSessionFor(false); applyStatic(); };

/* ---------- Rank in the header ---------- */
function renderRank() {
  const r = rankOf(S.bytes), next = RANKS[r + 1];
  $("rank-name").textContent = RANKS[r][S.lang];
  $("rank-bytes").textContent = fmtBytes(S.bytes);
  const pct = next ? ((S.bytes - RANKS[r].at) / (next.at - RANKS[r].at)) * 100 : 100;
  $("rank-bar").style.width = Math.max(4, Math.min(100, pct)) + "%";
  $("rank").title = next ? t("rankNext", fmtBytes(next.at - S.bytes)) : t("rankMax");
  $("rank").setAttribute("aria-label", `${RANKS[r][S.lang]}, ${fmtBytes(S.bytes)}. ${t("ranksOpen")}`);
  /* the ranks screen, when open, follows the bytes (renderRank also runs at startup, before the screen exists) */
  if (!$("ranks").hidden) renderRanks();
}

/* ---------- The ranks of the path: tapping the rank in the header shows them all, each with the folder that brings it ---------- */
const ranksEl = $("ranks");
/* a rank's folder: of the Python path, or of SQL's for the ranks that come after it */
const rankFolder = (k) => (k.world === "sql" ? SQL_WORLDS : PY_WORLDS)[k.w];
const doneIn = (w) => w.levels.filter((id) => S.stars[id]).length;
function renderRanks() {
  const r = rankOf(S.bytes), next = RANKS[r + 1];
  const pct = next ? ((S.bytes - RANKS[r].at) / (next.at - RANKS[r].at)) * 100 : 100;
  const rows = RANKS.map((k, i) => {
    const w = rankFolder(k), st = i < r ? "done" : i === r ? "cur" : "lock";
    const where = !w ? t("rankStart") : t(k.half ? "rankHalf" : "rankBoss", (k.world === "sql" ? "SQL/" : "") + dirName(w, S.lang));
    const lv = w ? " · " + t("rankLevels", doneIn(w), w.levels.length) : "";
    return `<li class="rk ${st}"><span class="rk-m${w ? "" : " rk-start"}" ${w ? `data-m="${w.mascot}"` : ""} aria-hidden="true">${w ? "" : "▶"}</span>
      <span class="rk-main"><span class="rk-name">${escHtml(k[S.lang])}${i === r ? ` <span class="rk-you">${t("rankYou")}</span>` : ""}</span><span class="rk-where">${escHtml(where + lv)}</span></span>
      <span class="rk-at">${i <= r ? "✓ " : ""}${fmtBytes(k.at)}</span></li>`;
  }).join("");
  const label = next ? t("ranksNext", next[S.lang], fmtBytes(next.at - S.bytes)) : t("ranksMax");
  ranksEl.querySelector(".ocard").innerHTML = `
    <div class="set-head"><h2 id="ranks-title">${t("ranksTitle")}</h2><button class="btn tiny" id="ranks-close">${t("close")}</button></div>
    <div class="rk-now"><p><b>${escHtml(RANKS[r][S.lang])}</b> · <span class="mono">${fmtBytes(S.bytes)}</span></p>
      <div class="rk-big" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(100, pct))}" aria-label="${escHtml(label)}"><i style="width:${Math.max(3, Math.min(100, pct))}%"></i></div>
      <p class="muted">${escHtml(label)}</p></div>
    <p class="muted rk-how">${t("ranksHow")}</p>
    <ol class="rk-list">${rows}</ol>`;
  ranksEl.querySelectorAll(".rk-m[data-m]").forEach((m) => m.appendChild(mascotCanvas(m.dataset.m, "i", "")));
  $("ranks-close").onclick = closeRanks;
}
function openRanks() {
  renderRanks();
  ranksEl.hidden = false;
  $("ranks-close").focus();
  const cur = ranksEl.querySelector(".rk.cur");
  if (cur) cur.scrollIntoView({ block: "nearest" });
}
function closeRanks() { ranksEl.hidden = true; $("rank").focus(); }
$("rank").onclick = openRanks;
ranksEl.addEventListener("click", (e) => { if (e.target === ranksEl) closeRanks(); });

/* ---------- Completing a level ---------- */
function completeLevel() {
  const lv = level(), id = lv.id, att = attempt(id);
  const got = starsFor(item().kind, att, (lesson().quiz || []).length), old = S.stars[id] || 0, best = Math.max(old, got);
  const gained = bytesFor(lv, best, old);
  const r0 = rankOf(S.bytes);
  S.stars[id] = best; S.bytes += gained;
  delete S.attempt[id];
  ui.hint = 0; ui.sol = false;
  const worldDone = !old && WORLDS[lv.w].levels[WORLDS[lv.w].levels.length - 1] === id;
  /* the level that opens another world (Python's part 7 opens SQL): the first time, its mascot comes to say why */
  const opens = old ? null : LANGS.find((L) => L.ready && L.opens === id && S.world === "python");
  save();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  mascotReact("pass");
  renderPanel(); renderRank();
  celebrate({ lv, got, best, gained, rankUp: rankOf(S.bytes) > r0 ? rankOf(S.bytes) : -1, worldDone, opens });
}

/* ---------- Celebration ---------- */
const cele = $("cele");
function celebrate(o) {
  sfxUnlock();
  const next = S.current + 1 < LEVELS.length ? S.current + 1 : -1;
  const other = next < 0 ? otherWorld() : null;
  const w = WORLDS[o.lv.w], key = worldMascot(o.lv);
  const stars = [0, 1, 2].map((i) => `<span class="st ${i < o.got ? "on" : ""}" style="animation-delay:${0.25 + i * 0.22}s">★</span>`).join("");
  cele.querySelector(".ocard").innerHTML = `
    <div class="cele-m"></div>
    <h2 id="cele-title">${o.lv.boss ? t("celeBoss") : t("celeLevel")}</h2>
    <p class="cele-lv">${escHtml(lesson().title)}</p>
    <div class="cele-stars" aria-label="${o.got}/3">${stars}</div>
    ${o.gained ? `<div class="cele-bytes">+${fmtBytes(o.gained)}</div>` : ""}
    ${o.rankUp >= 0 ? `<p class="cele-rank">${t("celeRank", RANKS[o.rankUp][S.lang])}</p>` : ""}
    ${o.worldDone ? `<p class="cele-world">${next < 0 ? (other ? t("celeWorldEnd", LANGS.find((L) => L.id === S.world)[S.lang].name, other[S.lang].name) : t("celeEnd")) : t("celeWorld", w[S.lang].name)}</p>` : ""}
    ${o.worldDone ? `<div class="cele-floppy"><div class="fl-m"></div><p>${t("celeBackup")}</p><button class="btn" id="cele-save">${t("celeBackupBtn")}</button></div>` : ""}
    ${o.opens ? `<div class="cele-world-new" style="--lc:${o.opens.color}"><div class="nw-m"></div><div><h3>${t("sqlNoticeTitle")}</h3><p><b>${MASCOTS[o.opens.mascot].name}:</b> ${escHtml(t("sqlNotice"))}</p>
      <div class="row"><button class="btn primary" id="cele-world">${t("sqlNoticeGo")}</button></div></div></div>` : ""}
    ${o.got < 3 ? `<p class="cele-note">${t("celeReplay")}</p>` : ""}
    <div class="row cele-actions">
      <button class="btn" id="cele-map">${t("celeMap")}</button>
      ${next >= 0 ? `<button class="btn primary" id="cele-next">${t("celeNext")}</button>` : other ? `<button class="btn primary" id="cele-other">${t("celeGoWorld", other[S.lang].name)}</button>` : ""}
    </div>`;
  cele.querySelector(".cele-m").appendChild(mascotCanvas(key, "h", "a-hop"));
  const fl = cele.querySelector(".fl-m"); if (fl) fl.appendChild(mascotCanvas("floppy", "i", "a-bob"));
  const nw = cele.querySelector(".nw-m"); if (nw) nw.appendChild(mascotCanvas(o.opens.mascot, "h", "a-hop"));
  cele.hidden = false;
  SFX.pass();
  for (let i = 0; i < o.got; i++) setTimeout(() => SFX.star(i), 450 + i * 220);
  if (o.rankUp >= 0) setTimeout(SFX.rank, 1300);
  const nb = $("cele-next"), ob = $("cele-other");
  (nb || ob || $("cele-map")).focus();
  if (ob) ob.onclick = () => { closeCele(); if (enterWorld(other.id)) setView("map"); };
  if (nb) nb.onclick = () => { closeCele(); goLesson(next); };
  $("cele-map").onclick = () => { closeCele(); setView("map"); };
  const sv = $("cele-save"); if (sv) sv.onclick = () => { closeCele(); openSettings(); };
  const gw = $("cele-world"); if (gw) { gw.onclick = () => { closeCele(); if (enterWorld(o.opens.id)) setView("map"); }; gw.focus(); }
  if (o.opens && nb) nb.textContent = t("sqlNoticeLater");
}
function closeCele() { cele.hidden = true; }
cele.addEventListener("click", (e) => { if (e.target === cele) closeCele(); });

/* ---------- World select: one arcade cartridge per language ---------- */
const worldsEl = $("worlds");
function renderWorlds() {
  const ready = LANGS.filter((l) => l.ready).length;
  const carts = LANGS.map((L, i) => {
    const d = L[S.lang], word = DIFF[S.lang][L.diff], open = worldOpen(L.id, S.stars);
    const lv = COURSE[L.id] ? levelsOfWorld(COURSE[L.id]) : [];
    const total = lv.length * 3, got = lv.reduce((a, l) => a + (S.stars[l.id] || 0), 0);
    const meter = [1, 2, 3, 4, 5].map((k) => `<i class="${k <= L.diff ? "on" : ""}"></i>`).join("");
    /* a world just opened, never entered: it says so */
    const fresh = open && L.opens && !got && !S.places[L.id];
    const state = !L.ready ? `<span class="cart-soon">${t("soon")}</span>`
      : !open ? `<span class="cart-lock">${svgLock(13)} ${t("opensAfter")}</span>`
      : `<span class="cart-progress">★ ${got}/${total}</span>${fresh ? `<span class="cart-new">${t("newBadge")}</span>` : ""}<span class="cart-start">${t("pressStart")}</span>`;
    const label = `${t("worldNum", i + 1)} · ${d.name} · ${t("diffLabel", word)}${!L.ready ? " · " + t("soon") : !open ? " · " + t("opensAfter") : ""}`;
    const cls = !L.ready ? "soon" : open ? "ready" : "ready locked";
    return `<button class="cart ${cls}" data-world="${L.id}" style="--lc:${L.color}" ${open ? "" : 'aria-disabled="true"'} aria-label="${escHtml(label)}">
      <span class="cart-grip" aria-hidden="true"></span>
      <span class="cart-label" aria-hidden="true"><span class="cart-num">${t("worldNum", i + 1)}</span>${L.mascot ? `<span class="cart-m" data-m="${L.mascot}"></span>` : ""}<span class="cart-badge">${escHtml(L.badge)}</span></span>
      <span class="cart-info"><span class="cart-name">${d.name}</span><span class="cart-tag">${d.tag}</span>
        <span class="cart-diff"><span class="meter" aria-hidden="true">${meter}</span><em>${word}</em></span>
        <span class="cart-state">${state}</span></span></button>`;
  }).join("");
  worldsEl.innerHTML = `<div class="ws-head"><div><div class="eyebrow">${t("selectWorld")}</div><h2>${t("worldsTitle")}</h2><p>${t("worldsSub")}</p></div>
    <div class="ws-count">${t("worldsReady", ready, LANGS.length)}</div></div>
    <div class="carts">${carts}</div><p class="ws-msg" id="ws-msg" role="status"></p>`;
  worldsEl.querySelectorAll(".cart-m").forEach((m) => m.appendChild(mascotCanvas(m.dataset.m, "i", "a-bob")));
  worldsEl.querySelectorAll(".cart").forEach((b) => {
    b.onclick = () => {
      const L = LANGS.find((x) => x.id === b.dataset.world);
      if (!L.ready) { $("ws-msg").textContent = t("soonMsg", L[S.lang].name); return; }
      if (!worldOpen(L.id, S.stars)) { $("ws-msg").textContent = t("lockedMsg", L[S.lang].name); return; }
      sfxUnlock();
      enterWorld(L.id);
      /* Python asks for the project the first time; SQL has one for everybody */
      if (L.id !== "python" || !maybeAskProject(() => setView("map"))) setView("map");
    };
  });
}

/* ---------- Explorer: folders of levels inside a world ---------- */
const mapEl = $("map");
const svgLock = (s) => `<svg viewBox="0 0 20 20" width="${s}" height="${s}" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="2" fill="currentColor"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const svgBug = (s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><ellipse cx="12" cy="14" rx="5.5" ry="6.5" fill="currentColor"/><circle cx="12" cy="6.5" r="3" fill="currentColor"/><path d="M6.5 11H3M6.5 15H2.5M7 19l-3 2M17.5 11H21M17.5 15h4M17 19l3 2M10 4L8 1.5M14 4l2-2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const svgChev = `<svg class="chev" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const svgFolder = (open) => open
  ? `<svg viewBox="0 0 20 16" width="20" height="16" aria-hidden="true"><path d="M1.5 3.5A1.5 1.5 0 0 1 3 2h4l1.6 1.8H17a1.5 1.5 0 0 1 1.5 1.5V6H5.2a1.5 1.5 0 0 0-1.4 1L1.5 13z" fill="currentColor" opacity=".55"/><path d="M4 7h15l-2.3 7H1.5z" fill="currentColor"/></svg>`
  : `<svg viewBox="0 0 20 16" width="20" height="16" aria-hidden="true"><path d="M1.5 3.5A1.5 1.5 0 0 1 3 2h4l1.6 1.8H17a1.5 1.5 0 0 1 1.5 1.5v8.2A1.5 1.5 0 0 1 17 15H3a1.5 1.5 0 0 1-1.5-1.5z" fill="currentColor"/></svg>`;
const svgFile = `<svg viewBox="0 0 16 18" width="14" height="16" aria-hidden="true"><path d="M2 1.5h7.5L14 6v10.5H2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.5 1.5V6H14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.8 10.5h6.4M4.8 13.3h4.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
/* The file icon says what kind of level it is: predict (?), review (two arrows), put in order (indented lines), build (bricks) */
const fileIc = (inner) => `<svg viewBox="0 0 16 18" width="14" height="16" aria-hidden="true"><path d="M2 1.5h7.5L14 6v10.5H2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.5 1.5V6H14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>${inner}</svg>`;
const KIND_IC = {
  quiz: fileIc(`<path d="M6.3 9.4a1.8 1.8 0 1 1 2.5 1.7c-.5.3-.8.6-.8 1.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="14.3" r=".9" fill="currentColor"/>`),
  review: fileIc(`<path d="M5 10.5a3 3 0 0 1 5.4-1.2M11 12.5a3 3 0 0 1-5.4 1.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M10.9 7.6v2.1H8.8M5.1 15.4v-2.1h2.1" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`),
  order: fileIc(`<path d="M4.8 9.3h5M7 11.8h4.2M7 14.3h3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`),
  build: fileIc(`<path d="M4.5 9.2h7v2.3h-7zM4.5 11.5h3.5v2.6H4.5zM8 11.5h3.5v2.6H8z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`)
};
const levelIcon = (it) => (it.boss ? svgBug(15) : it.review ? KIND_IC.review : it.build ? KIND_IC.build : KIND_IC[it.kind] || svgFile);
const levelsOf = (wi) => LEVELS.map((l, i) => i).filter((i) => LEVELS[i].w === wi);
const curFile = () => fileName(level().id, S.lang);

function renderMap() {
  const cur = maxUnlocked(), curW = LEVELS[cur].w;
  if (!ui.open) ui.open = new Set();
  if (ui.autoW !== curW) { ui.open.add(curW); ui.sel = curW; ui.autoW = curW; }
  const total = LEVELS.length * 3, got = LEVELS.reduce((a, l) => a + (S.stars[l.id] || 0), 0);
  const tree = WORLDS.map((w, wi) => {
    const idx = levelsOf(wi), locked = !unlocked(idx[0]), open = ui.open.has(wi);
    const wStars = idx.reduce((a, i) => a + (S.stars[LEVELS[i].id] || 0), 0);
    const head = `<button class="tr-row tr-folder ${locked ? "locked" : ""} ${ui.sel === wi ? "sel" : ""}" data-w="${wi}" aria-expanded="${open}">
      ${svgChev}<span class="tr-ic">${svgFolder(open)}</span><span class="tr-name">${dirName(w, S.lang)}/</span>
      <span class="tr-meta">${locked ? svgLock(13) : `★ ${wStars}/${idx.length * 3}`}</span></button>`;
    const files = !open ? "" : `<div class="tr-files" role="group">${idx.map((i) => {
      const lv = LEVELS[i], st = S.stars[lv.id] || 0, L = LESSON_BY_ID[lv.id][S.lang], fn = fileName(lv.id, S.lang);
      const state = st ? "done" : i === cur ? "cur" : unlocked(i) ? "open" : "lock";
      const meta = state === "lock" ? svgLock(13)
        : st ? `<span class="tr-st">${"★".repeat(st)}<i>${"★".repeat(3 - st)}</i></span>`
        : state === "cur" ? `<span class="tr-cur">● ${t("inProgress")}</span>` : "";
      const label = `${fn} · ${L.title}${state === "lock" ? " · " + t("levelLocked") : ""}`;
      return `<button class="tr-row tr-file ${state} ${lv.boss ? "boss" : ""}" data-lv="${i}" ${state === "lock" ? 'aria-disabled="true"' : ""} aria-label="${escHtml(label)}" title="${escHtml(L.title)}">
        <span class="tr-ic">${levelIcon(LESSON_BY_ID[lv.id])}</span><span class="tr-name">${fn}</span><span class="tr-title">${escHtml(L.title)}</span><span class="tr-meta">${meta}</span></button>`;
    }).join("")}</div>`;
    return `<div class="tr-node" style="--wc:${MASCOTS[w.mascot].color}">${head}${files}</div>`;
  }).join("");
  mapEl.innerHTML = `<div class="ide">
    <div class="ide-bar"><button class="ide-back" id="to-worlds">${t("backWorlds")}</button><span class="ide-title">${t("explorer").toUpperCase()} <span>~/${S.world}</span></span>
      ${S.project && S.world === "python" ? `<button class="ide-proj" id="map-proj" aria-label="${escHtml(t("projAria", PROJECT_BY_ID[S.project][S.lang].name))}">${t("projLabel")}: <b>${escHtml(PROJECT_BY_ID[S.project][S.lang].name)}</b></button>` : ""}
      <span class="ide-stars">${t("mapStars", got, total)}</span><button class="btn primary" id="map-go">${t("continueBtn")}</button></div>
    <div class="ide-body"><nav class="tree" aria-label="${escHtml(t("explorer"))}">${tree}</nav><article class="readme" id="readme"></article></div></div>`;
  renderReadme();
  mapEl.querySelectorAll(".tr-folder").forEach((b) => {
    b.onclick = () => {
      const wi = +b.dataset.w;
      if (ui.open.has(wi) && ui.sel === wi) ui.open.delete(wi); else ui.open.add(wi);
      ui.sel = wi;
      renderMap();
      const again = mapEl.querySelector(`.tr-folder[data-w="${wi}"]`); if (again) again.focus();
    };
  });
  mapEl.querySelectorAll(".tr-file").forEach((b) => { b.onclick = () => { const i = +b.dataset.lv; if (unlocked(i)) goLesson(i); }; });
  $("map-go").onclick = () => goLesson(cur);
  const mp = $("map-proj"); if (mp) mp.onclick = () => openProjects(false);
  $("to-worlds").onclick = () => setView("worlds");
}
function renderReadme() {
  const wi = ui.sel, w = WORLDS[wi], idx = levelsOf(wi), cur = maxUnlocked();
  const locked = !unlocked(idx[0]), done = idx.filter((i) => S.stars[LEVELS[i].id]).length;
  const wStars = idx.reduce((a, i) => a + (S.stars[LEVELS[i].id] || 0), 0);
  const nextIdx = idx.find((i) => !S.stars[LEVELS[i].id] && unlocked(i));
  const prev = wi > 0 ? dirName(WORLDS[wi - 1], S.lang) : "";
  const el = $("readme");
  el.style.setProperty("--wc", MASCOTS[w.mascot].color);
  el.innerHTML = `<div class="rm-tab">README.md</div>
    <div class="rm-body">
      <div class="rm-hero"><div class="rm-m"></div><div class="rm-hd"><div class="rm-dir">~/${dirName(w, S.lang)}/</div><h2><span class="md">#</span> ${w[S.lang].name}</h2><p class="rm-tag">${locked ? t("folderLocked", prev) : w[S.lang].tag}</p></div></div>
      <blockquote class="rm-quote"><span class="md">&gt;</span> <b>${MASCOTS[w.mascot].name}:</b> ${escHtml(pickLine(w.mascot, "hello", hashStr(w.id + S.lang)))}</blockquote>
      <h3><span class="md">##</span> ${t("filesDone", done, idx.length)}</h3>
      <div class="rm-bar" aria-hidden="true"><i style="width:${(done / idx.length) * 100}%"></i></div>
      <p class="rm-stars">★ ${wStars}/${idx.length * 3}</p>
      ${nextIdx !== undefined ? `<button class="btn primary" id="rm-open">${t("openFile", fileName(LEVELS[nextIdx].id, S.lang))}</button>`
        : done === idx.length ? `<p class="rm-note">${t("replayFolder")}</p>` : ""}
    </div>`;
  const e = locked ? "i" : done === idx.length ? "h" : "i";
  el.querySelector(".rm-m").appendChild(mascotCanvas(w.mascot, e, locked ? "" : e === "h" ? "a-hop" : w.mascot === "cursy" ? "a-curs" : "a-bob"));
  el.classList.toggle("locked", locked);
  const ob = $("rm-open"); if (ob) ob.onclick = () => goLesson(nextIdx);
}

/* ---------- Level: explanation on the left, quest above the editor ---------- */
const questEl = $("quest");
const exPaint = (src) => paintCode(src) + (src.endsWith("\n") || !src ? " " : "");
function renderLevel() {
  const lv = level(), it = item(), L = it[S.lang], w = WORLDS[lv.w], key = worldMascot(lv);
  const st = S.stars[lv.id] || 0;
  /* on quizzes and "order" levels there is nothing to type: the mascot invites to read */
  if (!ui.msay) { ui.msay = pickLine(key, noEditor() ? "read" : "hello", hashStr(lv.id + S.lang)); ui.mexpr = "i"; }
  /* examples can be edited and run: the edits last while the app is open, ↺ brings the original back */
  const exKey = (k) => lv.id + ":" + S.lang + ":" + k;
  const theory = L.theory.map((b, k) => {
    if (typeof b === "string") return b;
    const src = ui.exCode[exKey(k)] ?? b.code;
    return `<div class="ex" data-exk="${k}"><div class="ex-code"><pre class="ex-hl" aria-hidden="true">${exPaint(src)}</pre><textarea class="ex-ta" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${t("exAria")}">${escHtml(src)}</textarea></div>
      <div class="ex-foot"><button class="btn tiny" data-exreset="${k}" ${src === b.code ? "hidden" : ""}>${t("exReset")}</button><button class="btn tiny" data-ex="${k}">${t("tryIt")}</button></div></div>`;
  }).join("");
  const needs = it.needs === "full" && engine === "skulpt" ? `<div class="notice">${t("needsFull")}</div>` : "";
  /* the SQL world shows its database next to the explanation (folder 07's Python lessons too: they open it) */
  const dbKey = it.db || (worldOf(lv.id) === "sql" ? "sala" : null);
  const prevOk = S.current > 0, nextOk = S.current + 1 < LEVELS.length && unlocked(S.current + 1);
  panel.innerHTML = `
    <div class="lv-top"><button class="linkbtn" id="to-map">${t("backExplorer")}</button><span class="crumb">~/${S.world}/${dirName(w, S.lang)}/<b>${curFile()}</b></span></div>
    <div class="lv-mascot" style="--wc:${MASCOTS[key].color}"><canvas id="lv-mascot" class="px" width="${PX_W}" height="${PX_H}" role="img" aria-label="${MASCOTS[key].name}"></canvas>
      <div class="bubble"><span class="who">${t("mascotSays", MASCOTS[key].name)}</span><p id="lv-say" aria-live="polite"></p></div></div>
    <div><h2>${lv.boss ? t("bossLabel", L.title) : L.title}</h2>
      <div class="lv-stars" aria-label="${st}/3">${[0, 1, 2].map((i) => `<span class="${i < st ? "on" : ""}">★</span>`).join("")}</div></div>
    ${needs}
    <div class="theory">${theory}</div>
    ${dbKey ? `<div id="dbbox">${dbPanelHtml(dbKey)}</div>` : ""}
    <div class="row nav">
      <button class="btn" id="prev" ${prevOk ? "" : "disabled"}>${t("prev")}</button>
      <button class="btn ${st ? "go" : ""}" id="next" ${nextOk ? "" : "disabled"}>${t("next")}</button>
    </div>`;
  drawLevelMascot();
  panel.querySelectorAll(".ex").forEach((box) => {
    const k = +box.dataset.exk, orig = L.theory[k].code;
    const ta = box.querySelector(".ex-ta"), hl = box.querySelector(".ex-hl"), back = box.querySelector("[data-exreset]");
    const run = () => runFile(ta.value, it.sql ? t("fileExampleSql") : t("fileExample"));
    const paint = () => { hl.innerHTML = exPaint(ta.value); hl.scrollLeft = ta.scrollLeft; back.hidden = ta.value === orig; };
    ta.addEventListener("input", () => { if (ta.value === orig) delete ui.exCode[exKey(k)]; else ui.exCode[exKey(k)] = ta.value; paint(); });
    ta.addEventListener("scroll", () => { hl.scrollLeft = ta.scrollLeft; });
    ta.addEventListener("focus", () => { lastField = ta; });
    ta.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); return; }
      if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); indentSelection(e.shiftKey, ta); return; }
      if (e.key === "Enter" && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); smartNewline(ta); }
    });
    guardTyping(ta);
    box.querySelector("[data-ex]").onclick = run;
    back.onclick = () => { ta.value = orig; delete ui.exCode[exKey(k)]; paint(); ta.focus(); };
  });
  if (dbKey) bindDbPanel(dbKey);
  $("to-map").onclick = () => setView("map");
  $("prev").onclick = () => goLesson(S.current - 1);
  $("next").onclick = () => goLesson(S.current + 1);
  renderQuest();
}
/* The lesson's database, to look at: its tables, then the columns and rows of the one tapped */
const svgDb = `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><ellipse cx="10" cy="4.5" rx="7" ry="2.6" fill="currentColor"/><path d="M3 4.5v11c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-11" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
function dbPanelHtml(key) {
  const db = SQL_DBS[key], data = db.copies[0], lang = S.lang, sel = (ui.dbt || {})[key] || null;
  const tabs = db.tables.map((tn) => `<button class="db-t ${sel === tn ? "on" : ""}" data-dbt="${tn}" aria-pressed="${sel === tn}">${escHtml(sqlTable(tn, lang))} <span>${data[tn].length}</span></button>`).join("");
  let view = `<p class="db-tip">${t("dbTap")}</p>`;
  if (sel) {
    const cols = SQL_T[sel].cols;
    const cell = (v) => { const x = sqlVal(v, lang); return x === null ? '<td class="null">NULL</td>' : typeof x === "number" ? `<td class="num">${x}</td>` : `<td>${escHtml(x)}</td>`; };
    view = `<p class="db-tip">${escHtml(t("dbShowing", sqlTable(sel, lang)))} ${escHtml(t("dbRowsN", data[sel].length))}</p>
      <div class="sqlwrap db-rows"><table><thead><tr>${cols.map((c) => `<th>${escHtml(c[lang === "en" ? 1 : 0])}<small>${escHtml(c[2].split(" ")[0])}</small></th>`).join("")}</tr></thead>
      <tbody>${data[sel].map((r) => `<tr>${r.map(cell).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  return `<section class="dbbox" aria-label="${escHtml(t("dbTitle"))}"><div class="db-head"><span class="db-ic">${svgDb}</span><b>${t("dbTitle")}</b> <code>${escHtml(sqlDbFile(key, lang))}</code><span class="db-n">${escHtml(t("dbTables", db.tables.length))}</span></div>
    <div class="db-tabs" role="group">${tabs}</div>${view}</section>`;
}
function bindDbPanel(key) {
  panel.querySelectorAll("[data-dbt]").forEach((b) => {
    b.onclick = () => {
      ui.dbt = ui.dbt || {};
      ui.dbt[key] = ui.dbt[key] === b.dataset.dbt ? null : b.dataset.dbt;
      $("dbbox").innerHTML = dbPanelHtml(key);
      bindDbPanel(key);
      const again = panel.querySelector(`[data-dbt="${b.dataset.dbt}"]`); if (again) again.focus({ preventScroll: true });
    };
  });
}

/* ---------- Quest: the task above the editor. Quizzes and "order" levels are played right here ---------- */
const questTag = (it) => (it.boss ? "tagBoss" : it.review ? "tagReview" : it.build ? "tagBuild" : it.kind === "quiz" ? "tagPredict" : it.kind === "order" ? "tagOrder" : "questTag");
function renderQuest() {
  const lv = level(), it = item(), L = it[S.lang], st = S.stars[lv.id] || 0;
  const stars = `<span class="q-stars" aria-label="${st}/3">${[0, 1, 2].map((i) => `<span class="${i < st ? "on" : ""}">★</span>`).join("")}</span>`;
  let body;
  if (it.kind === "quiz") body = quizHtml(L);
  else if (it.kind === "order") body = orderHtml(L, st) + helpHtml(lv, L, st, `<button class="btn primary" id="ord-run" data-run>${t("run")}</button>`);
  else {
    const from = it.from && LESSON_BY_ID[it.from];
    const todo = /___/.test(L.starter || "") ? t("statusFill") : from ? t(ownCarry(lv.id) ? "statusFromOwn" : "statusFromRef", from.part) : t("statusTodo");
    body = `<div class="status ${st ? "ok" : ""}">${st ? t("statusDone") : todo}</div>` + helpHtml(lv, L, st);
  }
  questEl.innerHTML = `<div class="q-head"><span class="q-tag">${t(questTag(it))}</span><span class="q-file">${curFile()}</span>${stars}</div>
    <p class="q-task">${L.task}</p>${body}`;
  if (it.kind === "quiz") bindQuiz(L);
  else { bindHelp(lv, L); if (it.kind === "order") bindOrder(L); }
  questEl.querySelectorAll("[data-run]").forEach((b) => { b.disabled = running || !pyReady; });
}

/* Help in steps: a question that points the way, then the plan in words, then (only then) the solution */
function helpHtml(lv, L, st, lead = "") {
  const hs = L.hints || [], n = hs.length, shown = Math.min(ui.hint, n), att = attempt(lv.id);
  const boxes = hs.slice(0, shown).map((h, i) => `<div class="hintbox"><div><b>${t(lv.boss ? "bossHintN" : "hintN", i + 1, n)}.</b> ${escHtml(h)}</div></div>`).join("");
  const solOpen = shown >= n || st > 0 || !!att.sol;
  const solBox = ui.sol && solOpen ? `<div class="hintbox"><b>${t("solTitle")}</b><pre>${paintCode(L.solution)}</pre><div class="row"><button class="btn tiny" id="usesol">${t(item().kind === "order" ? "useSolOrder" : "useSol")}</button></div></div>` : "";
  const label = shown >= n ? t("hideHints") : shown === 0 ? t(lv.boss ? "bossHint" : "hint") : t(lv.boss ? "bossHintMore" : "hintMore");
  return `${boxes}${solBox}
    <div class="row q-actions">
      ${lead}${n ? `<button class="btn" id="hint">${label}</button>` : ""}
      ${solOpen ? `<button class="btn" id="sol">${ui.sol ? t("hideSol") : t("sol")}</button>` : ""}
      <span class="rule">${t("starRule")}</span>
    </div>`;
}
function bindHelp(lv, L) {
  const att = attempt(lv.id), n = (L.hints || []).length;
  const hb = $("hint");
  if (hb) hb.onclick = () => {
    if (ui.hint >= n) { ui.hint = 0; ui.sol = false; }
    else { ui.hint++; if (!att.hint) { att.hint = true; save(); } }
    renderQuest();
    const again = $("hint"); if (again) again.focus({ preventScroll: true });
  };
  const sb = $("sol");
  if (sb) sb.onclick = () => {
    ui.sol = !ui.sol;
    if (ui.sol && !att.sol) { att.sol = true; save(); }
    renderQuest();
    const again = $("sol"); if (again) again.focus({ preventScroll: true });
  };
  const use = $("usesol");
  if (use) use.onclick = () => {
    if (item().kind === "order") { ui.order = orderSolved(L); orderSave(L); renderQuest(); return; }
    code.focus(); code.select(); insertAt(code, L.solution + "\n"); persistEditor();
  };
}

/* Quizzes: one question at a time. "spot" questions ask to tap a line of the code */
function quizState(L) {
  if (!ui.quiz) ui.quiz = { i: Math.min(attempt(level().id).q || 0, L.quiz.length - 1), wrong: [], solved: false };
  return ui.quiz;
}
function quizHtml(L) {
  const qs = quizState(L), n = L.quiz.length, q = L.quiz[qs.i];
  const steps = n > 1 ? `<div class="qsteps"><span class="qdots" aria-hidden="true">${L.quiz.map((_, k) => `<i class="${k < qs.i || (k === qs.i && qs.solved) ? "done" : k === qs.i ? "cur" : ""}"></i>`).join("")}</span><span>${t("quizStep", qs.i + 1, n)}</span></div>` : "";
  let ask;
  if (q.spot) {
    ask = `<div class="spot">${q.code.split("\n").map((ln, k) => {
      /* an empty line is only spacing: there's nothing on it to fix, so it can't be tapped */
      if (!ln.trim()) return `<div class="spot-ln blank" aria-hidden="true"><span class="ln-n">${k + 1}</span><code> </code></div>`;
      const cls = qs.solved && k === q.correct ? "right" : qs.wrong.includes(k) ? "wrong" : "";
      return `<button class="spot-ln ${cls}" data-q="${k}" ${qs.solved || qs.wrong.includes(k) ? "disabled" : ""} aria-label="${escHtml(t("ordLine", k + 1, ln.trim()))}"><span class="ln-n" aria-hidden="true">${k + 1}</span><code>${paintCode(ln)}</code></button>`;
    }).join("")}</div>`;
  } else {
    const wide = q.options.some((o) => o.length > 22 || o.split("\n").length > 3);
    ask = (q.code ? `<div class="ex"><pre>${paintCode(q.code)}</pre></div>` : "") + `<div class="qopts ${wide ? "wide" : ""}">${q.options.map((o, i) => {
      const cls = qs.solved && i === q.correct ? "right" : qs.wrong.includes(i) ? "wrong" : "";
      return `<button class="qopt ${cls}" data-q="${i}" ${qs.solved || qs.wrong.includes(i) ? "disabled" : ""}><pre>${escHtml(o)}</pre></button>`;
    }).join("")}</div>`;
  }
  const fb = qs.solved ? `<p class="qfb good"><b>${t("quizRight")}</b> ${escHtml(q.explain || "")}</p>`
    : qs.wrong.length ? `<p class="qfb bad">${t(q.spot ? "spotWrong" : "quizWrong")}</p>` : "";
  const acts = qs.solved ? `<div class="row"><button class="btn primary" id="q-next">${qs.i + 1 < n ? t("quizNext") : t("quizEnd")}</button>${q.code ? `<button class="btn" id="q-run" data-run>${t("quizRun")}</button>` : ""}</div>` : "";
  const from = q.folder != null && WORLDS[q.folder] ? `<span class="q-folder">${escHtml(t("quizFolder", dirName(WORLDS[q.folder], S.lang)))}</span>` : "";
  return `${steps}<p class="q-ask">${from}${escHtml(q.q || t(q.spot ? "spotQ" : "quizQ"))}</p>${ask}<div class="qfb-wrap" aria-live="polite">${fb}</div>${acts}<p class="rule">${t("quizStar", n)}</p>`;
}
function bindQuiz(L) {
  const qs = ui.quiz, q = L.quiz[qs.i];
  questEl.querySelectorAll("[data-q]").forEach((b) => { b.onclick = () => answerQuiz(+b.dataset.q); });
  const qr = $("q-run"); if (qr) qr.onclick = () => runFile(q.code, curFile());
  const nx = $("q-next"); if (nx) nx.onclick = nextQuestion;
}
function answerQuiz(i) {
  const L = lesson(), qs = ui.quiz, att = attempt(level().id);
  if (!qs) return;
  const q = L.quiz[qs.i];
  sfxUnlock();
  if (qs.solved || qs.wrong.includes(i)) return;
  if (i === q.correct) { qs.solved = true; SFX.right(); mascotReact("qpass"); }
  else { qs.wrong.push(i); att.wrong = (att.wrong || 0) + 1; save(); mascotReact("qfail"); }
  renderQuest();
  const f = $("q-next") || questEl.querySelector("[data-q]:not(:disabled)");
  if (f) f.focus({ preventScroll: true });
}
function nextQuestion() {
  const L = lesson(), qs = ui.quiz, att = attempt(level().id);
  if (!qs || !qs.solved) return;
  if (qs.i + 1 >= L.quiz.length) { completeLevel(); return; }
  ui.quiz = { i: qs.i + 1, wrong: [], solved: false };
  att.q = ui.quiz.i; save();
  mascotReact(null);
  renderQuest();
  const f = questEl.querySelector("[data-q]"); if (f) f.focus({ preventScroll: true });
  if (questEl.getBoundingClientRect().top < 0) questEl.scrollIntoView({ block: "start", behavior: "smooth" });
}

/* "Order" levels: the lines are given, shuffled and without indentation. The learner builds the program
   by tapping them, then sets each line's indentation. The program is saved like an editor draft. */
const levelOfIndent = (ln) => Math.floor((ln.length - ln.trimStart().length) / 4);
function orderShuffle(lines, seed) {
  const r = seeded(seed >>> 0), a = lines.map((_, i) => i);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.length > 1 && a.every((k, i) => lines[k].trim() === lines[i].trim())) [a[0], a[1]] = [a[1], a[0]];
  return a;
}
function orderInit(L) {
  const id = level().id, shuf = orderShuffle(L.lines, hashStr(id + S.lang));
  const o = { shuf, prog: [], sel: -1, err: 0 };
  const saved = S.code[codeKey(id, S.lang)];
  if (typeof saved === "string") {
    const free = shuf.slice();
    for (const raw of saved.split("\n")) {
      const txt = raw.trim(); if (!txt) continue;
      const at = free.findIndex((k) => L.lines[k].trim() === txt);
      if (at < 0) continue;
      o.prog.push({ k: free[at], ind: Math.min(4, levelOfIndent(raw)) });
      free.splice(at, 1);
    }
  }
  return o;
}
const orderPool = (o) => { const used = new Set(o.prog.map((p) => p.k)); return o.shuf.filter((k) => !used.has(k)); };
const orderCode = (L, o) => o.prog.map((p) => "    ".repeat(p.ind) + L.lines[p.k].trim()).join("\n");
const orderSolved = (L) => ({ shuf: orderShuffle(L.lines, hashStr(level().id + S.lang)), prog: L.lines.map((ln, k) => ({ k, ind: levelOfIndent(ln) })), sel: -1, err: 0 });
function orderSave(L) {
  const key = codeKey(level().id, S.lang), v = orderCode(L, ui.order);
  if (S.code[key] !== v) { S.code[key] = v; S.codeAt[key] = Date.now(); save(); }
}
function orderHtml(L, st) {
  const o = ui.order || (ui.order = orderInit(L)), pool = orderPool(o);
  if (o.sel >= o.prog.length) o.sel = -1;
  const prog = o.prog.length ? o.prog.map((p, i) => {
    const txt = L.lines[p.k].trim();
    return `<li><button class="ord-ln ${i === o.sel ? "sel" : ""} ${o.err === i + 1 ? "bad" : ""}" data-p="${i}" style="--ind:${p.ind}" aria-pressed="${i === o.sel}" aria-label="${escHtml(t("ordLineInd", i + 1, p.ind, txt))}"><span class="ln-n" aria-hidden="true">${i + 1}</span><span class="ind" aria-hidden="true"></span><code>${paintCode(txt)}</code></button></li>`;
  }).join("") : `<li class="ord-empty">${t("orderEmpty")}</li>`;
  const p = o.sel >= 0 ? o.prog[o.sel] : null;
  const tool = (op, label, sym, ok) => `<button class="btn tiny" data-op="${op}" aria-label="${escHtml(label)}" title="${escHtml(label)}" ${ok ? "" : "disabled"}>${sym}</button>`;
  const tools = p ? `<div class="ord-tools" role="toolbar" aria-label="${escHtml(t("orderTip"))}">
      ${tool("out", t("ordOut"), "⇤", p.ind > 0)}${tool("in", t("ordIn"), "⇥", p.ind < 4)}${tool("up", t("ordUp"), "↑", o.sel > 0)}${tool("down", t("ordDown"), "↓", o.sel < o.prog.length - 1)}
      <button class="btn tiny" data-op="del">${t("ordDel")}</button></div>`
    : o.prog.length ? `<p class="rule">${t("orderTip")}</p>` : "";
  const poolHtml = pool.length ? pool.map((k) => `<button class="ord-ln" data-k="${k}"><code>${paintCode(L.lines[k].trim())}</code></button>`).join("") : `<p class="rule">${t("orderPoolDone")}</p>`;
  return `<div class="status ${st ? "ok" : ""}">${st ? t("statusDone") : t("statusOrder")}</div>
    <div class="ord">
      <div class="eyebrow">${t("orderProg")}</div>
      <ol class="ord-prog">${prog}</ol>
      ${tools}
      <div class="eyebrow">${t("orderPool")}</div>
      <div class="ord-pool">${poolHtml}</div>
    </div>`;
}
function bindOrder(L) {
  const o = ui.order;
  questEl.querySelectorAll(".ord-pool [data-k]").forEach((b) => {
    b.onclick = () => {
      o.prog.push({ k: +b.dataset.k, ind: 0 });
      o.sel = o.prog.length - 1; o.err = 0;
      orderSave(L); renderQuest();
      const nb = questEl.querySelector(".ord-pool [data-k]") || $("ord-run");
      if (nb) nb.focus({ preventScroll: true });
      orderReveal();
    };
  });
  questEl.querySelectorAll(".ord-prog [data-p]").forEach((b) => {
    const i = +b.dataset.p;
    b.onclick = () => {
      o.sel = o.sel === i ? -1 : i;
      renderQuest();
      const a = questEl.querySelector(`.ord-prog [data-p="${i}"]`); if (a) a.focus({ preventScroll: true });
    };
    /* keyboard: arrows change the indentation, Alt+arrows move the line, Delete removes it */
    b.onkeydown = (e) => {
      let op = { ArrowLeft: "out", ArrowRight: "in", Delete: "del", Backspace: "del" }[e.key];
      if (e.altKey && e.key === "ArrowUp") op = "up";
      if (e.altKey && e.key === "ArrowDown") op = "down";
      if (!op) return;
      e.preventDefault(); o.sel = i; orderOp(L, op, true);
    };
  });
  questEl.querySelectorAll("[data-op]").forEach((b) => { b.onclick = () => orderOp(L, b.dataset.op, false); });
  $("ord-run").onclick = () => orderRun(L);
}
/* On wide screens the quest box scrolls: keep the selected line and its tools in sight */
function orderReveal() {
  if (questEl.scrollHeight <= questEl.clientHeight + 1) return;
  const el = questEl.querySelector(".ord-tools") || questEl.querySelector(".ord-ln.sel");
  if (!el) return;
  const q = questEl.getBoundingClientRect(), r = el.getBoundingClientRect();
  if (r.bottom > q.bottom) questEl.scrollTop += r.bottom - q.bottom + 8;
  else if (r.top < q.top) questEl.scrollTop -= q.top - r.top + 8;
}
function orderOp(L, op, fromKey) {
  const o = ui.order, i = o.sel, p = o.prog[i];
  if (!p) return;
  if (op === "in" && p.ind < 4) p.ind++;
  else if (op === "out" && p.ind > 0) p.ind--;
  else if (op === "up" && i > 0) { [o.prog[i - 1], o.prog[i]] = [o.prog[i], o.prog[i - 1]]; o.sel = i - 1; }
  else if (op === "down" && i < o.prog.length - 1) { [o.prog[i + 1], o.prog[i]] = [o.prog[i], o.prog[i + 1]]; o.sel = i + 1; }
  else if (op === "del") { o.prog.splice(i, 1); o.sel = -1; }
  else return;
  o.err = 0;
  orderSave(L); renderQuest();
  const f = (!fromKey && questEl.querySelector(`[data-op="${op}"]:not(:disabled)`)) || questEl.querySelector(`.ord-prog [data-p="${Math.max(0, Math.min(o.sel < 0 ? i : o.sel, o.prog.length - 1))}"]`);
  if (f) f.focus({ preventScroll: true });
  orderReveal();
}
async function orderRun(L) {
  const o = ui.order, left = orderPool(o).length;
  sfxUnlock();
  if (coarse) termCard.scrollIntoView({ block: "nearest", behavior: "smooth" });
  if (left) { newline(); termWrite(t("orderLeft", left) + "\n", "why"); return; }
  const status = await runFile(orderCode(L, o), curFile(), { lessonCheck: true });
  /* an error points at its line in the program */
  if (status === "error" && lastErr && ui.order === o && S.view === "lessons" && lastErr <= o.prog.length) { o.err = lastErr; o.sel = lastErr - 1; renderQuest(); }
}

/* ---------- Settings ---------- */
const setEl = $("settings");
/* The installable version can hand over a file; inside a preview frame only the save code works */
const CAN_DOWNLOAD = !!document.querySelector('link[rel="manifest"]');
function openSettings() { ui.settings = { code: false, confirm: false, msg: "" }; renderSettings(); setEl.hidden = false; setEl.querySelector(".ocard button").focus(); }
function closeSettings() { setEl.hidden = true; if (typeof upd !== "undefined" && upd.st === "new" && IS_APP && !document.querySelector(".update-bar")) updateBar("new"); }
function fmtDate(iso) { try { return new Date(iso).toLocaleString(S.lang === "it" ? "it-IT" : "en-GB", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return iso; } }
function renderSettings() {
  const st = ui.settings;
  const seg = (name, opts, cur) => `<div class="seg small" role="group" aria-label="${escHtml(name)}">${opts.map(([v, l]) => `<button data-set="${name}" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join("")}</div>`;
  setEl.querySelector(".ocard").innerHTML = `
    <div class="set-head"><h2 id="set-title">${t("settings")}</h2><button class="btn tiny" id="set-close">${t("close")}</button></div>
    <div class="set-row"><span>${t("setLang")}</span>${seg("lang", [["it", "Italiano"], ["en", "English"]], S.lang)}</div>
    <div class="set-row"><span>${t("setTheme")}</span>${seg("theme", [["auto", t("themeAuto")], ["light", t("themeLight")], ["dark", t("themeDark")]], S.theme)}</div>
    <div class="set-row"><span>${t("setFont")}</span><div class="row"><button class="btn tiny" id="font-down" aria-label="${t("fontDown")}">A−</button><span class="mono">${S.fontSize}px</span><button class="btn tiny" id="font-up" aria-label="${t("fontUp")}">A+</button></div></div>
    <div class="set-row"><span>${t("setSound")}</span>${seg("sound", [["1", t("on")], ["0", t("off")]], S.sound ? "1" : "0")}</div>
    <div class="set-row"><span>${t("setIntro")}</span>${seg("intro", [["1", t("introOn")], ["0", t("introOff")]], S.intro ? "1" : "0")}</div>
    ${S.project ? `<div class="set-row"><span>${t("projLabel")}</span><div class="row"><b>${escHtml(PROJECT_BY_ID[S.project][S.lang].name)}</b><button class="btn tiny" id="set-proj">${t("projChange")}</button></div></div>` : ""}
    ${updatesHtml()}
    <div class="set-save">
      <div class="set-save-head"><div class="fl-m"></div><div><h3>${t("setSave")}</h3><p>${t("saveInfo")}</p><p class="muted">${S.lastBackup ? t("lastBackup", fmtDate(S.lastBackup)) : t("neverBackup")}</p></div></div>
      <div class="row">${CAN_DOWNLOAD ? `<button class="btn primary" id="save-file">${t("saveFile")}</button>` : ""}<label class="btn" for="load-file">${t("loadFile")}</label><input type="file" id="load-file" accept=".json,.txt,application/json,text/plain" hidden></div>
      <div class="row"><button class="btn" id="show-code">${st.code ? t("hideCode") : t("showCode")}</button></div>
      ${st.code ? `<textarea id="save-code" class="codebox" readonly rows="4">${escHtml(encodeSave(S))}</textarea><div class="row"><button class="btn tiny" id="copy-code">${t("copyCode")}</button></div>` : ""}
      <textarea id="paste-code" class="codebox" rows="3" placeholder="${escHtml(t("pasteCode"))}" aria-label="${escHtml(t("pasteCode"))}"></textarea>
      <div class="row"><button class="btn" id="restore">${t("restore")}</button></div>
      ${st.msg ? `<p class="set-msg" role="status">${escHtml(st.msg)}</p>` : ""}
    </div>
    ${st.confirm ? `<div class="confirm"><p>${t("confirmResetAll")}</p><div class="row"><button class="btn danger" id="reset-y">${t("yesResetAll")}</button><button class="btn" id="reset-n">${t("cancel")}</button></div></div>`
      : `<div><button class="linkbtn" id="reset-all">${t("resetAll")}</button></div>`}`;
  setEl.querySelector(".fl-m").appendChild(mascotCanvas("floppy", "i", ""));
  setEl.querySelectorAll("[data-set]").forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.set, v = b.dataset.v;
      if (k === "lang") setLang(v);
      else if (k === "theme") { S.theme = v; save(); applyTheme(); }
      else if (k === "intro") { S.intro = v === "1"; save(); }
      else if (k === "sound") { S.sound = v === "1"; save(); if (S.sound) { sfxUnlock(); SFX.right(); } else audioSessionFor(false); applyStatic(); }
      renderSettings();
    };
  });
  $("set-close").onclick = closeSettings;
  const sp = $("set-proj"); if (sp) sp.onclick = () => { closeSettings(); openProjects(false); };
  $("upd-check").onclick = checkUpdateNow;
  const ug = $("upd-go"); if (ug) ug.onclick = applyUpdate;
  $("font-down").onclick = () => { S.fontSize = Math.max(11, S.fontSize - 1); save(); applyFont(); syncScroll(); renderSettings(); };
  $("font-up").onclick = () => { S.fontSize = Math.min(22, S.fontSize + 1); save(); applyFont(); syncScroll(); renderSettings(); };
  if (CAN_DOWNLOAD) $("save-file").onclick = () => {
    persistEditor();
    const date = new Date().toISOString();
    const blob = new Blob([JSON.stringify({ app: "arcode", v: 3, date, state: S }, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `arcode-${date.slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    S.lastBackup = date; save();
    ui.settings.msg = t("fileSaved"); renderSettings();
  };
  $("load-file").onchange = (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => restoreFrom(String(r.result));
    r.readAsText(f);
  };
  $("show-code").onclick = () => { ui.settings.code = !ui.settings.code; ui.settings.msg = ""; renderSettings(); };
  const cc = $("copy-code");
  if (cc) cc.onclick = () => {
    const box = $("save-code");
    const ok = () => { S.lastBackup = new Date().toISOString(); save(); cc.textContent = t("copied"); };
    try { navigator.clipboard.writeText(box.value).then(ok, () => { box.focus(); box.select(); }); } catch (e) { box.focus(); box.select(); }
  };
  $("restore").onclick = () => restoreFrom($("paste-code").value);
  const ra = $("reset-all"); if (ra) ra.onclick = () => { ui.settings.confirm = true; renderSettings(); };
  const rn = $("reset-n"); if (rn) rn.onclick = () => { ui.settings.confirm = false; renderSettings(); };
  const ry = $("reset-y");
  if (ry) ry.onclick = () => {
    const keep = { lang: S.lang, programs: S.programs, active: S.active, fontSize: S.fontSize, theme: S.theme, sound: S.sound, intro: S.intro };
    S = Object.assign(DEFAULTS(), keep); sanitize(); save();
    closeSettings(); ui.msay = ""; ui.quiz = null; ui.open = null; ui.autoW = null;
    applyStatic(); setView("worlds"); putDbFiles(true);
  };
}
function updatesHtml() {
  const time = (ms) => { try { return new Date(ms).toLocaleTimeString(S.lang === "it" ? "it-IT" : "en-GB", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
  const mine = builtAt(APP_BUILT) ? t("verInfo", fmtDate(APP_BUILT)) : t("verDev");
  const busy = upd.st === "checking" || upd.st === "working";
  let msg = "", go = "", cls = "";
  if (upd.st === "checking") msg = t("updChecking");
  else if (upd.st === "working") msg = t("updWorking");
  else if (upd.st === "latest") { msg = t("updLatest", time(upd.at)); cls = "good"; }
  else if (upd.st === "new") {
    msg = IS_APP ? t("updNew", builtAt(upd.j.built) ? fmtDate(upd.j.built) : upd.j.version) : t("updPreviewNew"); cls = "new";
    go = `<button class="btn primary tiny" id="upd-go">${IS_APP ? t("updateNow") : t("updReload")}</button>`;
  } else if (upd.st === "offline") msg = t("updOffline");
  else if (upd.st === "fail") msg = t("updFail");
  else if (upd.st === "preview") { msg = t("updPreview"); go = `<button class="btn tiny" id="upd-go">${t("updReload")}</button>`; }
  else msg = t(IS_APP ? "updAuto" : "updPreviewInfo");
  return `<div class="set-row set-upd">
      <span class="set-upd-l">${t("setUpdates")}<small>${mine} · <span class="mono">${APP_VERSION}</span></small></span>
      <button class="btn tiny" id="upd-check" ${busy ? "disabled" : ""}>${t("updCheck")}</button>
      <div class="set-upd-st ${cls}" role="status"><p>${escHtml(msg)}</p>${go}</div>
    </div>`;
}
function restoreFrom(text) {
  try {
    const o = decodeSave(text);
    applyProgress(mergeStates(S, o.state));
    S.lastBackup = o.date || new Date().toISOString();
    save();
    ui.msay = ""; ui.quiz = null; ui.open = null; ui.autoW = null;
    applyTheme(); applyFont(); applyStatic();
    setView(S.view === "lab" ? "lab" : "worlds");
    ui.settings = { code: false, confirm: false, msg: t("merged") };
  } catch (e) {
    ui.settings.msg = t("restoreFail");
  }
  renderSettings();
}
$("open-settings").onclick = openSettings;
setEl.addEventListener("click", (e) => { if (e.target === setEl) closeSettings(); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!cele.hidden) closeCele();
  else if (!ranksEl.hidden) closeRanks();
  else if (!setEl.hidden) closeSettings();
  else if (!acctEl.hidden) closeAccount();
  else if (!projEl.hidden) closeProjects();
});


/* ---------- The project: what you build along the whole path ---------- */
/* The first time you enter the Python world, a welcome says what awaits you (you learn, you build, you grow) and
   then "Cosa vuoi costruire?" asks for the project; later the chooser opens from the explorer and the settings.
   Projects whose parts aren't in the course yet show as coming soon. */
const projEl = $("projects");
const PJ = { sel: null, look: null, msg: "", first: false, step: "pick", then: null, raf: 0, cvs: [], io: null, last: 0 };
/* a learner without a project, entering the world (then: where to go once it's chosen), or already inside it */
function maybeAskProject(then) {
  /* the project is chosen for the Python world: in another one (opened by the Lab's commands) it waits */
  if (S.project || !projEl.hidden || S.world !== "python") return false;
  if (!then && S.view !== "map" && S.view !== "lessons") return false;
  openProjects(true, then);
  return true;
}
function openProjects(first, then) {
  PJ.first = !!first && !S.project;
  PJ.step = PJ.first ? "welcome" : "pick";
  PJ.then = then || null;
  PJ.sel = S.project || PROJECTS.find((p) => p.ready).id;
  PJ.look = null;
  PJ.msg = t("projHint");
  renderProjects();
  projEl.hidden = false;
  projEl.scrollTop = 0;
  if (PJ.step === "welcome") { $("wl-go").focus({ preventScroll: true }); return; }
  const b = projEl.querySelector(`.pcard[data-proj="${PJ.sel}"]`);
  if (b) b.focus({ preventScroll: true });
  startPreviews();
}
/* from the welcome to the chooser, and back */
function projStep(step) {
  PJ.step = step;
  renderProjects();
  projEl.scrollTop = 0;
  if (step === "welcome") { stopPreviews(); $("wl-go").focus({ preventScroll: true }); return; }
  const b = projEl.querySelector(`.pcard[data-proj="${PJ.sel}"]`);
  if (b) b.focus({ preventScroll: true });
  startPreviews();
}
/* The welcome to the world: what you'll do here, the team that guides you and how far you'll grow */
function welcomeHtml() {
  const steps = t("wlSteps").map(([h, p], i) => `<li class="wl-step"><span class="wl-num" aria-hidden="true">${i + 1}</span><span class="wl-txt"><b>${escHtml(h)}</b><span>${escHtml(p)}</span></span></li>`).join("");
  /* the Python world's own ranks: SQL's come after them, in the other world */
  const PR = RANKS.filter((r) => r.world !== "sql"), last = PR.length - 1;
  const crown = `<svg class="wl-crown" viewBox="0 0 16 12" width="20" height="15" aria-hidden="true"><path d="M1 3.5l3.6 3L8 1l3.4 5.5L15 3.5 13.6 11H2.4z" fill="currentColor"/></svg>`;
  const ladder = PR.map((r, i) => `<li class="${i === 0 ? "first" : i === last ? "top" : ""}" style="--i:${i};--p:${Math.round(22 + (i / last) * 78)}%">
      <span class="wl-bar" aria-hidden="true">${i === last ? crown : ""}</span><span class="wl-name">${escHtml(r[S.lang])}${i === 0 ? `<em>${t("wlHere")}</em>` : i === last ? `<em>${t("wlTop")}</em>` : ""}</span></li>`).join("");
  return `<div class="pj-head"><div><div class="eyebrow">${t("wlEyebrow")}</div><h2 id="proj-title">${t("wlTitle")}</h2></div></div>
    <p class="wl-lead">${t("wlLead")}</p>
    <div class="wl-team"><div class="wl-ms" aria-hidden="true">${["cursy", "bit", "graffa", "pip", "floppy", "papera"].map((m, i) => `<span class="wl-m" data-m="${m}" style="--d:${i * 0.35}s"></span>`).join("")}</div>
      <p class="wl-say">${escHtml(t("wlSay"))}</p></div>
    <ol class="wl-steps">${steps}</ol>
    <section class="wl-grow" aria-label="${escHtml(t("wlLadder", PR[0][S.lang], PR[last][S.lang]))}">
      <h3>${escHtml(t("wlLadder", PR[0][S.lang], PR[last][S.lang]))}</h3><p>${escHtml(t("wlLadderSub", PR.length))}</p>
      <ol class="wl-ladder">${ladder}</ol></section>
    <div class="pj-foot"><p class="pj-msg">${escHtml(t("wlFoot"))}</p><button class="btn primary" id="wl-go">${escHtml(t("wlGo"))}</button></div>`;
}
function closeProjects() {
  if (!S.project) return;   /* the first time, a project has to be chosen */
  projEl.hidden = true;
  stopPreviews();
}
function renderProjects(focusId) {
  const card = projEl.querySelector(".ocard");
  card.classList.toggle("welcome", PJ.step === "welcome");
  if (PJ.step === "welcome") {
    card.innerHTML = welcomeHtml();
    card.querySelectorAll(".wl-m").forEach((m) => m.appendChild(mascotCanvas(m.dataset.m, "h", "a-bob")));
    $("wl-go").onclick = () => projStep("pick");
    return;
  }
  const cur = S.project, sel = PROJECT_BY_ID[PJ.sel];
  const cards = PROJECTS.map((p) => {
    const d = p[S.lang], word = PDIFF[S.lang][p.diff], where = t(p.where === "term" ? "projTerm" : "projWin");
    const meter = [1, 2, 3].map((k) => `<i class="${k <= p.diff ? "on" : ""}"></i>`).join("");
    const state = !p.ready ? `<span class="cart-soon">${t("soon")}</span>` : p.id === cur ? `<span class="pc-yours">${t("projYours")}</span>` : `<span class="pc-ready">${t("projReady")}</span>`;
    const label = [d.name, d.tag, t("diffLabel", word), where, !p.ready ? t("soon") : p.id === cur ? t("projYours") : t("projReady")].join(". ");
    return `<button type="button" class="pcard ${p.ready ? "ready" : "soon"}${p.id === PJ.sel ? " sel" : ""}${p.id === PJ.look ? " look" : ""}" data-proj="${p.id}" style="--pc:${p.color}" aria-pressed="${p.id === PJ.sel}" aria-label="${escHtml(label)}">
      <span class="pc-screen"><canvas data-prev="${p.id}" aria-hidden="true"></canvas></span>
      <span class="pc-info"><span class="pc-name">${escHtml(d.name)}</span><span class="pc-tag">${escHtml(d.tag)}</span>
        <span class="pc-learn"><em>${t("projLearn")}</em>${d.learn.map((x) => `<span>${escHtml(x)}</span>`).join("")}</span>
        <span class="pc-meta"><span class="cart-diff"><span class="meter" aria-hidden="true">${meter}</span><em>${word}</em></span><span class="pc-where">${where}</span></span>
        <span class="pc-state">${state}</span></span></button>` + (p.id === PJ.look ? pathHtml(p) : "");
  }).join("");
  const name = sel && sel[S.lang].name;
  const go = sel && sel.ready ? (PJ.sel === cur ? t("projKeep", name) : cur ? t("projSwitch", name) : t("projStart", name)) : "";
  projEl.querySelector(".ocard").innerHTML = `
    <div class="pj-head"><div><div class="eyebrow">${t("projEyebrow")}</div><h2 id="proj-title">${t("projTitle")}</h2><p>${t("projSub")}</p></div>
      ${PJ.first ? `<button class="btn tiny" id="proj-back">${t("pjBack")}</button>` : `<button class="btn tiny" id="proj-close">${t("close")}</button>`}</div>
    <div class="pcards">${cards}</div>
    <p class="pj-apps">${t("projApps")}</p>
    <div class="pj-foot"><p class="pj-msg" id="proj-msg" role="status">${escHtml(PJ.msg)}</p>${go ? `<button class="btn primary" id="proj-go">${escHtml(go)}</button>` : ""}</div>`;
  projEl.querySelectorAll(".pcard").forEach((b) => {
    b.onclick = () => {
      const p = PROJECT_BY_ID[b.dataset.proj], ready = PROJECTS.find((x) => x.ready);
      PJ.look = p.id;
      if (!p.ready) { PJ.msg = t("projSoonMsg", p[S.lang].name, (PROJECT_BY_ID[S.project] || ready)[S.lang].name); }
      else {
        PJ.sel = p.id;
        PJ.msg = S.project && p.id !== S.project ? t("projSwitchMsg", p[S.lang].name, PROJECT_BY_ID[S.project][S.lang].name) : t("projPickMsg", p[S.lang].name);
      }
      renderProjects(p.id);
    };
  });
  const c = $("proj-close"); if (c) c.onclick = closeProjects;
  const bk = $("proj-back"); if (bk) bk.onclick = () => projStep("welcome");
  const g = $("proj-go"); if (g) g.onclick = chooseProject;
  if (focusId) { const f = projEl.querySelector(`.pcard[data-proj="${focusId}"]`); if (f) f.focus({ preventScroll: true }); }
  /* the path opens under the card: if it starts low on the screen, bring its beginning into view */
  const path = projEl.querySelector(".pj-path");
  if (path && focusId) {
    const top = path.getBoundingClientRect().top;
    if (top > window.innerHeight * 0.7) projEl.scrollBy({ top: top - window.innerHeight * 0.4, behavior: "smooth" });
  }
  bindPreviews();
}
/* How a project grows, folder by folder: the common rule and the one or two parts of each folder */
function pathHtml(p) {
  const parts = PROJECT_PARTS[p.id], name = p[S.lang].name;
  if (!parts) return "";
  const groups = [];
  PART_SLOTS.forEach((slot, i) => {
    let g = groups.find((x) => x.w === slot.w);
    if (!g) groups.push(g = { w: slot.w, items: [] });
    const [title, what] = parts[S.lang][i], soon = p.ready && !(parts.built || []).includes(slot.id);
    g.items.push(`<li><b>${escHtml(title)}</b>${soon ? ` <em class="pp-soon">${t("projPartSoon")}</em>` : ""}<span>${escHtml(what)}</span></li>`);
  });
  const rule = (w) => (p.where === "term" && w === 4 ? t("projRule4Term") : PART_RULE[S.lang][w]);
  return `<section class="pj-path" aria-label="${escHtml(t("projPath", name))}"><h3>${escHtml(t("projPath", name))}</h3><p class="pp-sub">${t("projPathSub")}</p>
    <div class="pp-groups">${groups.map((g) => `<div class="pp-group"><div class="pp-head"><span>${escHtml(dirName(PY_WORLDS[g.w], S.lang))}</span> ${escHtml(rule(g.w))}</div><ul>${g.items.join("")}</ul></div>`).join("")}</div></section>`;
}
function chooseProject() {
  const p = PROJECT_BY_ID[PJ.sel];
  if (!p || !p.ready) return;
  /* the draft on screen stays with the project it was written for */
  if (S.view === "lessons" && S.mode === "lessons" && !running) persistEditor();
  const was = PROJECT_NOW;
  S.project = p.id;
  const now = useProject(p.id);
  save();
  if (S.sound) { sfxUnlock(); SFX.right(); }
  projEl.hidden = true;
  stopPreviews();
  /* another project: its own build levels take the place of the others' */
  if (now !== was) {
    ui.exCode = {}; ui.hint = 0; ui.sol = false; ui.order = null;
    if (S.view === "lessons" && !running) { renderPanel(); loadEditor(); }
  }
  if (S.view === "map") renderMap();
  if (!setEl.hidden) renderSettings();
  /* entering the world: once the project is chosen, in you go */
  const then = PJ.then; PJ.then = null;
  if (then) then();
}
projEl.addEventListener("click", (e) => { if (e.target === projEl) closeProjects(); });

/* Animated previews: each game playing by itself in its card, drawn on a 200 x 120 stage */
const PV_W = 200, PV_H = 120;
function startPreviews() {
  stopPreviews();
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = performance.now();
  const frame = (now) => {
    PJ.raf = 0;
    if (projEl.hidden) return;
    if (now - PJ.last >= 30) {   /* about 30 frames a second is plenty */
      PJ.last = now;
      for (const p of PJ.cvs) if (p.vis) drawPreview(p, reduce ? 4.2 : (now - t0) / 1000);
    }
    if (!reduce) PJ.raf = requestAnimationFrame(frame);
  };
  PJ.raf = requestAnimationFrame(frame);
  PJ.reduce = reduce;
}
function stopPreviews() { if (PJ.raf) cancelAnimationFrame(PJ.raf); PJ.raf = 0; }
function bindPreviews() {
  if (PJ.io) PJ.io.disconnect();
  PJ.cvs = [...projEl.querySelectorAll("canvas[data-prev]")].map((cv) => ({ cv, id: cv.dataset.prev, st: {}, vis: !window.IntersectionObserver }));
  if (window.IntersectionObserver) {
    PJ.io = new IntersectionObserver((es) => es.forEach((e) => {
      const p = PJ.cvs.find((x) => x.cv === e.target);
      if (!p) return;
      p.vis = e.isIntersecting;
      if (p.vis && PJ.reduce) drawPreview(p, 4.2);
    }), { root: projEl });
    PJ.cvs.forEach((p) => PJ.io.observe(p.cv));
  }
  PJ.last = 0;
}
function drawPreview(p, t) {
  const cv = p.cv, w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h || !PREVIEWS[p.id]) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), bw = Math.round(w * dpr), bh = Math.round(h * dpr);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  const c = cv.getContext("2d"), k = Math.min(bw / PV_W, bh / PV_H);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = PV_BG[p.id]; c.fillRect(0, 0, bw, bh);
  c.setTransform(k, 0, 0, k, (bw - PV_W * k) / 2, (bh - PV_H * k) / 2);
  c.save();
  try { PREVIEWS[p.id](c, t, p.st); } catch (e) {}
  c.restore();
}
const PV_BG = { guess: "#0e1628", maze: "#140f2b", memory: "#24101b", snake: "#10261a", connect4: "#0d1a33", "2048": "#2a1d10", breakout: "#1c0f0d", mines: "#151b23", tetris: "#150f24" };
const pvRect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const pvDot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
/* a path that goes round a rectangle of cells, for the snake */
const PV_LOOP = (() => {
  const p = [];
  for (let x = 2; x <= 17; x++) p.push([x, 2]);
  for (let y = 3; y <= 9; y++) p.push([17, y]);
  for (let x = 16; x >= 2; x--) p.push([x, 9]);
  for (let y = 8; y >= 3; y--) p.push([2, y]);
  return p;
})();
const PV_MAZE = ["####################", "#S   #     #       #", "# ## # ### # ##### #", "# #    #   #     # #", "# # #### ### ### # #", "#   #      #   #   #",
  "### # #### # # ### #", "#   #    # # #   # #", "# ###### # # ### # #", "#        #   #     E", "####################"];
const PV_MAZE_PATH = (() => {
  let s, e;
  PV_MAZE.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "S") s = [x, y]; if (ch === "E") e = [x, y]; }));
  const prev = new Map([[s.join(), null]]), q = [s];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (PV_MAZE[ny] && PV_MAZE[ny][nx] && PV_MAZE[ny][nx] !== "#" && !prev.has(nx + "," + ny)) { prev.set(nx + "," + ny, [x, y]); q.push([nx, ny]); }
    }
  }
  const path = [];
  for (let p = e; p; p = prev.get(p.join())) path.unshift(p);
  return path;
})();
/* the mines: where they are, the numbers around them, and the order in which a click opens the empty squares */
const PV_MINES = (() => {
  const W = 12, H = 7, mines = new Set(["1,1", "5,0", "9,1", "10,4", "3,5", "7,5", "11,6", "0,6"]);
  const n = (x, y) => { let k = 0; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && mines.has((x + dx) + "," + (y + dy))) k++; return k; };
  const order = [], seen = new Set(["6,3"]), q = [[6, 3]];
  while (q.length) {
    const [x, y] = q.shift();
    order.push([x, y]);
    if (n(x, y)) continue;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const nx = x + dx, ny = y + dy, k = nx + "," + ny;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(k) && !mines.has(k)) { seen.add(k); q.push([nx, ny]); }
    }
  }
  return { W, H, mines, n, order };
})();
const PV_TILE = { 2: ["#eee4da", "#776e65"], 4: ["#ede0c8", "#776e65"], 8: ["#f2b179", "#fff"], 16: ["#f59563", "#fff"], 32: ["#f67c5f", "#fff"], 64: ["#f65e3b", "#fff"] };
const PV_2048 = [
  [[2, 0, 0, 2], [0, 0, 0, 0], [0, 4, 0, 0], [0, 0, 0, 2]],
  [[4, 0, 0, 0], [0, 0, 0, 0], [4, 0, 0, 0], [2, 0, 2, 0]],
  [[8, 0, 4, 0], [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 2]],
  [[0, 0, 8, 4], [0, 0, 0, 2], [0, 2, 0, 0], [0, 0, 0, 2]],
  [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 8, 4], [2, 2, 0, 4]],
  [[0, 0, 0, 0], [0, 0, 0, 0], [8, 4, 0, 0], [4, 4, 0, 0]],
  [[0, 0, 0, 0], [2, 0, 0, 0], [8, 4, 0, 0], [8, 0, 0, 0]]
];
const PV_ARROWS = ["", "←", "↑", "→", "↓", "←", "←"];
const PV_PIECES = { I: [[[0, 0], [1, 0], [2, 0], [3, 0]], "#4dd0e1"], O: [[[0, 0], [1, 0], [0, 1], [1, 1]], "#ffd54f"], T: [[[0, 0], [1, 0], [2, 0], [1, 1]], "#ba68c8"],
  L: [[[0, 0], [0, 1], [0, 2], [1, 2]], "#ffb74d"], S: [[[1, 0], [2, 0], [0, 1], [1, 1]], "#81c784"] };
const PV_DROPS = [["I", 0], ["O", 4], ["I", 6], ["T", 2], ["L", 8], ["S", 4], ["O", 0]];
const PREVIEWS = {
  guess(c, t) {
    const L = S.lang === "it"
      ? [["Ho pensato un numero tra 1 e 100", "#8592ad"], ["> 50", "#f2c14e"], ["Più alto!", "#dbe3f1"], ["> 75", "#f2c14e"], ["Più basso!", "#dbe3f1"], ["> 62", "#f2c14e"], ["Indovinato in 3 tentativi! ★", "#6fd39a"]]
      : [["I'm thinking of a number from 1 to 100", "#8592ad"], ["> 50", "#f2c14e"], ["Higher!", "#dbe3f1"], ["> 75", "#f2c14e"], ["Lower!", "#dbe3f1"], ["> 62", "#f2c14e"], ["Got it in 3 tries! ★", "#6fd39a"]];
    const T = t % 9;
    c.font = "8.5px ui-monospace, Menlo, Consolas, monospace";
    c.textBaseline = "top";
    let y = 9;
    for (let k = 0; k < L.length; k++) {
      const t0 = 0.3 + k * 1.05;
      if (T < t0) break;
      const [s, col] = L[k];
      const n = s.startsWith(">") ? Math.min(s.length, Math.floor((T - t0) * 12) + 1) : s.length;
      c.fillStyle = col; c.fillText(s.slice(0, n), 10, y);
      y += 14.5;
    }
    if (Math.floor(T * 2) % 2 === 0) pvRect(c, 10, Math.min(y, 108), 5, 9, "#f2c14e");
  },
  maze(c, t) {
    const C = 10, y0 = 5, path = PV_MAZE_PATH, n = path.length, T = t % (n / 6 + 1.6);
    PV_MAZE.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === "#") pvRect(c, x * C, y0 + y * C, C, C, "#5b4bb7");
      else if (ch === "E") pvRect(c, x * C + 1, y0 + y * C + 1, C - 2, C - 2, "#6fd39a");
    }));
    const k = Math.min(n - 1, T * 6), i = Math.floor(k), f = k - i, a = path[i], b = path[Math.min(n - 1, i + 1)];
    for (let j = 0; j < i; j++) pvDot(c, path[j][0] * C + 5, y0 + path[j][1] * C + 5, 1.2, "rgba(242, 193, 78, 0.45)");
    pvDot(c, (a[0] + (b[0] - a[0]) * f) * C + 5, y0 + (a[1] + (b[1] - a[1]) * f) * C + 5, 3.6, "#f2c14e");
  },
  memory(c, t) {
    const SY = [0, 1, 2, 3, 4, 0, 5, 1, 2, 4, 3, 5], picks = [[0, 5], [1, 2], [1, 7], [3, 8], [2, 8], [3, 10], [4, 9], [6, 11]];
    const COL = ["#ef5350", "#42a5f5", "#ffca28", "#66bb6a", "#ab47bc", "#ff7043"];
    const T = t % (picks.length * 1.15 + 1.5), up = new Set(), done = new Set();
    picks.forEach(([a, b], k) => {
      const t0 = k * 1.15;
      if (T < t0) return;
      const match = SY[a] === SY[b];
      if (match && T >= t0 + 0.35) { done.add(a); done.add(b); }
      else if (T < t0 + 1.0) { up.add(a); if (T >= t0 + 0.35) up.add(b); }
    });
    for (let i = 0; i < 12; i++) {
      const x = 22 + (i % 4) * 41, y = 6 + Math.floor(i / 4) * 37, face = up.has(i) || done.has(i);
      pvRect(c, x, y, 34, 32, face ? (done.has(i) ? "#3b2a33" : "#f5efe6") : "#b5476b");
      if (!face) { c.strokeStyle = "rgba(255, 255, 255, 0.25)"; c.lineWidth = 1; c.strokeRect(x + 3.5, y + 3.5, 27, 25); continue; }
      /* the six symbols are made of circles and squares only, as Pygame Zero draws them: the game shows the same ones,
         three times bigger (circle, square, ring, plus, four dots, frame) */
      const cx = x + 17, cy = y + 16, col = COL[SY[i]], s = SY[i], bg = done.has(i) ? "#3b2a33" : "#f5efe6";
      if (s === 0) pvDot(c, cx, cy, 8, col);
      else if (s === 1) pvRect(c, cx - 7, cy - 7, 14, 14, col);
      else if (s === 2) { pvDot(c, cx, cy, 26 / 3, col); pvDot(c, cx, cy, 4, bg); }
      else if (s === 3) { pvRect(c, cx - 9, cy - 3, 18, 6, col); pvRect(c, cx - 3, cy - 9, 6, 18, col); }
      else if (s === 4) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pvDot(c, cx + dx * 13 / 3, cy + dy * 13 / 3, 11 / 3, col);
      else { pvRect(c, cx - 8, cy - 8, 16, 16, col); pvRect(c, cx - 4, cy - 4, 8, 8, bg); }
    }
  },
  snake(c, t) {
    const C = 10, N = PV_LOOP.length, h = Math.floor(t * 7) % N, apples = [9, 21, 33];
    for (let x = 0; x < 20; x++) for (let y = 0; y < 12; y++) if ((x + y) % 2) pvRect(c, x * C, y * C, C, C, "rgba(255, 255, 255, 0.025)");
    const eaten = apples.filter((a) => a <= h).length, len = 4 + eaten * 2, next = apples.find((a) => a > h);
    if (next != null) pvDot(c, PV_LOOP[next][0] * C + 5, PV_LOOP[next][1] * C + 5, 4, "#e53935");
    for (let i = len - 1; i >= 0; i--) {
      const [x, y] = PV_LOOP[((h - i) % N + N) % N];
      pvRect(c, x * C + 1, y * C + 1, C - 2, C - 2, i === 0 ? "#b5f27a" : i % 2 ? "#6fd39a" : "#4fb57e");
    }
    const [hx, hy] = PV_LOOP[h];
    pvDot(c, hx * C + 3.5, hy * C + 3.5, 1.2, "#10261a"); pvDot(c, hx * C + 6.5, hy * C + 3.5, 1.2, "#10261a");
  },
  connect4(c, t) {
    const moves = [2, 2, 3, 3, 4, 4, 5], C = 15, x0 = 47, y0 = 12, T = t % 8.5, heights = [0, 0, 0, 0, 0, 0, 0];
    pvRect(c, x0 - 4, y0 - 4, 7 * C + 8, 6 * C + 8, "#1d4fa8");
    for (let x = 0; x < 7; x++) for (let y = 0; y < 6; y++) pvDot(c, x0 + x * C + C / 2, y0 + y * C + C / 2, 5.6, "#0d1a33");
    const win = T > 6.1 && Math.floor(T * 4) % 2 === 0;
    moves.forEach((col, k) => {
      const t0 = 0.4 + k * 0.8, row = 5 - heights[col]++;
      if (T < t0) return;
      const f = Math.min(1, (T - t0) / 0.35), y = -1 + (row + 1) * f * f;
      const red = k % 2 === 0, winning = red && k >= 0 && [0, 2, 4, 6].includes(k);
      pvDot(c, x0 + col * C + C / 2, y0 + y * C + C / 2, 5.6, red ? (win && winning ? "#ffab91" : "#e53935") : "#fdd835");
    });
  },
  "2048"(c, t) {
    const T = t % (PV_2048.length * 1.3), k = Math.floor(T / 1.3), f = (T % 1.3) / 1.3, B = PV_2048[k], P = PV_2048[(k + PV_2048.length - 1) % PV_2048.length];
    const s = 24, g = 4, x0 = 52, y0 = 4;
    pvRect(c, x0 - g, y0 - g + 2, 4 * s + 5 * g - 2, 4 * s + 5 * g - 2, "#bbada0");
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const v = B[y][x], px = x0 + x * (s + g) - g / 2, py = y0 + y * (s + g) + 2;
      pvRect(c, px, py, s, s, "#cdc1b4");
      if (!v) continue;
      const pop = v !== P[y][x] ? Math.min(1, 0.5 + f * 4) : 1, d = (s - s * pop) / 2, [bg, fg] = PV_TILE[v] || PV_TILE[64];
      pvRect(c, px + d, py + d, s * pop, s * pop, bg);
      c.fillStyle = fg; c.font = `bold ${v > 8 ? 9 : 11}px Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(String(v), px + s / 2, py + s / 2 + 0.5);
    }
    if (f < 0.35 && PV_ARROWS[k]) { c.globalAlpha = 1 - f / 0.35; c.fillStyle = "#fff"; c.font = "bold 30px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(PV_ARROWS[k], 180, 60); c.globalAlpha = 1; }
  },
  /* the game at a third of its size: bricks 64 × 21 every 70 × 27 from (23, 30), the paddle 108 × 15 at y = 324, the ball
     with radius 9 starting at (300, 252) with 3 and -4 pixels a frame; on the paddle vx becomes (ball - paddle) // 12 */
  breakout(c, t, st) {
    if (!st.b || t < st.t || !st.bricks.length || st.lost) {
      st.bricks = [];
      for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) st.bricks.push([(23 + x * 70) / 3, 10 + y * 9, y]);
      Object.assign(st, { b: [100, 84], v: [60, -80], px: 100, t, lost: false });
    }
    const dt = Math.min(0.05, Math.max(0, t - st.t));
    st.t = t;
    const b = st.b, v = st.v;
    b[0] += v[0] * dt; b[1] += v[1] * dt;
    if (b[0] < 3) v[0] = Math.abs(v[0]);
    if (b[0] > 197) v[0] = -Math.abs(v[0]);
    if (b[1] < 3) v[1] = Math.abs(v[1]);
    const hit = st.bricks.findIndex(([x, y]) => b[0] > x - 3 && b[0] < x + 64 / 3 + 3 && b[1] > y - 3 && b[1] < y + 10);
    if (hit >= 0) { st.bricks.splice(hit, 1); v[1] = -v[1]; }
    /* the paddle plays by itself: it goes to meet the ball a little to one side, so the ball keeps its slant */
    st.px += Math.max(-120 * dt, Math.min(120 * dt, b[0] - (v[0] >= 0 ? 12 : -12) - st.px));
    st.px = Math.max(18, Math.min(182, st.px));
    if (v[1] > 0 && b[1] > 105 && b[1] < 116 && Math.abs(b[0] - st.px) < 21) { v[1] = -Math.abs(v[1]); v[0] = 20 * Math.floor((b[0] - st.px) / 4); }
    if (b[1] > 123) st.lost = true;
    const COL = ["#ef5350", "#ffa726", "#ffee58", "#66bb6a"];
    st.bricks.forEach(([x, y, r]) => pvRect(c, x, y, 64 / 3, 7, COL[r]));
    pvRect(c, st.px - 18, 108, 36, 5, "#dbe3f1");
    pvDot(c, b[0], b[1], 3, "#ffffff");
  },
  mines(c, t) {
    const M = PV_MINES, C = 14, x0 = 16, y0 = 11, T = t % 8.5, open = new Set(M.order.slice(0, Math.max(0, Math.floor((T - 0.6) * 22))).map((p) => p.join()));
    const flag = T > 5.2 ? "9,1" : null, NC = ["", "#1e88e5", "#43a047", "#e53935", "#5e35b1"];
    for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) {
      const px = x0 + x * C, py = y0 + y * C, key = x + "," + y;
      if (open.has(key)) {
        pvRect(c, px, py, C - 1, C - 1, "#c9d2dc");
        const n = M.n(x, y);
        if (n) { c.fillStyle = NC[n]; c.font = "bold 9px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), px + 20 / 3, py + 7); }
      } else {
        pvRect(c, px, py, C - 1, C - 1, "#4f5d6e");
        pvRect(c, px, py, C - 1, 1.5, "#6b7a8c");
        /* the flag is made of two rectangles, as Pygame Zero draws it: the game shows the same one, three times bigger */
        if (key === flag) { pvRect(c, px + 5, py + 3, 4 / 3, 8, "#dbe3f1"); pvRect(c, px + 19 / 3, py + 3, 14 / 3, 4, "#e53935"); }
      }
    }
  },
  tetris(c, t) {
    const C = 7, x0 = 65, y0 = 4, W = 10, H = 16, T = t % 11;
    const board = Array.from({ length: H }, () => Array(W).fill(null));
    let now = 0.2, falling = null, flash = null;
    for (const [name, px] of PV_DROPS) {
      const [cells, col] = PV_PIECES[name];
      let land = 0;
      while (land + 1 <= H - 1 && cells.every(([cx, cy]) => land + 1 + cy < H && !board[land + 1 + cy][px + cx])) land++;
      const dur = (land + 2) / 10;
      if (T < now + dur) { falling = { cells, col, px, y: Math.min(land, -2 + (T - now) * 10) }; break; }
      cells.forEach(([cx, cy]) => { board[land + cy][px + cx] = col; });
      now += dur;
      const full = board.map((r, i) => (r.every(Boolean) ? i : -1)).filter((i) => i >= 0);
      if (full.length) {
        if (T < now + 0.5) { flash = full; break; }
        full.forEach((i) => { board.splice(i, 1); board.unshift(Array(W).fill(null)); });
        now += 0.5;
      }
    }
    pvRect(c, x0 - 2, y0 - 2, W * C + 4, H * C + 4, "#2b2140");
    pvRect(c, x0, y0, W * C, H * C, "#0b0716");
    board.forEach((r, y) => r.forEach((col, x) => {
      if (col) pvRect(c, x0 + x * C + 0.5, y0 + y * C + 0.5, C - 1, C - 1, flash && flash.includes(y) && Math.floor(T * 8) % 2 ? "#ffffff" : col);
    }));
    if (falling) falling.cells.forEach(([cx, cy]) => { const yy = falling.y + cy; if (yy >= 0) pvRect(c, x0 + (falling.px + cx) * C + 0.5, y0 + yy * C + 0.5, C - 1, C - 1, falling.col); });
  }
};

/* ---------- Progress fields (what an account owns) ---------- */
const PROGRESS_KEYS = ["stars", "bytes", "code", "codeAt", "programs", "tutorialDone", "lastBackup", "updatedAt", "project", "dbfiles", "dbAt", "scenes"];
function applyProgress(m) {
  for (const k of PROGRESS_KEYS) if (m[k] !== undefined) S[k] = m[k];
  sanitize();
}
const prefsOf = (s) => ({ lang: s.lang, theme: s.theme, fontSize: s.fontSize, sound: s.sound, intro: s.intro, termH: s.termH });

/* ---------- Online sync: the base for a free server ----------
   To connect a server, fill REMOTE with pull(user) -> saved progress or null, and push(user, progress).
   Progress is merged with mergeStates on both sides, so two devices never overwrite each other. */
const REMOTE = { enabled: false, pull: null, push: null };
let syncTimer = null, syncing = false;
function scheduleSync() {
  if (!REMOTE.enabled || !ACC.current) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, 4000);
}
async function syncNow() {
  if (!REMOTE.enabled || !ACC.current || syncing) return;
  syncing = true;
  try {
    const remote = await REMOTE.pull(ACC.current);
    if (remote) { applyProgress(mergeStates(S, remote)); save(true); renderRank(); if (!running) renderPanel(); }
    const mine = {}; for (const k of PROGRESS_KEYS) mine[k] = S[k];
    await REMOTE.push(ACC.current, mine);
  } catch (e) {}
  syncing = false;
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) syncNow(); });

/* ---------- Switching account ---------- */
function switchAccount(user, carried, opts = {}) {
  if (!opts.noSave) persistEditor();
  const prefs = prefsOf(S);
  ACC.current = user || null;
  saveAccounts();
  S = carried ? Object.assign(DEFAULTS(), carried, prefs) : Object.assign(DEFAULTS(), prefs, readState(storeKey()) || {});
  sanitize(); save();
  ui.msay = ""; ui.quiz = null; ui.open = null; ui.autoW = null; ui.hint = 0; ui.sol = false; ui.order = null; ui.labOpen = null;
  applyTheme(); applyFont(); root.style.setProperty("--term-h", S.termH + "px");
  applyStatic();
  setView("worlds");
  putDbFiles(true);
  syncNow();
  if (!IN.open && acctEl.hidden) maybeAskProject();
}

/* ---------- Account window ---------- */
const acctEl = $("acct"), acctBtn = $("acct-btn");
function renderAcctBtn() {
  const name = ACC.current || t("guest");
  acctBtn.innerHTML = `<span class="av ${ACC.current ? "" : "guest"}" aria-hidden="true">${ACC.current ? escHtml(ACC.current[0].toUpperCase()) : "?"}</span><span class="acct-name">${escHtml(name)}</span>`;
  acctBtn.setAttribute("aria-label", t("acctAria", name));
  acctBtn.title = t("acctAria", name);
}
function openAccount(mode) {
  if (running) return;
  ui.acct = { mode: mode || "home", err: "", msg: "", user: "", code: "", busy: false };
  renderAccount();
  acctEl.hidden = false;
  const f = acctEl.querySelector(".acct-body input, .acct-body button"); if (f) f.focus();
}
/* a new account (or a fresh guest after logging out) chooses its project once the account window is closed */
function closeAccount() { acctEl.hidden = true; if (!IN.open) maybeAskProject(); }
function fmtDay(iso) { try { return new Date(iso).toLocaleDateString(S.lang === "it" ? "it-IT" : "en-GB", { dateStyle: "long" }); } catch (e) { return iso; } }
const field = (id, label, type, ac, val = "", hint = "") => `<label class="ff" for="${id}"><span>${label}</span>
  <input class="field" id="${id}" name="${id}" type="${type}" autocomplete="${ac}" autocapitalize="off" autocorrect="off" spellcheck="false" value="${escHtml(val)}">${hint ? `<small>${hint}</small>` : ""}</label>`;
const acctHost = () => (ui.acct && ui.acct.intro ? introCard : acctEl.querySelector(".ocard"));
function renderAccount() {
  const a = ui.acct, users = Object.keys(ACC.users).sort(), intro = !!a.intro;
  const err = a.err ? `<p class="form-err" role="alert">${escHtml(a.err)}</p>` : "";
  const msg = a.msg ? `<p class="set-msg" role="status">${escHtml(a.msg)}</p>` : "";
  const back = `<button class="linkbtn" type="button" id="acct-back">${t("back")}</button>`;
  const submit = (label, cls = "primary") => `<button class="btn ${cls}" type="submit" ${a.busy ? "disabled" : ""}>${a.busy ? "…" : label}</button>`;
  const others = users.filter((u) => u !== ACC.current);
  const list = others.length ? `<div class="group"><div class="eyebrow">${t("onThisDevice")}</div><div class="acct-list">${others.map((u) => `<button class="acct-pick" data-u="${escHtml(u)}" aria-label="${escHtml(t("loginAs", u))}"><span class="av" aria-hidden="true">${escHtml(u[0].toUpperCase())}</span>${escHtml(u)}</button>`).join("")}</div></div>` : "";
  let body;
  if (a.mode === "welcome") {
    const chips = users.length ? `<div class="acct-list">${users.map((u) => `<button type="button" class="acct-pick" data-u="${escHtml(u)}" aria-label="${escHtml(t("loginAs", u))}"><span class="av" aria-hidden="true">${escHtml(u[0].toUpperCase())}</span>${escHtml(u)}</button>`).join("")}</div>` : "";
    body = `${chips}<form id="f-login" class="acct-form" novalidate>${field("a-user", t("username"), "text", "username", a.user)}${field("a-pass", t("password"), "password", "current-password")}
      ${err}<div class="row">${submit(t("login"))}<button class="linkbtn" type="button" id="go-recover">${t("forgot")}</button></div></form>
      <div class="or-line">${t("or")}</div>
      <div class="intro-alt"><button class="btn" id="go-create">${t("createAccount")}</button><button class="btn" id="do-guest">${t("asGuest")}</button></div>`;
  } else if (a.mode === "home" && !ACC.current) {
    body = `<div class="acct-hero"><span class="av big guest" aria-hidden="true">?</span><div><b>${t("guest")}</b><p>${t("acctGuestText")}</p></div></div>
      ${msg}<div class="row"><button class="btn primary" id="go-create">${t("createAccount")}</button><button class="btn" id="go-login">${t("login")}</button></div>${list}`;
  } else if (a.mode === "home") {
    const rec = ACC.users[ACC.current], got = ALL_LEVELS.reduce((x, l) => x + (S.stars[l.id] || 0), 0);
    body = `<div class="acct-hero"><span class="av big" aria-hidden="true">${escHtml(ACC.current[0].toUpperCase())}</span><div><b>${escHtml(ACC.current)}</b>
        <p>${t("since", fmtDay(rec.created))}</p><p class="muted">${t("acctStats", got, fmtBytes(S.bytes))} · ${RANKS[rankOf(S.bytes)][S.lang]}</p></div></div>
      ${msg}
      <div class="sync-box"><h3>${t("syncTitle")}</h3><p>${t("syncSoon")}</p></div>
      <div class="row"><button class="btn" id="go-pass">${t("changePass")}</button><button class="btn" id="go-newrec">${t("newRecoveryBtn")}</button><button class="btn" id="do-logout">${t("logout")}</button></div>
      ${list}
      <div><button class="linkbtn" id="go-delete">${t("deleteAcct")}</button></div>`;
  } else if (a.mode === "create") {
    body = `<form id="f-create" class="acct-form" novalidate>${field("a-user", t("username"), "text", "username", a.user, t("userRule"))}
      ${field("a-pass", t("password"), "password", "new-password", "", t("passRule"))}${field("a-pass2", t("password2"), "password", "new-password")}
      ${ACC.current ? "" : `<label class="ck"><input type="checkbox" id="a-carry" checked> ${t("carry")}</label>`}
      ${err}<div class="row">${submit(t("createAccount"))}${back}</div></form>`;
  } else if (a.mode === "login") {
    body = `<form id="f-login" class="acct-form" novalidate>${field("a-user", t("username"), "text", "username", a.user)}${field("a-pass", t("password"), "password", "current-password")}
      ${err}<div class="row">${submit(t("login"))}${back}</div><button class="linkbtn" type="button" id="go-recover">${t("forgot")}</button></form>`;
  } else if (a.mode === "recover") {
    body = `<form id="f-recover" class="acct-form" novalidate>${field("a-user", t("username"), "text", "username", a.user)}${field("a-code", t("recoveryCode"), "text", "off")}
      ${field("a-pass", t("newPassword"), "password", "new-password", "", t("passRule"))}${field("a-pass2", t("password2"), "password", "new-password")}
      ${err}<div class="row">${submit(t("resetPass"))}${back}</div></form>`;
  } else if (a.mode === "recovery") {
    body = `${msg}<div class="rc-box"><h3>${t("recoveryTitle")}</h3><p class="rc-code" id="rc-code">${escHtml(a.code)}</p><p>${t("recoveryText")}</p>
      <div class="row"><button class="btn" id="rc-copy">${t("copy2")}</button><button class="btn primary" id="rc-done">${t("continue")}</button></div></div>`;
  } else if (a.mode === "pass") {
    body = `<form id="f-pass" class="acct-form" novalidate><input type="text" name="username" autocomplete="username" value="${escHtml(ACC.current)}" hidden>
      ${field("a-old", t("oldPassword"), "password", "current-password")}${field("a-pass", t("newPassword"), "password", "new-password", "", t("passRule"))}${field("a-pass2", t("password2"), "password", "new-password")}
      ${err}<div class="row">${submit(t("changePass"))}${back}</div></form>`;
  } else if (a.mode === "newrec") {
    body = `<form id="f-newrec" class="acct-form" novalidate><p>${t("newRecoveryInfo")}</p><input type="text" name="username" autocomplete="username" value="${escHtml(ACC.current)}" hidden>
      ${field("a-old", t("password"), "password", "current-password")}${err}<div class="row">${submit(t("newRecoveryBtn"))}${back}</div></form>`;
  } else if (a.mode === "delete") {
    body = `<form id="f-delete" class="acct-form" novalidate><div class="confirm"><p>${t("deleteWarn")}</p></div><input type="text" name="username" autocomplete="username" value="${escHtml(ACC.current)}" hidden>
      ${field("a-old", t("password"), "password", "current-password")}${err}<div class="row">${submit(t("deleteYes"), "danger")}${back}</div></form>`;
  }
  const title = intro ? ({ welcome: t("login"), create: t("createAccount"), recover: t("forgot") }[a.mode] || t("account")) : t("account");
  (intro ? acctEl.querySelector(".ocard") : introCard).innerHTML = ""; /* only one copy of the form at a time */
  acctHost().innerHTML = `<div class="set-head"><h2 id="acct-title">${title}</h2>${intro ? "" : `<button class="btn tiny" id="acct-close">${t("close")}</button>`}</div><div class="acct-body">${body}</div>`;
  wireAccount();
}
const go = (mode, extra = {}) => {
  ui.acct = Object.assign({ mode, err: "", msg: "", user: "", code: "", busy: false, intro: !!(ui.acct && ui.acct.intro) }, extra);
  renderAccount();
  const h = acctHost(), f = h.querySelector(".acct-body input:not([hidden])") || h.querySelector(".acct-body button");
  if (f) f.focus({ preventScroll: true });
};
const val = (id) => { const el = $(id); return el ? el.value : ""; };
/* Runs a form action with a busy state; the action returns an error message or nothing */
function acctForm(id, action) {
  const f = $(id); if (!f) return;
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (ui.acct.busy) return;
    if (!(window.crypto && crypto.subtle)) { ui.acct.err = t("errCrypto"); renderAccount(); return; }
    const keep = {}; f.querySelectorAll("input:not([type=password]):not([type=checkbox])").forEach((i) => { keep[i.id] = i.value; });
    ui.acct.busy = true; ui.acct.err = "";
    const btn = f.querySelector("[type=submit]"); if (btn) { btn.disabled = true; btn.textContent = "…"; }
    let errMsg = null;
    try { errMsg = await action(); } catch (x) { errMsg = t("errLogin"); }
    ui.acct.busy = false;
    if (errMsg) { ui.acct.err = errMsg; if (keep["a-user"] !== undefined) ui.acct.user = keep["a-user"]; renderAccount(); const p = acctHost().querySelector("input[type=password]"); if (p) p.focus(); }
  };
}
function checkNewPassword(p1, p2) { if (p1.length < 8) return t("errPass"); if (p1 !== p2) return t("errMatch"); return null; }
function wireAccount() {
  const on = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  on("acct-close", closeAccount);
  on("acct-back", () => go(ui.acct.intro ? "welcome" : "home"));
  on("do-guest", closeIntro);
  on("go-create", () => go("create"));
  on("go-login", () => go("login"));
  on("go-recover", () => go("recover", { user: val("a-user") }));
  on("go-pass", () => go("pass"));
  on("go-newrec", () => go("newrec"));
  on("go-delete", () => go("delete"));
  on("do-logout", () => { switchAccount(null); go("home", { msg: t("loggedOut") }); });
  acctHost().querySelectorAll(".acct-pick").forEach((b) => {
    b.onclick = () => { if (ui.acct.mode === "welcome") { $("a-user").value = b.dataset.u; $("a-pass").focus(); } else go("login", { user: b.dataset.u }); };
  });
  on("rc-done", () => (ui.acct.intro ? closeIntro() : go("home")));
  on("rc-copy", () => {
    const b = $("rc-copy"), txt = $("rc-code").textContent;
    const sel = () => { const r = document.createRange(); r.selectNodeContents($("rc-code")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    try { navigator.clipboard.writeText(txt).then(() => { b.textContent = t("copied2"); }, sel); } catch (e) { sel(); }
  });
  acctForm("f-create", async () => {
    const u = normUser(val("a-user")), p1 = val("a-pass"), p2 = val("a-pass2");
    if (!validUser(u)) return t("errUser");
    if (ACC.users[u]) return t("errTaken");
    const bad = checkNewPassword(p1, p2); if (bad) return bad;
    const carry = !ACC.current && $("a-carry") && $("a-carry").checked;
    const { record, recovery } = await makeAccount(u, p1);
    ACC.users[u] = record;
    if (carry) {
      persistEditor();
      const carried = JSON.parse(JSON.stringify(S)), prefs = prefsOf(S);
      switchAccount(u, carried, { noSave: true });
      try { localStorage.setItem(GUEST_KEY, JSON.stringify(prefs)); } catch (e) {}
    } else switchAccount(u);
    go("recovery", { code: recovery, msg: t("created") });
  });
  acctForm("f-login", async () => {
    const u = normUser(val("a-user")), rec = ACC.users[u];
    if (!rec || !(await checkPassword(rec, val("a-pass")))) return t("errLogin");
    switchAccount(u);
    if (ui.acct.intro) introDone(u); else go("home", { msg: t("welcomeBack", u) });
  });
  acctForm("f-recover", async () => {
    const u = normUser(val("a-user")), rec = ACC.users[u];
    if (!rec) return t("errNoAccount");
    if (!(await checkRecovery(rec, val("a-code")))) return t("errRecovery");
    const bad = checkNewPassword(val("a-pass"), val("a-pass2")); if (bad) return bad;
    rec.salt = randB64(16); rec.hash = await hashSecret(val("a-pass"), rec.salt);
    saveAccounts();
    switchAccount(u);
    if (ui.acct.intro) introDone(u); else go("home", { msg: t("passChanged") });
  });
  acctForm("f-pass", async () => {
    const rec = ACC.users[ACC.current];
    if (!(await checkPassword(rec, val("a-old")))) return t("errLogin");
    const bad = checkNewPassword(val("a-pass"), val("a-pass2")); if (bad) return bad;
    rec.salt = randB64(16); rec.hash = await hashSecret(val("a-pass"), rec.salt);
    saveAccounts();
    go("home", { msg: t("passChanged") });
  });
  acctForm("f-newrec", async () => {
    const rec = ACC.users[ACC.current];
    if (!(await checkPassword(rec, val("a-old")))) return t("errLogin");
    const code = await newRecovery(rec);
    saveAccounts();
    go("recovery", { code });
  });
  acctForm("f-delete", async () => {
    const u = ACC.current, rec = ACC.users[u];
    if (!(await checkPassword(rec, val("a-old")))) return t("errLogin");
    try { localStorage.removeItem(stateKeyFor(u)); } catch (e) {}
    delete ACC.users[u];
    switchAccount(null, null, { noSave: true });
    go("home");
  });
}
acctBtn.onclick = () => openAccount();
acctEl.addEventListener("click", (e) => { if (e.target === acctEl) closeAccount(); });

/* ---------- Workbench sizes: drag the handle between editor and terminal ---------- */
const split = $("split"), workEl = document.querySelector(".work");
function setTermH(h, persist) {
  const room = workEl.clientHeight || 700;
  const max = Math.max(160, room - 240);
  S.termH = Math.round(Math.min(max, Math.max(120, h)));
  root.style.setProperty("--term-h", S.termH + "px");
  if (persist) save();
}
function measureWork() {
  if (grid.hidden) return;
  const top = workEl.getBoundingClientRect().top + window.scrollY;
  if (top > 0) root.style.setProperty("--work-top", Math.round(top) + "px");
}
split.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  try { split.setPointerCapture(e.pointerId); } catch (x) {}
  const y0 = e.clientY, h0 = termCard.getBoundingClientRect().height;
  split.classList.add("drag");
  const move = (ev) => setTermH(h0 - (ev.clientY - y0));
  const up = () => {
    split.classList.remove("drag");
    split.removeEventListener("pointermove", move); split.removeEventListener("pointerup", up); split.removeEventListener("pointercancel", up);
    save(); scrollTerm();
  };
  split.addEventListener("pointermove", move); split.addEventListener("pointerup", up); split.addEventListener("pointercancel", up);
});
split.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") { e.preventDefault(); setTermH(termCard.offsetHeight + 24, true); }
  else if (e.key === "ArrowDown") { e.preventDefault(); setTermH(termCard.offsetHeight - 24, true); }
});
split.addEventListener("dblclick", () => setTermH(210, true));
window.addEventListener("resize", () => { measureWork(); });
root.style.setProperty("--term-h", S.termH + "px");

/* ---------- Navigation ---------- */
function goLesson(k) {
  if (k < 0 || k >= LEVELS.length || running || !unlocked(k)) return;
  if (S.view === "lessons") persistEditor();
  S.current = k; S.curId = LEVELS[k].id; ui.hint = 0; ui.sol = false; ui.quiz = null; ui.order = null; ui.msay = ""; ui.mexpr = "i";
  save();
  if (S.view !== "lessons") setView("lessons");
  else { updateLayout(); updateRunUI(); renderPanel(); loadEditor(); }
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function updateLayout() {
  const v = S.view;
  worldsEl.hidden = v !== "worlds";
  mapEl.hidden = v !== "map";
  grid.hidden = v === "map" || v === "worlds";
  grid.classList.toggle("labview", v === "lab");
  grid.classList.toggle("termview", termFocus());
  panel.classList.toggle("side", v === "lab");
  grid.classList.toggle("quizmode", v === "lessons" && noEditor());
  questEl.hidden = v !== "lessons";
  requestAnimationFrame(measureWork);
}
function placeSymbols() { (termFocus() ? termCard : editorCard).appendChild(symbar); }
function setView(v, initial) {
  if (!initial && running && !(v === "lab" && ui.labFocus === "term") && !termFocus()) return;
  if (!initial && (S.view === "lessons" || S.view === "lab")) persistEditor();
  S.view = v;
  if (v === "lessons") S.mode = "lessons";
  if (v === "lab") S.mode = "free";
  ui.renaming = false; ui.confirmDel = false;
  save();
  updateLayout();
  $("tab-lessons").setAttribute("aria-selected", v === "lessons" || v === "map" || v === "worlds");
  $("tab-lab").setAttribute("aria-selected", v === "lab");
  placeSymbols();
  updateRunUI(); renderPanel();
  if (v === "lessons" || v === "lab") loadEditor();
  if (termFocus()) { scrollTerm(); if (!coarse && !initial) focusPrompt(); }
}
$("tab-lessons").onclick = () => setView("worlds");
$("tab-lab").onclick = () => setView("lab");
expandBtn.onclick = () => {
  if (S.view === "lab") {
    if (running) return;
    persistEditor();
    ui.labFocus = termFocus() ? "both" : "term";
    updateLayout(); updateRunUI(); placeSymbols();
    if (termFocus()) { scrollTerm(); if (!coarse) focusPrompt(); } else code.focus();
  } else { ui.labFocus = "term"; setView("lab"); }
};

/* ---------- Opening: the mascots chase a bug and fix it, then the access card ---------- */
const introEl = $("intro"), introCv = $("intro-cv"), introCard = $("intro-card"), introOut = $("intro-out"), introHello = $("intro-hello"), introSkip = $("intro-skip");
const wrapEl = document.querySelector(".wrap");
const STAGE_H = 100, GROUND = 90, HOP_ORDER = ["pip", "papera", "bit", "graffa", "cursy", "floppy"];
const IN = { open: false, on: false, raf: 0, t0: 0, last: 0, W: 300, s: 2, reduce: false, story: true, acct: false, phase: "anim", outKey: "", logo: false, card: false, poke: null, cheer: null, stars: [], floor: [] };
const introT = () => (performance.now() - IN.t0) / 1000;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (k) => Math.max(0, Math.min(1, k));
function seeded(n) { let s = (Math.imul(n + 1, 2654435761) >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* Sprites are drawn once per face and kept */
const SPR = {}, FEET = {};
function pxCanvas(F) {
  const cv = document.createElement("canvas"); cv.width = PX_W; cv.height = PX_H;
  const c = cv.getContext("2d");
  for (let i = 0; i < F.length; i++) if (F[i]) { c.fillStyle = F[i]; c.fillRect(i % PX_W, Math.floor(i / PX_W), 1, 1); }
  return cv;
}
/* b: blink for the mascots, leg frame for the bug */
function sprite(key, e, b) {
  const id = key + e + b;
  if (!SPR[id]) {
    let F;
    if (key === "bug") { F = pxCompose(BUG_M, e, false); const x0 = b ? 12 : 11; for (const x of [x0, x0 + 4, x0 + 8]) pxRect(F, x, 31, 1, 2, PX_K); }
    else F = pxCompose(MASCOTS[key], e, !!b);
    SPR[id] = pxCanvas(F);
    if (FEET[key] == null) { let r = 0; F.forEach((c, i) => { if (c) r = Math.max(r, Math.floor(i / PX_W)); }); FEET[key] = r + 1; }
  }
  return SPR[id];
}
function drawSprite(c, key, e, b, x, gy, flip) {
  const img = sprite(key, e, b ? 1 : 0), dx = Math.round(x) - 19, dy = Math.round(gy) - FEET[key];
  if (!flip) c.drawImage(img, dx, dy);
  else { c.save(); c.translate(dx + PX_W, dy); c.scale(-1, 1); c.drawImage(img, 0, 0); c.restore(); }
}
function drawGlyph(c, name, x, y, color, alpha = 1) {
  c.globalAlpha = Math.max(0, alpha); c.fillStyle = color;
  GLYPHS[name].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "#") c.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); });
  c.globalAlpha = 1;
}
function disc(c, x, y, r, color) {
  if (r <= 0) return;
  c.fillStyle = color;
  const R = Math.floor(r), X = Math.round(x), Y = Math.round(y);
  for (let j = -R; j <= R; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); c.fillRect(X - w, Y + j, w * 2 + 1, 1); }
}
function stroke(c, x0, y0, x1, y1, color) {
  c.fillStyle = color;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let k = 0; k <= n; k++) c.fillRect(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), 2, 2);
}
/* Final group photo: one row, or two rows on very narrow phones */
function lineup(W) {
  const P = {};
  if (W >= 236) { const sp = Math.min(46, (W - 18) / 6); CAST.forEach((k, i) => { P[k] = { x: W / 2 + (i - 2.5) * sp, y: GROUND, z: 1 }; }); }
  else {
    const sp = Math.min(52, (W - 40) / 4);
    ["cursy", "pip", "graffa", "papera"].forEach((k, i) => { P[k] = { x: W / 2 + [-1.5, -0.42, 0.42, 1.5][i] * sp, y: GROUND, z: 2 }; });
    ["bit", "floppy"].forEach((k, i) => { P[k] = { x: W / 2 + (i ? 1 : -1) * sp, y: GROUND - 13, z: 1 }; });
  }
  return P;
}
/* -1 = standing; otherwise how far into a hop (0..1) */
function hopOf(key, n, T) {
  if (IN.reduce) return -1;
  if (IN.cheer != null && T >= IN.cheer) return ((T - IN.cheer) * 2.4 + n * 0.13) % 1;
  if (IN.poke && IN.poke.key === key && T - IN.poke.t < 0.42) return (T - IN.poke.t) / 0.42;
  const per = 1.7, d = T - TL.lined;
  if (d < per) return -1;
  const m = Math.floor(d / per), ph = d - m * per;
  return ph < 0.42 && HOP_ORDER[m % 6] === key ? ph / 0.42 : -1;
}
function introLayout() {
  const main = introEl.querySelector(".intro-main");
  const avail = Math.max(200, Math.min(main.clientWidth || window.innerWidth - 32, 860) - 2);
  let s = Math.min(avail / 300, (window.innerHeight - (IN.acct ? 600 : 300)) / STAGE_H);
  s = Math.max(1.4, Math.min(2.6, s));
  const W = Math.max(150, Math.min(420, Math.floor(avail / s)));
  IN.s = s; IN.W = W;
  introCv.width = W; introCv.height = STAGE_H;
  introCv.style.width = Math.round(W * s) + "px"; introCv.style.height = Math.round(STAGE_H * s) + "px";
  const bd = backdrop(W, 7);
  /* no stars under the terminal text in the top left corner */
  IN.stars = bd.stars.filter((st) => !(st.x < 175 / s + 6 && st.y < 50 / s + 4));
  IN.floor = bd.floor;
}
/* The night sky and the arcade's coloured floor, the same for the opening and the scenes */
function backdrop(W, seed) {
  const r = seeded(seed);
  const stars = Array.from({ length: Math.round(W / 12) }, () => ({ x: Math.floor(r() * W), y: Math.floor(4 + r() * 46), p: r() * 6, big: r() < 0.14 }));
  const cols = ["#d59ae8", "#8fd19e", "#f2b56b", "#7ea3ee", "#6cc4d9", "#7f8aa3"], floor = [];
  for (const [y, start] of [[GROUND + 3, 6], [GROUND + 6, 14]]) {
    let x = start;
    while (x < W - 10) { const w = Math.min(2 + Math.floor(r() * 8), W - 8 - x); floor.push({ x, y, w, c: cols[Math.floor(r() * cols.length)] }); x += w + 2 + Math.floor(r() * 3); }
  }
  return { stars, floor };
}
function drawBackdrop(c, T, stars, floor, reduce) {
  for (const s of stars) {
    c.globalAlpha = reduce ? 0.5 : 0.2 + 0.6 * Math.abs(Math.sin(T * 1.3 + s.p));
    c.fillStyle = "#c9d2e3"; c.fillRect(s.x, s.y, 1, 1);
    if (s.big) { c.fillRect(s.x - 1, s.y, 3, 1); c.fillRect(s.x, s.y - 1, 1, 3); }
  }
  c.globalAlpha = 0.45;
  for (const f of floor) { c.fillStyle = f.c; c.fillRect(f.x, f.y, f.w, 1); }
  c.globalAlpha = 1;
}
const FIGHT_COLS = ["#5cc98a", "#b8c2d3", "#3a6fc4", "#8a7fe0", "#f5c542", "#3b5a9a"];
const SPARK_COLS = ["#f2c14e", "#6fd39a", "#7ea3ee", "#d59ae8", "#ff8a80", "#e6ebf5"];
const SPARK_GLYPHS = ["star", "{", "}", "#", "<", ">", "!"];
function drawStage(T) {
  const c = introCv.getContext("2d"), W = IN.W, G = GROUND, cx = Math.round(W * 0.58), R = 24, cy = G - 14;
  c.clearRect(0, 0, W, STAGE_H);
  drawBackdrop(c, T, IN.stars, IN.floor, IN.reduce);

  const acts = [], over = [], v = (cx + 14) / (TL.hit - TL.enter), L = lineup(W);
  const add = (key, x, y, e, flip, z, b) => acts.push({ key, x, y, e, flip, z, b });
  const scat = (i) => Math.max(20, Math.min(W - 20, cx + SCATTER[i]));
  CHASE.forEach((key, i) => {
    const sx = scat(i), st = TL.enter + i * TL.gap;
    if (T < TL.poof) {
      /* The chase: everyone runs after the bug, then dives into the fight */
      if (T < st) return;
      let x = -22 + (T - st) * v;
      if (T >= TL.hit && x >= cx - R / 2) return;
      if (T < TL.hit) x = Math.min(x, cx - 8);
      add(key, x, G - Math.round(Math.abs(Math.sin((T - st) * 17 + i)) * (key === "papera" ? 2 : 3)), "i", false, 10 - i);
    } else if (T < TL.land) {
      /* Out of the cloud, flying */
      const k = (T - TL.poof) / (TL.land - TL.poof);
      add(key, lerp(cx, sx, k), lerp(cy + 2, G, k) - Math.sin(Math.PI * k) * 24, "o", sx < cx, 5);
    } else if (T < TL.jump) {
      /* Dizzy, then they look at the bug, then cheer */
      const k = clamp01((T - TL.fix) / (TL.jump - TL.fix));
      add(key, sx, G - (T >= TL.fix ? Math.sin(Math.PI * k) * 6 : 0), T < TL.fix - 0.15 ? "o" : T < TL.fix ? "t" : "h", sx > cx, 5);
    } else {
      const p = L[key], s0 = TL.jump + i * 0.05, k = clamp01((T - s0) / (TL.lined - 0.25 - TL.jump));
      if (k < 1) add(key, lerp(sx, p.x, k), lerp(G, p.y, k) - Math.sin(Math.PI * k) * 16, "h", p.x < sx, p.z);
      else {
        /* Idle: a gentle bob, a blink now and then, one hop at a time */
        const n = CAST.indexOf(key);
        let lift = IN.reduce ? 0 : Math.floor(T * 2.2 + n * 0.5) % 2, e = "i", blink = !IN.reduce && (T + n * 0.73) % 3.4 < 0.13;
        const h = hopOf(key, n, T);
        if (h >= 0) { lift = Math.sin(Math.PI * h) * 7; e = "h"; blink = false; }
        add(key, p.x, p.y - lift, e, false, p.z, blink);
      }
    }
  });
  /* The bug runs, stops, turns around: "!" */
  if (T >= TL.bug0 && T < TL.hit) {
    const k = clamp01((T - TL.bug0) / (TL.bug1 - TL.bug0)), x = lerp(-14, cx + 8, 1 - (1 - k) * (1 - k)), turned = T >= TL.turn;
    add("bug", x, G, turned ? "o" : "i", turned, 20, k < 1 ? Math.floor(T * 16) % 2 : 0);
    if (turned && Math.floor(T * 8) % 2 === 0) over.push(() => drawGlyph(c, "!", x - 1, G - 23, "#f2c14e"));
  }
  /* After the fight the bug lies on its back, legs wiggling */
  if (T >= TL.poof && T < TL.fix) {
    acts.push({ key: "bugUp", x: cx, z: 4 });
    if (T >= TL.poof + 0.15) over.push(() => { for (let q = 0; q < 3; q++) { const a = T * 7 + q * 2.09; drawGlyph(c, "star", cx - 2 + Math.cos(a) * 8, G - 19 + Math.sin(a) * 2.5, q ? "#f2c14e" : "#ffffff"); } });
  }
  /* The fight: a dust cloud, someone peeking out, flying symbols */
  if (T >= TL.hit && T < TL.poof) {
    const RR = R * clamp01((T - TL.hit) / 0.15), r = seeded(Math.floor(T * 14));
    const reached = CHASE.filter((key, i) => -22 + (T - (TL.enter + i * TL.gap)) * v >= cx - R / 2).concat(["bug"]);
    const rp = seeded(Math.floor(T * 7.5) + 99);
    if (rp() < 0.75) { const who = reached[Math.floor(rp() * reached.length)], side = rp() < 0.5 ? -1 : 1; acts.push({ key: who, x: cx + side * (RR - 2), y: G - Math.round(rp() * 8), e: rp() < 0.5 ? "o" : "h", flip: side < 0, z: 30, b: 0 }); }
    acts.push({ key: "cloud", z: 40, draw: () => {
      for (let q = 0; q < 4; q++) {
        const a = r() * Math.PI * 2, len = RR * 1.05 + 5 + r() * 7, col = FIGHT_COLS[Math.floor(r() * FIGHT_COLS.length)];
        const ex = cx + Math.cos(a) * len, ey = Math.min(G - 2, cy + Math.sin(a) * len * 0.7);
        stroke(c, cx + Math.cos(a) * RR * 0.6, cy + Math.sin(a) * RR * 0.42, ex, ey, PX_K);
        stroke(c, cx + Math.cos(a) * RR * 0.6 - 0.5, cy + Math.sin(a) * RR * 0.42 - 0.5, ex - 0.5, ey - 0.5, col);
        disc(c, ex, ey, 2, "#ffffff");
      }
      const P = [[0, 0, 0.62], [-0.55, 0.12, 0.46], [0.55, 0.12, 0.46], [-0.3, -0.42, 0.44], [0.32, -0.4, 0.44], [0, 0.3, 0.42], [-0.78, -0.1, 0.3], [0.78, -0.12, 0.3]];
      const pts = P.map(([dx, dy, rr]) => [cx + dx * RR + (r() - 0.5) * 3, cy + dy * RR * 0.8 + (r() - 0.5) * 3, rr * RR]);
      pts.forEach(([x, y, rr]) => disc(c, x, y, rr + 1, "#5f6c88"));
      pts.forEach(([x, y, rr]) => disc(c, x, y + 1, rr, "#b8c2d3"));
      pts.forEach(([x, y, rr]) => disc(c, x, y - 0.5, rr - 1.2, "#eef2f8"));
    } });
  }
  if (T >= TL.hit && T < TL.poof + 0.6) {
    const s1 = Math.floor(Math.min(T, TL.poof - 0.05) * 16);
    for (let sl = Math.ceil(TL.hit * 16); sl <= s1; sl++) {
      const dt = T - sl / 16; if (dt > 0.6) continue;
      const r = seeded(sl * 31 + 5), a = -Math.PI * (0.1 + r() * 0.8), sp = 45 + r() * 40;
      const g = SPARK_GLYPHS[Math.floor(r() * SPARK_GLYPHS.length)], col = SPARK_COLS[Math.floor(r() * SPARK_COLS.length)];
      const x = cx + Math.cos(a) * (R * 0.6 + sp * dt), y = cy + Math.sin(a) * (R * 0.5 + sp * dt) + 90 * dt * dt;
      over.push(() => drawGlyph(c, g, x - 2, y - 2, col, 1 - dt / 0.6));
    }
  }
  /* Poof: the cloud breaks up */
  if (T >= TL.poof && T < TL.poof + 0.4) {
    const k = (T - TL.poof) / 0.4, r = seeded(42);
    for (let q = 0; q < 12; q++) {
      const a = (q / 12) * Math.PI * 2 + (r() - 0.5) * 0.6, d = R * (0.3 + r() * 0.4) + k * (18 + r() * 22), size = (3 + r() * 5) * (1 - k);
      acts.push({ key: "puff", z: 3, draw: () => { disc(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6, size + 1, "#8792ab"); disc(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6 - 0.5, size, "#e3e8f1"); } });
    }
  }
  /* Fixed: a green check and sparkles */
  if (T >= TL.fix && T < TL.fix + 0.8) {
    const k = (T - TL.fix) / 0.8;
    over.push(() => {
      drawGlyph(c, "check", cx - 4, G - 16 - k * 12, "#6fd39a", 1 - k * k);
      for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2 + 0.3, d = 6 + k * 22; drawGlyph(c, "star", cx - 2 + Math.cos(a) * d, G - 14 + Math.sin(a) * d * 0.7, q % 2 ? "#f2c14e" : "#6fd39a", 1 - k); }
    });
  }
  acts.sort((a, b) => a.z - b.z);
  for (const a of acts) {
    if (a.draw) a.draw();
    else if (a.key === "bugUp") { const img = sprite("bug", "o", Math.floor(T * 10) % 2); c.save(); c.translate(Math.round(a.x) - 19, G + 20); c.scale(1, -1); c.drawImage(img, 0, 0); c.restore(); }
    else drawSprite(c, a.key, a.e, a.b, a.x, a.y, a.flip);
  }
  over.forEach((f) => f());
}
function introCues(T) {
  const cmd = "python3 arcode.py", n = Math.max(0, Math.min(cmd.length, Math.floor((T - 0.05) / 0.03)));
  const l2 = !IN.story ? "introReady" : T >= TL.fix ? "introFixed" : T >= 0.8 ? "introBug" : "";
  const key = n + l2 + S.lang;
  if (key !== IN.outKey) {
    IN.outKey = key;
    introOut.innerHTML = `<span class="pr">$</span> ${escHtml(cmd.slice(0, n))}${n < cmd.length ? '<span class="cur2"></span>' : ""}${l2 ? `\n<span class="${l2 === "introBug" ? "warn" : "ok"}">${escHtml(t(l2))}</span>` : ""}`;
  }
  if (T >= TL.logo && !IN.logo) { IN.logo = true; introEl.classList.add("show-logo"); }
  if (T >= TL.card && !IN.card) { IN.card = true; showIntroCard(); }
}
function introFrame(now) {
  if (!IN.on) return;
  IN.raf = requestAnimationFrame(introFrame);
  const T = (now - IN.t0) / 1000;
  if (T > TL.lined + 0.3 && now - IN.last < 32) return; /* idle: about 30 frames a second is plenty */
  IN.last = now;
  drawStage(T); introCues(T);
}
function markIntroLang() { introEl.querySelectorAll("[data-il]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.il === S.lang)); }
function showIntroCard() {
  IN.phase = "idle";
  introSkip.hidden = true;
  if (ACC.current) {
    /* Already logged in: a quick hello and into the app */
    introHello.textContent = t("welcomeBack", ACC.current); introHello.hidden = false;
    setTimeout(closeIntro, IN.reduce ? 900 : 1500);
    return;
  }
  ui.acct = { mode: "welcome", intro: true, err: "", msg: "", user: "", code: "", busy: false };
  introCard.hidden = false;
  renderAccount();
  if (!coarse) { const f = $("a-user"); if (f) f.focus({ preventScroll: true }); }
}
/* Shown every time the app opens. Logged in: the scene, then straight in. Not logged in: the scene, then the access card. */
function startIntro() {
  const motion = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const story = motion && S.intro !== false;
  if (!story && ACC.current) return;
  Object.assign(IN, { open: true, acct: !ACC.current, reduce: !motion, story, phase: story ? "anim" : "idle", outKey: "", logo: false, card: false, poke: null, cheer: null });
  introEl.hidden = false; introEl.classList.remove("leaving", "show-logo");
  introCard.hidden = true; introHello.hidden = true; introSkip.hidden = !story;
  document.body.classList.add("intro-open"); wrapEl.inert = true;
  markIntroLang();
  introLayout();
  IN.t0 = performance.now() - (story ? 0 : (TL.card + 0.01) * 1000);
  if (motion) { IN.on = true; IN.raf = requestAnimationFrame(introFrame); }
  else { IN.on = false; drawStage(introT()); introCues(introT()); }
}
function skipIntro() {
  if (!IN.open) return;
  if (ACC.current && introCard.hidden) { closeIntro(); return; }
  if (IN.phase !== "anim") return;
  IN.t0 = performance.now() - TL.card * 1000 - 20;
  introCues(introT());
}
function closeIntro() {
  if (!IN.open) return;
  IN.open = false; IN.on = false; cancelAnimationFrame(IN.raf);
  maybeAskProject();
  document.body.classList.remove("intro-open"); wrapEl.inert = false;
  introEl.classList.add("leaving");
  setTimeout(() => {
    if (IN.open) return;
    introEl.hidden = true; introEl.classList.remove("leaving", "show-logo");
    introCard.innerHTML = ""; introCard.hidden = true; introHello.hidden = true;
  }, IN.reduce ? 0 : 320);
  requestAnimationFrame(measureWork);
}
/* Logged in from the welcome card: everyone cheers, then into the app */
function introDone(u) {
  introCard.hidden = true;
  introHello.textContent = t("welcomeBack", u); introHello.hidden = false;
  IN.cheer = introT();
  if (S.sound) { sfxUnlock(); SFX.pass(); }
  setTimeout(closeIntro, IN.reduce ? 700 : 1300);
}
/* Tap a mascot on the welcome screen and it hops */
function pokeMascot(e) {
  const r = introCv.getBoundingClientRect(), x = (e.clientX - r.left) / IN.s, y = (e.clientY - r.top) / IN.s, L = lineup(IN.W);
  let best = null, bd = 1e9;
  for (const k of CAST) { const p = L[k], d = Math.abs(p.x - x) + Math.abs(p.y - 15 - y) * 0.6; if (d < bd) { bd = d; best = k; } }
  if (best && bd < 40) { IN.poke = { key: best, t: introT() }; if (S.sound) { sfxUnlock(); SFX.star(CAST.indexOf(best)); } }
}
introSkip.onclick = (e) => { e.stopPropagation(); skipIntro(); };
introEl.addEventListener("click", (e) => {
  if (!IN.open || e.target.closest(".intro-card, .intro-top")) return;
  if (IN.phase === "anim" || (ACC.current && introCard.hidden)) { skipIntro(); return; }
  if (e.target.closest(".intro-stage") && IN.on) pokeMascot(e);
});
document.addEventListener("keydown", (e) => {
  if (!IN.open) return;
  if (IN.phase === "anim" && ["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); skipIntro(); }
  else if (e.key === "Escape" && ACC.current && introCard.hidden) closeIntro();
});
introEl.querySelectorAll("[data-il]").forEach((b) => {
  b.onclick = () => {
    const typed = $("a-user") ? $("a-user").value : "";
    setLang(b.dataset.il); markIntroLang(); IN.outKey = "";
    if (!introCard.hidden && ui.acct && ui.acct.intro) { ui.acct.user = typed; ui.acct.err = ""; renderAccount(); }
    if (!introHello.hidden && ACC.current) introHello.textContent = t("welcomeBack", ACC.current);
    if (!IN.on) introCues(introT());
  };
});
window.addEventListener("resize", () => { if (!IN.open) return; introLayout(); if (!IN.on) drawStage(introT()); });

/* ---------- A world's scene: the first time in the SQL world, Nocciola keeps what Python forgets ---------- */
/* Three moments of about three seconds. Pip plays and scores 120; at game over the digits fall and fade. Nocciola runs
   in with her bag and catches them before they vanish. Next game Pip is back to 0 and sad: she opens the bag and the
   120 flies back to its place. Then her line and a button. Seen once (S.scenes), again with the Lab's "scena sql". */
const sceneEl = $("scene"), sceneCv = $("scene-cv"), sceneSay = $("scene-say"), sceneGo = $("scene-go"), sceneSkip = $("scene-skip");
const SC = { open: false, on: false, id: null, raf: 0, t0: 0, last: 0, W: 300, s: 2, reduce: false, stars: [], floor: [], ended: false, sfx: {} };
const SC_TL = { count0: 0.4, count1: 2.0, over: 2.25, fall0: 2.9, fallGap: 0.3, fallDur: 1.75, nocIn: 2.6, nocAt: 3.8, open: 3.95,
  tie: 5.55, pat: 5.75, restart: 6.5, sad: 6.8, give: 7.4, giveGap: 0.24, giveDur: 0.6, joy: 8.6, say: 9.5 };
const SC_SCORE = "120", SC_ROW = 30;
/* The props, drawn like the mascots: the arcade cabinet, Nocciola's bag closed and open */
const SC_PROPS = {
  cab: () => pxProp((l) => { const P = "#5b4fb0"; pxRect(l, 11, 3, 16, 30, P); pxRect(l, 9, 19, 20, 4, P); },
    (l) => { pxRect(l, 12, 4, 14, 3, "#f2c14e"); pxRect(l, 13, 9, 12, 8, "#0e1628"); pxRect(l, 11, 25, 16, 1, "#7a6ee0");
      pxRect(l, 14, 17, 1, 2, PX_K); pxRect(l, 13, 15, 3, 2, "#e5534b"); pxRect(l, 20, 20, 2, 1, "#6fd39a"); pxRect(l, 24, 20, 2, 1, "#7ea3ee");
      pxRect(l, 18, 27, 2, 3, PX_K); }),
  bag: () => pxProp((l) => { const T = "#c9a26b"; pxEll(l, 19, 21, 14, 11.4, T); pxRect(l, 16, 6, 6, 5, T); pxEll(l, 19, 4.5, 5.2, 2.4, T); },
    (l) => { pxRect(l, 16, 8, 6, 1, "#8b5a2b"); scNut(l); }),
  bagOpen: () => pxProp((l) => { const T = "#c9a26b"; pxEll(l, 19, 21, 14, 11.4, T); pxRect(l, 11, 7, 16, 5, T); },
    (l) => { pxEll(l, 19, 8.5, 7, 1.8, "#3b2614"); scNut(l); })
};
/* the hazelnut sewn on the bag: it's hers */
function scNut(l) { pxEll(l, 19, 24, 3.2, 3.4, "#8b5a2b"); pxRect(l, 16, 20, 7, 2, "#5e3b1c"); pxPut(l, 19, 19, "#5e3b1c"); pxPut(l, 18, 23, "#b07a42"); }
const SC_IMG = {};
function scProp(key) {
  if (!SC_IMG[key]) { const F = SC_PROPS[key](); let r = 0; F.forEach((c, i) => { if (c) r = Math.max(r, Math.floor(i / PX_W)); }); SC_IMG[key] = { cv: pxCanvas(F), feet: r + 1 }; }
  return SC_IMG[key];
}
function drawProp(c, key, x, gy) { const p = scProp(key); c.drawImage(p.cv, Math.round(x) - 19, Math.round(gy) - p.feet); }
/* Text in the pixel font, k pixels per dot, with a dark edge so it reads on the sky */
function textW(str, k) { let w = 0; for (const ch of str) w += ((FONT5[ch] || FONT5[" "])[0].length + 1) * k; return Math.max(0, w - k); }
function drawText(c, str, x, y, color, k = 1, alpha = 1) {
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  for (const pass of [0, 1]) {
    let px = Math.round(x);
    for (const ch of str) {
      const g = FONT5[ch] || FONT5[" "];
      g.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "#") {
        if (pass) { c.fillStyle = color; c.fillRect(px + i * k, Math.round(y) + j * k, k, k); }
        else { c.fillStyle = PX_K; c.fillRect(px + i * k - 1, Math.round(y) + j * k - 1, k + 2, k + 2); }
      } });
      px += (g[0].length + 1) * k;
    }
  }
  c.globalAlpha = 1;
}
/* Where everyone stands: Pip at the cabinet, the bag where the digits fall, Nocciola beside it */
function scenePlaces(W) {
  const xc = Math.round(W / 2 + 50), xp = xc - 30, xb = xp - 38, xn = xb - 24, x0 = xp - Math.round(textW(SC_SCORE, 2) / 2);
  return { xc, xp, xb, xn, x0, mouth: GROUND - scProp("bagOpen").feet + 8 };
}
/* A sound once per moment */
function scSound(key, f) { if (SC.sfx[key]) return; SC.sfx[key] = true; if (S.sound) { sfxUnlock(); f(); } }
function drawScene(T) {
  const c = sceneCv.getContext("2d"), W = SC.W, G = GROUND, L = SC_TL, P = scenePlaces(W), gold = "#f2c14e";
  c.clearRect(0, 0, W, STAGE_H);
  drawBackdrop(c, T, SC.stars, SC.floor, SC.reduce);
  const over = T >= L.over && T < L.restart, k = (a, b) => clamp01((T - a) / (b - a));
  /* the cabinet, and on its screen a little game that stops at game over */
  drawProp(c, "cab", P.xc, G);
  const sx = P.xc - 19 + 13, sy = G - scProp("cab").feet + 9;
  if (!over) {
    c.fillStyle = "#1e3a5f"; c.fillRect(sx, sy, 12, 8);
    c.fillStyle = "#6fd39a"; c.fillRect(sx + 1 + (Math.floor(T * 6) % 9), sy + 6, 2, 1);
    if (Math.floor(T * 3) % 2) { c.fillStyle = "#ff8a80"; c.fillRect(sx + 2 + ((Math.floor(T * 1.5) * 5) % 8), sy + 1, 1, 1); }
  } else {
    c.fillStyle = "#3a1020"; c.fillRect(sx, sy, 12, 8);
    if (Math.floor(T * 4) % 2) { c.fillStyle = "#ff8a80"; for (let q = 0; q < 3; q++) { c.fillRect(sx + 4 + q, sy + 2 + q, 1, 1); c.fillRect(sx + 6 - q, sy + 2 + q, 1, 1); } }
  }
  /* the score over Pip's head: it counts up, it falls at game over, it comes back from the bag */
  const home = (i) => P.x0 + i * 8, lands = (i) => L.fall0 + i * L.fallGap + L.fallDur, back = (i) => L.give + i * L.giveGap + L.giveDur;
  if (T >= L.count0 && T < L.count1) { const v = String(Math.round(120 * (1 - (1 - k(L.count0, L.count1)) ** 2))); drawText(c, v, P.xp - textW(v, 2) / 2, SC_ROW, gold, 2); }
  for (let i = 0; i < 3; i++) {
    const ch = SC_SCORE[i], tf = L.fall0 + i * L.fallGap, tg = L.give + i * L.giveGap;
    if (T >= L.count1 && T < tf) drawText(c, ch, home(i), SC_ROW, gold, 2);
    else if (T >= tf && T < lands(i)) {
      /* falling like a leaf, fading on the way */
      const u = (T - tf) / L.fallDur, ex = P.xb - 3 + (i - 1) * 3;
      drawText(c, ch, lerp(home(i), ex, u) + Math.sin(u * 7 + i * 1.7) * 5 * (1 - u), lerp(SC_ROW, P.mouth - 7, u * u * 0.5 + u * 0.5), gold, 2, 1 - 0.65 * u);
    } else if (T >= tg && T < back(i)) {
      /* out of the bag, back home in an arc */
      const u = (T - tg) / L.giveDur, e = 1 - (1 - u) * (1 - u);
      drawText(c, ch, lerp(P.xb - 3, home(i), e), lerp(P.mouth - 7, SC_ROW, e) - Math.sin(Math.PI * u) * 14, gold, 2, lerp(0.45, 1, u));
    } else if (T >= back(i)) drawText(c, ch, home(i), SC_ROW, gold, 2);
  }
  /* the new game starts from 0, until the 120 comes back */
  if (T >= L.restart && T < L.give + 0.25) drawText(c, "0", P.xp - 3, SC_ROW, "#c9d2e3", 2, 0.6 * (1 - k(L.give, L.give + 0.25)));
  if (T >= L.over && T < L.over + 1.5 && Math.floor((T - L.over) * 4) % 2 === 0) {
    const w = textW("GAME OVER", 1); drawText(c, "GAME OVER", (P.xp + P.xc) / 2 - w / 2, SC_ROW + 13, "#ff8a80", 1);
  }
  if (T >= L.over && T < L.over + 0.1) scSound("over", () => { tone(330, 0, 0.18, 0.05, "square"); tone(247, 0.16, 0.32, 0.05, "square"); });
  /* Pip: plays, is shocked, sad; plays again, sad and puzzled; then happy, and hops */
  const hop = (t0, n) => (T >= t0 && T < t0 + n * 0.4 ? Math.sin(Math.PI * (((T - t0) / 0.4) % 1)) * 7 : 0);
  let pe = "i", plift = 0;
  const blink = (n) => (T + n * 0.73) % 3.4 < 0.13;
  if (T < L.over || (T >= L.restart && T < L.sad)) plift = Math.floor(T * 8) % 2;
  else if (T < L.over + 0.8) pe = "o";
  else if (T < L.restart) pe = "s";
  if (T >= L.sad && T < back(2)) pe = "s";
  if (T >= back(2)) { pe = "h"; plift = hop(L.joy, 2); }
  if (T >= L.say + 1.2) { pe = "i"; plift = Math.floor(T * 2.2) % 2; }
  drawSprite(c, "pip", pe, pe === "i" && blink(0), P.xp, G - plift, false);
  if (T >= L.sad && T < back(0)) drawText(c, "?", P.xp + 12, G - 46 + Math.round(Math.sin(T * 5)), "#e6ebf5", 2);
  /* Nocciola: runs in pushing her bag, catches the digits, ties the bag; opens it again for Pip */
  if (T >= L.nocIn) {
    const run = T < L.nocAt, u = k(L.nocIn, L.nocAt), nx = lerp(-36, P.xn, u);
    const bob = run ? Math.round(Math.abs(Math.sin((T - L.nocIn) * 17)) * 3) : 0;
    let ne = "i", nlift = bob;
    for (let i = 0; i < 3; i++) if (T >= lands(i) && T < lands(i) + 0.35) ne = "h";
    if (T >= L.pat && T < L.pat + 0.6) { ne = "h"; nlift = hop(L.pat, 1); }
    if (T >= L.give - 0.15 && T < back(2)) ne = "h";
    if (T >= back(2) && T < L.say + 1.2) { ne = "h"; nlift = hop(L.joy, 2); }
    if (T >= L.say + 1.2) nlift = Math.floor(T * 2.2 + 0.5) % 2;
    const bx = run ? nx + 24 : P.xb, by = G - (run ? bob : 0);
    const open = (T >= L.open && T < L.tie) || (T >= L.give && T < back(2) + 0.1);
    let dip = 0;
    for (let i = 0; i < 3; i++) if (T >= lands(i) && T < lands(i) + 0.12) dip = 1;
    drawSprite(c, "nocciola", ne, ne === "i" && blink(2), nx, G - nlift, false);
    drawProp(c, open ? "bagOpen" : "bag", bx, by + dip);
    /* a puff and a star where each digit drops in */
    for (let i = 0; i < 3; i++) {
      const d = T - lands(i);
      if (d >= 0 && d < 0.35) {
        scSound("c" + i, () => SFX.star(i));
        disc(c, P.xb, P.mouth - 1, 3 * (1 - d / 0.35) + 1, "#e3e8f1");
        drawGlyph(c, "star", P.xb - 2 + (i - 1) * 4, P.mouth - 12 - d * 16, gold, 1 - d / 0.35);
      }
    }
    /* the pat on the closed bag */
    if (T >= L.pat && T < L.pat + 0.6) drawGlyph(c, "star", P.xb + 6, G - 34 - (T - L.pat) * 14, gold, 1 - (T - L.pat) / 0.6);
  }
  /* the 120 is back: sparkles all round, then it twinkles now and then */
  if (T >= back(2)) {
    scSound("back", () => SFX.pass());
    const d = T - back(2);
    if (d < 0.8) for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2, r = 8 + d * 22; drawGlyph(c, "star", P.xp - 2 + Math.cos(a) * r, SC_ROW + 3 + Math.sin(a) * r * 0.6, q % 2 ? gold : "#6fd39a", 1 - d / 0.8); }
    else if ((T % 2.6) < 0.3) drawGlyph(c, "star", P.x0 + 23, SC_ROW - 4, "#ffffff", 1 - (T % 2.6) / 0.3);
  }
}
function sceneLayout() {
  const main = sceneEl.querySelector(".intro-main");
  const avail = Math.max(200, Math.min(main.clientWidth || window.innerWidth - 32, 860) - 2);
  /* the scene fits in a narrower stage than the opening: on a phone its pixels come out bigger */
  let s = Math.min(avail / 220, (window.innerHeight - 280) / STAGE_H);
  s = Math.max(1.4, Math.min(2.6, s));
  const W = Math.max(150, Math.min(420, Math.floor(avail / s)));
  SC.s = s; SC.W = W;
  sceneCv.width = W; sceneCv.height = STAGE_H;
  sceneCv.style.width = Math.round(W * s) + "px"; sceneCv.style.height = Math.round(STAGE_H * s) + "px";
  const bd = backdrop(W, 11);
  SC.stars = bd.stars; SC.floor = bd.floor;
}
const sceneT = () => (performance.now() - SC.t0) / 1000;
function sceneFrame(now) {
  if (!SC.on) return;
  SC.raf = requestAnimationFrame(sceneFrame);
  const T = (now - SC.t0) / 1000;
  if (T > SC_TL.say + 1.5 && now - SC.last < 32) return; /* idle: about 30 frames a second is plenty */
  SC.last = now;
  drawScene(T);
  if (T >= SC_TL.say && !SC.ended) endScene();
}
/* The scene's end: Nocciola's line and the button that goes on */
function endScene() {
  SC.ended = true;
  /* Salta goes, but keeps its place: nothing moves */
  sceneSkip.style.visibility = "hidden";
  sceneSay.classList.add("on");
  sceneGo.classList.add("on"); sceneGo.focus({ preventScroll: true });
}
/* The first time in a world with a scene (not with the opening animation turned off, nor with less motion); the Lab's
   command plays it anyway, still if motion is reduced */
function playScene(id, force) {
  if (!SCENES[id] || SC.open) return false;
  const motion = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!force && (!motion || S.intro === false)) return false;
  const L = LANGS.find((x) => x.id === id);
  Object.assign(SC, { open: true, id, ended: false, sfx: {}, last: 0, reduce: !motion });
  $("scene-tag").textContent = t("worldNum", LANGS.indexOf(L) + 1) + " · " + L[S.lang].name;
  sceneCv.setAttribute("aria-label", t("sceneAria"));
  sceneSay.textContent = t("sceneSay"); sceneSay.classList.remove("on");
  sceneGo.textContent = t("sceneGo"); sceneGo.classList.remove("on");
  sceneSkip.textContent = t("introSkip"); sceneSkip.style.visibility = "";
  sceneEl.hidden = false; sceneEl.classList.remove("leaving");
  document.body.classList.add("intro-open"); wrapEl.inert = true;
  sceneLayout();
  cancelAnimationFrame(SC.raf);
  if (motion) {
    SC.on = true; SC.t0 = performance.now();
    SC.raf = requestAnimationFrame(sceneFrame);
    sceneSkip.focus({ preventScroll: true });
  } else {
    /* less motion: the last picture, still */
    SC.on = false; SC.t0 = performance.now() - (SC_TL.say + 2) * 1000;
    drawScene(sceneT()); endScene();
  }
  return true;
}
function closeScene() {
  if (!SC.open) return;
  SC.open = false; SC.on = false; cancelAnimationFrame(SC.raf);
  S.scenes[SC.id] = true; save();
  document.body.classList.remove("intro-open"); wrapEl.inert = false;
  sceneEl.classList.add("leaving");
  setTimeout(() => { if (SC.open) return; sceneEl.hidden = true; sceneEl.classList.remove("leaving"); }, SC.reduce ? 0 : 320);
  const go = $("map-go");
  if (go && S.view === "map") go.focus({ preventScroll: true });
}
sceneSkip.onclick = closeScene;
sceneGo.onclick = closeScene;
document.addEventListener("keydown", (e) => { if (SC.open && e.key === "Escape") { e.preventDefault(); closeScene(); } });
window.addEventListener("resize", () => { if (!SC.open) return; sceneLayout(); if (!SC.on) drawScene(sceneT()); });

/* ---------- Boot ---------- */
const APP_VERSION = "__APP_VERSION__", APP_BUILT = "__APP_BUILT__";
const IS_APP = !!document.querySelector('link[rel="manifest"]');
/* "Update now" reloads the page by itself: that's not a new opening, so no opening scene, just a word on how it went */
const UPD_KEY = "arcode-updating-from";
let updFrom = null;
try { updFrom = sessionStorage.getItem(UPD_KEY); sessionStorage.removeItem(UPD_KEY); } catch (e) {}
applyTheme();
applyFont();
setView(S.view, true);
if (S.view === "map" || S.view === "worlds") loadEditor();
applyStatic();
measureWork();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureWork);
if (!updFrom) startIntro();
if (!IN.open) maybeAskProject();
termWrite(t("loadingFull") + "\n", "dim");
/* ---------- Updates ---------- */
/* The installable app asks its own site; the preview on Claude can only compare with the site and reload */
const SITE_URL = "https://blfrlrnz.github.io/Coding_gym/";
const upd = { st: "idle", j: null, at: 0 };
if (IS_APP && "serviceWorker" in navigator) {
  try { navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => r.update()).catch(() => {}); } catch (e) {}
}
const builtAt = (s) => { const d = new Date(s); return isNaN(d) ? 0 : +d; };
/* newer means built later; two different builds with no dates count as newer */
const isNewer = (j) => j.version !== APP_VERSION && (!builtAt(j.built) || !builtAt(APP_BUILT) || builtAt(j.built) > builtAt(APP_BUILT));
async function fetchLatest() {
  const r = await fetch((IS_APP ? "version.json" : SITE_URL + "version.json") + "?t=" + Date.now(), { cache: "no-store" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  if (!j || !j.version) throw new Error("no version");
  return j;
}
const settingsOpen = () => !setEl.hidden;
function checkUpdate() {
  if (!IS_APP || !navigator.onLine || upd.st === "working") return;
  if (upd.st === "new") { if (!document.querySelector(".update-bar") && !settingsOpen()) updateBar("new"); return; }
  fetchLatest().then((j) => { if (isNewer(j)) { Object.assign(upd, { st: "new", j, at: Date.now() }); if (settingsOpen()) renderSettings(); else updateBar("new"); } }).catch(() => {});
}
async function checkUpdateNow() {
  if (upd.st === "checking" || upd.st === "working") return;
  if (!navigator.onLine) { upd.st = "offline"; renderSettings(); return; }
  upd.st = "checking"; renderSettings();
  try {
    const j = await fetchLatest();
    Object.assign(upd, { st: isNewer(j) ? "new" : "latest", j, at: Date.now() });
    if (upd.st === "new" && IS_APP && !settingsOpen()) updateBar("new");
  } catch (e) { upd.st = !IS_APP ? "preview" : navigator.onLine ? "fail" : "offline"; }
  if (settingsOpen()) renderSettings();
}
/* Update now: the new service worker first, then no old copy left in the offline cache, then a fresh page */
async function applyUpdate() {
  if (upd.st === "working") return;
  persistEditor(); save();
  if (!IS_APP) { location.reload(); return; }
  upd.st = "working";
  if (settingsOpen()) renderSettings(); else updateBar("working");
  try { sessionStorage.setItem(UPD_KEY, APP_VERSION); } catch (e) {}
  try {
    const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) {
      await reg.update();
      const w = reg.installing || reg.waiting;
      if (w && w.state !== "activated") await new Promise((res) => {
        const tm = setTimeout(res, 5000);
        w.addEventListener("statechange", () => { if (w.state === "activated" || w.state === "redundant") { clearTimeout(tm); res(); } });
      });
    }
  } catch (e) {}
  try { if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.filter((k) => /^(arcode|palestra)-app/.test(k)).map((k) => caches.delete(k))); } } catch (e) {}
  try { await Promise.all(["./", "index.html"].map((u) => fetch(u, { cache: "reload", credentials: "same-origin" }))); } catch (e) {}
  location.reload();
}
/* The strip at the bottom: a new version, the update running, how the update went */
function updateBar(kind) {
  let bar = document.querySelector(".update-bar");
  if (!bar) { bar = document.createElement("div"); bar.className = "update-bar"; bar.setAttribute("role", "status"); document.body.appendChild(bar); }
  clearTimeout(updateBar.timer);
  const msg = kind === "new" ? t("updateReady") : kind === "working" ? t("updWorking") : kind === "done" ? t("updDone", fmtDate(APP_BUILT)) : t("updStuck");
  const btn = kind === "new" ? `<button class="btn primary tiny" id="do-update">${t("updateNow")}</button>` : kind === "working" ? "" : `<button class="btn tiny" id="upd-ok">${t("close")}</button>`;
  bar.innerHTML = `<span>${escHtml(msg)}</span>${btn}`;
  const go = $("do-update"); if (go) go.onclick = applyUpdate;
  const okb = $("upd-ok"); if (okb) okb.onclick = () => bar.remove();
  if (kind === "done") updateBar.timer = setTimeout(() => bar.remove(), 7000);
}
if (updFrom) setTimeout(() => updateBar(updFrom !== APP_VERSION ? "done" : "stuck"), 400);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(); });
window.addEventListener("online", checkUpdate);
setTimeout(checkUpdate, 4000);
setInterval(checkUpdate, 15 * 60 * 1000);
(async () => {
  let ok = false;
  for (const url of PYODIDE_URLS) { workerURL = url; ok = await startWorker(url); if (ok) break; }
  if (ok) { engine = "pyodide"; pyStatus = "full"; await putDbFiles(true); }
  else {
    ok = await loadSkulpt();
    if (ok) { engine = "skulpt"; pyStatus = "basic"; skipFull = true; termWrite(t("fallback") + "\n", "dim"); }
    else pyStatus = "fail";
  }
  pyReady = ok;
  applyStatic(); renderPanel();
  /* on a level without the editor the greeting doesn't send to an editor that isn't there */
  const readOnly = S.view === "lessons" && S.mode === "lessons" && noEditor();
  if (ok) { termWrite((engine === "pyodide" ? t(readOnly ? "readyFullRead" : "readyFull", pyVersion) : t(readOnly ? "readyBasicRead" : "readyBasic")) + "\n", "dim"); showPrompt(); }
  else termWrite(t("loadFail") + "\n", "err");
})();
