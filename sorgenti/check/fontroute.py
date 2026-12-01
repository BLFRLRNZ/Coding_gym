"""Serves Pixelify Sans in place of Google Fonts, which this sandbox can't reach, so screenshots look like the real app."""
import base64, os
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "gfonts")
def _face(w):
    b = base64.b64encode(open(os.path.join(G, f"Pixelify-{w}.ttf"), "rb").read()).decode()
    return f'@font-face {{ font-family: "Pixelify Sans"; font-weight: {w}; font-display: block; src: url(data:font/ttf;base64,{b}) format("truetype"); }}\n'
CSS = _face(500) + _face(700)
def use_fonts(ctx):
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, content_type="text/css", body=CSS))
