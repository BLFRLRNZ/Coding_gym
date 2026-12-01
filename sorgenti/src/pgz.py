"""Pygame Zero for Arcode.

The same names and hooks as Pygame Zero (WIDTH, HEIGHT, TITLE, draw, update, on_key_down, screen, keyboard,
keys, mouse, clock, Rect), so a game written here also runs on a computer with `pip install pgzero`.
A game starts like on a computer: `import pgzrun` at the top and `pgzrun.go()` at the end.
Nothing here touches the browser: a Game turns a step of time and the input events into a list of drawing
commands, which the app paints on a canvas and the tests can read.
"""
import contextlib
import inspect
import io
import math
import numbers
import re
import sys
import types

# ---------- colours (pygame's names: where X11 and CSS disagree, pygame's value wins) ----------
_CSS = set("""aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown
burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod
darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon
darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey
dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey
honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral
lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue
lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine
mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise
mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered
orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple
rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
whitesmoke yellow yellowgreen""".split())
_PYGAME = {"green": "#00ff00", "gray": "#bebebe", "grey": "#bebebe", "maroon": "#b03060", "purple": "#a020f0"}
_HEX = set("0123456789abcdef")


def _real(x):
    return isinstance(x, numbers.Real) and not isinstance(x, bool)


def color(c):
    """A pygame colour (name, '#rrggbb', '#rrggbbaa' or a tuple of 3 or 4 numbers 0-255) as a CSS colour."""
    if isinstance(c, str):
        s = c.lower().replace(" ", "")
        if s in _PYGAME:
            return _PYGAME[s]
        if s in _CSS:
            return s
        if s.startswith("#") and len(s) in (7, 9) and set(s[1:]) <= _HEX:
            return s
        raise ValueError("invalid color name: " + repr(c))
    if isinstance(c, (tuple, list)) and len(c) in (3, 4):
        v = []
        for x in c:
            if not _real(x) or not 0 <= x <= 255:
                raise ValueError("invalid color argument: " + repr(c))
            v.append(int(x))
        if len(v) == 3:
            return "rgb(%d,%d,%d)" % tuple(v)
        return "rgba(%d,%d,%d,%.3f)" % (v[0], v[1], v[2], v[3] / 255)
    raise ValueError("invalid color argument: " + repr(c))


def _num(x, what):
    """A plain number for the drawing commands (numpy numbers too); NaN and infinity can't be drawn."""
    if not _real(x):
        raise TypeError("%s must be a number, not %s" % (what, type(x).__name__))
    x = int(x) if isinstance(x, numbers.Integral) else float(x)
    if isinstance(x, float) and not math.isfinite(x):
        raise ValueError("%s can't be %r" % (what, x))
    return x


def _point(p, what="pos"):
    try:
        x, y = p
    except (TypeError, ValueError):
        raise TypeError("%s must be a pair of numbers (x, y), not %r" % (what, p)) from None
    return [_num(x, what), _num(y, what)]


# ---------- Rect (like pygame's, keeping fractions like Pygame Zero's ZRect) ----------
class Rect:
    __slots__ = ("x", "y", "w", "h")

    def __init__(self, *args):
        if len(args) == 1:
            a = args[0]
            if isinstance(a, Rect):
                args = (a.x, a.y, a.w, a.h)
            else:
                try:
                    args = tuple(a)
                except TypeError:
                    raise TypeError("Argument must be rect style object") from None
                if len(args) == 2:
                    args = tuple(args[0]) + tuple(args[1])
        elif len(args) == 2:
            args = tuple(args[0]) + tuple(args[1])
        if len(args) != 4:
            raise TypeError("Argument must be rect style object")
        self.x, self.y, self.w, self.h = (_num(v, "Rect") for v in args)

    width = property(lambda s: s.w, lambda s, v: setattr(s, "w", v))
    height = property(lambda s: s.h, lambda s, v: setattr(s, "h", v))
    size = property(lambda s: (s.w, s.h), lambda s, v: s._set_size(v))

    def _set_size(self, v):
        self.w, self.h = v

    left = property(lambda s: s.x, lambda s, v: setattr(s, "x", v))
    top = property(lambda s: s.y, lambda s, v: setattr(s, "y", v))
    right = property(lambda s: s.x + s.w, lambda s, v: setattr(s, "x", v - s.w))
    bottom = property(lambda s: s.y + s.h, lambda s, v: setattr(s, "y", v - s.h))
    centerx = property(lambda s: s.x + s.w / 2, lambda s, v: setattr(s, "x", v - s.w / 2))
    centery = property(lambda s: s.y + s.h / 2, lambda s, v: setattr(s, "y", v - s.h / 2))

    def _pt(fx, fy):
        return property(lambda s: (getattr(s, fx), getattr(s, fy)),
                        lambda s, v: (setattr(s, fx, v[0]), setattr(s, fy, v[1])))
    topleft = _pt("left", "top")
    topright = _pt("right", "top")
    bottomleft = _pt("left", "bottom")
    bottomright = _pt("right", "bottom")
    center = _pt("centerx", "centery")
    midtop = _pt("centerx", "top")
    midbottom = _pt("centerx", "bottom")
    midleft = _pt("left", "centery")
    midright = _pt("right", "centery")
    del _pt

    def copy(self):
        return type(self)(self.x, self.y, self.w, self.h)

    def move(self, *d):
        dx, dy = d[0] if len(d) == 1 else d
        return type(self)(self.x + dx, self.y + dy, self.w, self.h)

    def move_ip(self, *d):
        dx, dy = d[0] if len(d) == 1 else d
        self.x += dx
        self.y += dy

    def inflate(self, dx, dy):
        return type(self)(self.x - dx / 2, self.y - dy / 2, self.w + dx, self.h + dy)

    def inflate_ip(self, dx, dy):
        self.x, self.y, self.w, self.h = self.x - dx / 2, self.y - dy / 2, self.w + dx, self.h + dy

    def clamp(self, *o):
        """A copy moved inside the other rect (centred on it if it doesn't fit)."""
        o = type(self)(*o)
        x = o.x + (o.w - self.w) / 2 if self.w >= o.w else min(max(self.x, o.x), o.x + o.w - self.w)
        y = o.y + (o.h - self.h) / 2 if self.h >= o.h else min(max(self.y, o.y), o.y + o.h - self.h)
        return type(self)(x, y, self.w, self.h)

    def clamp_ip(self, *o):
        r = self.clamp(*o)
        self.x, self.y = r.x, r.y

    def union(self, *o):
        o = type(self)(*o)
        x, y = min(self.x, o.x), min(self.y, o.y)
        return type(self)(x, y, max(self.x + self.w, o.x + o.w) - x, max(self.y + self.h, o.y + o.h) - y)

    def clip(self, *o):
        o = type(self)(*o)
        x, y = max(self.x, o.x), max(self.y, o.y)
        r, b = min(self.x + self.w, o.x + o.w), min(self.y + self.h, o.y + o.h)
        if r <= x or b <= y:
            return type(self)(self.x, self.y, 0, 0)
        return type(self)(x, y, r - x, b - y)

    def colliderect(self, *o):
        o = Rect(*o)
        return (self.w > 0 and self.h > 0 and o.w > 0 and o.h > 0 and
                self.x < o.x + o.w and o.x < self.x + self.w and self.y < o.y + o.h and o.y < self.y + self.h)

    def collidepoint(self, *p):
        x, y = p[0] if len(p) == 1 else p
        return self.x <= x < self.x + self.w and self.y <= y < self.y + self.h

    def contains(self, *o):
        o = Rect(*o)
        return self.x <= o.x and self.y <= o.y and o.x + o.w <= self.x + self.w and o.y + o.h <= self.y + self.h

    def collidelist(self, rects):
        for i, r in enumerate(rects):
            if self.colliderect(r):
                return i
        return -1

    def collidelistall(self, rects):
        return [i for i, r in enumerate(rects) if self.colliderect(r)]

    def __iter__(self):
        return iter((self.x, self.y, self.w, self.h))

    def __len__(self):
        return 4

    def __getitem__(self, i):
        return (self.x, self.y, self.w, self.h)[i]

    def __eq__(self, o):
        try:
            return tuple(self) == tuple(Rect(o))
        except TypeError:
            return NotImplemented

    def __repr__(self):
        return "<rect(%s, %s, %s, %s)>" % (self.x, self.y, self.w, self.h)


