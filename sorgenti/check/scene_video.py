"""A video of Nocciola's scene, frame by frame (each frame drawn at its exact time, 30 a second), for showing it."""
import subprocess, sys, os, re, json, shutil
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8797
URL = f"http://127.0.0.1:{PORT}/"
FPS = 30
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True)
srv.stderr.readline()
IDS = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./load.js')().PY_LEVELS.map((l) => l.id)))"], cwd=HERE, text=True))
frames = os.path.join(HERE, "shots", "scene_frames")
shutil.rmtree(frames, ignore_errors=True)
os.makedirs(frames)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "shots", "scena_nocciola.mp4")
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(locale="it-IT", viewport={"width": 1280, "height": 900})
    c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
    c.route(URL, lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    st = {"lang": "it", "view": "worlds", "mode": "lessons", "courseVer": 8, "project": "snake", "world": "python",
          "stars": {i: 3 for i in IDS[:IDS.index("build6a")]}}
    c.add_init_script("localStorage.getItem('palestra-python-v3') || localStorage.setItem('palestra-python-v3', " + json.dumps(json.dumps(st)) + ")")
    pg = c.new_page()
    pg.goto(URL)
    pg.wait_for_selector("#intro:not([hidden])", timeout=15000)
    if pg.is_visible("#intro-skip"):
        pg.click("#intro-skip")
    pg.click("#do-guest")
    pg.wait_for_selector("#intro", state="hidden", timeout=8000)
    pg.click('.cart[data-world="sql"]')
    pg.wait_for_selector("#scene:not([hidden])", timeout=5000)
    pg.evaluate("() => { SC.on = false; cancelAnimationFrame(SC.raf); }")
    # the window, the line and the button, with a margin
    box = pg.evaluate("""() => { const r = ['#scene .intro-win', '#scene-say', '#scene-go'].map((s) => document.querySelector(s).getBoundingClientRect());
      const x0 = Math.min(...r.map((q) => q.left)) - 24, y0 = Math.min(...r.map((q) => q.top)) - 24;
      const x1 = Math.max(...r.map((q) => q.right)) + 24, y1 = Math.max(...r.map((q) => q.bottom)) + 24;
      return { x: Math.floor(x0), y: Math.floor(y0), width: Math.ceil((x1 - x0) / 2) * 2, height: Math.ceil((y1 - y0) / 2) * 2 }; }""")
    end = pg.evaluate("SC_TL.say") + 2.5
    n = int(end * FPS)
    for i in range(n):
        T = i / FPS
        ended = pg.evaluate("T => { drawScene(T); if (T >= SC_TL.say && !SC.ended) { endScene(); return true; } return false; }", T)
        if ended:
            pg.wait_for_timeout(450)
        pg.screenshot(path=f"{frames}/f_{i:04d}.png", clip=box)
    b.close()
srv.terminate()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{frames}/f_%04d.png", "-c:v", "libx264", "-preset", "veryfast",
                "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], check=True)
print("video", out, box, n, "frames")
