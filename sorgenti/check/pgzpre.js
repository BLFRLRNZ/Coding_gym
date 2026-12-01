/* What the checks that run Python on the computer put before a program, on one line (so line numbers move by one):
   - Pygame Zero for game code: loads src/pgz.py and gives the program the same names as in the app (import pgzrun,
     screen, keys, pgzrun._tester()...);
   - pygame for games written with it: the same stand-in from src/pgz.py; the program goes inside that line (its loop
     runs a frame at a time, as in the app), and the lines after it don't run;
   - rich for programs that import it: here it isn't installed, so the copy that comes with pip stands in, with the
     colours on as in the app (FORCE_COLOR) and Python's own tracebacks without them. */
const path = require("path");
const PGZ = path.join(__dirname, "..", "src", "pgz.py");
const PGZ_LINE = "import sys as _s, importlib.util as _u; _sp = _u.spec_from_file_location('_pp_pgz', " + JSON.stringify(PGZ) +
  "); _m = _u.module_from_spec(_sp); _sp.loader.exec_module(_m); _s.modules['_pp_pgz'] = _m; _m.Game(globals()).install()";
const RICH_LINE = "import sys as _s, os as _o; _o.environ.setdefault('FORCE_COLOR', '1'); _o.environ.setdefault('COLUMNS', '80'); " +
  "_o.environ['PYTHON_COLORS'] = '0'; import pip._vendor.rich as _r; _s.modules.setdefault('rich', _r)";
const isGame = (code) => /\b(pgzrun|pgzero)\b/.test(code);
const isPygame = (code) => /^[ \t]*(import[ \t]+pygame\b|from[ \t]+pygame\b)/m.test(code) && !isGame(code);
const PG_LINE = (code) => "import sys as _s, importlib.util as _u; _sp = _u.spec_from_file_location('_pp_pgz', " + JSON.stringify(PGZ) +
  "); _m = _u.module_from_spec(_sp); _sp.loader.exec_module(_m); _s.modules['_pp_pgz'] = _m; _g = _m.PyGame(globals(), " + JSON.stringify(code) +
  "); _g.install(); exec(_g.compile(" + JSON.stringify(code) + ", '<arcode>'), globals()); raise SystemExit(0)";
/* a game is also played for a few steps, so its drawing and its loop run too */
const played = (code) => (isGame(code) ? code.replace(/\s*$/, "\n") + "import pgzrun as _pz\n_pz._tester().step(5)\n"
  : isPygame(code) ? code.replace(/\s*$/, "\n") + "# ~~ arcode: prova ~~\nimport pygame as _pg\n_pg._tester().step(5)\n" : code);
const usesRich = (code) => /^[ \t]*(from|import)[ \t]+rich\b/m.test(code);
function pgzPre(code) {
  if (isPygame(code)) return PG_LINE(code) + "\n";
  const parts = [];
  if (isGame(code)) parts.push(PGZ_LINE);
  if (usesRich(code)) parts.push(RICH_LINE);
  return parts.length ? parts.join("; ") + "\n" : "";
}
module.exports = { pgzPre, isGame, isPygame, played, usesRich };