ZRect = Rect


# ---------- keys, keyboard, mouse ----------
class _Code(int):
    """A key or a mouse button, like the members of Pygame Zero's keys and mouse:
    the same number as pygame (keys.A == 97), a name (key.name == "A"), printed as the number."""
    def __new__(cls, value, group, name):
        o = int.__new__(cls, value)
        o.name = name
        o._label = group + "." + name
        return o

    @property
    def value(self):
        return int(self)

    def __repr__(self):
        return "<%s: %d>" % (self._label, int(self))

    def __str__(self):
        return str(int(self))


# pygame's key codes (SDL 2), so that keys.A == 97 and chr(key) give the same results as on a computer
_KEYCODES = {"UNKNOWN": 0, "BACKSPACE": 8, "TAB": 9, "RETURN": 13, "ESCAPE": 27, "SPACE": 32, "PLUS": 43, "COMMA": 44,
             "MINUS": 45, "PERIOD": 46, "SLASH": 47, "EQUALS": 61, "DELETE": 127,
             "INSERT": 1073741897, "HOME": 1073741898, "PAGEUP": 1073741899, "END": 1073741901, "PAGEDOWN": 1073741902,
             "RIGHT": 1073741903, "LEFT": 1073741904, "DOWN": 1073741905, "UP": 1073741906,
             "LCTRL": 1073742048, "LSHIFT": 1073742049, "LALT": 1073742050, "RCTRL": 1073742052, "RSHIFT": 1073742053,
             "RALT": 1073742054}
for _i in range(10):
    _KEYCODES["K_%d" % _i] = 48 + _i
for _c in "abcdefghijklmnopqrstuvwxyz":
    _KEYCODES[_c.upper()] = ord(_c)
for _i in range(1, 13):
    _KEYCODES["F%d" % _i] = 1073741881 + _i

# key names as the app sends them (KeyboardEvent.key, lowercased) -> names of Pygame Zero's keys
_KEYNAMES = {"arrowleft": "LEFT", "arrowright": "RIGHT", "arrowup": "UP", "arrowdown": "DOWN", " ": "SPACE",
             "enter": "RETURN", "escape": "ESCAPE", "backspace": "BACKSPACE", "tab": "TAB", "delete": "DELETE",
             "shift": "LSHIFT", "rshift": "RSHIFT", "control": "LCTRL", "alt": "LALT", "home": "HOME", "end": "END",
             "pageup": "PAGEUP", "pagedown": "PAGEDOWN", "insert": "INSERT",
             "+": "PLUS", "-": "MINUS", ".": "PERIOD", ",": "COMMA", "/": "SLASH", "=": "EQUALS"}
for _c in "abcdefghijklmnopqrstuvwxyz":
    _KEYNAMES[_c] = _c.upper()
for _c in "0123456789":
    _KEYNAMES[_c] = "K_" + _c
for _i in range(1, 13):
    _KEYNAMES["f%d" % _i] = "F%d" % _i

keys = types.SimpleNamespace()
_KEYS = {}
for _name, _code in _KEYCODES.items():
    _KEYS[_name] = _Code(_code, "keys", _name)
    setattr(keys, _name, _KEYS[_name])

keymods = types.SimpleNamespace(LSHIFT=1, RSHIFT=2, SHIFT=3, LCTRL=64, RCTRL=128, CTRL=192, LALT=256, RALT=512,
                                ALT=768)
mouse = types.SimpleNamespace(LEFT=_Code(1, "mouse", "LEFT"), MIDDLE=_Code(2, "mouse", "MIDDLE"),
                              RIGHT=_Code(3, "mouse", "RIGHT"), WHEEL_UP=_Code(4, "mouse", "WHEEL_UP"),
                              WHEEL_DOWN=_Code(5, "mouse", "WHEEL_DOWN"))
_BUTTONS = {1: mouse.LEFT, 2: mouse.MIDDLE, 3: mouse.RIGHT, 4: mouse.WHEEL_UP, 5: mouse.WHEEL_DOWN}


class Keyboard:
    """keyboard.left, keyboard.a, keyboard[keys.SPACE]: True while the key is held down."""
    def __init__(self):
        object.__setattr__(self, "_down", set())

    def __getattr__(self, name):
        if name.startswith("_"):
            raise AttributeError(name)
        k = _KEYS.get(name.upper())
        if k is None:
            raise AttributeError("keyboard has no key called %r" % name)
        return k in self._down

    def __getitem__(self, k):
        return k in self._down

    def __setattr__(self, name, value):
        raise AttributeError("keyboard can't be changed: it tells which keys are held down")


# ---------- clock ----------
class Clock:
    """clock.schedule(f, 2) calls f in 2 seconds, clock.schedule_interval(f, 0.5) every half second."""
    def __init__(self):
        self.t = 0.0
        self._ev = []      # [due, seq, callback, interval or None]
        self._seq = 0

    def _add(self, cb, delay, interval):
        if not callable(cb):
            raise TypeError("the clock needs a function to call, not %s" % type(cb).__name__)
        self._seq += 1
        self._ev.append([self.t + _num(delay, "delay"), self._seq, cb, interval])

    def schedule(self, callback, delay):
        self._add(callback, delay, None)

    def schedule_unique(self, callback, delay):
        self.unschedule(callback)
        self._add(callback, delay, None)

    def schedule_interval(self, callback, interval):
        if _num(interval, "interval") <= 0:
            raise ValueError("the interval must be more than 0 seconds")
        self._add(callback, interval, interval)

    def unschedule(self, callback):
        self._ev = [e for e in self._ev if e[2] != callback]

    def next_in(self):
        """Seconds until the next call, or None when nothing is scheduled."""
        return max(0.0, min(e[0] for e in self._ev) - self.t) if self._ev else None

    def tick(self, dt):
        """Moves time on and calls what's due, in order; returns how many calls were made."""
        self.t += dt
        fired = 0
        while fired < 1000:
            due = [e for e in self._ev if e[0] <= self.t + 1e-9]
            if not due:
                break
            e = min(due, key=lambda e: (e[0], e[1]))
            if e[3] is None:
                self._ev.remove(e)
            else:
                e[0] += e[3]
                self._seq += 1
                e[1] = self._seq
            e[2]()
            fired += 1
        return fired


# ---------- screen ----------
_ANCHORS = ("topleft", "midtop", "topright", "midleft", "center", "midright", "bottomleft", "midbottom",
            "bottomright")
