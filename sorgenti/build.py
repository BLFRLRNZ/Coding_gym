"""Assembles the artifact page and the standalone index.html from src/."""
import sys, pathlib, json

base = pathlib.Path(__file__).parent
src = base / "src"
head = (src / "head.html").read_text()
markup = (src / "markup.html").read_text()
runner = (src / "runner.py").read_text()
# Pygame Zero (pgz.py) travels inside the runner as a string, loaded when a program imports pgzrun
assert runner.count('"__PGZ_SRC__"') == 1
runner = runner.replace('"__PGZ_SRC__"', json.dumps((src / "pgz.py").read_text()))
# so does SQL (sqlrun.py), loaded when a .sql file runs
assert runner.count('"__SQL_SRC__"') == 1
runner = runner.replace('"__SQL_SRC__"', json.dumps((src / "sqlrun.py").read_text()))
worker = (src / "worker.js").read_text()
# the course (one file per folder, in name order) comes before data.js, which builds on it
course = "\n".join(f.read_text() for f in sorted((src / "course").glob("*.js")))
data = course + "\n" + (src / "data.js").read_text()
app = (src / "app.js").read_text()
for name, text in [("runner", runner), ("worker", worker), ("data", data), ("app", app)]:
    assert "</script" not in text.lower(), name

import hashlib, datetime
version = hashlib.sha1((head + markup + runner + worker + data + app).encode()).hexdigest()[:10]
built = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
app = app.replace("__APP_VERSION__", version).replace("__APP_BUILT__", built)
page = (head + markup
        + '<script type="text/x-python" id="py-runner">\n' + runner + '</script>\n'
        + '<script type="text/js-worker" id="py-worker">\n' + worker + '</script>\n'
        + "<script>" + data + "</script>\n\n"
        + "<script>" + app + "</script>\n")
(base / "palestra-python.html").write_text(page)

# Standalone version for GitHub Pages: same page inside a full document
h, body = page.split("</style>", 1)
reset = """<style>
html { color-scheme: light; }
:root { padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }
body { margin: 0; }
img { max-width: 100%; }
[hidden] { display: none !important; }
</style>
"""
standalone = ('<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n'
              '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
              '<link rel="manifest" href="manifest.webmanifest">\n'
              '<link rel="icon" type="image/png" href="favicon.png">\n'
              '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
              '<meta name="theme-color" content="#15203a">\n'
              '<meta name="mobile-web-app-capable" content="yes">\n'
              '<meta name="apple-mobile-web-app-capable" content="yes">\n'
              '<meta name="apple-mobile-web-app-title" content="Arcode">\n'
              '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
              + reset + h.strip() + "\n</style>\n</head>\n<body>\n" + body.strip() + "\n</body>\n</html>\n")
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else base / "index.html"
out.write_text(standalone)
if out.name == "index.html" and out.parent != base:
    (out.parent / "version.json").write_text(json.dumps({"version": version, "built": built}) + "\n")
print("built", len(page), "bytes;", out)
