import subprocess, sys, os, re, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); PORT = 8773
html = open(os.path.join(HERE, "index.html")).read().replace("https://cdn.jsdelivr.net/pyodide/v0.28.3/full/", f"http://127.0.0.1:{PORT}/fakepyodide/")
open(os.path.join(HERE, "test_index.html"), "w").write(html)
srv = subprocess.Popen([sys.executable, os.path.join(HERE, "fakeserver.py"), str(PORT)], stderr=subprocess.PIPE, text=True); srv.stderr.readline()
TS = [0.5, 1.0, 1.45, 1.8, 2.1, 2.4, 2.8, 3.25, 3.55, 3.85, 4.2, 4.45, 4.9, 6.6]
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-proxy-server"])
        for name, kw in [("desk", dict(viewport={"width": 1280, "height": 860})), ("phone", dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2))]:
            c = b.new_context(locale="it-IT", **kw); c.route(re.compile(r"^https?://(?!127\.0\.0\.1).*"), lambda r: r.abort())
            pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(f"http://127.0.0.1:{PORT}/"); pg.wait_for_selector("#intro:not([hidden])")
            pg.wait_for_timeout(300)
            pg.evaluate("IN.on = false")
            imgs = []
            for T in TS:
                url = pg.evaluate(f"(() => {{ drawStage({T}); return introCv.toDataURL(); }})()")
                im = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert("RGBA")
                bg = Image.new("RGBA", im.size, (14, 22, 40, 255)); bg.alpha_composite(im)
                imgs.append(bg.resize((im.width * 3, im.height * 3), Image.NEAREST))
            w, h = imgs[0].size; cols = 2
            sheet = Image.new("RGB", (w * cols + 10 * (cols + 1), (h + 26) * ((len(imgs) + 1) // cols) + 10), (40, 40, 48))
            d = ImageDraw.Draw(sheet)
            for i, (T, im) in enumerate(zip(TS, imgs)):
                x = 10 + (i % cols) * (w + 10); y = 10 + (i // cols) * (h + 26)
                d.text((x, y), f"T={T}s", fill=(255, 255, 255)); sheet.paste(im, (x, y + 14))
            sheet.save(f"{HERE}/shots/intro_sheet_{name}.png")
            # real run: let it play, then the card
            pg.reload(); pg.wait_for_selector("#intro-card:not([hidden])", timeout=12000); pg.wait_for_timeout(600)
            pg.screenshot(path=f"{HERE}/shots/intro_card_{name}.png")
            print(name, "errors:", errs, "W", pg.evaluate("IN.W"), "s", pg.evaluate("IN.s"))
        b.close()
finally:
    srv.terminate()
