/* Loads the real sources (course + data) into a sandbox and returns what the tests need. No stale copies. */
const fs = require("fs"), vm = require("vm"), path = require("path");
const NAMES = ["LESSONS", "EXAMPLES", "UI", "ERR_HINTS", "CHEAT", "TUTORIAL", "highlight", "norm", "buildPrefix", "wrapExpr", "bracketDepth",
  "lineCount", "SENT", "fixSmartQuotes", "cleanTyped", "describeMismatch", "WORLDS", "LEVELS", "LESSON_BY_ID", "MASCOTS", "MASCOT_LINES",
  "pxCompose", "encodeSave", "decodeSave", "rankOf", "RANKS", "starsFor", "bytesFor", "PX_W", "PX_H", "FILES", "LANGS", "makeAccount",
  "checkPassword", "checkRecovery", "newRecovery", "mergeStates", "totalBytes", "normUser", "validUser", "normCode", "COURSE_VER", "fileName",
  "tcase", "gtcase", "RIG", "PROJECTS", "PROJECT_BY_ID", "PDIFF", "PART_SLOTS", "PART_RULE", "PROJECT_PARTS",
  "PROJECT_BUILDS", "SLOT_LEVELS", "useProject", "addProjectBuilds", "codeKey", "colourOf", "pgzWhy", "COURSE_CHANGED", "upgradeDrafts",
  "PY_WORLDS", "SQL_WORLDS", "SQL_FOLDERS", "PY_LEVELS", "SQL_LEVELS", "ALL_LEVELS", "useWorld", "worldOpen", "worldOf", "SQL_DBS", "SQL_T",
  "sqlSetup", "sqlTable", "sqlDbFile", "sqlLessonDb", "sqlFileDb", "sqlRunProgram", "sqlReplProgram", "sqlCheckProgram", "sqlPyPrelude",
  "SQL_LESSONS", "highlightSql", "SQL_KW", "SQL_FN", "sqlTextTable", "sqlHint", "sqlTwinSplit", "sqlPyTwin", "sqlPySnapProgram",
  "SQLPY_MARK", "sqlPyNoTwin", "UNLOCK", "sqlCmp", "SCENES", "FONT5", "pxProp", "pxShade"];
module.exports = function load() {
  const src = path.join(__dirname, "..", "src");
  const course = fs.readdirSync(path.join(src, "course")).filter((f) => f.endsWith(".js")).sort()
    .map((f) => fs.readFileSync(path.join(src, "course", f), "utf8")).join("\n");
  const code = course + "\n" + fs.readFileSync(path.join(src, "data.js"), "utf8");
  const ctx = { console, btoa, atob, crypto: require("crypto").webcrypto, TextEncoder, TextDecoder };
  vm.createContext(ctx);
  const have = NAMES.filter((n) => new RegExp("(const|let|function)\\s+" + n + "\\b").test(code));
  vm.runInContext(code + "\n;this.__x = {" + have.join(",") + "};", ctx, { filename: "course+data.js" });
  return ctx.__x;
};
