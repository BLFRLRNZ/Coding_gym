/* Runs Pyodide off the main thread so the page stays responsive and Stop can terminate it. */
let py = null, runFn = null, resetFn = null, prepMpl = null, frameFn = null;
self.ppEmit = (kind, text) => { self.postMessage({ t: "emit", kind: String(kind), text: String(text) }); };
const errText = (err) => String((err && (err.message || err)) || "Error");
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.t === "init") {
      importScripts(m.url + "pyodide.js");
      py = await loadPyodide({ indexURL: m.url });
      py.runPython(m.runner);
      runFn = py.globals.get("_pp_run");
      resetFn = py.globals.get("_pp_reset");
      prepMpl = py.globals.get("_pp_prep_mpl");
      frameFn = py.globals.get("_pp_frame");
      const ver = py.runPython("import sys\nsys.version.split()[0]");
      self.postMessage({ t: "ready", version: String(ver) });
    } else if (m.t === "run") {
      const say = (s) => { if (!m.silent) self.postMessage({ t: "pkg", text: String(s) }); };
      /* pygame is Arcode's own (in pgz.py): its imports don't load Pyodide's pygame-ce */
      const pkgSrc = m.src.replace(/^[ \t]*(import[ \t]+pygame\b|from[ \t]+pygame\b).*$/gm, "");
      try { await py.loadPackagesFromImports(pkgSrc, { messageCallback: say, errorCallback: say }); }
      catch (err) { say(errText(err)); }
      /* SQL (the .sql files and Python's sqlite3) needs SQLite: in Pyodide it comes as a package of its own */
      if (/\b(sqlite3|_pp_sql)\b/.test(m.src)) { try { await py.loadPackage("sqlite3", { messageCallback: () => {} }); } catch (err) {} }
      if (/matplotlib/.test(m.src)) prepMpl();
      const out = runFn(JSON.stringify(m));
      self.postMessage({ t: "done", id: m.id, res: JSON.parse(String(out)) });
    } else if (m.t === "frame") {
      /* one step of a Pygame Zero game: the page sends time and input, gets back what to draw */
      self.postMessage({ t: "done", id: m.id, res: JSON.parse(String(frameFn(JSON.stringify(m)))) });
    } else if (m.t === "reset") {
      resetFn();
      self.postMessage({ t: "done", id: m.id, res: { status: "ok" } });
    } else if (m.t === "files") {
      /* the database files of the working folder: read them (to keep them) or put them back */
      const fn = py.globals.get({ get: "_pp_files_get", put: "_pp_files_put", del: "_pp_files_del" }[m.op]);
      const out = fn(...(m.args || []));
      self.postMessage({ t: "done", id: m.id, res: { status: "ok", data: String(out) } });
    } else if (m.t === "pip") {
      await py.loadPackage("micropip", { messageCallback: () => {} });
      await py.runPythonAsync("import micropip\nawait micropip.install(" + JSON.stringify(m.pkgs) + ")");
      self.postMessage({ t: "done", id: m.id, res: { status: "ok" } });
    }
  } catch (err) {
    if (m.t === "init") self.postMessage({ t: "fail", error: errText(err) });
    else self.postMessage({ t: "done", id: m.id, res: { status: "error", tb: errText(err) + "\n", name: "Error", line: null, out: "", pos: 0, images: 0 } });
  }
};