_IGNORED = {"fontname", "sysfontname", "antialias", "bold", "italic", "underline", "gcolor", "surf", "cache"}


def _text_opts(kw, where):
    """ptext's options as the app paints them: colour, size, background, alignment and effects."""
    c = color
    o = {"c": c(kw.pop("color", "white")), "s": _num(kw.pop("fontsize", 24), "fontsize")}
    bg = kw.pop("background", None)
    if bg is not None:
        o["bg"] = c(bg)
    align = kw.pop("align", None)   # by default the lines line up on the anchor's side
    if align is not None:
        if align not in ("left", "center", "right"):
            raise ValueError("align must be 'left', 'center' or 'right', not %r" % (align,))
        o["al"] = align
    o["lh"] = _num(kw.pop("lineheight", 1.0), "lineheight")
    width = kw.pop("width", None)
    if width is not None:
        o["w"] = _num(width, "width")
    if "alpha" in kw:
        o["a"] = max(0.0, min(1.0, float(_num(kw.pop("alpha"), "alpha"))))
    owidth, ocolor = kw.pop("owidth", None), kw.pop("ocolor", "black")
    if owidth:
        o["ow"], o["oc"] = _num(owidth, "owidth"), c(ocolor)
    shadow, scolor = kw.pop("shadow", None), kw.pop("scolor", "black")
    if shadow:
        o["sh"], o["sc"] = _point(shadow, "shadow"), c(scolor)
    angle = kw.pop("angle", 0)
    if angle:
        o["an"] = _num(angle, "angle")
    for k in list(kw):
        if k in _IGNORED:
            kw.pop(k)
    if kw:
        raise TypeError("%s() got an unexpected keyword argument %r" % (where, next(iter(kw))))
    return o


class _Draw:
    def __init__(self, screen):
        self._s = screen

    def _w(self, width):
        width = _num(width, "width")
        if width < 0:
            raise ValueError("the width of a line can't be negative")
        return width

    def line(self, start, end, color_, width=1):
        self._s._add(["line"] + _point(start, "start") + _point(end, "end") + [color(color_), self._w(width)])

    def circle(self, pos, radius, color_, width=1):
        self._s._add(["circle"] + _point(pos) + [_num(radius, "radius"), color(color_), False, self._w(width)])

    def filled_circle(self, pos, radius, color_):
        self._s._add(["circle"] + _point(pos) + [_num(radius, "radius"), color(color_), True, 0])

    # like Pygame Zero, rect() and filled_rect() want a Rect, not a tuple
    def rect(self, rect, color_, width=1):
        if not isinstance(rect, Rect):
            raise TypeError("screen.draw.rect() requires a rect to draw")
        self._s._add(["rect", rect.x, rect.y, rect.w, rect.h, color(color_), False, self._w(width)])

    def filled_rect(self, rect, color_):
        if not isinstance(rect, Rect):
            raise TypeError("screen.draw.filled_rect() requires a rect to draw")
        self._s._add(["rect", rect.x, rect.y, rect.w, rect.h, color(color_), True, 0])

    def polygon(self, points, color_, width=1):
        self._s._add(["poly", [_point(p, "point") for p in points], color(color_), False, self._w(width)])

    def filled_polygon(self, points, color_):
        self._s._add(["poly", [_point(p, "point") for p in points], color(color_), True, 0])

    def text(self, text, pos=None, **kw):
        anchor, point = "topleft", pos
        for k in _ANCHORS:
            if k in kw:
                anchor, point = k, kw.pop(k)
        if point is None:
            point = (0, 0)
        self._s._add(["text", str(text)] + _point(point) + [anchor, _text_opts(kw, "text")])

    def textbox(self, text, rect, **kw):
        r = rect if isinstance(rect, Rect) else Rect(rect)
        self._s._add(["textbox", str(text), r.x, r.y, r.w, r.h, _text_opts(kw, "textbox")])


class Screen:
    """The game window: screen.fill, screen.clear and screen.draw.<shape>."""
    def __init__(self, width, height):
        self.width, self.height = width, height
        self.draw = _Draw(self)
        self.cmds = []

    def _add(self, cmd):
        self.cmds.append(cmd)

    def bounds(self):
        return Rect(0, 0, self.width, self.height)

    def fill(self, color_, gcolor=None):
        c = color(color_)
        # everything drawn before in this step is covered: no need to send it
        self.cmds = [["fill", c, None if gcolor is None else color(gcolor)]]

    def clear(self):
        self.cmds = [["fill", "#000000", None]]

    def blit(self, *a, **k):
        raise NotImplementedError("images aren't available in Arcode yet: draw with screen.draw")


class _Missing:
    def __init__(self, what):
        self._what = what

    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        raise NotImplementedError("%s aren't available in Arcode yet" % self._what)

    def __call__(self, *a, **k):
        raise NotImplementedError("%s aren't available in Arcode yet" % self._what)


def Actor(*a, **k):
    raise NotImplementedError("Actor needs image files, which Arcode doesn't have yet: draw with screen.draw")


# ---------- the game ----------
HOOKS = {"draw": (), "update": ("dt",), "on_key_down": ("key", "mod", "unicode"), "on_key_up": ("key", "mod"),
         "on_mouse_down": ("pos", "button"), "on_mouse_up": ("pos", "button"), "on_mouse_move": ("pos", "rel", "buttons")}
MAX_SIDE = 2000


def uses_pgzero(src):
    """A program that imports pgzrun (or pgzero) gets Pygame Zero's names, like on a computer."""
    return bool(re.search(r"\b(pgzrun|pgzero)\b", src))


class _Quit(SystemExit):
    pass


