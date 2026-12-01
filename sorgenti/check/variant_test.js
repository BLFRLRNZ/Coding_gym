/* Learner variants that must pass (or fail) a level: node variant_test.js */
const { execFileSync } = require("child_process");
/* programs that write files (the 06 levels) write them here, not among the tests */
const RUN_DIR = require("path").join(__dirname, ".pyrun");
require("fs").mkdirSync(RUN_DIR, { recursive: true });
const D = require("./load.js")();
const { pgzPre } = require("./pgzpre.js");
/* input() answers from a list, without printing the prompt (like the app) */
const PRE = (inputs) => (inputs && inputs.length ? `import builtins as _b\n_q = ${JSON.stringify(inputs)}\n_b.input = lambda p="": _q.pop(0)\n` : "");
const py = (code, inputs) => {
  try { const raw = execFileSync("python3", ["-c", PRE(inputs) + pgzPre(code) + code], { cwd: RUN_DIR, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 20000 }); return { out: D.norm(raw), raw, err: null }; }
  catch (e) { return { out: D.norm(e.stdout || ""), raw: e.stdout || "", err: ((e.stderr || "").trim().split("\n").pop()) || "x" }; }
};
let fails = 0;
/* a game level is played with its sample answers (and the loaded dice, if it has them) */
function verdict(id, lang, src) {
  const l = D.LESSON_BY_ID[id], d = l[lang], inputs = d.sample || l.sample || [];
  const rig = l.rig ? "import random\nrandom.randint = lambda a, b: " + l.rig + "\n" : "";
  const r = py(rig + src, inputs);
  if (r.err) return { pass: false, why: "error: " + r.err };
  const ctx = { inputs, images: 0, out: r.out, src };
  if (!d.check(r.out, src, ctx)) return { pass: false, why: d.why ? d.why(r.out, src, ctx) : "check" };
  for (const tc of (d.tests ? d.tests(src) : []).filter(Boolean)) {
    const t = py(tc.code, tc.inputs);
    if (t.err || !tc.ok(t.out, t.raw)) return { pass: false, why: "test: " + tc.desc + (t.err ? " (" + t.err + ")" : "") };
  }
  return { pass: true };
}
function expect(id, lang, src, pass, label) {
  const v = verdict(id, lang, src);
  const ok = v.pass === pass;
  if (!ok) fails++;
  console.log((ok ? "ok   " : "FAIL ") + `${id}/${lang} ${label}` + (v.why ? ` -> ${v.why}` : ""));
}
expect("comments", "it", '# Questo programma usa print per due frasi\nprint("Questa riga resta")\n# print("Questa riga va spenta")\nprint("Anche questa resta")', true, "top comment that mentions print");
expect("comments", "it", '# print("Questa riga va spenta")\nprint("Questa riga resta")\nprint("Anche questa resta")', false, "switched-off line moved to the top");
expect("comments", "it", '#\nprint("Questa riga resta")\n# print("Questa riga va spenta")\nprint("Anche questa resta")', false, "empty top comment");
expect("comments", "it", '# Due frasi su tre\nprint("Questa riga resta")\nprint("Anche questa resta")', false, "second line deleted instead of switched off");
expect("comments", "en", '# This program uses print twice\nprint("This line stays")\n# print("This line must go")\nprint("This one stays too")', true, "top comment that mentions print");
expect("listmod", "it", 'zaino = ["mela", "corda", "mappa"]\nzaino.remove("mela")\nzaino[0] = "torcia"\nzaino.append("bussola")\nprint(zaino)', true, "remove first, then index 0");
expect("listmod", "it", 'zaino = ["mela", "corda", "mappa"]\nzaino.append("bussola")\nzaino[1] = "torcia"\nzaino.remove("mela")\nprint(zaino)', true, "append first");
expect("listmod", "it", 'zaino = ["mela", "corda", "mappa"]\nzaino[1] = "torcia"\nzaino.append("bussola")\nzaino.remove("mela")\nprint(["torcia", "mappa", "bussola"])', false, "printing the list by hand");
expect("listmod", "en", 'backpack = ["apple", "rope", "map"]\nbackpack.remove("apple")\nbackpack[0] = "torch"\nbackpack.append("compass")\nprint(backpack)', true, "remove first, then index 0");
expect("comp", "it", 'temperature = [18, 25, 31, 22, 35, 28]\nprint([t for t in temperature if t > 27])\nprint([t * 9 / 5 + 32 for t in temperature])', true, "comprehensions inside print");
expect("comp", "it", 'temperature = [18, 25, 31, 22, 35, 28]\na = [t for t in [31, 35, 28]]\nb = [x for x in [64.4, 77.0, 87.8, 71.6, 95.0, 82.4]]\nprint(a)\nprint(b)', false, "lists written by hand");
expect("objlist", "it", 'class Giocatore:\n    def __init__(self, nome, punti):\n        self.nome = nome\n        self.punti = punti\n\nsquadra = [Giocatore("Ada", 30), Giocatore("Bob", 25), Giocatore("Cleo", 40)]\nfor g in squadra:\n    print(f"{g.nome}: {g.punti}")\nprint("Vince Cleo con 40 punti")', false, "winner written by hand");
expect("objlist", "it", 'class Giocatore:\n    def __init__(self, nome, punti):\n        self.nome = nome\n        self.punti = punti\n\nsquadra = [Giocatore("Ada", 30), Giocatore("Bob", 25), Giocatore("Cleo", 40)]\nm = 0\nv = None\nfor g in squadra:\n    print(f"{g.nome}: {g.punti}")\n    if g.punti > m:\n        m = g.punti\n        v = g\nprint(f"Vince {v.nome} con {v.punti} punti")', true, "best so far starting from 0");
expect("builtins", "it", 'punti = [50, 20, 70, 30, 60, 10]\ntotale = sum(punti)\nprint(totale)\nprint(max(punti))\nprint(min(punti))\nprint(totale / len(punti))\npodio = sorted(punti, reverse=True)\nprint(podio[:3])', true, "with variables in between");
expect("builtins", "it", 'punti = [50, 20, 70, 30, 60, 10]\nprint(sum(punti))\nprint(max(punti))\nprint(min(punti))\nprint(sum(punti) / len(punti))\nprint(sorted(punti)[::-1][:3])', true, "podium by reversing the sorted list");
expect("builtins", "it", 'punti = [50, 20, 70, 30, 60, 10]\nt = 0\nfor p in punti:\n    t += p\nprint(t)\nprint(70)\nprint(10)\nprint(t / len(punti))\nprint([70, 60, 50])', false, "loops and numbers written by hand");
expect("def", "it", 'def prezzo_scontato(prezzo, sconto):\n    return prezzo - prezzo * sconto / 100\n\nprint(prezzo_scontato(80, 25) + prezzo_scontato(20, 10))', true, "one-line return, no local variable");
expect("imports", "it", 'from math import pi, sqrt\nimport random as rnd\nprint(sqrt(81))\nprint(round(2 * pi * 5, 2))\nprint(rnd.randint(1, 6))', true, "names imported in the other order");
expect("imports", "it", 'import math\nimport random as rnd\nprint(math.sqrt(81))\nprint(round(2 * math.pi * 5, 2))\nprint(rnd.randint(1, 6))', false, "math.sqrt instead of from math import");
expect("imports", "it", 'from math import sqrt, pi\nimport random\nprint(sqrt(81))\nprint(round(2 * pi * 5, 2))\nprint(random.randint(1, 6))', false, "random without the short name");
expect("pip", "it", 'try:\n    import meteo_facile\n    temperature = meteo_facile.ultima_settimana()\nexcept ImportError:\n    print("Manca meteo_facile: si installa con pip install meteo_facile")\n    temperature = [18, 21, 25, 22]\nprint("Media:", sum(temperature) / len(temperature))', true, "except ImportError");
expect("pip", "it", 'try:\n    import meteo_facile\n    temperature = meteo_facile.ultima_settimana()\nexcept:\n    print("Manca meteo_facile: si installa con pip install meteo_facile")\n    temperature = [18, 21, 25, 22]\nprint("Media:", sum(temperature) / len(temperature))', false, "bare except");
expect("pip", "it", 'print("Manca meteo_facile: si installa con pip install meteo_facile")\ntemperature = [18, 21, 25, 22]\nprint("Media:", sum(temperature) / len(temperature))', false, "no try at all");
/* the cover in 00 */
expect("build0", "it", '# Indovina il numero, di Bob\nprint("==========")\nprint("Indovina il numero")\nprint("Hai 5 tentativi")\nprint(10 // 2)\nprint("==========")', true, "= frames, title as written in the task");
expect("build0", "it", '# Il mio gioco, di Bob\nprint("==========")\nprint("Il mio gioco")\nprint("Hai 5 tentativi")\nprint(10 // 2)\nprint("==========")', false, "another title");
/* grids */
const GRID = 'campo = [\n    [".", ".", ".", "."],\n    [".", "#", ".", "T"],\n    [".", ".", ".", "."],\n]\nr = 2\nc = 3\n\n';
expect("grid", "it", GRID + 'campo[r][c] = "@"\nfor i in range(len(campo)):\n    riga = ""\n    for j in range(len(campo[i])):\n        riga += campo[i][j] + " "\n    print(riga)\nprint("Righe:", len(campo))', true, "indexes with range(len())");
expect("grid", "it", GRID + 'campo[r][c] = "@"\nfor fila in campo:\n    print(" ".join(fila))\nprint("Righe: 3")', false, "join instead of the inner loop");
expect("grid", "it", GRID + 'campo[c][r] = "@"\nfor fila in campo:\n    t = ""\n    for x in fila:\n        t += x + " "\n    print(t)\nprint("Righe: 3")', false, "column and row swapped");
expect("grid", "it", GRID + 'campo[r][c] = "@"\nfor fila in campo:\n    t = ""\n    for x in fila:\n        t += x + " "\nprint(". . . .")\nprint(". # . T")\nprint(". . . @")\nprint("Righe: 3")', false, "rows printed by hand");
/* the essentials added to 03-06: other ways that work, and the shortcuts that mustn't */
expect("listmore", "it", 'coda = ["Eva", "Bob", "Dan"]\nprint("Tocca a", coda[0])\ncoda.pop(0)\ncoda.insert(0, "Zoe")\nprint(coda)\ncoda.sort()\nprint(coda)', true, "reads the first, then pops it");
expect("listmore", "it", 'coda = ["Eva", "Bob", "Dan"]\nturno = coda.pop()\nprint("Tocca a", turno)\ncoda.insert(0, "Zoe")\nprint(coda)\ncoda.sort()\nprint(coda)', false, "pop() takes the last one");
expect("listmore", "it", 'coda = ["Eva", "Bob", "Dan"]\ncoda.pop(0)\ncoda.insert(0, "Zoe")\ncoda.sort()\nprint("Tocca a Eva")\nprint(["Zoe", "Bob", "Dan"])\nprint(["Bob", "Dan", "Zoe"])', false, "lists printed by hand");
expect("enumzip", "it", 'giocatori = ["Ada", "Bob", "Cleo"]\nruoli = ["attacco", "difesa", "porta"]\n\nfor i, g in enumerate(giocatori):\n    print(f"{i + 1}. {g}")\nfor coppia in zip(giocatori, ruoli):\n    print(coppia[0], "gioca in", coppia[1])', true, "enumerate from 0 plus 1, zip without unpacking");
expect("enumzip", "it", 'giocatori = ["Ada", "Bob", "Cleo"]\nruoli = ["attacco", "difesa", "porta"]\n\nfor i in range(len(giocatori)):\n    print(f"{i + 1}. {giocatori[i]}")\nfor i in range(len(giocatori)):\n    print(f"{giocatori[i]} gioca in {ruoli[i]}")', false, "range(len()) as before");
expect("continue", "it", 'partite = [30, -1, 50, -1, 20]\n\ntotale = 0\nvalide = 0\nfor p in partite:\n    if p < 0:\n        continue\n    totale += p\n    valide += 1\n    print("Partita:", p)\nprint("Totale:", totale)\nprint("Partite valide:", valide)', true, "any negative is skipped");
expect("continue", "it", 'partite = [30, -1, 50, -1, 20]\n\ntotale = 0\nvalide = 0\nfor p in partite:\n    if p != -1:\n        print("Partita:", p)\n        totale += p\n        valide += 1\nprint("Totale:", totale)\nprint("Partite valide:", valide)', false, "an if around everything, no continue");
expect("splitjoin", "it", 'riga = "30 45 12"\n\npezzi = riga.split(" ")\nprint("Partite:", len(pezzi))\ntotale = 0\nfor p in pezzi:\n    totale = totale + int(p)\nprint(" + ".join(pezzi) + " = " + str(totale))', true, "split on a space, the line built with +");
expect("splitjoin", "it", 'riga = "30 45 12"\n\npezzi = riga.split()\nprint("Partite:", 3)\nprint(" + ".join(["30", "45", "12"]), "=", 87)', false, "numbers written by hand");
expect("strsearch", "it", 'mosse = "SSDSSXSD"\n\nprint("Salti:", mosse.count("S"))\nif "X" in mosse:\n    print("Colpito alla mossa", mosse.find("X") + 1)\nelse:\n    print("Mai colpito")\nprint("Doppio salto in partenza:", mosse.startswith("SS"))', true, "in first, then find");
expect("strsearch", "it", 'mosse = "SSDSSXSD"\n\nprint("Salti:", mosse.count("S"))\nprint("Colpito alla mossa", mosse.find("X") + 1)\nprint("Doppio salto in partenza:", mosse.startswith("SS"))', false, "find's -1 not checked");
expect("tuple", "it", 'giocatore = (2, 3)\ntesoro = (5, 7)\n\ndef quanto_manca(da, a):\n    return (a[0] - da[0], a[1] - da[1])\n\norizzontale, verticale = quanto_manca(giocatore, tesoro)\nprint(f"Passi: {orizzontale} in orizzontale, {verticale} in verticale")\ntesoro, giocatore = giocatore, tesoro\nprint(giocatore, tesoro)', true, "indexes, brackets, the swap the other way round");
expect("tuple", "it", 'giocatore = (2, 3)\ntesoro = (5, 7)\n\ndef quanto_manca(da, a):\n    return a[0] - da[0], a[1] - da[1]\n\ndx, dy = quanto_manca(giocatore, tesoro)\nprint(f"Passi: {dx} in orizzontale, {dy} in verticale")\nvecchio = giocatore\ngiocatore = tesoro\ntesoro = vecchio\nprint(giocatore, tesoro)', false, "swap with a third variable");
expect("tuple", "it", 'giocatore = (2, 3)\ntesoro = (5, 7)\n\ndef quanto_manca(da, a):\n    return a[0] - da[0], a[1] - da[1]\n\nr = quanto_manca(giocatore, tesoro)\nprint(f"Passi: {r[0]} in orizzontale, {r[1]} in verticale")\ngiocatore, tesoro = tesoro, giocatore\nprint(giocatore, tesoro)', false, "result read with indexes, not unpacked");
expect("dictkeys", "it", 'monete = {"Ugo": 15, "Ada": 25, "Eva": 20}\n\nnomi = sorted(monete.keys())\nfor n in nomi:\n    print(n)\nvalori = monete.values()\nprint("Totale:", sum(valori))\nprint("Massimo:", max(valori))', true, "keys and values in variables");
expect("dictkeys", "it", 'monete = {"Ugo": 15, "Ada": 25, "Eva": 20}\n\nfor n in sorted(monete):\n    print(n)\nprint("Totale:", 60)\nprint("Massimo:", 25)', false, "no keys() and numbers by hand");
expect("files", "it", 'nome = "Ada"\npunti = 40\n\nwith open("record.txt", "w") as f:\n    f.write(nome)\n    f.write(" " + str(punti))\n\nwith open("record.txt") as f:\n    testo = f.read()\nchi, quanti = testo.split()\nprint(f"Record: {chi} con {quanti} punti")', true, "two writes, open without r, unpacked");
expect("files", "it", 'nome = "Ada"\npunti = 40\n\nwith open("record.txt", "w") as f:\n    f.write(f"{nome} {punti}")\n\nwith open("record.txt", "r") as f:\n    pezzi = f.read().split()\nprint(f"Record: {nome} con {punti} punti")', false, "reads the file but prints the variables");
expect("files", "it", 'nome = "Ada"\npunti = 40\n\nf = open("record.txt", "w")\nf.write(f"{nome} {punti}")\nf.close()\nf = open("record.txt", "r")\npezzi = f.read().split()\nf.close()\nprint(f"Record: {pezzi[0]} con {pezzi[1]} punti")', false, "open and close without with");
expect("filelines", "it", 'with open("partite.csv", "w") as f:\n    f.write("Ada,30\\n")\n    f.write("Bob,40\\n")\n\nwith open("partite.csv", "a") as f:\n    f.write("Cleo,55\\n")\n\ntotale = 0\nwith open("partite.csv") as f:\n    for riga in f.readlines():\n        pezzi = riga.strip().split(",")\n        print(pezzi[0] + ": " + pezzi[1])\n        totale += int(pezzi[1])\nprint("Totale:", totale)', true, "readlines and indexes");
expect("filelines", "it", 'with open("partite.csv", "w") as f:\n    f.write("Ada,30\\n")\n    f.write("Bob,40\\n")\n\nwith open("partite.csv", "w") as f:\n    f.write("Cleo,55\\n")\n\ntotale = 0\nwith open("partite.csv") as f:\n    for riga in f:\n        nome, punti = riga.strip().split(",")\n        print(f"{nome}: {punti}")\n        totale += int(punti)\nprint("Totale:", totale)', false, "w instead of a: the first lines are gone");
expect("filelines", "it", 'with open("partite.csv", "w") as f:\n    f.write("Ada,30\\n")\n    f.write("Bob,40\\n")\n\nwith open("partite.csv", "a") as f:\n    f.write("Cleo,55\\n")\n\nprint("Ada: 30")\nprint("Bob: 40")\nprint("Cleo: 55")\nprint("Totale: 125")', false, "the games printed by hand");
/* the optional tools of 05: raise and finally, :.2f, sets, sorted with key */
expect("raisefinally", "it", 'borsellino = 20\n\ndef preleva(monete, quante):\n    if monete < quante:\n        raise ValueError("monete insufficienti")\n    return monete - quante\n\ntry:\n    borsellino = preleva(borsellino, 5)\n    print("Restano", borsellino)\n    print("Restano", preleva(borsellino, 30))\nexcept ValueError as errore:\n    print(f"Errore: {errore}")\nfinally:\n    print("Fine")', true, "other names, the second print with the call inside");
expect("raisefinally", "it", 'borsellino = 20\n\ndef preleva(monete, quante):\n    if quante > monete:\n        print("Errore: monete insufficienti")\n        return monete\n    return monete - quante\n\nborsellino = preleva(borsellino, 5)\nprint("Restano", borsellino)\npreleva(borsellino, 30)\nprint("Fine")', false, "print instead of raise");
expect("raisefinally", "it", 'borsellino = 20\n\ndef preleva(monete, quante):\n    if quante > monete:\n        raise ValueError("monete insufficienti")\n    return monete - quante\n\ntry:\n    borsellino = preleva(borsellino, 5)\n    print("Restano", borsellino)\n    borsellino = preleva(borsellino, 30)\n    print("Restano", borsellino)\nexcept ValueError as e:\n    print("Errore:", e)\nprint("Fine")', false, "Fine without finally");
expect("fmt", "it", 'prezzi = [2, 1.5, 0.75]\n\ntotale = 0\nfor p in prezzi:\n    print(f"Gettone: {p:.2f} euro")\n    totale += p\nmedia = totale / len(prezzi)\nprint(f"Totale: {totale:.2f} euro")\nprint(f"Media: {media:.2f} euro")', true, "total in the loop, average in a variable");
expect("fmt", "it", 'prezzi = [2, 1.5, 0.75]\n\nfor p in prezzi:\n    print(f"Gettone: {round(p, 2)} euro")\nprint(f"Totale: {round(sum(prezzi), 2)} euro")\nprint(f"Media: {round(sum(prezzi) / len(prezzi), 2)} euro")', false, "round instead of the format");
expect("sets", "it", 'registro = ["Ada", "Bob", "Ada", "Cleo", "Bob", "Ada"]\n\nnomi = set()\nfor n in registro:\n    nomi.add(n)\nprint("Partite:", len(registro))\nprint("Giocatori:", len(nomi))\nprint(", ".join(sorted(nomi)))\nfor nuovo in ["Zoe", "Ada"]:\n    nomi.add(nuovo)\nprint("Giocatori:", len(nomi))', true, "an empty set filled with add");
expect("sets", "it", 'registro = ["Ada", "Bob", "Ada", "Cleo", "Bob", "Ada"]\n\ngiocatori = set(registro)\nprint("Partite:", len(registro))\nprint("Giocatori:", len(giocatori))\nprint(", ".join(sorted(giocatori)))\ngiocatori.add("Zoe")\nprint("Giocatori:", len(giocatori))', false, "Ada not added, as she was already there");
expect("sortkey", "it", 'classifica = [("Ada", 30), ("Bob", 45), ("Cleo", 50), ("Dan", 20)]\n\nfor i, g in enumerate(sorted(classifica, key=lambda c: -c[1]), 1):\n    print(f"{i}. {g[0]}: {g[1]} punti")\nprint("Ultimo posto:", min(classifica, key=lambda c: c[1])[0])', true, "a negative key instead of reverse");
expect("sortkey", "it", 'classifica = [("Ada", 30), ("Bob", 45), ("Cleo", 50), ("Dan", 20)]\n\nordinata = sorted(classifica, key=lambda g: g[1], reverse=True)\nfor posto, giocatore in enumerate(ordinata, 1):\n    print(f"{posto}. {giocatore[0]}: {giocatore[1]} punti")\nprint("Ultimo posto:", ordinata[-1][0])', false, "last place from the sorted list, without min");
expect("sortkey", "it", 'classifica = [("Ada", 30), ("Bob", 45), ("Cleo", 50), ("Dan", 20)]\n\nordinata = sorted(classifica, key=lambda g: g[0], reverse=True)\nfor posto, giocatore in enumerate(ordinata, 1):\n    print(f"{posto}. {giocatore[0]}: {giocatore[1]} punti")\nprint("Ultimo posto:", min(classifica, key=lambda g: g[1])[0])', false, "sorted by name");
/* the window levels */
const W = D.LESSON_BY_ID.pgzwin.it.solution, K = D.LESSON_BY_ID.pgzkeys.it.solution, C = D.LESSON_BY_ID.pgzclick.it.solution;
expect("pgzwin", "it", W.replace(/Rect\(\((\d+), (\d+)\), \((\d+), (\d+)\)\)/g, "Rect($1, $2, $3, $4)"), true, "Rect with four numbers");
expect("pgzwin", "it", W.replace("filled_rect(Rect((100", "rect(Rect((100"), true, "the wall's outline only");
expect("pgzwin", "it", W.replace(/(    screen\.draw\.filled_rect\(Rect\(\(100.*\n)(    screen\.draw\.filled_rect\(Rect\(\(180.*\n)/, "$2$1"), false, "door drawn before the wall");
expect("pgzwin", "it", W.replace("HEIGHT = 300", "HEIGHT = 200"), false, "window too short");
expect("pgzwin", "it", W.replace("\npgzrun.go()", ""), false, "no pgzrun.go()");
expect("pgzwin", "it", W.replace('"skyblue"', '"azzurro"'), false, "colour name in Italian");
expect("pgzkeys", "it", K.replace("    if keyboard.left:", "    elif keyboard.left:"), true, "elif for the left arrow");
expect("pgzkeys", "it", K.replace(/def update\(\):[\s\S]*?nave_x -= 4\n/, "def update():\n    pass\n").replace("    if key == keys.SPACE:", "    if key == keys.RIGHT:\n        nave_x += 4\n    if key == keys.LEFT:\n        nave_x -= 4\n    if key == keys.SPACE:").replace("    global colore", "    global colore, nave_x\n    print(keyboard.left, keyboard.right)"), false, "arrows in on_key_down: one step per press");
expect("pgzkeys", "it", K.replace("    global nave_x\n", ""), false, "no global in update()");
expect("pgzkeys", "it", K.replace(/nave_x ([+-])= 4/g, "nave_x $1= 3"), false, "3 pixels a step");
expect("pgzclick", "it", C.replace("def on_mouse_down(pos):", "def on_mouse_down(pos, button):"), true, "on_mouse_down with the button too");
expect("pgzclick", "it", C.replace("clock.schedule_interval(scendi, 1)", "clock.schedule_interval(scendi(), 1)"), false, "the function called instead of handed over");
expect("pgzclick", "it", C.replace("    if tempo > 0:\n        tempo -= 1", "    tempo -= 1"), false, "the time goes below 0");
expect("pgzclick", "it", C.replace("schedule_interval(scendi, 1)", "schedule_interval(scendi, 2)"), false, "every 2 seconds");
/* the project in colour */
const B7 = D.LESSON_BY_ID.build7.it.solution;
expect("build7", "it", B7.replace('"[green]Indovinato![/green]"', '"[bold green]Indovinato![/bold green]"').replace('[/red]"', '[/]"'), true, "bold green, and [/] to close");
expect("build7", "it", B7.replace(/\[\/?(red|green|cyan|magenta)\]/g, "").replace("        print(verdetto(tentativo, segreto, massimo))",
  '        v = verdetto(tentativo, segreto, massimo)\n        colori = {"Indovinato!": "green", "Troppo basso!": "cyan", "Troppo alto!": "magenta"}\n        print(f"[{colori.get(v, \'red\')}]{v}[/]")'), true, "colours chosen when printing, from a dictionary");
expect("build7", "it", B7.replace(/\[\/?(red|green|cyan|magenta)\]/g, ""), false, "rich imported but no colours");
expect("build7", "it", B7.replace(/\[(\/?)cyan\]/g, "[$1tmp]").replace(/\[(\/?)magenta\]/g, "[$1cyan]").replace(/\[(\/?)tmp\]/g, "[$1magenta]"), false, "low and high colours swapped");
expect("build7", "it", B7.replace("from rich import print\n", ""), false, "no rich: the tags get printed");
expect("build7", "en", D.LESSON_BY_ID.build7.en.solution.replace("[green]You got it![/green]", "[yellow]You got it![/yellow]"), false, "the win in yellow");
/* Snake's build levels: other ways that work, and the usual slips */
D.useProject("snake");
const SN = (id) => D.LESSON_BY_ID[id].it.solution;
expect("build0", "it", SN("build0").replace('print("       S N A K E")', 'print("Snake")'), true, "snake cover: the title as a word");
expect("build0", "it", SN("build0").replace('print("#   o o o O       @    #")\n', ""), false, "snake cover: the field without the snake");
expect("build1", "it", SN("build1").replace("x = (x + destra) % larghezza", "x = x + destra\nx = x % larghezza"), true, "snake 1: % on a line of its own");
expect("build1", "it", SN("build1").replace("% larghezza", "% 9"), false, "snake 1: the wrong width for %");
expect("build2", "it", SN("build2").replace("if x < 0 or x >= larghezza or y < 0 or y >= altezza:", "if not (0 <= x < larghezza and 0 <= y < altezza):"), true, "snake 2: the field checked with not");
expect("build2", "it", SN("build2").replace("x >= larghezza", "x > larghezza").replace("y >= altezza", "y > altezza"), false, "snake 2: > instead of >= at the edges");
expect("build3", "it", SN("build3").replace("corpo.remove(corpo[0])", "del corpo[0]"), true, "snake 3: the tail taken away with del");
expect("build3", "it", SN("build3").replace('        print("Usa w, a, s o d.")\n', "        mossa = mossa\n"), false, "snake 3: a wrong letter without a message");
expect("build3", "it", SN("build3").replace("mela = mele[mangiate]", "mela = mele[0]"), false, "snake 3: always the first apple");
expect("build4a", "it", SN("build4a").replace('    if cella in corpo:\n        return "coda"\n    return ""', '    elif cella in corpo:\n        return "coda"\n    else:\n        return ""'), true, "snake 4: if, elif, else in scontro");
expect("build4a", "it", SN("build4a").replace(".strip().lower()", ".lower()"), false, "snake 4: spaces around the move not taken away");
expect("build4", "it", SN("build4").replace("    if key == keys.UP and dy != 1:", "    if key == keys.UP:").replace("    elif key == keys.LEFT and dx != 1:", "    elif key == keys.LEFT:"), false, "snake 5: going back into its own neck");
expect("build4", "it", SN("build4").replace("clock.schedule_interval(passo, 0.2)", "clock.schedule_interval(passo, 0.25)"), false, "snake 5: a step every 0.25 seconds");
expect("build4", "it", SN("build4").replace("clock.schedule_interval(passo, 0.2)", "clock.schedule_interval(passo(), 0.2)"), false, "snake 5: the step called instead of handed to the clock");
expect("build5a", "it", SN("build5a").replace("    while True:\n        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]\n        if cella not in corpo:\n            return cella",
  "    cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]\n    while cella in corpo:\n        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]\n    return cella"), true, "snake 6: while the cell is in the body");
expect("build5a", "it", SN("build5a").replace("random.randint(0, larghezza - 1)", "random.randint(0, larghezza)"), false, "snake 6: the apple can go out of the field");
expect("build5", "it", SN("build5").replace('record = {"lenta": 0, "media": 0, "veloce": 0}', "record = {nome: 0 for nome in velocita}"), true, "snake 7: the records made with a comprehension");
expect("build5", "it", SN("build5").replace("    if punti > record[livello]:\n        record[livello] = punti", "    record[livello] = punti"), false, "snake 7: the record overwritten even when lower");
expect("build6a", "it", SN("build6a").replace("        if dx != -self.dx or dy != -self.dy:", "        if [dx, dy] != [-self.dx, -self.dy]:"), true, "snake 8: the opposite direction compared as lists");
expect("build6a", "it", SN("build6a").replace("        if not cresce:\n            self.corpo.remove(self.corpo[0])", "        self.corpo.remove(self.corpo[0])"), false, "snake 8: the snake never grows");
expect("final", "it", SN("final").replace('            return Mela(cella, random.choice([ROSSA, ROSSA, DORATA]))', '            colore = random.choice([ROSSA, ROSSA, DORATA])\n            return Mela(cella, colore)'), true, "snake 9: the colour in a variable first");
expect("final", "it", SN("final").replace("        intervallo = max(0.05, intervallo - 0.01)\n        clock.unschedule(passo)\n        clock.schedule_interval(passo, intervallo)\n", "        intervallo = max(0.05, intervallo - 0.01)\n"), false, "snake 9: the interval changes but the step isn't started again with it");
expect("final", "it", SN("final").replace("            self.punti = 3", "            self.punti = 2"), false, "snake 9: a gold apple worth 2");
expect("build4", "it", SN("build4").replace('            quadretto(corpo[k], "#6fd39a")\n        else:\n            quadretto(corpo[k], "#4fb57e")', '            quadretto(corpo[k], "#6fd39a")\n        else:\n            quadretto(corpo[k], "#6fd39a")'), false, "snake 5: the body all one green, no stripes");
expect("build4", "it", SN("build4").replace("    for k in range(len(corpo)):", "    for k in range(len(corpo) - 1):"), true, "snake 5: the stripes without the head, drawn on its own anyway");
expect("build4", "it", SN("build4").replace("            if (x + y) % 2 == 1:\n", "            if (x + y) % 2 == 0:\n"), true, "snake 5: the chessboard the other way round (still 120 squares)");
expect("build4", "it", SN("build4").replace('    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")\n', ""), false, "snake 5: one eye only");
expect("build4", "it", SN("build4").replace("CELLA = 30\n", "CELLA = 20\n"), false, "snake 5: the old 20-pixel squares");
expect("build4", "it", SN("build4").replace('    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)', '    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (24, 24)), colore)'), false, "snake 5: a square apple");
expect("build7", "it", SN("build7").replace("    if key == keys.ESCAPE:\n        exit()\n", ""), false, "snake 10: no way out with Esc");
expect("build7", "en", D.LESSON_BY_ID.build7.en.solution.replace('TITLE = "Snake by Ada"\n', ""), false, "snake 10: no title");
D.useProject("guess");

/* the Maze */
D.useProject("maze");
const MZS = (id, lang) => D.LESSON_BY_ID[id][lang || "it"].solution;
expect("build0", "it", MZS("build0").replace('print("     L A B I R I N T O")', 'print("Labirinto")'), true, "maze cover: the title as a word");
expect("build0", "it", MZS("build0").replace('print("# . # . # . # . #")\nprint("# . # . . . # . #")\nprint("# . # # # . # . #")\n', "").replace('print("# . . . # . . . #")', 'print("# . . . . . . . #")').replace('print("# S . . # . . E #")', 'print("# S . . . . . E #")'), false, "maze cover: no walls inside the map");
expect("build0", "en", MZS("build0", "en").replace('print("# S . . # . . E #")', 'print("# . . . # . . . #")'), false, "maze cover: no start and no exit");
expect("build1", "it", MZS("build1").replace('print(f"Passi fatti: {abs(destra) + abs(su)}")', 'fatti = abs(destra) + abs(su)\nprint(f"Passi fatti: {fatti}")'), true, "maze 1: the steps taken in a variable first");
expect("build1", "it", MZS("build1").replace("y = y - su", "y = y + su"), false, "maze 1: going up adds to y");
expect("build1", "it", MZS("build1").replace("{abs(destra) + abs(su)}", "{destra + su}"), false, "maze 1: steps back counted as negative");
expect("build2", "it", MZS("build2").replace("if x < 1 or x > 7 or y < 1 or y > 5:", "if not (1 <= x <= 7 and 1 <= y <= 5):"), true, "maze 2: inside the walls checked with not");
expect("build2", "it", MZS("build2").replace("x > 7", "x > 8").replace("y > 5", "y > 6"), false, "maze 2: the walls around counted as free");
expect("build3", "it", MZS("build3").replace("        mosse += 1\n", "        mosse = mosse + 1\n"), true, "maze 3: mosse = mosse + 1");
expect("build3", "it", MZS("build3").replace("    elif mappa[ny][nx] == \"#\":\n        print(\"Bum! C'è un muro.\")\n", ""), false, "maze 3: walking through walls");
expect("build3", "it", MZS("build3").replace("        print(\"Bum! C'è un muro.\")\n", "        print(\"Bum! C'è un muro.\")\n        mosse += 1\n"), false, "maze 3: a bump into a wall counted as a move");
expect("build4a", "it", MZS("build4a").replace('    return mappa[y][x] == "#"', '    if mappa[y][x] == "#":\n        return True\n    return False'), true, "maze 4: muro with if and two returns");
expect("build4a", "it", MZS("build4a").replace(".strip().lower()", ".strip()"), false, "maze 4: capitals not lowered");
expect("build4", "it", MZS("build4").replace('"#5b4bb7"', '"#5B4BB7"').replace('"#f2c14e"', '"#F2C14E"'), true, "maze 5: the colours in capitals");
expect("build4", "it", MZS("build4").replace("    screen.draw.filled_circle((x * CELLA + 15, y * CELLA + 15), 11, \"#f2c14e\")", "    screen.draw.filled_circle((x * CELLA + 15, y * CELLA + 15), 13, \"#f2c14e\")"), true, "maze 5: a bigger dot");
expect("build4", "it", MZS("build4").replace("    if nuova != [x, y] and not muro(mappa, nuova[0], nuova[1]):", "    if not muro(mappa, nuova[0], nuova[1]):"), false, "maze 5: any key counts as a move");
expect("build4", "it", MZS("build4").replace("    if uscito:\n        return\n", ""), false, "maze 5: the arrows still move you after the exit");
expect("build4", "it", MZS("build4").replace("        strada.append([x, y])\n        x = nuova[0]\n        y = nuova[1]\n", "        x = nuova[0]\n        y = nuova[1]\n        strada.append([x, y])\n"), false, "maze 5: the crumb left on the square you reach");
expect("build5a", "it", MZS("build5a").replace("while len(monete) < 3:", "while len(monete) != 3:"), true, "maze 6: != 3 instead of < 3");
expect("build5a", "it", MZS("build5a").replace('    if mappa[y][x] == "E" and len(monete) > 0:', '    if mappa[y][x] == "E" and monete != []:'), true, "maze 6: the closed exit checked with != []");
expect("build5a", "it", MZS("build5a").replace('    if mappa[r][c] == "." and [c, r] not in monete:', '    if mappa[r][c] == ".":'), false, "maze 6: two coins on the same square");
expect("build5a", "it", MZS("build5a").replace('    if mappa[r][c] == "." and [c, r] not in monete:', '    if mappa[r][c] != "#" and [c, r] not in monete:'), false, "maze 6: a coin on the start");
expect("build5a", "it", MZS("build5a").replace('    if mappa[y][x] == "E" and len(monete) > 0:\n        return True\n', ""), false, "maze 6: the exit open without the coins");
expect("build5", "it", MZS("build5").replace("    if nome not in record or mosse < record[nome]:", "    if record.get(nome, 1000) > mosse:"), true, "maze 7: the record compared with get");
expect("build5", "it", MZS("build5").replace("    if nome not in record or mosse < record[nome]:\n        record[nome] = mosse", "    record[nome] = mosse"), false, "maze 7: the record overwritten even when higher");
expect("build5", "it", MZS("build5").replace("            livello = 0\n", ""), false, "maze 7: Space doesn't go back to the first maze");
expect("build5", "it", MZS("build5").replace('stato = "gioco"\n', 'stato = "gioco"\nstrada = []\n').replace("    global mappa, x, y, mosse, strada, monete", "    global mappa, x, y, mosse, monete").replace("    mosse = 0\n    strada = []\n", "    mosse = 0\n"), false, "maze 7: the trail of the maze before stays");
expect("build6a", "it", MZS("build6a").replace("    def cella(self):\n        return [self.x, self.y]", "    def cella(self):\n        casella = [self.x, self.y]\n        return casella"), true, "maze 8: cella with a variable");
expect("build6a", "it", MZS("build6a").replace("        if nuova == self.cella() or muro(mappa, nuova[0], nuova[1]):", "        if muro(mappa, nuova[0], nuova[1]):"), false, "maze 8: a wrong letter counted as a move");
expect("build6a", "it", MZS("build6a").replace("            self.monete_prese += 1\n", ""), false, "maze 8: the coins taken aren't counted");
expect("build6a", "it", MZS("build6a").replace("        self.strada.append(self.cella())\n", ""), false, "maze 8: the explorer doesn't keep its trail");
expect("final", "it", MZS("final").replace("            self.dx = -self.dx", "            self.dx = self.dx * -1"), true, "maze 9: dx turned round with * -1");
expect("final", "it", MZS("final").replace("        if muro(mappa, self.x + self.dx, self.y):\n            self.dx = -self.dx\n", ""), false, "maze 9: the ghost walks into the wall");
expect("final", "it", MZS("final").replace("        controlla_fantasmi()\n        if stato == \"gioco\":", "        if stato == \"gioco\":"), false, "maze 9: walking into a ghost doesn't count");
expect("final", "it", MZS("final").replace("        fantasma.muovi(mappa)\n    controlla_fantasmi()", "        fantasma.muovi(mappa)"), false, "maze 9: a ghost running into you doesn't count");
expect("build7", "it", MZS("build7").replace("        if key == keys.P:\n            stato = \"gioco\"\n        return", "        if key == keys.P:\n            stato = \"gioco\"\n            clock.schedule_interval(muovi_fantasmi, 0.5)\n        return").replace("    if key == keys.P:\n        stato = \"pausa\"\n        return", "    if key == keys.P:\n        stato = \"pausa\"\n        clock.unschedule(muovi_fantasmi)\n        return"), true, "maze 10: the pause stops the clock and starts it again");
expect("build7", "it", MZS("build7").replace("    if stato != \"gioco\":\n        return\n    for fantasma in fantasmi:", "    for fantasma in fantasmi:"), false, "maze 10: the ghosts keep going in the pause");
expect("build7", "it", MZS("build7").replace("    if key == keys.ESCAPE:\n        exit()\n", ""), false, "maze 10: no way out with Esc");
expect("build7", "en", MZS("build7", "en").replace('TITLE = "Maze by Ada"\n', ""), false, "maze 10: no title");
/* Connect Four: the solution with some lines changed; every change must find its lines (all of them are changed) */
D.useProject("connect4");
const C4V = (id, pairs, lang) => pairs.reduce((s, [a, b]) => {
  if (!s.includes(a)) throw new Error(`connect4 ${id}: ${JSON.stringify(a)} not found`);
  return s.split(a).join(b);
}, D.LESSON_BY_ID[id][lang || "it"].solution);
const C4_VARIANTS = [
  ["build0", [['print("     F O R Z A  4")', 'print("Forza 4")']], true, "cover: the title as a word"],
  ["build0", [['print(". . . . . . .")', 'print("|.|.|.|.|.|.|.|")']], true, "cover: | between the squares"],
  ["build0", [['print("=====================")\nprint(". . . . . . .")\n', 'print("=====================")\n']], false, "cover: only 5 rows in the grid"],
  ["build0", [['print("1 2 3 4 5 6 7")\n', ""]], false, "cover: no column numbers"],
  ["build0", [['print("  C O N N E C T  4")\n', ""]], false, "cover: no title", "en"],
  ["build1", [["giocatore = (mossa - 1) % 2 + 1", "giocatore = 2 - mossa % 2"]], true, "1: the player as 2 - mossa % 2"],
  ["build1", [['print(f"Al giocatore {giocatore} restano {dischi - (mossa + 1) // 2} dischi.")', 'usati = (mossa + 1) // 2\nprint(f"Al giocatore {giocatore} restano {dischi - usati} dischi.")']], true, "1: the discs used in a variable first"],
  ["build1", [["giocatore = (mossa - 1) % 2 + 1", "giocatore = mossa % 2 + 1"]], false, "1: mossa % 2 + 1 gives the other player"],
  ["build1", [["(mossa + 1) // 2", "(mossa + 1) / 2"]], false, "1: / instead of //"],
  ["build2", [['if mossa % 2 == 1:\n    nome = nome1\n    disco = "X"\nelse:\n    nome = nome2\n    disco = "O"', 'if mossa % 2 == 0:\n    nome = nome2\n    disco = "O"\nelse:\n    nome = nome1\n    disco = "X"']], true, "2: the even moves first"],
  ["build2", [["if colonna < 1 or colonna > 7:", "if not 1 <= colonna <= 7:"]], true, "2: the column checked with not"],
  ["build2", [["if colonna < 1 or colonna > 7:", "if colonna < 0 or colonna > 7:"]], false, "2: column 0 counted as a column"],
  ["build2", [["if pieni >= 6:", "if pieni > 6:"]], false, "2: a column with 6 discs isn't full"],
  ["build3", [["        mossa += 1", "        mossa = mossa + 1"]], true, "3: mossa = mossa + 1"],
  ["build3", [['    for riga in griglia:\n        testo = ""\n        for cella in riga:\n            testo = testo + cella + " "\n        print(testo)', '    for riga in griglia:\n        print(" ".join(riga))']], true, "3: each row printed with join"],
  ["build3", [["        for r in range(3):\n            for c in range(7):\n                if griglia[r][c] == disco and griglia[r + 1][c] == disco and griglia[r + 2][c] == disco and griglia[r + 3][c] == disco:\n                    vinto = True\n", ""]], false, "3: no four up and down"],
  ["build3", [['            fine = "La griglia è piena: pareggio!"\n        mossa += 1', '            fine = "La griglia è piena: pareggio!"\n    mossa += 1']], false, "3: a wrong column passes the turn"],
  ["build3", [['        r = 5\n        while griglia[r][colonna] != ".":\n            r -= 1\n', "        r = 0\n"]], false, "3: the disc stays at the top"],
  ["build4a", [['def dove_cade(griglia, colonna):\n    for r in range(5, -1, -1):\n        if griglia[r][colonna] == ".":\n            return r\n    return -1', 'def dove_cade(griglia, colonna):\n    r = 5\n    while r >= 0 and griglia[r][colonna] != ".":\n        r -= 1\n    return r']], true, "4: dove_cade with while"],
  ["build4a", [['in che colonna? ").strip().lower()', 'in che colonna? ").strip()']], false, "4: Q not lowered"],
  ["build4a", [["            return r\n    return -1", "            return r\n    return 0"]], false, "4: a full column gives 0"],
  ["build4a", [['input("Giocatore 1, come ti chiami? ").strip()', 'input("Giocatore 1, come ti chiami? ")']], false, "4: names not stripped"],
  ["build4", [['"#1d4fa8"', '"#1D4FA8"'], ['"#e53935"', '"#E53935"']], true, "5: the colours in capitals"],
  ["build4", [["    if colonna < 0 or colonna > 6:\n        return", "    if colonna not in range(7):\n        return"]], true, "5: the column checked with range"],
  ["build4", [["cade = [colonna, riga, Y0 - 40, 0]", "cade = [colonna, riga, Y0 + riga * CELLA + 30, 0]"]], false, "5: the disc appears at the bottom at once"],
  ["build4", [['    if fine != "" or len(cade) > 0:\n        return', '    if fine != "":\n        return']], false, "5: clicks count while a disc falls"],
  ["build4", [["    for r in range(3):\n        for c in range(7):\n            if griglia[r][c] == disco and griglia[r + 1][c] == disco and griglia[r + 2][c] == disco and griglia[r + 3][c] == disco:\n                return True\n", ""]], false, "5: no four up and down"],
  ["build4", [['        elif turno == "X":\n            turno = "O"\n        else:\n            turno = "X"\n', ""]], false, "5: the turn never changes"],
  ["build5a", [['        if dove_cade(griglia, c) != -1:\n            libere.append(c)', '        if griglia[0][c] == ".":\n            libere.append(c)']], true, "6: the free columns from the top square"],
  ["build5a", [["colonna = random.choice(libere)", "colonna = random.choice([0, 1, 2, 3, 4, 5, 6])"]], false, "6: the computer can pick a full column"],
  ["build5a", [['    if fine != "" or len(cade) > 0 or turno != "X":', '    if fine != "" or len(cade) > 0:']], false, "6: your clicks count in the computer's turn"],
  ["build5a", [["clock.schedule(mossa_computer, 0.5)", "mossa_computer()"]], false, "6: the computer plays at once"],
  ["build5", [['vittorie["Tu"] += 1', 'vittorie["Tu"] = vittorie["Tu"] + 1']], true, "7: += written out"],
  ["build5", [["(tempo // 15) % 2 == 0", "(tempo // 20) % 2 == 0"]], true, "7: a slower blink"],
  ["build5", [["[[0, 1], [1, 0], [1, 1], [1, -1]]", "[[0, 1], [1, 0], [1, 1]]"]], false, "7: one diagonal only"],
  ["build5", [['                vittorie["Computer"] += 1\n', ""]], false, "7: the computer's wins aren't counted"],
  ["build5", [['    if fine != "":\n        nuova_partita()\n        return', '    if fine != "":\n        return']], false, "7: a click after the end doesn't start a new game"],
  ["build6a", [["        return self.mosse == 42", "        return len(self.libere()) == 0"]], true, "8: piena from libere"],
  ["build6a", [["        self.mosse += 1\n        return r\n", "        self.mosse += 1\n"]], false, "8: metti doesn't give back the row"],
  ["build6a", [["            if self.dove_cade(c) != -1:\n                colonne.append(c)", "            colonne.append(c)"]], false, "8: libere gives every column"],
  ["final", [['    def togli(self, colonna):\n        for r in range(6):\n            if self.celle[r][colonna] != ".":\n                self.celle[r][colonna] = "."\n                self.mosse -= 1\n                break', '    def togli(self, colonna):\n        r = 0\n        while self.celle[r][colonna] == ".":\n            r += 1\n        self.celle[r][colonna] = "."\n        self.mosse -= 1']], true, "9: togli with while"],
  ["final", [['    for c in libere:\n        griglia.metti(c, "X")\n        pericolo = len(griglia.quattro("X")) == 4\n        griglia.togli(c)\n        if pericolo:\n            return c\n', ""]], false, "9: the computer never blocks"],
  ["final", [["    def togli(self, colonna):\n        for r in range(6):", "    def togli(self, colonna):\n        for r in range(5, -1, -1):"]], false, "9: togli takes the bottom disc"],
  ["final", [['                primo = "O"\n', ""]], false, "9: the winner starts the rematch"],
  ["build7", [["    if key == keys.LEFT and puntatore > 0:", "    elif key == keys.LEFT and puntatore > 0:"], ["    if key == keys.RIGHT and puntatore < 6:", "    elif key == keys.RIGHT and puntatore < 6:"], ["    if key == keys.SPACE:", "    elif key == keys.SPACE:"]], true, "10: the keys in an elif chain"],
  ["build7", [["    if key == keys.RIGHT and puntatore < 6:", "    if key == keys.RIGHT:"]], false, "10: the pointer leaves the grid"],
  ["build7", [["    if key == keys.ESCAPE:\n        exit()\n", ""]], false, "10: no way out with Esc"],
  ["build7", [['TITLE = "Connect Four by Ada"\n', ""]], false, "10: no title", "en"]
];
for (const [id, pairs, pass, label, lang] of C4_VARIANTS) expect(id, lang || "it", C4V(id, pairs, lang), pass, "connect4 " + label);
/* 2048: the solution with some lines changed; every change must find its lines (all of them are changed) */
D.useProject("2048");
const T48V = (id, pairs, lang) => pairs.reduce((s, [a, b]) => {
  if (!s.includes(a)) throw new Error(`2048 ${id}: ${JSON.stringify(a)} not found`);
  return s.split(a).join(b);
}, D.LESSON_BY_ID[id][lang || "it"].solution);
const T48_VARIANTS = [
  ["build0", [['print("     2  0  4  8")', 'print("*** 2048 ***")']], true, "cover: the title with stars"],
  ["build0", [['print("    2    .    .    2")', 'print("2 0 0 2")'], ['print("    .    .    .    .")', 'print("0 0 0 0")'], ['print("    .    4    .    .")', 'print("0 4 0 0")'], ['print("    .    .    .    2")', 'print("0 0 0 2")']], true, "cover: zeros for the empty squares"],
  ["build0", [['print("    .    .    .    .")\n', ""]], false, "cover: only 3 rows in the board"],
  ["build0", [['print("    2    .    .    2")', 'print("    .    .    .    .")'], ['print("    .    4    .    .")', 'print("    .    .    .    .")'], ['print("    .    .    .    2")', 'print("    .    .    .    .")']], false, "cover: a board without tiles"],
  ["build0", [['print("Mosse: w a s d")\n', ""]], false, "cover: no moves"],
  ["build0", [['print("     2  0  4  8")\n', ""]], false, "cover: no title", "en"],
  ["build1", [['print(f"Unioni per farla: {tessera // 2 - 1}")', 'unioni = tessera // 2 - 1\nprint(f"Unioni per farla: {unioni}")']], true, "1: the merges in a variable first"],
  ["build1", [["{(n - 1) * tessera}", "{n * tessera - tessera}"]], true, "1: the points as n * tessera - tessera"],
  ["build1", [["tessera // 2", "tessera / 2"]], false, "1: / instead of //"],
  ["build1", [["{tessera // 2 - 1}", "{tessera // 2}"]], false, "1: as many merges as tiles"],
  ["build2", [["if a == 0 and b == 0:", "if not a and not b:"]], true, "2: two empty squares checked with not"],
  ["build2", [["elif a == 0 or b == 0:", "elif a * b == 0:"]], true, "2: one empty square found with a * b"],
  ["build2", [["if a == 0 and b == 0:", "if a == b:"], ["elif a == b:", "elif a == 0 and b == 0:"]], false, "2: equal tiles checked first, so two empty squares merge"],
  ["build2", [["if a + b >= obiettivo:", "if a + b == obiettivo:"]], false, "2: 4096 isn't a win"],
  ["build3", [["punti += tessere[i] * 2", "punti = punti + tessere[i] * 2"]], true, "3: punti = punti + ..."],
  ["build3", [["                rovescia = []\n                for j in range(4):\n                    rovescia.append(fatta[3 - j])\n                fatta = rovescia", "                fatta = fatta[::-1]"]], true, "3: the row turned round with [::-1]"],
  ["build3", [["                    i += 2", "                    i += 1"]], false, "3: a tile merges twice"],
  ["build3", [["        if nuovo == tabellone:", "        if False:"]], false, "3: a new tile even when nothing moves"],
  ["build3", [["if tabellone[r][c] == 0 and not messa:", "if tabellone[r][c] == 0:"]], false, "3: a 2 in every empty square"],
  ["build4a", [["        if max(riga) > grande:\n            grande = max(riga)", "        grande = max(grande, max(riga))"]], true, "4: piu_grande with max of two"],
  ["build4a", [['    if mossa == "d":\n        return [k, 3 - j]\n    if mossa == "w":', '    elif mossa == "d":\n        return [k, 3 - j]\n    elif mossa == "w":']], true, "4: casella with elif"],
  ["build4a", [['("Mossa (w a s d, q per uscire)? ").strip().lower()', '("Mossa (w a s d, q per uscire)? ").strip()']], false, "4: Q not lowered"],
  ["build4a", [["        return [j, k]\n    return [3 - j, k]", "        return [3 - j, k]\n    return [j, k]"]], false, "4: up and down swapped"],
  ["build4a", [["    nuovo = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]", "    nuovo = tabellone"]], false, "4: muovi writes into the board it gets"],
  ["build4", [['"#eee4da"', '"#EEE4DA"'], ['"#bbada0"', '"#BBADA0"']], true, "5: the colours in capitals"],
  ["build4", [["                    lato = min(LATO, LATO // 2 + tempo * 5)", "                    lato = LATO // 2 + tempo * 5\n                    if lato > LATO:\n                        lato = LATO"]], true, "5: the pop limited with if"],
  ["build4", [["                if [r, c] in nuove:\n                    lato = min(LATO, LATO // 2 + tempo * 5)\n", ""]], false, "5: the tiles don't pop"],
  ["build4", [["    if fatto[0] == tabellone:\n        return\n", ""]], false, "5: a new tile even when nothing moves"],
  ["build4", [["    if piu_grande(tabellone) >= 2048:\n        return\n", ""]], false, "5: the arrows still move after 2048"],
  ["build4", [['"#f59563"', '"#tmp"'], ['"#f67c5f"', '"#f59563"'], ['"#tmp"', '"#f67c5f"']], false, "5: 16 and 32 with each other's colour"],
  ["build5a", [["if random.randint(1, 10) == 1:", "if random.randint(1, 10) < 2:"]], true, "6: the 4 with < 2"],
  ["build5a", [["if random.randint(1, 10) == 1:", "if random.randint(1, 10) != 1:"]], false, "6: a 4 nine times out of ten"],
  ["build5a", [["    for r in range(4):\n        for c in range(4):\n            if tabellone[r][c] == 0:\n                vuote.append([r, c])", "    for c in range(4):\n        for r in range(4):\n            if tabellone[r][c] == 0:\n                vuote.append([r, c])"]], false, "6: the empty squares column by column"],
  ["build5a", [["tabellone = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]\n", "tabellone = [[2, 0, 0, 2], [0, 0, 0, 0], [0, 4, 0, 0], [0, 0, 0, 2]]\n"]], false, "6: the board doesn't start empty"],
  ["build5", [['    if punti > record["punti"]:\n        record["punti"] = punti', '    record["punti"] = max(record["punti"], punti)']], true, "7: the record with max"],
  ["build5", [["    punti = 0\n    nuove = [aggiungi(tabellone), aggiungi(tabellone)]", '    punti = 0\n    record["punti"] = 0\n    nuove = [aggiungi(tabellone), aggiungi(tabellone)]']], false, "7: a new game wipes the record"],
  ["build5", [[', 2048: ["#edc22e", "white"]', ""]], false, "7: no colour for 2048"],
  ["build5", [['    if piu_grande(tabellone) > record["tessera"]:\n        record["tessera"] = piu_grande(tabellone)\n', ""]], false, "7: the biggest tile isn't recorded"],
  ["build6a", [["        grande = 0\n        for riga in self.griglia:\n            if max(riga) > grande:\n                grande = max(riga)\n        return grande", "        return max(max(riga) for riga in self.griglia)"]], true, "8: piu_grande in one line"],
  ["build6a", [["        if fatto[0] == self.griglia:\n            return False", "        if fatto[0] == self.griglia:\n            return True"]], false, "8: gioca says True when nothing moves"],
  ["build6a", [["        self.nuove.append(cella)\n", ""]], false, "8: the new tile doesn't pop"],
  ["final", [["                if c < 3 and v == self.griglia[r][c + 1]:", "                if c > 0 and v == self.griglia[r][c - 1]:"], ["                if r < 3 and v == self.griglia[r + 1][c]:", "                if r > 0 and v == self.griglia[r - 1][c]:"]], true, "9: bloccato looks left and up"],
  ["final", [["                if r < 3 and v == self.griglia[r + 1][c]:\n                    return False\n", ""]], false, "9: bloccato forgets the columns"],
  ["final", [["            self.punti = self.prima[1]\n", ""]], false, "9: undo keeps the points"],
  ["final", [["        self.prima = [self.griglia, self.punti]\n", ""]], false, "9: nothing to undo"],
  ["build7", [["    if key == keys.ESCAPE:\n        exit()\n", ""]], false, "10: no way out with Esc"],
  ["build7", [['    screen.draw.text("Frecce: muovi    U: annulla    N: nuova    Esc: esci", midbottom=(WIDTH // 2, HEIGHT - 14), fontsize=24)\n', ""]], false, "10: no line with the keys"],
  ["build7", [['TITLE = "2048 by Ada"\n', ""]], false, "10: no title", "en"]
];
for (const [id, pairs, pass, label, lang] of T48_VARIANTS) expect(id, lang || "it", T48V(id, pairs, lang), pass, "2048 " + label);
/* Memory: the solution with some lines changed; every change must find its lines (all of them are changed) */
D.useProject("memory");
const MEMV = (id, pairs, lang) => pairs.reduce((s, [a, b]) => {
  if (!s.includes(a)) throw new Error(`memory ${id}: ${JSON.stringify(a)} not found`);
  return s.split(a).join(b);
}, D.LESSON_BY_ID[id][lang || "it"].solution);
const MEM_VARIANTS = [
  ["build0", [['print("     M E M O R Y")', 'print("Memory")']], true, "cover: the title as a word"],
  ["build0", [["] [", "]["]], true, "cover: cards without spaces between them"],
  ["build0", [['print("[ 9] [10] [11] [12]")\n', ""]], false, "cover: only 2 rows of cards"],
  ["build0", [["[11]", "[ 1]"]], false, "cover: a number missing"],
  ["build0", [['print("     M E M O R Y")\n', ""]], false, "cover: no title", "en"],
  ["build1", [['print(f"La carta {prima} è nella riga {(prima - 1) // colonne + 1}, colonna {(prima - 1) % colonne + 1}.")', 'riga = (prima - 1) // colonne + 1\nprint(f"La carta {prima} è nella riga {riga}, colonna {(prima - 1) % colonne + 1}.")']], true, "1: the row in a variable first"],
  ["build1", [["(prima - 1) // colonne + 1", "prima // colonne + 1"]], false, "1: the row without taking 1 away"],
  ["build1", [["{carte // 2} coppie", "{carte / 2} coppie"]], false, "1: / instead of //"],
  ["build2", [["if prima < 1 or prima > carte or seconda < 1 or seconda > carte:", "if not (1 <= prima <= carte and 1 <= seconda <= carte):"]], true, "2: the table checked with not"],
  ["build2", [["    if simbolo1 == simbolo2:", "    if prima == seconda:"]], false, "2: the places compared instead of the symbols"],
  ["build2", [["if prima < 1 or", "if prima < 0 or"]], false, "2: place 0 counted as a card"],
  ["build3", [["        mosse += 1", "        mosse = mosse + 1"]], true, "3: mosse = mosse + 1"],
  ["build3", [['            if len(testo) < 2:\n                testo = " " + testo', "            testo = testo.rjust(2)"]], true, "3: the numbers lined up with rjust"],
  ["build3", [["    if prima < 0 or prima > 11 or seconda < 0 or seconda > 11:", "    mosse += 1\n    if prima < 0 or prima > 11 or seconda < 0 or seconda > 11:"], ["        mosse += 1\n        print(f", "        print(f"]], false, "3: wrong moves counted too"],
  ["build3", [['    elif prima in trovate or seconda in trovate:\n        print("Quella carta è già scoperta.")\n', ""]], false, "3: a found card turned again"],
  ["build3", [['    if len(trovate) == 12:\n        print(f"Hai trovato tutte le coppie in {mosse} mosse!")\n        break\n', ""]], false, "3: the game never ends"],
  ["build4a", [['    if prima == seconda:\n        return "Devi girare due carte diverse."\n    if prima in trovate', '    elif prima == seconda:\n        return "Devi girare due carte diverse."\n    elif prima in trovate']], true, "4: errore with elif"],
  ["build4a", [['("Prima carta (1-12, q per uscire)? ").strip().lower()', '("Prima carta (1-12, q per uscire)? ").strip()']], false, "4: Q not lowered"],
  ["build4a", [['        return "Quella carta è già scoperta."\n    return ""', '        return "Quella carta è già scoperta."']], false, "4: errore gives back nothing when the move is fine"],
  ["build4a", [["    return len(trovate) == len(carte)", "    return len(trovate) == 12"]], false, "4: finita always waits for 12 cards"],
  ["build4", [['"#b5476b"', '"#B5476B"'], ['"#24101b"', '"#24101B"']], true, "5: the colours in capitals"],
  ["build4", [["    global girate, attesa\n    girate = []", "    global girate, attesa\n    girate.clear()"]], true, "5: copri empties the list with clear"],
  ["build4", [["clock.schedule(copri, 1)", "clock.schedule(copri, 100)"]], false, "5: the cards never cover again"],
  ["build4", [["    if pos[0] - X0 - c * PASSO_X >= LARGA or pos[1] - Y0 - r * PASSO_Y >= ALTA:\n        return\n", ""]], false, "5: clicks between the cards count"],
  ["build4", [['"#ffca28"', '"#tmp"'], ['"#ab47bc"', '"#ffca28"'], ['"#tmp"', '"#ab47bc"']], false, "5: the ring and the dots with each other's colour"],
  ["build4", [["    if attesa:\n        return\n", ""]], false, "5: a third card turned while waiting"],
  ["build5a", [["        carta = random.choice(resto)\n        resto.remove(carta)", "        k = resto.index(random.choice(resto))\n        carta = resto.pop(k)"]], true, "6: the card taken out with pop"],
  ["build5a", [["    resto = []\n    for carta in mazzo:\n        resto.append(carta)", "    resto = mazzo"]], false, "6: shuffling empties the deck"],
  ["build5a", [["        nuova_partita()\n        return\n", "        nuova_partita()\n"]], false, "6: the click for a new game also turns a card"],
  ["build5a", [["    carte = mescola(MAZZO)", "    carte = MAZZO"]], false, "6: the cards never shuffled"],
  ["build5", [["    if len(trovate) == 12 and (12 not in record or mosse < record[12]):", "    if len(trovate) == 12 and mosse < record.get(12, 1000):"]], true, "7: the record compared with get"],
  ["build5", [["    if len(trovate) < 12:\n        secondi += 1", "    secondi += 1"]], false, "7: the time never stops"],
  ["build5", [["    if len(trovate) == 12 and (12 not in record or mosse < record[12]):", "    if len(trovate) == 12:"]], false, "7: the record overwritten by worse games"],
  ["build6a", [["        dentro_x = self.x <= pos[0] and pos[0] < self.x + LARGA", "        dentro_x = self.x <= pos[0] < self.x + LARGA"]], true, "8: colpita with a chained comparison"],
  ["build6a", [["pos[0] < self.x + LARGA", "pos[0] <= self.x + LARGA"]], false, "8: colpita takes the right edge too"],
  ["build6a", [["        return self.simbolo == altra.simbolo", "        return self.x == altra.x"]], false, "8: uguale compares the places"],
  ["build6a", [["    def copri(self):\n        self.girata = False", "    def copri(self):\n        self.girata = True"]], false, "8: copri doesn't cover"],
  ["final", [["        mazzo.append(SIMBOLI[k])\n        mazzo.append(SIMBOLI[k])", "        mazzo = mazzo + [SIMBOLI[k], SIMBOLI[k]]"]], true, "9: the pair added in one go"],
  ["final", [["(quante not in record or mosse < record[quante])", "(12 not in record or mosse < record[12])"], ["record[quante] = mosse", "record[12] = mosse"]], false, "9: one record for every table"],
  ["final", [['SIMBOLI = ["A", "B", "C", "D", "E", "F", "G", "H"]', 'SIMBOLI = ["A", "B", "C", "D", "E", "F", "G"]']], false, "9: a symbol missing for 16 cards"],
  ["build7", [["    if key == keys.ESCAPE:\n        exit()\n", ""]], false, "10: no way out with Esc"],
  ["build7", [["    if coppie < quante // 2 and not pausa:", "    if coppie < quante // 2:"]], false, "10: the time goes on in the pause"],
  ["build7", [["        if pausa:\n            carta.dorso()\n        else:\n            carta.disegna()", "        carta.disegna()"]], false, "10: the cards can be seen in the pause"],
  ["build7", [['TITLE = "Memory by Ada"\n', ""]], false, "10: no title", "en"]
];
for (const [id, pairs, pass, label, lang] of MEM_VARIANTS) expect(id, lang || "it", MEMV(id, pairs, lang), pass, "memory " + label);
D.useProject("mines");
const MINV = (id, pairs, lang) => pairs.reduce((s, [a, b]) => {
  if (!s.includes(a)) throw new Error(`mines ${id}: ${JSON.stringify(a)} not found`);
  return s.split(a).join(b);
}, D.LESSON_BY_ID[id][lang || "it"].solution);
const MIN_VARIANTS = [
  ["build0", [['print("    CAMPO  MINATO")', 'print("Campo minato")']], true, "cover: the title in small letters"],
  ["build0", [['print("1  # # # # # # # #")', 'print("1 |# # # # # # # #|")']], true, "cover: a row between bars"],
  ["build0", [['print("6  # # # # # # # #")\n', ""]], false, "cover: only 5 rows"],
  ["build0", [['print("   1 2 3 4 5 6 7 8")\n', ""]], false, "cover: no column numbers"],
  ["build0", [['print("3  # # # # # # # #")', 'print("3  # # # # # # #")']], false, "cover: a row of 7 squares"],
  ["build0", [['print("     MINESWEEPER")\n', ""]], false, "cover: no title", "en"],
  ["build1", [['print(f"È la casella numero {(riga - 1) * colonne + colonna} del campo.")', 'numero = (riga - 1) * colonne + colonna\nprint(f"È la casella numero {numero} del campo.")']], true, "1: the number in a variable first"],
  ["build1", [["abs(riga - mina_riga)", "abs(mina_riga - riga)"]], true, "1: the difference the other way round"],
  ["build1", [["{abs(riga - mina_riga)} righe", "{riga - mina_riga} righe"]], false, "1: the rows without abs"],
  ["build1", [["(riga - 1) * colonne + colonna", "riga * colonne + colonna"]], false, "1: the number without taking 1 away"],
  ["build2", [["if riga < 1 or riga > 6 or colonna < 1 or colonna > 8:", "if not (1 <= riga <= 6 and 1 <= colonna <= 8):"]], true, "2: the field checked with not"],
  ["build2", [['elif riga == mina_riga and colonna == mina_colonna:\n    print("BOOM! Era la mina.")\nelif abs(riga - mina_riga) <= 1 and abs(colonna - mina_colonna) <= 1:\n    print("Salvo, ma la mina è qui accanto!")', 'elif abs(riga - mina_riga) <= 1 and abs(colonna - mina_colonna) <= 1:\n    print("Salvo, ma la mina è qui accanto!")\nelif riga == mina_riga and colonna == mina_colonna:\n    print("BOOM! Era la mina.")']], false, "2: the squares around checked before the mine"],
  ["build2", [["abs(riga - mina_riga) <= 1 and abs", "abs(riga - mina_riga) <= 1 or abs"]], false, "2: or instead of and for the squares around"],
  ["build2", [["abs(colonna - mina_colonna) <= 1", "abs(colonna - mina_colonna) < 1"]], false, "2: only the same column counts as next to it"],
  ["build3", [["        scoperte += 1", "        scoperte = scoperte + 1"]], true, "3: scoperte = scoperte + 1"],
  ["build3", [["        n = 0\n        for dr in range(-1, 2):\n            for dc in range(-1, 2):\n                if [r + dr, c + dc] in mine:\n                    n += 1", "        n = 0\n        for m in mine:\n            if abs(m[0] - r) <= 1 and abs(m[1] - c) <= 1:\n                n += 1"]], true, "3: the mines around counted with abs"],
  ["build3", [['    c = int(input("Colonna (1-8)? ")) - 1', '    c = int(input("Colonna (1-8)? "))']], false, "3: the column not counted from 0"],
  ["build3", [['    elif campo[r][c] != "#":\n        print("Quella casella è già scoperta.")\n', ""]], false, "3: a square uncovered twice"],
  ["build3", [["        if scoperte == 48 - len(mine):", "        if scoperte == 48:"]], false, "3: the game can't be won"],
  ["build3", [['        for m in mine:\n            campo[m[0]][m[1]] = "*"\n', ""]], false, "3: the mines not shown at the end"],
  ["build4a", [["        rr = da_aprire[0][0]\n        cc = da_aprire[0][1]\n        da_aprire = da_aprire[1:]", "        prima = da_aprire[0]\n        da_aprire.remove(prima)\n        rr = prima[0]\n        cc = prima[1]"]], true, "4: the first square taken off with remove"],
  ["build4a", [["    return r >= 0 and r < 6 and c >= 0 and c < 8", "    return 0 <= r < 6 and 0 <= c < 8"]], true, "4: dentro with chained comparisons"],
  ["build4a", [["            aperte += 1\n", ""]], false, "4: apri doesn't count what it opens"],
  ["build4a", [['("Riga (1-6, q per uscire)? ").strip().lower()', '("Riga (1-6, q per uscire)? ").strip()']], false, "4: Q not lowered"],
  ["build4a", [["    return r >= 0 and r < 6 and c >= 0 and c < 8", "    return r >= 0 and r <= 6 and c >= 0 and c < 8"]], false, "4: a seventh row inside the field"],
  ["build4", [['"#4f5d6e"', '"#4F5D6E"'], ['"#151b23"', '"#151B23"']], true, "5: the colours in capitals"],
  ["build4", [["    if button == mouse.RIGHT:", "    if mouse.RIGHT == button:"]], true, "5: the button compared the other way round"],
  ["build4", [["    r = (pos[1] - Y0) // LATO\n    c = (pos[0] - X0) // LATO", "    r = int((pos[1] - Y0) / LATO)\n    c = int((pos[0] - X0) / LATO)"]], false, "5: int() and /, so a click just off the field counts"],
  ["build4", [['        if campo[r][c] == "#":\n            campo[r][c] = "B"\n            bandiere += 1\n        elif campo[r][c] == "B":', '        if campo[r][c] != "B":\n            campo[r][c] = "B"\n            bandiere += 1\n        else:']], false, "5: a flag on an uncovered square"],
  ["build4", [['                if campo[m[0]][m[1]] == "#":\n                    campo[m[0]][m[1]] = "*"', '                campo[m[0]][m[1]] = "*"']], false, "5: the flags of the right mines lost at the end"],
  ["build4", [['f"Mine: {len(mine) - bandiere}"', 'f"Mine: {len(mine)}"']], false, "5: the flags not taken away from the mines written"],
  ["build4", [['    if stato != "gioco":\n        return\n', ""]], false, "5: clicks still count after the end"],
  ["build4", [["center=(x + 20, y + 21)", "center=(x + 10, y + 21)"]], false, "5: the numbers not in the middle of the square"],
  ["build5a", [["        r = random.randint(0, RIGHE - 1)\n        c = random.randint(0, COLONNE - 1)", "        c = random.randint(0, COLONNE - 1)\n        r = random.randint(0, RIGHE - 1)"]], true, "6: the column picked first"],
  ["build5a", [["        r = random.randint(0, RIGHE - 1)\n        c = random.randint(0, COLONNE - 1)", "        r = random.randint(1, RIGHE) - 1\n        c = random.randint(1, COLONNE) - 1"]], true, "6: the dice from 1, then minus 1"],
  ["build5a", [["        if [r, c] not in mine:\n            mine.append([r, c])", "        mine.append([r, c])"]], false, "6: two mines on the same square"],
  ["build5a", [["        nuova_partita()\n        return\n", "        nuova_partita()\n"]], false, "6: the click for a new game also uncovers"],
  ["build5a", [["    while len(mine) < quante:", "    while len(mine) < quante - 1:"]], false, "6: one mine too few"],
  ["build5", [["                if quante not in record or secondi < record[quante]:", "                if secondi < record.get(quante, 100000):"]], true, "7: the record compared with get"],
  ["build5", [["color=COLORI[int(segno)])", "color=COLORI.get(int(segno)))"]], true, "7: the colour taken with get"],
  ["build5", [['    if stato == "gioco" and scoperte > 0:\n        secondi += 1', '    if stato == "gioco":\n        secondi += 1']], false, "7: the time starts before the first click"],
  ["build5", [['    if stato == "gioco" and scoperte > 0:\n        secondi += 1', '    if scoperte > 0:\n        secondi += 1']], false, "7: the time never stops"],
  ["build5", [["                if quante not in record or secondi < record[quante]:\n                    record[quante] = secondi", "                record[quante] = secondi"]], false, "7: the record overwritten by slower games"],
  ["build5", [['8: "#6d4c41"', '8: "#757575"']], false, "7: the wrong colour for 8"],
  ["build6a", [["        if not self.scoperta:\n            self.bandiera = not self.bandiera", "        if not self.scoperta:\n            if self.bandiera:\n                self.bandiera = False\n            else:\n                self.bandiera = True"]], true, "8: cambia_bandiera with if and else"],
  ["build6a", [["            if dentro(r + dr, c + dc) and campo[r + dr][c + dc].mina:", "            if campo[r + dr][c + dc].mina:"]], false, "8: conta_vicine without dentro"],
  ["build6a", [['        elif self.mina and stato == "persa" and not self.bandiera:', '        elif self.mina and stato == "persa":']], false, "8: the flags of the right mines lost at the end"],
  ["build6a", [["        if not self.scoperta:\n            self.bandiera = not self.bandiera", "        self.bandiera = not self.bandiera"]], false, "8: a flag on an uncovered square"],
  ["final", [["        lontana = abs(r - r0) > 1 or abs(c - c0) > 1\n        if lontana and not campo[r][c].mina:", "        if abs(r - r0) <= 1 and abs(c - c0) <= 1:\n            continue\n        if not campo[r][c].mina:"]], true, "9: the squares near the click skipped with continue"],
  ["final", [["        lontana = abs(r - r0) > 1 or abs(c - c0) > 1", "        lontana = r != r0 or c != c0"]], false, "9: only the square clicked is safe"],
  ["final", [["                if quante not in record or secondi < record[quante]:\n                    record[quante] = secondi", "                if 8 not in record or secondi < record[8]:\n                    record[8] = secondi"]], false, "9: one record for every level"],
  ["final", [["    elif key == keys.K_3:\n        quante = 16", "    elif key == keys.K_3:\n        quante = 12"]], false, "9: the 3 key with 12 mines"],
  ["build7", [["    if key == keys.ESCAPE:\n        exit()\n", ""]], false, "10: no way out with Esc"],
  ["build7", [['    if stato == "gioco" and scoperte > 0 and not pausa:', '    if stato == "gioco" and scoperte > 0:']], false, "10: the time goes on in the pause"],
  ["build7", [["            if pausa:\n                casella.copertura()\n            else:\n                casella.disegna()", "            casella.disegna()"]], false, "10: the field can be seen in the pause"],
  ["build7", [["    if pausa:\n        return\n    if stato", "    if stato"]], false, "10: clicks count in the pause"],
  ["build7", [['TITLE = "Minesweeper by Ada"\n', ""]], false, "10: no title", "en"]
];
for (const [id, pairs, pass, label, lang] of MIN_VARIANTS) expect(id, lang || "it", MINV(id, pairs, lang), pass, "mines " + label);
D.useProject("breakout");
const BRKV = (id, pairs, lang) => pairs.reduce((s, [a, b]) => {
  if (!s.includes(a)) throw new Error(`breakout ${id}: ${JSON.stringify(a)} not found`);
  return s.split(a).join(b);
}, D.LESSON_BY_ID[id][lang || "it"].solution);
const BRK_VARIANTS = [
  ["build0", [['print("          BREAKOUT")', 'print("Breakout")']], true, "cover: the title in small letters"],
  ["build0", [['print("|[][][][][][]|")', 'print(" [][][][][][] ")']], true, "cover: a row of bricks without the side bars"],
  ["build0", [['print("|[][][][][][]|")\nprint("|[][][][][][]|")', 'print("|[][][][][][]|")']], false, "cover: only one row of bricks"],
  ["build0", [['print("|      o     |")', 'print("|            |")']], false, "cover: no ball"],
  ["build0", [['print("|     ===    |")', 'print("|            |")']], false, "cover: no paddle"],
  ["build0", [['print("          BREAKOUT")\n', ""]], false, "cover: no title", "en"],
  ["build1", [["nuova_x = x + vx * passi\nnuova_y = y + vy * passi\n", ""], ["{nuova_x}", "{x + vx * passi}"], ["{nuova_y}", "{y + vy * passi}"], ["abs(nuova_x - racchetta)", "abs(x + vx * passi - racchetta)"]], true, "1: the sums inside the f-strings"],
  ["build1", [["abs(nuova_x - racchetta)", "abs(racchetta - nuova_x)"]], true, "1: the distance the other way round"],
  ["build1", [["abs(nuova_x - racchetta)", "nuova_x - racchetta"]], false, "1: the distance without abs"],
  ["build1", [["nuova_x = x + vx * passi", "nuova_x = x + vx + passi"]], false, "1: + instead of * for the steps"],
  ["build2", [["if colonna < 0 or colonna > 11 or riga < 0 or riga > 5:", "if not (0 <= colonna <= 11 and 0 <= riga <= 5):"]], true, "2: the field checked with not"],
  ["build2", [['elif riga == 5:\n    if abs(colonna - racchetta) > 1:\n        print("Persa! La racchetta è troppo lontana.")\n    elif colonna < racchetta:\n        print("Presa a sinistra: torna su verso sinistra.")\n    elif colonna > racchetta:\n        print("Presa a destra: torna su verso destra.")\n    else:\n        print("Presa al centro: torna su dritta.")\nelif colonna == 0 or colonna == 11:\n    print("Rimbalza sul bordo: torna verso il centro.")',
               'elif colonna == 0 or colonna == 11:\n    print("Rimbalza sul bordo: torna verso il centro.")\nelif riga == 5:\n    if abs(colonna - racchetta) > 1:\n        print("Persa! La racchetta è troppo lontana.")\n    elif colonna < racchetta:\n        print("Presa a sinistra: torna su verso sinistra.")\n    elif colonna > racchetta:\n        print("Presa a destra: torna su verso destra.")\n    else:\n        print("Presa al centro: torna su dritta.")']], false, "2: the edges checked before the paddle"],
  ["build2", [["    if abs(colonna - racchetta) > 1:", "    if abs(colonna - racchetta) >= 1:"]], false, "2: only the paddle's middle catches"],
  ["build2", [["    elif colonna < racchetta:", "    elif colonna > racchetta:"], ["    elif colonna > racchetta:\n        print(\"Presa a destra", "    elif colonna < racchetta:\n        print(\"Presa a destra"]], false, "2: left and right swapped"],
  ["build3", [["        racchetta -= 1", "        racchetta = racchetta - 1"]], true, "3: racchetta = racchetta - 1"],
  ["build3", [["            elif c == x and r == y:", "            elif [c, r] == [x, y]:"]], true, "3: the ball's square compared as a list"],
  ["build3", [["    if [x // 2, y] in muro:\n        muro.remove([x // 2, y])", "    if [x, y] in muro:\n        muro.remove([x, y])"]], false, "3: the bricks hit without // 2"],
  ["build3", [["            vx = x - racchetta\n", ""]], false, "3: the paddle never changes the ball's direction"],
  ["build3", [['    if mossa == "a" and racchetta > 1:', '    if mossa == "a":']], false, "3: the paddle goes off the field"],
  ["build3", [["    if y == 0:\n        vy = 1\n", ""]], false, "3: no bounce at the top"],
  ["build4a", [['        return racchetta - 1\n    if mossa == "d" and racchetta < 10:', '        return racchetta - 1\n    elif mossa == "d" and racchetta < 10:']], true, "4: sposta with elif"],
  ["build4a", [["    if x == 0:\n        return 1\n    if x == 11:\n        return -1", "    if x == 0 or x == 11:\n        return -vx"]], true, "4: rimbalza turns vx round at the edges"],
  ["build4a", [['("Mossa (a d, invio per stare fermo, q per uscire)? ").strip().lower()', '("Mossa (a d, invio per stare fermo, q per uscire)? ").strip()']], false, "4: Q and D not lowered"],
  ["build4a", [["        muro.remove([x // 2, y])\n        return True", "        return True"]], false, "4: colpisci doesn't take the brick away"],
  ["build4a", [['    if mossa == "a" and racchetta > 1:\n        return racchetta - 1', '    if mossa == "a":\n        return racchetta - 1']], false, "4: sposta without the left edge"],
  ["build4", [['"#ef5350"', '"#EF5350"'], ['"#1c0f0d"', '"#1C0F0D"']], true, "5: the colours in capitals"],
  ["build4", [["    for m in mattoni:\n        if rect_palla().colliderect(m):\n            mattoni.remove(m)\n            vy = -vy\n            break", "    k = rect_palla().collidelist(mattoni)\n    if k != -1:\n        mattoni.remove(mattoni[k])\n        vy = -vy"]], true, "5: collidelist instead of the loop"],
  ["build4", [["    if palla_y < 9:\n        vy = abs(vy)", "    if palla_y < 9:\n        vy = 4"]], true, "5: vy = 4 at the top"],
  ["build4", [["    if palla_x < 9:\n        vx = abs(vx)\n    if palla_x > 591:\n        vx = -abs(vx)\n    if palla_y < 9:\n        vy = abs(vy)", "    if palla_x < 9 or palla_x > 591:\n        vx = -vx\n    if palla_y < 9:\n        vy = -vy"]], false, "5: the edges with -vx, without abs"],
  ["build4", [["        vx = (palla_x - racchetta_x) // 12", "        vx = (palla_x - racchetta_x) // 10"]], false, "5: the paddle's angle divided by 10"],
  ["build4", [["    if keyboard.left and racchetta_x > 54:", "    if keyboard.left:"], ["    if keyboard.right and racchetta_x < 546:", "    if keyboard.right:"]], false, "5: the paddle goes out of the window"],
  ["build4", [["(64, 21)", "(60, 21)"]], false, "5: bricks 60 wide"],
  ["build4", [['    if stato != "gioco":\n        return\n', ""]], false, "5: the game goes on after the end"],
  ["build5a", [["    while len(bonus) < 3:\n        m = random.choice(mattoni)\n        if m not in bonus:\n            bonus.append(m)", "    for k in range(3):\n        bonus.append(random.choice(mattoni))"]], false, "6: the same brick picked twice for the bonus"],
  ["build5a", [["        vx = random.randint(-4, 4)\n        vy = -4\n        ferma = False", "        lancia()"], ["def update():", "def lancia():\n    global vx, vy, ferma\n    vx = random.randint(-4, 4)\n    vy = -4\n    ferma = False\n\n\ndef update():"]], true, "6: the launch in a function"],
  ["build5a", [["    if ferma:\n        palla_x = racchetta_x\n        return", "    if ferma:\n        return"]], false, "6: the waiting ball doesn't follow the paddle"],
  ["build5a", [["        c.y += 3", "        c.y += 2"]], false, "6: the capsule falls too slowly"],
  ["build5a", [["    if stato != \"gioco\":\n        nuova_partita()\n    elif ferma:", "    nuova_partita()\n    if ferma:"]], false, "6: Space always starts a new game"],
  ["build5", [["            punti += PUNTI[(m.y - 30) // 27]", "            punti = punti + PUNTI[(m.y - 30) // 27]"]], true, "7: punti = punti + ..."],
  ["build5", [["    if punti > record:\n        record = punti\n", ""], ["    if palla_y > HEIGHT + 9:\n        stato = \"persa\"", "    if palla_y > HEIGHT + 9:\n        stato = \"persa\"\n        if punti > record:\n            record = punti"]], false, "7: the record only at the end of the game"],
  ["build5", [["    ferma = True\n    stato = \"gioco\"\n    punti = 0", "    ferma = True\n    stato = \"gioco\"\n    punti = 0\n    record = 0"], ["vy, ferma, stato, punti\n", "vy, ferma, stato, punti, record\n"]], false, "7: the record back to 0 at every game"],
  ["build5", [["PUNTI = {0: 7, 1: 5, 2: 3, 3: 1}", "PUNTI = {0: 1, 1: 3, 2: 5, 3: 7}"]], false, "7: the points the wrong way round"],
  ["build6a", [["        if self.x < 9:\n            self.vx = abs(self.vx)\n        if self.x > 591:", "        if self.x < 9:\n            self.vx = abs(self.vx)\n        elif self.x > 591:"]], true, "8: the edges with elif"],
  ["build6a", [["        self.vy = -abs(self.vy)", "        self.vy = -self.vy"]], false, "8: rimbalza turns vy round instead of sending the ball up"],
  ["build6a", [["        self.vy = -4\n        self.ferma = False", "        self.vy = -4"]], false, "8: lancia leaves the ball waiting"],
  ["build6a", [["        self.y = 315", "        self.y = 324"]], false, "8: the ball inside the paddle"],
  ["final", [["        return self.colpi == 0", "        return self.colpi <= 0"]], true, "9: colpisci with <="],
  ["final", [["        self.colpi -= 1\n        return self.colpi == 0", "        self.colpi = 0\n        return True"]], false, "9: every brick breaks at the first hit"],
  ["final", [["        vite -= 1\n", ""]], false, "9: the lives never go down"],
  ["final", [["        if livello < len(LIVELLI):\n            livello += 1\n            prepara_livello()\n        else:\n            stato = \"vinta\"", "        stato = \"vinta\""]], false, "9: no level after the first"],
  ["build7", [["    if key == keys.ESCAPE:\n        exit()\n", ""]], false, "10: no way out with Esc"],
  ["build7", [["    if stato != \"gioco\" or pausa:", "    if stato != \"gioco\":"]], false, "10: the ball goes on in the pause"],
  ["build7", [["    if pausa or key != keys.SPACE:", "    if key != keys.SPACE:"]], false, "10: Space works in the pause"],
  ["build7", [['TITLE = "Breakout by Ada"\n', ""]], false, "10: no title", "en"]
];
for (const [id, pairs, pass, label, lang] of BRK_VARIANTS) expect(id, lang || "it", BRKV(id, pairs, lang), pass, "breakout " + label);
D.useProject("tetris");
const TETV = (id, pairs, lang) => pairs.reduce((s, [a, b]) => {
  if (!s.includes(a)) throw new Error(`tetris ${id}: ${JSON.stringify(a)} not found`);
  return s.split(a).join(b);
}, D.LESSON_BY_ID[id][lang || "it"].solution);
const TET_VARIANTS = [
  ["build0", [['print("         TETRIS")', 'print("Tetris")']], true, "cover: the title in small letters"],
  ["build0", [['print("<! . . . . . .!>")', 'print("<!            !>")']], true, "cover: empty squares as spaces"],
  ["build0", [['print("<!============!>")\n', ""]], false, "cover: no bottom"],
  ["build0", [['print("<! .[][][] . .!>")\nprint("<! . .[] . . .!>")', 'print("<! . . . . . .!>")\nprint("<! . . . . . .!>")'], ['print("<![] . . . .[]!>")\nprint("<![][] .[][][]!>")', 'print("<! . . . . . .!>")\nprint("<! . . . . . .!>")']], false, "cover: no squares"],
  ["build0", [["<!", "|"], ["!>", "|"]], false, "cover: the well without <! and !>"],
  ["build0", [['print("         TETRIS")\n', ""]], false, "cover: no title", "en"],
  ["build1", [["colonna = colonna + passi\nriga = riga + discesa\n", ""], ["{colonna}, riga {riga}", "{colonna + passi}, riga {riga + discesa}"]], true, "1: the sums inside the f-string"],
  ["build1", [["rotazione = (rotazione + giri) % 4", "rotazione = giri % 4"]], true, "1: the rotation from the turns only"],
  ["build1", [["{abs(passi)}", "{passi}"]], false, "1: the arrows without abs"],
  ["build1", [["{giri // 4}", "{giri % 4}"]], false, "1: the full turns with %"],
  ["build1", [["rotazione = (rotazione + giri) % 4", "rotazione = (rotazione + giri) % 3"]], false, "1: the rotation with % 3"],
  ["build2", [["if colonna < 0 or colonna > 4 or riga < 0 or riga > 6:", "if not (0 <= colonna <= 4 and 0 <= riga <= 6):"]], true, "2: the well checked with not"],
  ["build2", [['            colonna -= 1\n            print(f"Va a sinistra, nella colonna {colonna}.")', '            print(f"Va a sinistra, nella colonna {colonna - 1}.")']], true, "2: the new column worked out in the f-string"],
  ["build2", [["    if riga == 6:", "    if riga == 7:"]], false, "2: the bottom one row too low"],
  ["build2", [["        if colonna == 4:", "        if colonna == 5:"]], false, "2: the right edge one column too far"],
  ["build2", [['    if riga == 6:\n        print("Tocca il fondo: si ferma qui.")\n    else:\n        print(f"Scende nella riga {riga + 1}.")', 'if riga == 6:\n    print("Tocca il fondo: si ferma qui.")\nelse:\n    print(f"Scende nella riga {riga + 1}.")']], false, "2: the fall even out of the well"],
  ["build3", [["        riga += 1", "        riga = riga + 1"]], true, "3: riga = riga + 1"],
  ["build3", [["            if [c - colonna, r - riga] in pezzo or pozzo[r][c] == 1:", "            if pozzo[r][c] == 1 or [c - colonna, r - riga] in pezzo:"]], true, "3: the two checks of a square the other way round"],
  ["build3", [["                for k in range(r, 0, -1):\n                    pozzo[k] = pozzo[k - 1]\n                pozzo[0] = [0, 0, 0, 0, 0, 0]", "                pozzo[r] = [0, 0, 0, 0, 0, 0]"]], false, "3: the full row emptied, the rows above don't come down"],
  ["build3", [["        if c < 0 or c >= larghezza or pozzo[riga + q[1]][c] == 1:", "        if pozzo[riga + q[1]][c] == 1:"]], false, "3: the piece goes through the edges"],
  ["build3", [['\n        for q in pezzo:\n            if pozzo[q[1]][colonna + q[0]] == 1:\n                fine = "Il pozzo è pieno: partita finita."', ""]], false, "3: the game never ends"],
  ["build3", [["        n = (n + 1) % len(pezzi)", "        n = 0"]], false, "3: always the bar"],
  ["build4a", [["    for q in pezzo:\n        c = colonna + q[0]\n        r = riga + q[1]\n        if c < 0 or c >= 6 or r >= 8 or pozzo[r][c] == 1:\n            return False\n    return True", "    ok = True\n    for q in pezzo:\n        c = colonna + q[0]\n        r = riga + q[1]\n        if c < 0 or c >= 6 or r >= 8 or pozzo[r][c] == 1:\n            ok = False\n    return ok"]], true, "4: entra with a variable"],
  ["build4a", [["    alto = 0\n    for q in pezzo:\n        if q[1] >= alto:\n            alto = q[1] + 1", "    ys = []\n    for q in pezzo:\n        ys.append(q[1])\n    alto = max(ys) + 1"]], true, "4: alto with max"],
  ["build4a", [["        girato.append([alto - 1 - q[1], q[0]])", "        girato.append([q[1], q[0]])"]], false, "4: ruota mirrors the piece instead of turning it"],
  ["build4a", [['    elif mossa == "w" and entra(pozzo, ruota(pezzo), colonna, riga):', '    elif mossa == "w":']], false, "4: the piece turns even when it doesn't fit"],
  ["build4a", [["    return tolte", "    return 0"]], false, "4: togli_righe doesn't say how many rows it took away"],
  ["build4a", [["        if c < 0 or c >= 6 or r >= 8 or pozzo[r][c] == 1:", "        if c < 0 or c >= 6 or pozzo[r][c] == 1:"]], false, "4: entra without the bottom"],
  ["build4", [['"#4dd0e1"', '"#4DD0E1"'], ['"#150f24"', '"#150F24"']], true, "5: the colours in capitals"],
  ["build4", [["    for q in pezzo:\n        quadretto(colonna + q[0], riga + q[1], COLORI[tipo])", "    for q in pezzo:\n        screen.draw.filled_rect(Rect((196 + (colonna + q[0]) * 21, 13 + (riga + q[1]) * 21), (18, 18)), COLORI[tipo])"]], true, "5: the falling piece drawn without quadretto"],
  ["build4", [["clock.schedule_interval(scendi, 0.5)", "clock.schedule_interval(scendi, 1)"]], false, "5: a row every second"],
  ["build4", [["(18, 18)", "(19, 19)"]], false, "5: squares 19 wide"],
  ["build4", [["    tipo = (tipo + 1) % 7", "    tipo = 0"]], false, "5: always the bar"],
  ["build4", [['        if "" not in pozzo[r]:', "        if len(pozzo[r]) == 0:"]], false, "5: the full rows never go"],
  ["build4", [['    if stato != "gioco":\n        return\n', ""]], false, "5: the game goes on after the end"],
  ["build4", [["    elif key == keys.UP and entra(pozzo, ruota(pezzo), colonna, riga):", "    elif key == keys.UP:"]], false, "5: the piece turns even when it doesn't fit"],
  ["build5a", [["        while entra(pozzo, pezzo, colonna, riga + 1):\n            riga += 1\n        scendi()", "        while entra(pozzo, pezzo, colonna, riga + 1):\n            scendi()\n        scendi()"]], true, "6: the drop with scendi"],
  ["build5a", [["    tipo = prossimo\n    prossimo = random.randint(0, 6)", "    tipo = random.randint(0, 6)\n    prossimo = random.randint(0, 6)"]], false, "6: the falling piece isn't the one shown"],
  ["build5a", [["            riga += 1\n        scendi()\n", "            riga += 1\n"]], false, "6: Space doesn't lock the piece"],
  ["build5a", [["        quadretto(13 + q[0], 2 + q[1], COLORI[prossimo])", "        quadretto(12 + q[0], 2 + q[1], COLORI[prossimo])"]], false, "6: the next piece out of its box"],
  ["build5", [["            punti += PUNTI[tolte]", "            punti = punti + PUNTI[tolte]"]], true, "7: punti = punti + ..."],
  ["build5", [["        righe += tolte\n        if tolte > 0:\n            punti += PUNTI[tolte]", "        righe += tolte\n        punti += PUNTI.get(tolte, 0)"]], true, "7: the points with get"],
  ["build5", [["            punti += PUNTI[tolte]", "            punti += 40 * tolte"]], false, "7: every row 40 points"],
  ["build5", [["    global pozzo, prossimo, righe, punti, stato\n", "    global pozzo, prossimo, righe, punti, stato, record\n"], ["    righe = 0\n    punti = 0\n", "    righe = 0\n    punti = 0\n    record = 0\n"]], false, "7: the record back to 0 at every game"],
  ["build5", [["PUNTI = {1: 40, 2: 100, 3: 300, 4: 1200}", "PUNTI = {1: 100, 2: 200, 3: 300, 4: 400}"]], false, "7: the wrong points"],
  ["build6a", [["        if self.entra(self.quadretti, self.colonna + dc, self.riga + dr):\n            self.colonna += dc\n            self.riga += dr\n            return True\n        return False", "        if not self.entra(self.quadretti, self.colonna + dc, self.riga + dr):\n            return False\n        self.colonna += dc\n        self.riga += dr\n        return True"]], true, "8: muovi with not"],
  ["build6a", [["        if self.entra(self.quadretti, self.colonna + dc, self.riga + dr):\n            self.colonna += dc\n            self.riga += dr\n            return True\n        return False", "        self.colonna += dc\n        self.riga += dr\n        return True"]], false, "8: muovi without the check"],
  ["build6a", [["        while self.entra(self.quadretti, self.colonna, self.riga + 1):", "        while self.entra(self.quadretti, self.colonna, self.riga + 2):"]], false, "8: cadi stops a row too early"],
  ["build6a", [["        self.colonna = 3", "        self.colonna = 4"]], false, "8: the piece starts in column 4"],
  ["final", [["max(0.1, 0.55 - 0.05 * livello)", "max(0.1, 0.5 - 0.05 * (livello - 1))"]], true, "9: the interval written another way"],
  ["final", [["            clock.schedule(dopo_il_lampo, 0.3)", "            dopo_il_lampo()"]], false, "9: no flash"],
  ["final", [["        clock.unschedule(scendi)\n        clock.schedule_interval(scendi, max(0.1, 0.55 - 0.05 * livello))\n", ""]], false, "9: the pieces never fall faster"],
  ["final", [["    punti += PUNTI[tolte] * livello", "    punti += PUNTI[tolte]"]], false, "9: the points don't grow with the level"],
  ["final", [["    clock.unschedule(scendi)\n    clock.schedule_interval(scendi, 0.5)\n    nuovo_pezzo()", "    nuovo_pezzo()"], ["nuova_partita()\npgzrun.go()", "nuova_partita()\nclock.schedule_interval(scendi, 0.5)\npgzrun.go()"]], false, "9: a new game keeps the old speed"],
  ["build7", [["    if key == keys.ESCAPE:\n        exit()\n", ""]], false, "10: no way out with Esc"],
  ["build7", [["    if stato != \"gioco\" or len(lampo) > 0 or pausa:", "    if stato != \"gioco\" or len(lampo) > 0:"]], false, "10: the piece falls in the pause"],
  ["build7", [["    if pausa:\n        return\n", ""]], false, "10: the keys work in the pause"],
  ["build7", [['    screen.draw.text("Su: gira", (24, 278), fontsize=20, color="#dbe3f1")\n', ""]], false, "10: a key not written"],
  ["build7", [['TITLE = "Tetris by Ada"\n', ""]], false, "10: no title", "en"]
];
for (const [id, pairs, pass, label, lang] of TET_VARIANTS) expect(id, lang || "it", TETV(id, pairs, lang), pass, "tetris " + label);
/* part 11 of every project, written with pygame: what every game's loop has to do, then each game's own pieces */
const PGV = (project, pairs, lang) => {
  D.useProject(project);
  return pairs.reduce((s, [a, b]) => {
    if (!s.includes(a)) throw new Error(`${project} build8: ${JSON.stringify(a)} not found`);
    return s.split(a).join(b);
  }, D.LESSON_BY_ID.build8[lang || "it"].solution);
};
const PG_ALL = [
  [[["    pygame.display.flip()\n", ""]], false, "no flip: nothing shows"],
  [[["pygame.display.flip()", "pygame.display.update()"]], true, "display.update() instead of flip()"],
  [[["        if evento.type == pygame.QUIT:\n            in_corso = False\n", "        if evento.type == pygame.QUIT:\n            print(\"X\")\n"]], false, "the X doesn't end the loop"],
  [[["            if evento.key == pygame.K_ESCAPE:\n                in_corso = False\n", "            if evento.key == pygame.K_ESCAPE:\n                print(\"Esc\")\n"]], false, "Esc doesn't end the loop"],
  [[["orologio.tick(60)", "orologio.tick(30)"]], false, "the loop at 30 times a second"],
  [[["\npygame.quit()", ""]], false, "no pygame.quit() after the loop"]
];
const PG_OWN = {
  tetris: [
    [[["    if not pausa:\n        attesa += passati\n        if attesa >= intervallo:\n            attesa -= intervallo\n            scendi()\n        if len(lampo) > 0:\n            resto_lampo -= passati\n            if resto_lampo <= 0:\n                dopo_il_lampo()", "    attesa += passati\n    if attesa >= intervallo:\n        attesa -= intervallo\n        scendi()\n    if len(lampo) > 0:\n        resto_lampo -= passati\n        if resto_lampo <= 0:\n            dopo_il_lampo()"]], true, "the time runs in the pause too (scendi stops the piece anyway)"],
    [[["            resto_lampo -= passati\n", ""]], false, "the flash never ends"],
    [[["            scendi()\n        if len(lampo) > 0:", "            scendi()\n            scendi()\n        if len(lampo) > 0:"]], false, "two rows at every fall"],
    [[["pygame.display.set_caption(TITLE)\n", ""]], false, "no title", "en"]],
  breakout: [
    [[["    tasti = pygame.key.get_pressed()\n", "    tasti = {pygame.K_LEFT: False, pygame.K_RIGHT: False}\n"]], false, "the arrows held down never read"],
    [[["schermo.fill(\"#1c0f0d\")", "schermo.fill((28, 15, 13))"]], true, "the background as (red, green, blue)"],
    [[["    clock.tick(60)", "    clock.tick(60)\n    update_game()"]], false, "update_game twice every time round: the ball goes twice as fast", "en"]],
  mines: [
    [[["    if button == 3:", "    if button == pygame.BUTTON_RIGHT:"]], true, "the right button as pygame.BUTTON_RIGHT"],
    [[["    if attesa >= 1000:\n        attesa -= 1000", "    if attesa >= 100:\n        attesa -= 100"]], false, "ten seconds every second"],
    [[["            clic(evento.pos, evento.button)", "            clic(evento.pos, 1)"]], false, "every click is a left click"]],
  snake: [
    [[['velocita = {"lenta": 250, "media": 150, "veloce": 80}', 'velocita = {"lenta": 0.25, "media": 0.15, "veloce": 0.08}']], false, "the speeds still in seconds"],
    [[["    if stato == \"gioco\":\n        attesa += passati\n        if attesa >= intervallo:\n            attesa -= intervallo\n            passo()", "    attesa += passati\n    if attesa >= intervallo:\n        attesa -= intervallo\n        passo()"]], false, "the snake moves in the pause and in the menu"],
    [[["        stato = \"gioco\"\n        attesa = 0\n", "        stato = \"gioco\"\n"]], false, "after the pause the step doesn't start again from 0"]],
  maze: [
    [[["    if attesa >= 500:\n        attesa -= 500", "    if attesa >= 1000:\n        attesa -= 1000"]], false, "the ghosts every second"],
    [[["        muovi_fantasmi()", "        muovi_fantasmi()\n        muovi_fantasmi()"]], false, "the ghosts two steps at a time"]],
  memory: [
    [[["            resto_copri = 1000", "            resto_copri = 0"]], false, "the cards covered straight away"],
    [[["    if tempo >= 1000:\n        tempo -= 1000", "    if tempo >= 2000:\n        tempo -= 2000"]], false, "a second every two"]],
  connect4: [
    [[["            mossa_computer()", "            print(\"tocca al computer\")"]], false, "the computer never moves"],
    [[["attesa_computer = 500", "attesa_computer = 400"]], true, "the computer a bit quicker"]],
  "2048": [
    [[["for grandezza in [24, 28, 36, 42, 52, 64]:", "for grandezza in [24, 28, 36]:"]], false, "no fonts for the tiles' digits"],
    [[["    orologio.tick(60)\n", "    passati = orologio.tick(60)\n"]], true, "the milliseconds kept in a variable"]],
  guess: [
    [[["    righe.append([domanda + testo, \"#f2c14e\"])\n", ""]], false, "the answers not written"],
    [[["\"#ef5350\"]", "\"#dbe3f1\"]"]], false, "out of range not red"],
    [[["    if stato == \"fine\":\n        return\n", ""]], false, "the keys still write after the end"],
    [[["    elif evento.key == pygame.K_BACKSPACE:\n        scritto = scritto[:-1]\n", ""]], false, "no Backspace"],
    [[["CARATTERE = pygame.font.SysFont(\"dejavusansmono, couriernew, menlo\", 20)", "CARATTERE = pygame.font.SysFont(\"monospace\", 20)"]], true, "SysFont with another name"],
    [[["        if pygame.time.get_ticks() // 500 % 2 == 0:\n", "        if True:\n"]], false, "the cursor doesn't blink"],
    [[["    elif len(scritto) < 20:\n        scritto += evento.unicode", "    elif len(scritto) < 20:\n        scritto += pygame.key.name(evento.key)"]], false, "the letters from pygame.key.name (Shift would write «left shift»)"],
    [[["    elif text == \"yes\":", "    elif text == \"y\":"]], false, "y instead of yes to play again", "en"]]
};
for (const project of ["tetris", "breakout", "mines", "snake", "maze", "memory", "connect4", "2048", "guess"]) {
  const all = project === "guess" ? PG_ALL.filter(([pairs]) => !pairs[0][0].includes("K_ESCAPE")) : PG_ALL;
  for (const [pairs, pass, label, lang] of all.concat(PG_OWN[project])) {
    let src = PGV(project, pairs, lang);
    expect("build8", lang || "it", src, pass, `${project} 11: ${label}`);
  }
}
D.useProject("guess");
console.log(fails ? `VARIANTS: ${fails} problem(s)` : "VARIANTS: ALL OK");
process.exitCode = fails ? 1 : 0;
