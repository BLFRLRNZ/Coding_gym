"""Local test server: serves the page and a fake Pyodide whose Python calls run in real CPython."""
import sys, json, types, threading, traceback, os
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

os.environ["MPLBACKEND"] = "Agg"
HERE = os.path.dirname(os.path.abspath(__file__))
REAL_ERR = sys.__stderr__
state = {"g": None, "emits": []}
lock = threading.Lock()

js = types.ModuleType("js")
js.ppEmit = lambda kind, text: state["emits"].append([kind, text])
sys.modules["js"] = js

FAKE_PYODIDE = r"""
function syncCall(op, payload) {
  const x = new XMLHttpRequest();
  x.open("POST", "http://127.0.0.1:%PORT%/py", false);
  x.send(JSON.stringify({ op, payload }));
  const r = JSON.parse(x.responseText);
  for (const [k, t] of r.emits) self.ppEmit(k, t);
  if (r.error) throw new Error(r.error);
  return r.result;
}
self.loadPyodide = async function () {
  syncCall("init", null);
  return {
    runPython(code) { return syncCall("exec", code); },
    runPythonAsync: async (code) => syncCall("exec", code),
    globals: { get(name) { return (...args) => syncCall("call", { name, args }); } },
    loadPackagesFromImports: async () => {},
    loadPackage: async () => {}
  };
};
"""


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, body, ctype):
        b = body.encode() if isinstance(body, str) else body
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.end_headers()

    def do_GET(self):
        if self.path.startswith("/fakepyodide/pyodide.js"):
            self._send(FAKE_PYODIDE.replace("%PORT%", str(self.server.server_port)), "text/javascript")
        elif self.path.split("?")[0] in ("/", "/index.html"):
            self._send(open(os.path.join(HERE, "test_index.html")).read(), "text/html; charset=utf-8")
        else:
            name = self.path.split("?")[0].lstrip("/")
            path = os.path.join(HERE, "..", "..", name)
            types = {".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json"}
            ext = os.path.splitext(name)[1]
            if name and "/" not in name and ext in types and os.path.isfile(path):
                self._send(open(path, "rb").read(), types[ext])
            else:
                self.send_response(404); self.end_headers()

    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0))
        req = json.loads(self.rfile.read(n))
        op, payload = req["op"], req["payload"]
        result, error = None, None
        with lock:
            state["emits"] = []
            try:
                if op == "init":
                    state["g"] = {"__name__": "runner"}
                    # a new Python works in a folder of its own: the database files of the programs go there
                    import tempfile
                    os.chdir(tempfile.mkdtemp(prefix="arcode-py-"))
                    # a new Python: what pip installed in the one before is gone
                    for k in [k for k in sys.modules if k == "rich" or k.startswith("rich.")]:
                        del sys.modules[k]
                    state["pip"] = []
                elif op == "exec":
                    if "_pp_run" in payload:
                        exec(payload, state["g"])
                    elif "sys.version" in payload:
                        result = sys.version.split()[0]
                    elif "micropip" in payload:
                        if "doesnotexist" in payload:
                            raise ValueError("Can't find a pure Python 3 wheel for 'doesnotexist'")
                        # "installing" rich: the copy that comes with pip
                        if '"rich"' in payload:
                            import pip._vendor.rich as _rich
                            sys.modules["rich"] = _rich
                        state.setdefault("pip", []).append(payload)
                elif op == "call":
                    result = state["g"][payload["name"]](*payload["args"])
            except Exception as e:
                error = f"{type(e).__name__}: {e}"
                traceback.print_exc(file=REAL_ERR)
            emits = state["emits"]
        self._send(json.dumps({"result": result, "emits": emits, "error": error}), "application/json")


if __name__ == "__main__":
    srv = ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H)
    srv.daemon_threads = True
    print("serving", file=REAL_ERR)
    srv.serve_forever()