class Game:
    def __init__(self, ns):
        self.ns = ns
        self.screen = Screen(800, 600)
        self.keyboard = Keyboard()
        self.clock = Clock()
        self.hooks = {}
        self.started = False     # pgzrun.go() was called
        self.over = False
        self.frames = 0
        self.mouse_pos = (0, 0)
        self.held = set()
        self.title = "Pygame Zero"

    def names(self):
        """What Pygame Zero gives every game without importing anything."""
        return {"screen": self.screen, "keyboard": self.keyboard, "keys": keys, "keymods": keymods, "mouse": mouse,
                "clock": self.clock, "Rect": Rect, "ZRect": ZRect, "Actor": Actor, "exit": self.exit,
                "sounds": _Missing("sounds"), "music": _Missing("music"), "images": _Missing("images"),
                "tone": _Missing("tones"), "animate": _Missing("animations")}

    def install(self):
        """Puts the names in the program and makes `import pgzrun` and `from pgzero.builtins import *` work."""
        self.ns.update(self.names())
        run = types.ModuleType("pgzrun")
        run.go = self.go
        run._tester = lambda: Tester(self)   # for the checks: plays the game without a screen
        sys.modules["pgzrun"] = run
        pkg = types.ModuleType("pgzero")
        pkg.__path__ = []
        pkg.__version__ = "1.2.1"
        blt = types.ModuleType("pgzero.builtins")
        blt.__dict__.update(self.names())
        blt.__all__ = list(self.names())
        pkg.builtins = blt
        sys.modules["pgzero"] = pkg
        sys.modules["pgzero.builtins"] = blt

    def go(self):
        self.started = True

    def exit(self, *a):
        raise _Quit()

    def setup(self):
        """After the program's own lines: the window's size and title, and the hooks it defined."""
        ns = self.ns
        for name in ("WIDTH", "HEIGHT"):
            v = ns.get(name, 800 if name == "WIDTH" else 600)
            if not _real(v) or not 1 <= v <= MAX_SIDE:
                raise ValueError("%s must be a number from 1 to %d, not %r" % (name, MAX_SIDE, v))
        self.screen.width, self.screen.height = int(ns.get("WIDTH", 800)), int(ns.get("HEIGHT", 600))
        self.title = str(ns.get("TITLE", "Pygame Zero"))
        for name, allowed in HOOKS.items():
            f = ns.get(name)
            if f is None:
                continue
            if not callable(f):
                raise TypeError("%s must be a function" % name)
            try:
                params = list(inspect.signature(f).parameters.values())
            except (TypeError, ValueError):
                params = []
            wanted = []
            for p in params:
                if p.kind in (p.VAR_POSITIONAL, p.VAR_KEYWORD):
                    continue
                if p.name not in allowed:
                    if allowed:
                        raise TypeError("%s() can only take %s, not '%s'" % (name, ", ".join(allowed), p.name))
                    raise TypeError("%s() takes no parameters, not '%s'" % (name, p.name))
                wanted.append(p.name)
            self.hooks[name] = (f, wanted)
        return {"w": self.screen.width, "h": self.screen.height, "title": self.title, "hooks": sorted(self.hooks)}

    def _call(self, name, **given):
        hook = self.hooks.get(name)
        if hook:
            f, wanted = hook
            f(**{k: given[k] for k in wanted})
            return True
        return False

    def _event(self, e):
        """One event from the app; True when a hook was called."""
        t = e.get("t")
        if t in ("down", "up"):
            k = _KEYS[_KEYNAMES.get(str(e.get("key", "")).lower(), "UNKNOWN")]
            mod = int(e.get("mod") or 0)
            if t == "down":
                self.keyboard._down.add(k)
                return self._call("on_key_down", key=k, mod=mod, unicode=str(e.get("unicode") or ""))
            self.keyboard._down.discard(k)
            return self._call("on_key_up", key=k, mod=mod)
        if t in ("mdown", "mup", "move"):
            p = e.get("pos") or (0, 0)
            pos = (int(p[0]), int(p[1]))
            if t == "move":
                rel = (pos[0] - self.mouse_pos[0], pos[1] - self.mouse_pos[1])
                self.mouse_pos = pos
                return self._call("on_mouse_move", pos=pos, rel=rel,
                                  buttons={_BUTTONS[b] for b in self.held if b in _BUTTONS})
            b = int(e.get("button") or 1)
            self.mouse_pos = pos
            if t == "mdown":
                if b < 4:
                    self.held.add(b)
                return self._call("on_mouse_down", pos=pos, button=_BUTTONS.get(b, mouse.LEFT))
            self.held.discard(b)
            return self._call("on_mouse_up", pos=pos, button=_BUTTONS.get(b, mouse.LEFT))
        if t == "blur":
            self.keyboard._down.clear()
            self.held.clear()
        if t == "quit":       # the window's X: the game ends, as on a computer
            raise _Quit()
        # the window changed size: draw() again, so the picture is sharp at the new size
        return t == "redraw"

    def step(self, dt, events=()):
        """One step of the game, in Pygame Zero's order: events, clock, update(dt), draw().
        Returns the drawing commands and whether the game goes on; errors in the hooks go up to the caller."""
        if self.over:
            return [], False
        self.screen.cmds = []
        try:
            handled = False
            for e in events:
                handled = self._event(e) or handled
            fired = self.clock.tick(dt)
            updated = self._call("update", dt=dt)
            # like Pygame Zero, draw() only runs when something may have changed
            if self.frames == 0 or handled or fired or updated:
                self._call("draw")
        except SystemExit:
            self.over = True
            return self.screen.cmds, False
        finally:
            self.frames += 1
        return self.screen.cmds, True

    def wait(self):
        """How long the app can wait before the next step when no event comes: 0 with update(),
        the time to the next clock call, or -1 for 'only when something happens'."""
        if "update" in self.hooks:
            return 0
        n = self.clock.next_in()
        return -1 if n is None else n


# ---------- playing a game without a screen, for the checks ----------
# app key names (as the page sends them) from Pygame Zero's names
_APPKEY = {}
for _k, _v in _KEYNAMES.items():
    _APPKEY.setdefault(_v, _k)
_ALIASES = {"ENTER": "RETURN", "ESC": "ESCAPE", "CTRL": "LCTRL", "ALT": "LALT", "SHIFT": "LSHIFT"}


def _key_event_name(key):
    """'right', 'space', 'a', '1', keys.RIGHT... -> the key's name as the page sends it."""
    name = key.name if isinstance(key, _Code) else str(key).upper()
    name = _ALIASES.get(name, name)
    if len(name) == 1 and name.isdigit():
        name = "K_" + name
    if name not in _APPKEY:
        raise ValueError("unknown key: %r" % (key,))
    return _APPKEY[name]


class Tester:
    """Plays a game without a screen, for the level checks and the course checks: keys, clicks and time go in,
    the picture on the screen and the program's variables come out.

        import pgzrun
        t = pgzrun._tester()            # after the program's own lines
        t.hold("right", 10)             # 10 steps (1/60 s each) with the key held down
        print(t.var("x"), t.texts(), t.rects("red"))

    What the game prints while it's played goes to t.printed, not among the check's own lines.
    An error in the game stops the check with that error, like when the game is played."""

    def __init__(self, game):
        self.g = game
        if not getattr(game, "_set_up", False):
            game.setup()
            game._set_up = True
        self.queue = []
        self.picture = []     # what is on the screen now: the steps since the last fill() or clear()
        self.printed = ""
        self.steps = 0

    # --- what goes in
    def press(self, key):
        name = _key_event_name(key)
        self.queue.append({"t": "down", "key": name, "unicode": name if len(name) == 1 else ""})
        return self

    def release(self, key):
        self.queue.append({"t": "up", "key": _key_event_name(key)})
        return self

    def tap(self, key):
        """A short press: down for one step, then up."""
        return self.press(key).step().release(key).step()

    def write(self, text):
        """Types text a key at a time, each key with its character (what pygame's event.unicode gives)."""
        for ch in str(text):
            try:
                name = _key_event_name(ch)
            except ValueError:
                name = ch
            self.queue.append({"t": "down", "key": name, "unicode": ch})
            self.step()
            self.queue.append({"t": "up", "key": name})
        return self.step()

    def hold(self, key, steps=10):
        """Held down for some steps, then let go."""
        return self.press(key).step(steps).release(key).step()

    def click(self, pos, button=1):
        pos = [int(pos[0]), int(pos[1])]
        self.queue += [{"t": "mdown", "pos": pos, "button": int(button)}, {"t": "mup", "pos": pos, "button": int(button)}]
        return self.step()

    def move(self, pos):
        self.queue.append({"t": "move", "pos": [int(pos[0]), int(pos[1])]})
        return self.step()

    def quit(self):
        """The window closed with its X (pygame's QUIT event; a Pygame Zero game just ends)."""
        self.queue.append({"t": "quit"})
        return self.step()

    def step(self, n=1, dt=1 / 60):
        """n steps of the game, as the page does them: events, clock, update(dt), draw()."""
        for _ in range(int(n)):
            if self.g.over:
                break
            events, self.queue = self.queue, []
            out = io.StringIO()
            try:
                with contextlib.redirect_stdout(out):
                    cmds, _alive = self.g.step(dt, events)
            finally:
                self.printed += out.getvalue()
            if cmds and cmds[0][0] == "fill":
                self.picture = list(cmds)
            else:
                self.picture.extend(cmds)
            self.steps += 1
        return self

    def wait(self, seconds):
        """Lets time pass, in steps of 1/60 of a second."""
        return self.step(max(1, round(seconds * 60)))

    # --- what comes out
    def var(self, name, default=None):
        return self.g.ns.get(name, default)

    @property
    def over(self):
        """True after exit()."""
        return self.g.over

    @property
    def started(self):
        """True when the game started: pgzrun.go(), or pygame's loop."""
        return self.g.started

    @property
    def size(self):
        return (self.g.screen.width, self.g.screen.height)

    @property
    def title(self):
        return self.g.title

    @property
    def hooks(self):
        return sorted(self.g.hooks)

    def background(self):
        """The colour of the last fill() or clear(), as CSS (None if the screen was never filled)."""
        return self.picture[0][1] if self.picture and self.picture[0][0] == "fill" else None

    def texts(self):
        return [c[1] for c in self.picture if c[0] in ("text", "textbox")]

    def text(self):
        """All the text on the screen, one piece per line."""
        return "\n".join(self.texts())

    def _match(self, c, col):
        return col is None or c == color(col)

    def rects(self, col=None):
        """(x, y, width, height) of the rectangles on the screen (filled or not), optionally of one colour."""
        return [tuple(c[1:5]) for c in self.picture if c[0] == "rect" and self._match(c[5], col)]

    def circles(self, col=None):
        """(x, y, radius) of the circles on the screen, optionally of one colour."""
        return [tuple(c[1:4]) for c in self.picture if c[0] == "circle" and self._match(c[4], col)]

    def lines(self, col=None):
        return [tuple(c[1:5]) for c in self.picture if c[0] == "line" and self._match(c[5], col)]

    def shapes(self):
        """How many of each kind are on the screen, e.g. {'rect': 3, 'text': 1}."""
        n = {}
        for c in self.picture:
            if c[0] != "fill":
                n[c[0]] = n.get(c[0], 0) + 1
        return n


