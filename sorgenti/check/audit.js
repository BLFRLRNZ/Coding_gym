/* Static checks on the course, one per learning problem:
   P1 nothing is used before the lesson that teaches it;
   P2 everything a lesson teaches is used in a later exercise;
   P3 no exercise is solved by copying lines of its own example;
   P4 hints never contain lines of the solution;
   P5 first explain, then practise, then predict: a quiz teaches nothing new, and everything in its questions
      was explained by an earlier level and already written by the learner in an earlier exercise
      (plain arithmetic and comparison signs only need the explanation);
   P6 what a level teaches is explained, not only shown: every named tool it teaches appears in the words
      of the explanation, or the example line that uses it carries a comment;
   P7 a level that tries the program again with other values (hidden tests) says so in its task.
   Besides the bits of syntax, a few patterns count as things to teach: comparing text, copying a
   variable into another, the best-so-far in a loop, asking again with while True and try. */

/* Removes string contents and comments, keeping the expressions inside f-strings */
function strip(src) {
  let out = "", i = 0, comment = false, fstr = false;
  const n = src.length;
  while (i < n) {
    const ch = src[i];
    if (ch === "#") { comment = true; while (i < n && src[i] !== "\n") i++; continue; }
    if (ch === '"' || ch === "'") {
      const pre = (out.match(/([A-Za-z]{1,2})$/) || [])[1] || "";
      const isPrefix = /^[fFrRbBuU]{1,2}$/.test(pre) && !/\w/.test(out.charAt(out.length - pre.length - 1) || " ");
      const isF = isPrefix && /f/i.test(pre);
      if (isPrefix) out = out.slice(0, out.length - pre.length);
      if (isF) fstr = true;
      const triple = src.startsWith(ch.repeat(3), i);
      const q = triple ? ch.repeat(3) : ch;
      i += q.length;
      out += '"';
      let depth = 0;
      while (i < n && !(depth === 0 && src.startsWith(q, i))) {
        const c = src[i];
        if (c === "\\") { i += 2; continue; }
        if (isF && c === "{" && src[i + 1] === "{" && depth === 0) { i += 2; continue; }
        if (isF && c === "{") { depth++; if (depth === 1) { out += '"+('; i++; continue; } }
        if (isF && c === "}" && depth > 0) { depth--; if (depth === 0) { out += ')+"'; i++; continue; } }
        if (depth > 0) out += c;
        if (!triple && c === "\n" && depth === 0) break;
        i++;
      }
      i += q.length;
      out += '"';
      continue;
    }
    out += ch; i++;
  }
  return { code: out, comment, fstr };
}

const W = (w) => new RegExp("\\b" + w + "\\b");
const CALL = (f) => new RegExp("(^|[^.\\w])" + f + "\\s*\\(");
const TOKENS = {
  print: CALL("print"), input: CALL("input"), "int()": CALL("int"), "float()": CALL("float"), "str()": CALL("str"), "type()": CALL("type"),
  len: CALL("len"), range: CALL("range"), abs: CALL("abs"), round: CALL("round"), sum: CALL("sum"), max: CALL("max"), min: CALL("min"),
  sorted: CALL("sorted"), enumerate: CALL("enumerate"), zip: CALL("zip"), list_fn: CALL("list"), dict_fn: CALL("dict"),
  range3: /\brange\s*\([^()]*,[^()]*,[^()]*\)/,
  plus: /[^+\s(=,]\s*\+(?![+=])/, minus: /[\w)\]]\s*-(?!=)\s*[\w(]/, mul: /[^*]\*(?![*=])/, div: /[^/]\/(?![/=])/,
  floordiv: /\/\//, mod: /%/, pow: /\*\*/, float: /(^|[^\w.])\d+\.\d+/,
  var: /^[ \t]*[A-Za-z_]\w*\s*=(?!=)/m, augassign: /[+\-*/]=/,
  eq: /==/, ne: /!=/, ltgt: /[^<>=!\-][<>](?![=<>])/, lege: /[<>]=/, bool: /\b(True|False)\b/,
  and: W("and"), or: W("or"), not: W("not"), if: W("if"), elif: W("elif"), else: W("else"),
  for: W("for"), while: W("while"), break: W("break"), continue: W("continue"), pass: W("pass"),
  list: /(^|[=(,[:]\s*|\breturn\s+|\bin\s+)\[/m, index: /[\w)\]"]\s*\[[^\]:]+\]/, negindex: /\[\s*-\s*\d+\s*\]/, slice: /[\w)\]"]\s*\[[^\]]*:[^\]]*\]/,
  dict: /\{\s*(\}|""\s*:|[\w.]+\s*:)/,
  def: W("def"), return: W("return"), None: W("None"), defparam: /\bdef\s+\w+\s*\([^)]*=/,
  try: W("try"), except: W("except"), ValueError: W("ValueError"), ZeroDivisionError: W("ZeroDivisionError"), KeyError: W("KeyError"),
  IndexError: W("IndexError"), TypeError: W("TypeError"),
  import: W("import"), fromimport: /^[ \t]*from\s+[\w.]+\s+import\b/m, ModuleNotFoundError: W("ModuleNotFoundError"), "random.randint": /\brandom\.randint\b/, "random.choice": /\brandom\.choice\b/, "math.sqrt": /\bmath\.sqrt\b/,
  "math.pi": /\bmath\.pi\b/, "math.floor": /\bmath\.floor\b/,
  comprehension: /\[[^\[\]]*\bfor\b[^\[\]]*\]/, class: W("class"), self: W("self"), __init__: /__init__/,
  lambda: W("lambda"), global: W("global"), with: W("with"), as: W("as"), np: /\bnp\.\w+/, plt: /\bplt\.\w+/,
  index2: /[\w)\]][ \t]*\[[^\]:\n]+\][ \t]*\[[^\]:\n]+\]/,
  /* tuples: a list of values in round brackets (not a call), and the double assignment a, b = … */
  tuple: /(^|[=\[,(]\s*|\breturn\s+|\bin\s+)\((?:[^()\n]|\([^()\n]*\))*,(?:[^()\n]|\([^()\n]*\))*\)/m,
  multassign: /^[ \t]*[A-Za-z_]\w*\s*,\s*[A-Za-z_]\w*(\s*,\s*[A-Za-z_]\w*)*\s*=(?!=)/m,
  open: CALL("open"), set_fn: CALL("set"), keyarg: /\bkey\s*=(?!=)/, fmtspec: /:\s*[<>^]?\d*\.\d+f\b/,
  raise: W("raise"), finally: W("finally"),
  /* Pygame Zero: the window, its functions and the names it gives the program */
  pgzrun: /\bpgzrun\b/, screen: /\bscreen\.\w+/, Rect: CALL("Rect"), "draw()": /\bdef\s+draw\s*\(/, "update()": /\bdef\s+update\s*\(/,
  keyboard: /\bkeyboard\.\w+/, keys: /\bkeys\.[A-Z]/, on_key_down: /\bdef\s+on_key_down\s*\(/, on_mouse_down: /\bdef\s+on_mouse_down\s*\(/,
  clock: /\bclock\.\w+/,
  /* pygame: the library under Pygame Zero, with the loop written by hand */
  pygame: /\bpygame\.\w+/,
  /* patterns (strings are already emptied by strip, so a text literal is "") */
  streq: /(==|!=)\s*""|""\s*(==|!=)/,
  copyvar: /^[ \t]*[A-Za-z_]\w*\s*=\s*(?!True\b|False\b|None\b)[A-Za-z_]\w*[ \t]*$/m,
  bestloop: /\bif\s+[\w.]+\s*[<>]\s*(\w+)[\w.]*\s*:[ \t]*\n[ \t]*\1[\w.]*\s*=(?!=)/,
  retryloop: /\bwhile\s+True\s*:[\s\S]*?\btry\s*:/
};
const PATTERNS = new Set(["streq", "copyvar", "bestloop", "retryloop"]);
/* P6: the word that names a tool in an explanation */
const NAMED = { print: "print", input: "input", "int()": "int", "float()": "float", "str()": "str", "type()": "type", len: "len", range: "range",
  abs: "abs", round: "round", sum: "sum", max: "max", min: "min", sorted: "sorted", enumerate: "enumerate", zip: "zip", list_fn: "list", dict_fn: "dict",
  "random.randint": "randint", "random.choice": "choice", fromimport: "from", ModuleNotFoundError: "ModuleNotFoundError", "math.sqrt": "sqrt", "math.pi": "pi", "math.floor": "floor",
  pgzrun: "pgzrun", screen: "screen", Rect: "Rect", "draw()": "draw", "update()": "update", keyboard: "keyboard", keys: "keys",
  on_key_down: "on_key_down", on_mouse_down: "on_mouse_down", clock: "clock", pygame: "pygame" };
for (const w of ["and", "or", "not", "if", "elif", "else", "for", "while", "break", "continue", "pass", "def", "return", "None", "try", "except",
  "ValueError", "ZeroDivisionError", "KeyError", "IndexError", "TypeError", "import", "class", "self", "__init__", "lambda", "global", "with", "as",
  "open", "raise", "finally"]) NAMED[w] = w;
Object.assign(NAMED, { tuple: "tupla", multassign: "a, b", set_fn: "set", keyarg: "key", fmtspec: ".2f" });
const METHODS = ["append", "remove", "pop", "insert", "sort", "upper", "lower", "strip", "replace", "count", "split", "join", "startswith",
  "endswith", "find", "get", "items", "keys", "values", "mean", "max", "min", "add", "write", "read"];
for (const m of METHODS) { TOKENS["m:" + m] = new RegExp("\\.\\s*" + m + "\\s*\\("); NAMED["m:" + m] = m; }

function tokensOf(src) {
  const s = strip(src || "");
  const found = new Set();
  if (s.comment) found.add("comment");
  if (s.fstr) found.add("fstring");
  for (const [k, re] of Object.entries(TOKENS)) if (re.test(s.code)) found.add(k);
  /* "in" outside the header of a for */
  const ins = (s.code.match(/\bin\b/g) || []).length, fors = (s.code.match(/\bfor\b[^:\n\]]*?\bin\b/g) || []).length;
  if (ins > fors) found.add("in");
  return found;
}

/* What the learner sees in the task area, and what the learner writes (practice) */
function shownCode(l, d) {
  const parts = [];
  if (d.starter) parts.push(d.starter);
  if (d.solution) parts.push(d.solution);
  if (d.lines) parts.push(d.lines.join("\n"));
  for (const q of d.quiz || []) if (q.code) parts.push(q.code);
  return parts;
}
function writtenCode(l, d) {
  const parts = [];
  if (d.lines) parts.push(d.lines.join("\n"));
  for (const q of d.quiz || []) if (q.code) parts.push(q.code);
  /* debugging a boss means reading and fixing its whole program */
  if (l.boss && d.solution) parts.push(d.solution);
  else if (d.solution && !d.lines) {
    const start = new Set((d.starter || "").split("\n").map((x) => x.trim()).filter(Boolean));
    parts.push(d.solution.split("\n").filter((x) => !start.has(x.trim())).join("\n"));
  }
  return parts;
}
const exampleCode = (d) => (d.theory || []).filter((b) => typeof b !== "string").map((b) => b.code);
const prose = (d) => (d.theory || []).filter((b) => typeof b === "string").join(" ").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/* P6: the tool is named in the words, or an example line that uses it has a comment */
function explained(t, d) {
  const name = NAMED[t];
  if (!name) return true;
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp("(^|[^\\w])" + esc + "(?![\\w])").test(prose(d))) return true;
  return exampleCode(d).some((src) => src.split("\n").some((line) => line.includes("#") && TOKENS[t].test(strip(line.replace(/\s+#.*$/, "")).code)));
}

const SIGNS = new Set(["plus", "minus", "mul", "div", "pow", "float", "eq", "ne", "ltgt", "lege", "bool", "comment"]);
function audit(LESSONS, order) {
  const problems = [];
  const byId = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
  const ids = order || LESSONS.map((l) => l.id);
  const taughtAt = {};
  ids.forEach((id, k) => (byId[id].teaches || []).forEach((t) => {
    if (!(t in TOKENS) && t !== "comment" && t !== "fstring" && t !== "in") problems.push(`P1 ${id}: teaches unknown token ${t}`);
    for (const lang of ["it", "en"]) if (t in TOKENS && !explained(t, byId[id][lang])) problems.push(`P6 ${id}/${lang}: teaches ${t} without explaining it`);
    if (t in taughtAt) problems.push(`P1 ${id}: ${t} already taught in ${ids[taughtAt[t]]}`); else taughtAt[t] = k;
  }));
  const practiced = {};
  ids.forEach((id, k) => {
    const l = byId[id];
    for (const lang of ["it", "en"]) {
      const d = l[lang];
      /* P1: everything shown must be taught here or earlier */
      const shown = new Set();
      for (const src of shownCode(l, d).concat(exampleCode(d))) tokensOf(src).forEach((t) => shown.add(t));
      for (const t of shown) {
        if (!(t in taughtAt)) problems.push(`P1 ${id}/${lang}: uses ${t}, which no lesson teaches`);
        else if (taughtAt[t] > k) problems.push(`P1 ${id}/${lang}: uses ${t} before ${ids[taughtAt[t]]} teaches it`);
      }
      /* P2: record practice */
      for (const src of writtenCode(l, d)) tokensOf(src).forEach((t) => { (practiced[t] = practiced[t] || []).push(k); });
      /* P3 and P4: copied lines */
      if (d.solution && l.kind !== "quiz") {
        const start = new Set((d.starter || "").split("\n").map((x) => x.trim()));
        const codeOf = (x) => x.replace(/\s+#.*$/, "").trim();
        /* set phrases (a counter at zero, while True:) are idioms, not solutions */
        const idiom = (x) => /^[A-Za-z_]\w*\s*=\s*([\d.]+|"[^"]*"|'[^']*'|True|False|\[\]|\{\})$/.test(x) || /^(while True|else|try):$/.test(x) || /^except\b[\w\s]*:$/.test(x) || /^plt\.show\(\)$/.test(x)
          /* Pygame Zero's fixed phrases: start the game, the functions it calls, global, a key */
          || /^pgzrun\.go\(\)$/.test(x) || /^def (draw|update|on_\w+)\([\w, ]*\):$/.test(x) || /^global [\w, ]+$/.test(x)
          || /^if keyboard\.\w+:$/.test(x) || /^if key == keys\.\w+:$/.test(x)
          /* pygame's fixed phrases: start and close, open the window, the clock, the events, show the frame */
          || /^pygame\.(init|quit)\(\)$/.test(x) || /^pygame\.display\.flip\(\)$/.test(x) || /^\w+ = pygame\.(display\.set_mode\(\(\d+, \d+\)\)|time\.Clock\(\))$/.test(x)
          || /^(\w+ = )?\w+\.tick\(60\)$/.test(x) || /^for \w+ in pygame\.event\.get\(\):$/.test(x) || /^(el)?if \w+\.type == pygame\.[A-Z]+:$/.test(x);
        const mine = d.solution.split("\n").map((x) => x.trim()).filter((x) => x.length >= 10 && !x.startsWith("#") && !start.has(x) && !/^(import|from)\b/.test(x) && !idiom(x));
        const ex = new Set(exampleCode(d).join("\n").split("\n").map(codeOf).filter(Boolean));
        const same = mine.filter((x) => ex.has(codeOf(x)));
        /* in an "order" level the lines are given on purpose: the task is the order and the indentation */
        if (same.length && l.kind !== "order") problems.push(`P3 ${id}/${lang}: solution lines copied from the example: ${same.join(" | ")}`);
        for (const h of d.hints || []) for (const x of mine) if (h.includes(x)) problems.push(`P4 ${id}/${lang}: hint contains the solution line ${x}`);
      }
      if (l.kind !== "quiz" && (!d.hints || d.hints.length !== 2)) problems.push(`P4 ${id}/${lang}: needs exactly 2 hints`);
    }
  });
  for (const [t, k] of Object.entries(taughtAt)) {
    if (!(practiced[t] || []).some((p) => p >= k)) problems.push(`P2 ${ids[k]}: teaches ${t} but no exercise uses it`);
  }
  /* P5: what the learner has worked with in exercises, given lines included (quizzes don't count: there you only read) */
  const wrote = {};
  ids.forEach((id, k) => {
    const l = byId[id];
    if (l.kind === "quiz" || !l.it.solution) return;
    tokensOf(l.it.solution).forEach((t) => { (wrote[t] = wrote[t] || []).push(k); });
  });
  ids.forEach((id, k) => {
    const l = byId[id];
    if (l.kind !== "quiz") return;
    if ((l.teaches || []).length) problems.push(`P5 ${id}: a quiz must not introduce anything (teaches ${l.teaches.join(", ")})`);
    l.it.quiz.forEach((q, i) => {
      if (!q.code) return;
      for (const t of tokensOf(q.code)) {
        if (!(t in taughtAt) || taughtAt[t] >= k) problems.push(`P5 ${id} Q${i + 1}: uses ${t}, explained only in this level or later`);
        else if (!SIGNS.has(t) && !(wrote[t] || []).some((p) => p < k)) problems.push(`P5 ${id} Q${i + 1}: asks to predict ${t} before any exercise used it`);
      }
    });
  });
  /* P7: the hidden tests are announced in the task */
  const ANNOUNCE = { it: /\b(prover|verificher|truccher|controller)[òo]/i, en: /\bI'll (also )?(try|check|test|load)\b/i };
  ids.forEach((id) => {
    const l = byId[id];
    for (const lang of ["it", "en"]) {
      const d = l[lang];
      if (!d.tests || !d.solution) continue;
      const n = d.tests(d.solution).filter(Boolean).length;
      if (n && !ANNOUNCE[lang].test(prose({ theory: [d.task] }))) problems.push(`P7 ${id}/${lang}: ${n} hidden test(s) not announced in the task`);
    }
  });
  return { problems, taughtAt, practiced };
}
module.exports = { strip, tokensOf, audit, TOKENS, PATTERNS };