# ================= pygame, the library under Pygame Zero =================
# A game written with pygame has its own loop: `while running:` reads the events, moves things, draws and calls
# pygame.display.flip(). In the browser that loop can't run on its own, so the program is split where the loop
# is: the lines before it run as usual, then the app runs the loop's body once per frame (with the events of
# that frame), and the lines after it run when the loop ends. Everything else works as on a computer.
import ast

QUIT, KEYDOWN, KEYUP, MOUSEMOTION, MOUSEBUTTONDOWN, MOUSEBUTTONUP, NOEVENT = 256, 768, 769, 1024, 1025, 1026, 0
_EVENT_NAMES = {QUIT: "Quit", KEYDOWN: "KeyDown", KEYUP: "KeyUp", MOUSEMOTION: "MouseMotion",
                MOUSEBUTTONDOWN: "MouseButtonDown", MOUSEBUTTONUP: "MouseButtonUp", NOEVENT: "NoEvent"}
# the hidden tests come after this line: the program before it is the learner's
TEST_MARK = "# ~~ arcode: prova ~~"
# pygame's names for the keys: K_LEFT, K_SPACE, K_a, K_1... (the same numbers as Pygame Zero's keys)
_PG_KEYS = {}
for _name, _code in _KEYCODES.items():
    if len(_name) == 1:
        _PG_KEYS["K_" + _name.lower()] = _code
    elif _name.startswith("K_"):
        _PG_KEYS[_name] = _code
    else:
        _PG_KEYS["K_" + _name] = _code
_PG_KEYS["K_KP_ENTER"] = 1073741912
_KEY_LABEL = {v: k[2:].lower() for k, v in _PG_KEYS.items()}
_KEY_LABEL.update({13: "return", 27: "escape", 32: "space", 8: "backspace", 1073741904: "left", 1073741903: "right",
                   1073741906: "up", 1073741905: "down"})


def uses_pygame(src):
    """A program written with pygame (and not with Pygame Zero, which imports pygame by itself)."""
    return bool(re.search(r"^[ \t]*(import[ \t]+pygame\b|from[ \t]+pygame\b)", src, re.M)) and not uses_pgzero(src)


class error(RuntimeError):
    """pygame.error"""


class _Break(BaseException):
    """break in the game's loop: the loop ends"""


class _Continue(BaseException):
    """continue in the game's loop: on to the next frame"""


class PRect(Rect):
    """pygame's Rect: like Pygame Zero's, but with whole numbers (fractions are cut off, as pygame does)."""
    __slots__ = ()

    def __setattr__(self, k, v):
        if k in ("x", "y", "w", "h"):
            v = int(_num(v, "Rect"))
        object.__setattr__(self, k, v)

    centerx = property(lambda s: s.x + s.w // 2, lambda s, v: setattr(s, "x", v - s.w // 2))
    centery = property(lambda s: s.y + s.h // 2, lambda s, v: setattr(s, "y", v - s.h // 2))


class _TextRect(PRect):
    """The rect of a text (text.get_rect(center=...)): it remembers which point was given, so the text drawn with
    blit sits exactly there, as the app measures it."""
    __slots__ = ("_anchor",)

    def __setattr__(self, k, v):
        PRect.__setattr__(self, k, v)
        if k in _ANCHORS:
            object.__setattr__(self, "_anchor", (k, _point(v)))
        elif k != "_anchor":
            object.__setattr__(self, "_anchor", None)


# about how wide the letters of pygame's own font are, as a part of their height: for font.size() and get_rect()
_NARROW, _WIDE = set("iljI.,:;'!|()[]{} "), set("mwMW@%")


def _text_size(text, size, mono=False):
    if mono:      # a font with letters all the same width (SysFont("couriernew, dejavusansmono, monospace", size))
        return int(round(len(str(text)) * size * 0.6)), int(round(size * 1.15))
    px = size * 0.6875
    w = 0.0
    for ch in str(text):
        w += 0.3 if ch in _NARROW else 0.95 if ch in _WIDE else 0.7 if ch.isupper() else 0.58
    return int(round(w * px)), int(round(px * 1.15))


class Surface:
    """The window, from pygame.display.set_mode(): fill() it, draw on it with pygame.draw, blit() texts on it."""
    def __init__(self, size=None, flags=0, *args, _game=None, **kw):
        if _game is None:
            raise NotImplementedError("in Arcode you can only draw on the window, the Surface that "
                                      "pygame.display.set_mode() gives back")
        self._g = _game
        self._w, self._h = size
        self.cmds = [["fill", "#000000", None]]

    def _add(self, cmd):
        self._g._alive()
        self.cmds.append(cmd)

    def fill(self, color_, rect=None, special_flags=0):
        c = color(color_)
        self._g._alive()
        if rect is None:
            self.cmds = [["fill", c, None]]
            return PRect(0, 0, self._w, self._h)
        r = PRect(rect)
        self._add(["rect", r.x, r.y, r.w, r.h, c, True, 0])
        return r

    def blit(self, source, dest, area=None, special_flags=0):
        if not isinstance(source, _Text):
            raise NotImplementedError("in Arcode you can blit the texts that font.render() gives back, not images yet")
        anchor = getattr(dest, "_anchor", None) if isinstance(dest, _TextRect) else None
        if anchor is None:
            if isinstance(dest, Rect):
                anchor = ("topleft", [dest.x, dest.y])
            else:
                anchor = ("topleft", _point(dest, "dest"))
        self._add(["text", source._text, anchor[1][0], anchor[1][1], anchor[0], dict(source._opts)])
        r = source.get_rect()
        setattr(r, anchor[0], anchor[1])
        return r

    def get_width(self):
        return self._w

    def get_height(self):
        return self._h

    def get_size(self):
        return (self._w, self._h)

    def get_rect(self, **kw):
        r = PRect(0, 0, self._w, self._h)
        for k, v in kw.items():
            setattr(r, k, v)
        return r

    def __repr__(self):
        return "<Surface(%dx%dx32)>" % (self._w, self._h)


class _Text:
    """What font.render() gives back: a text to blit on the window."""
    def __init__(self, text, opts):
        self._text, self._opts = text, opts
        self._size = _text_size(text, opts["s"], opts.get("f") == "mono")

    def get_width(self):
        return self._size[0]

    def get_height(self):
        return self._size[1]

    def get_size(self):
        return self._size

    def get_rect(self, **kw):
        r = _TextRect(0, 0, self._size[0], self._size[1])
        object.__setattr__(r, "_anchor", None)
        for k, v in kw.items():
            setattr(r, k, v)
        return r

    def set_alpha(self, *a):
        pass

    def __repr__(self):
        return "<Surface(%dx%dx32)>" % self._size


class Font:
    """pygame.font.Font(None, 28): pygame's own font, the one Pygame Zero uses for screen.draw.text, at size 28."""
    def __init__(self, name=None, size=12, _mono=False):
        if name is not None and not isinstance(name, str):
            raise TypeError("the font's name must be a text or None")
        self._px = _num(size, "size")
        if self._px <= 0:
            raise ValueError("the size of a font must be more than 0")
        self._mono = _mono

    def render(self, text, antialias, color_, background=None):
        if text is None:
            text = ""
        if not isinstance(text, str):
            raise TypeError("text must be a str, not %s" % type(text).__name__)
        o = {"c": color(color_), "s": self._px}
        if self._mono:
            o["f"] = "mono"
        if background is not None:
            o["bg"] = color(background)
        return _Text(text, o)

    def size(self, text):
        return _text_size(text, self._px, self._mono)

    def get_height(self):
        return _text_size("", self._px, self._mono)[1]

    get_linesize = get_height

    def set_bold(self, value):
        pass

    def set_italic(self, value):
        pass


class Event:
    """An event: its type (pygame.KEYDOWN, pygame.QUIT...) and what goes with it (key, pos, button...)."""
    def __init__(self, type, dict=None, **kw):
        self.type = int(type)
        d = {}
        if dict:
            d.update(dict)
        d.update(kw)
        self.__dict__.update(d)
        self._names = list(d)

    @property
    def dict(self):
        return {k: getattr(self, k) for k in self._names}

    def __repr__(self):
        return "<Event(%d-%s %s)>" % (self.type, _EVENT_NAMES.get(self.type, "UserEvent"), self.dict)

    def __eq__(self, o):
        return isinstance(o, Event) and self.type == o.type and self.dict == o.dict


class _Pressed:
    """pygame.key.get_pressed(): pressed[pygame.K_LEFT] is True while the key is held down."""
    def __init__(self, down):
        self._down = frozenset(down)

    def __getitem__(self, k):
        return int(k) in self._down

    def __len__(self):
        return 512


class PClock:
    """pygame.time.Clock(): clock.tick(60) waits so that the loop goes round 60 times a second, and gives back the
    milliseconds since the last tick."""
    def __init__(self, game):
        self._g = game
        self._last = game.t
        self._time = 0
        self._fps = 0.0

    def tick(self, framerate=0):
        framerate = _num(framerate, "framerate")
        if framerate > 0:
            self._g.fps = min(60, framerate)
        now = self._g.t
        ms = int(round(now * 1000)) - int(round(self._last * 1000))
        self._last = now
        self._time = ms
        self._fps = 1000 / ms if ms > 0 else self._fps
        return ms

    tick_busy_loop = tick

    def get_time(self):
        return self._time

    get_rawtime = get_time

    def get_fps(self):
        return self._fps


# their own names, so as not to hide Pygame Zero's Rect and Clock above; the program sees them as pygame's
PClock.__name__ = PClock.__qualname__ = "Clock"
PRect.__name__ = PRect.__qualname__ = "Rect"


def _no_wait(name):
    def f(*a, **k):
        raise NotImplementedError("pygame.time.%s() stops everything: in Arcode the game goes on a frame at a time, "
                                  "so count the time with the milliseconds that clock.tick(60) gives back" % name)
    return f


def _walk_scope(node):
    """The nodes inside a statement, without going into the functions and classes defined there."""
    todo = [node]
    while todo:
        n = todo.pop()
        yield n
        for c in ast.iter_child_nodes(n):
            if not isinstance(c, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
                todo.append(c)


def _is_game_loop(w):
    """A while that reads the events, shows the frame or ticks the clock: the game's loop."""
    for n in _walk_scope(w):
        if not (isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)):
            continue
        f, base = n.func.attr, n.func.value
        owner = base.attr if isinstance(base, ast.Attribute) else base.id if isinstance(base, ast.Name) else ""
        if (owner == "event" and f in ("get", "poll", "wait", "pump")) or (owner == "display" and f in ("flip", "update")) or f == "tick":
            return True
    return False


class _Exits(ast.NodeTransformer):
    """break and continue of the game's loop become exceptions, so its body can run one frame at a time."""
    def _raise(self, name, n):
        return ast.copy_location(ast.Raise(exc=ast.Call(func=ast.Name(id=name, ctx=ast.Load()), args=[], keywords=[]),
                                           cause=None), n)

    def visit_Break(self, n):
        return self._raise("__pp_break__", n)

    def visit_Continue(self, n):
        return self._raise("__pp_continue__", n)

    def _inner_loop(self, n):
        # a loop inside the game's loop keeps its own break and continue; its else belongs to the game's loop
        n.orelse = self.block(n.orelse)
        return n

    visit_For = visit_AsyncFor = visit_While = _inner_loop

    def _skip(self, n):
        return n

    visit_FunctionDef = visit_AsyncFunctionDef = visit_ClassDef = visit_Lambda = _skip

    def block(self, stmts):
        out = []
        for st in stmts:
            r = self.visit(st)
            if r is None:
                continue
            out.extend(r if isinstance(r, list) else [r])
        return out


class PyGame:
    """A program written with pygame, played a frame at a time: what pygame.display.flip() showed is the picture."""

    def __init__(self, ns, src=""):
        self.ns = ns
        self.src = src
        self.t = 0.0
        self.started = False
        self.over = False
        self.frames = 0
        self.window = None
        self.title = "pygame window"
        self.presented = None
        self.pending = []
        self.held = set()
        self.buttons = set()
        self.mouse_pos = (0, 0)
        self.mod = 0
        self.fps = None
        self.initialized = False
        self.closed = False
        self.loop = None
        self._set_up = False
        self.screen = types.SimpleNamespace(width=0, height=0, cmds=[])

    # ---- the pygame module this program imports
    def module(self):
        g = self
        pg = types.ModuleType("pygame")
        pg.__path__ = []
        pg.__version__ = "2.6.1"
        pg.ver = "2.6.1"
        pg.error = error
        pg.Rect = pg.FRect = PRect
        pg.Surface = Surface
        pg.Color = _Missing("pygame.Color objects (write colours as \"#rrggbb\", (r, g, b) or a name)")

        def init():
            g.initialized, g.closed = True, False
            return (5, 0)

        def quit_():
            g.closed = True

        pg.init, pg.quit, pg.get_init = init, quit_, lambda: g.initialized and not g.closed
        consts = {"QUIT": QUIT, "KEYDOWN": KEYDOWN, "KEYUP": KEYUP, "MOUSEMOTION": MOUSEMOTION, "MOUSEBUTTONDOWN": MOUSEBUTTONDOWN,
                  "MOUSEBUTTONUP": MOUSEBUTTONUP, "NOEVENT": NOEVENT, "USEREVENT": 32866, "BUTTON_LEFT": 1, "BUTTON_MIDDLE": 2,
                  "BUTTON_RIGHT": 3, "KMOD_NONE": 0, "KMOD_SHIFT": 3, "KMOD_CTRL": 192, "KMOD_ALT": 768}
        consts.update(_PG_KEYS)
        for k, v in consts.items():
            setattr(pg, k, v)
        loc = types.ModuleType("pygame.locals")
        loc.__dict__.update(consts)
        loc.Rect, loc.Color = PRect, pg.Color
        loc.__all__ = list(consts) + ["Rect"]

        disp = types.ModuleType("pygame.display")

        def set_mode(size=(0, 0), flags=0, depth=0, display=0, vsync=0):
            w, h = _point(size, "size")
            if not 1 <= w <= MAX_SIDE or not 1 <= h <= MAX_SIDE:
                raise error("the window must be from 1 to %d pixels wide and high, not %r" % (MAX_SIDE, tuple(size)))
            if g.window is None or (int(w), int(h)) != g.window.get_size():
                g.window = Surface((int(w), int(h)), _game=g)
            g.closed = False
            g.screen.width, g.screen.height = g.window.get_size()
            return g.window

        def set_caption(title, icontitle=None):
            g.title = str(title)

        def flip():
            g._alive()
            if g.window is None:
                raise error("there's no window to show: call pygame.display.set_mode() first")
            g.presented = list(g.window.cmds)

        disp.set_mode, disp.set_caption, disp.flip = set_mode, set_caption, flip
        disp.update = lambda *rects: flip()
        disp.get_caption = lambda: (g.title, g.title)
        disp.get_surface = lambda: g.window
        disp.init, disp.quit, disp.get_init = (lambda: None), (lambda: None), (lambda: True)

        draw = types.ModuleType("pygame.draw")

        def on(surface):
            if surface is not g.window or g.window is None:
                raise TypeError("pygame.draw draws on the window: its first argument is the Surface that "
                                "pygame.display.set_mode() gave back")
            return surface

        def rect(surface, color_, rect_, width=0, border_radius=0, **kw):
            r = PRect(rect_)
            w = _num(width, "width")
            if w >= 0:
                on(surface)._add(["rect", r.x, r.y, r.w, r.h, color(color_), w == 0, w])
            return r

        def circle(surface, color_, center, radius, width=0, **kw):
            c, rad, w = _point(center, "center"), _num(radius, "radius"), _num(width, "width")
            if w >= 0 and rad > 0:
                on(surface)._add(["circle", c[0], c[1], rad, color(color_), w == 0, w])
            return PRect(c[0] - rad, c[1] - rad, 2 * rad, 2 * rad)

        def line(surface, color_, start_pos, end_pos, width=1):
            a, b = _point(start_pos, "start_pos"), _point(end_pos, "end_pos")
            on(surface)._add(["line", a[0], a[1], b[0], b[1], color(color_), max(1, _num(width, "width"))])
            return PRect(min(a[0], b[0]), min(a[1], b[1]), abs(a[0] - b[0]) + 1, abs(a[1] - b[1]) + 1)

        def lines(surface, color_, closed, points, width=1):
            pts = [_point(q, "point") for q in points]
            if closed and len(pts) > 2:
                pts.append(pts[0])
            for a, b in zip(pts, pts[1:]):
                line(surface, color_, a, b, width)

        def polygon(surface, color_, points, width=0):
            pts = [_point(q, "point") for q in points]
            w = _num(width, "width")
            on(surface)._add(["poly", pts, color(color_), w == 0, w])
            xs, ys = [q[0] for q in pts] or [0], [q[1] for q in pts] or [0]
            return PRect(min(xs), min(ys), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1)

        def ellipse(surface, color_, rect_, width=0):
            r = PRect(rect_)
            if r.w != r.h:
                raise NotImplementedError("ellipses that aren't circles aren't available in Arcode yet: use pygame.draw.circle")
            return circle(surface, color_, (r.x + r.w / 2, r.y + r.h / 2), r.w / 2, width)

        draw.rect, draw.circle, draw.line, draw.lines, draw.polygon, draw.ellipse = rect, circle, line, lines, polygon, ellipse
        draw.aaline = lambda surface, color_, a, b, blend=1: line(surface, color_, a, b, 1)
        draw.aalines = lambda surface, color_, closed, points, blend=1: lines(surface, color_, closed, points, 1)

        ev = types.ModuleType("pygame.event")

        def get(eventtype=None, pump=True, exclude=None):
            g._alive()
            if eventtype is None and exclude is None:
                out, g.pending = g.pending, []
                return out
            want = None if eventtype is None else set(eventtype if isinstance(eventtype, (list, tuple, set)) else [eventtype])
            skip = set() if exclude is None else set(exclude if isinstance(exclude, (list, tuple, set)) else [exclude])
            out = [e for e in g.pending if (want is None or e.type in want) and e.type not in skip]
            g.pending = [e for e in g.pending if e not in out]
            return out

        def poll():
            g._alive()
            return g.pending.pop(0) if g.pending else Event(NOEVENT)

        def wait(timeout=0):
            raise NotImplementedError("pygame.event.wait() stops the program until something happens: in Arcode the "
                                      "game goes on a frame at a time, so read the events with pygame.event.get() in the loop")

        ev.get, ev.poll, ev.wait, ev.Event = get, poll, wait, Event
        ev.pump = lambda: None
        ev.clear = lambda *a, **k: g.pending.clear()
        ev.post = lambda e: g.pending.append(e)
        ev.set_blocked = ev.set_allowed = ev.set_grab = lambda *a, **k: None
        pg.event = ev

        key = types.ModuleType("pygame.key")
        key.get_pressed = lambda: _Pressed(g.held)
        key.get_mods = lambda: g.mod
        key.name = lambda k, use_compat=True: _KEY_LABEL.get(int(k), "unknown key")
        key.set_repeat = lambda *a: None
        key.get_focused = lambda: True

        ms = types.ModuleType("pygame.mouse")
        ms.get_pos = lambda: g.mouse_pos
        ms.get_pressed = lambda num_buttons=3: tuple(b in g.buttons for b in range(1, num_buttons + 1))
        ms.set_visible = lambda v: True
        ms.get_rel = lambda: (0, 0)

        tm = types.ModuleType("pygame.time")
        tm.Clock = lambda: PClock(g)
        tm.get_ticks = lambda: int(round(g.t * 1000))
        tm.delay, tm.wait = _no_wait("delay"), _no_wait("wait")

        ft = types.ModuleType("pygame.font")
        ft.Font = Font
        # SysFont: the system's fonts; the ones with letters all the same width (mono, courier...) are drawn as such
        ft.SysFont = lambda name, size, bold=False, italic=False: Font(
            None, size, _mono=bool(re.search(r"mono|courier|consol|menlo", str(name or ""), re.I)))
        ft.init = ft.quit = lambda: None
        ft.get_init = lambda: True
        ft.get_default_font = lambda: "freesansbold.ttf"

        rectmod = types.ModuleType("pygame.rect")
        rectmod.Rect = PRect
        ver = types.ModuleType("pygame.version")
        ver.ver = ver.vernum = "2.6.1"
        mods = {"display": disp, "draw": draw, "event": ev, "key": key, "mouse": ms, "time": tm, "font": ft,
                "locals": loc, "rect": rectmod, "version": ver}
        for name, what in (("mixer", "sounds"), ("image", "images"), ("transform", "images"), ("sprite", "sprites")):
            mods[name] = _Missing(what)
        for name, m in mods.items():
            setattr(pg, name, m)
        return pg, mods

    def install(self):
        """Makes `import pygame` (and `from pygame.locals import *`) give this program the pygame above."""
        pg, mods = self.module()
        sys.modules["pygame"] = pg
        for name, m in mods.items():
            if isinstance(m, types.ModuleType):
                sys.modules["pygame." + name] = m
            else:
                sys.modules.pop("pygame." + name, None)
        pg._tester = lambda: Tester(self)     # for the checks: plays the game without a screen
        self.ns["__pp_pygame_start__"] = self.start
        self.ns["__pp_break__"], self.ns["__pp_continue__"] = _Break, _Continue

    # ---- the program, split around its loop
    def compile(self, src, filename):
        """The program's code, with the game's loop taken out: it runs a frame at a time (see step)."""
        head, tail, tail_line = src, "", 0
        i = src.find("\n" + TEST_MARK + "\n")
        if i >= 0:
            head, tail = src[:i + 1], src[i + 1:]
            tail_line = head.count("\n")
        tree = ast.parse(head, filename)
        k = next((j for j, st in enumerate(tree.body) if isinstance(st, ast.While) and _is_game_loop(st)), None)
        if k is None:
            for n in ast.walk(tree):
                if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    for w in ast.walk(n):
                        if isinstance(w, ast.While) and _is_game_loop(w):
                            raise SyntaxError("the game's loop is inside the function %s(): in Arcode the while of the game "
                                              "goes in the program itself, outside the functions" % n.name,
                                              (filename, w.lineno, w.col_offset + 1, head.splitlines()[w.lineno - 1]))
            stmts = list(tree.body)
        else:
            main = tree.body[k]

            def block(stmts_):
                m = ast.Module(body=stmts_, type_ignores=[])
                ast.fix_missing_locations(m)
                return compile(m, filename, "exec")

            test = ast.Expression(body=main.test)
            ast.fix_missing_locations(test)
            self.loop = (compile(test, filename, "eval"), block(_Exits().block(main.body)),
                         block(main.orelse) if main.orelse else None, block(tree.body[k + 1:]))
            start = ast.Expr(value=ast.Call(func=ast.Name(id="__pp_pygame_start__", ctx=ast.Load()), args=[], keywords=[]))
            stmts = tree.body[:k] + [ast.copy_location(start, main)]
        if tail:
            t = ast.parse(tail, filename)
            ast.increment_lineno(t, tail_line)
            stmts += t.body
        mod = ast.Module(body=stmts, type_ignores=[])
        ast.fix_missing_locations(mod)
        return compile(mod, filename, "exec")

    def start(self):
        """Where the loop was: from here the app runs it a frame at a time."""
        if self.window is None:
            raise error("the game has no window: open it with pygame.display.set_mode((width, height)) before the loop")
        self.started = True

    def _alive(self):
        if self.closed:
            raise error("video system not initialized")

    def setup(self):
        """The window's size and title, and which kinds of input the game reads (for the buttons on a phone)."""
        if self.window is None:
            raise error("the game has no window: open it with pygame.display.set_mode((width, height))")
        src = self.src
        hooks = ["draw", "update"]
        if re.search(r"\bKEYDOWN\b", src):
            hooks.append("on_key_down")
        if re.search(r"\bKEYUP\b", src):
            hooks.append("on_key_up")
        if re.search(r"\bMOUSEBUTTONDOWN\b", src):
            hooks.append("on_mouse_down")
        if re.search(r"\bMOUSEBUTTONUP\b", src):
            hooks.append("on_mouse_up")
        if re.search(r"\bMOUSEMOTION\b|\bmouse\.get_pos\b", src):
            hooks.append("on_mouse_move")
        self.hooks = hooks
        self._set_up = True
        return {"w": self.screen.width, "h": self.screen.height, "title": self.title, "hooks": sorted(hooks)}

    # ---- a frame
    def _event(self, e):
        t = e.get("t")
        if t in ("down", "up"):
            code = _KEYCODES[_KEYNAMES.get(str(e.get("key", "")).lower(), "UNKNOWN")]
            self.mod = int(e.get("mod") or 0)
            if t == "down":
                self.held.add(code)
                self.pending.append(Event(KEYDOWN, key=code, mod=self.mod, unicode=str(e.get("unicode") or ""), scancode=0))
            else:
                self.held.discard(code)
                self.pending.append(Event(KEYUP, key=code, mod=self.mod, unicode="", scancode=0))
        elif t in ("mdown", "mup", "move"):
            p = e.get("pos") or (0, 0)
            pos = (int(p[0]), int(p[1]))
            if t == "move":
                rel = (pos[0] - self.mouse_pos[0], pos[1] - self.mouse_pos[1])
                self.mouse_pos = pos
                self.pending.append(Event(MOUSEMOTION, pos=pos, rel=rel, buttons=tuple(b in self.buttons for b in (1, 2, 3))))
                return
            b = int(e.get("button") or 1)
            self.mouse_pos = pos
            if t == "mdown":
                if b < 4:
                    self.buttons.add(b)
                self.pending.append(Event(MOUSEBUTTONDOWN, pos=pos, button=b))
            else:
                self.buttons.discard(b)
                self.pending.append(Event(MOUSEBUTTONUP, pos=pos, button=b))
        elif t == "quit":
            self.pending.append(Event(QUIT))
        elif t == "blur":
            self.held.clear()
            self.buttons.clear()

    def _picture(self):
        pic = self.presented if self.presented is not None else [["fill", "#000000", None]]
        self.screen.cmds = pic
        return list(pic)

    def _end(self, normally):
        """The loop is over: its else (if it ended without break), then the lines after it."""
        test, body, orelse, post = self.loop
        try:
            if normally and orelse is not None:
                exec(orelse, self.ns)
            exec(post, self.ns)
        except SystemExit:
            pass
        finally:
            self.over = True

    def step(self, dt, events=()):
        """One time round the game's loop, with the time passed and the events of this frame.
        Returns what's on the screen (the last flip) and whether the game goes on; errors go up to the caller."""
        if self.over or self.loop is None:
            self.over = True
            return self._picture(), False
        self.t += dt
        for e in events:
            self._event(e)
        test, body, orelse, post = self.loop
        try:
            if not eval(test, self.ns):
                self._end(True)
                return self._picture(), False
            exec(body, self.ns)
        except _Break:
            self._end(False)
            return self._picture(), False
        except _Continue:
            pass
        except SystemExit:
            self.over = True
            return self._picture(), False
        finally:
            self.frames += 1
        return self._picture(), True

    def wait(self):
        """The loop goes round by itself: a frame every 1/60 of a second (or as clock.tick asks)."""
        return 0
