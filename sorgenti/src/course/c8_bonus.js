
/* ---------- 07_librerie: pip, numpy and charts (they need full Python; the folder keeps the id "bonus") ----------
   and the last part of the project: "Indovina il numero" in colour with rich, the first library from outside */
const RICH_PRINT = /^[ \t]*from\s+rich\s+import\s+(\(\s*)?([\w\s,]*,\s*)?print\b/m;
const richWhy = (o, c, lang) => {
  const it = lang === "it";
  if (!RICH_PRINT.test(c)) return it ? "In cima serve from rich import print: è il print di rich che capisce i tag dei colori." : "At the top you need from rich import print: it's rich's print that understands the colour tags.";
  if (/\[\/?[a-z_ ]+\]/.test(o)) return it ? "Nell'output si vedono i tag tra parentesi quadre: arrivano a un print che non è quello di rich." : "The square-bracket tags show up in the output: they reach a print that isn't rich's.";
  return null;
};
/* Hidden tests of the colours: a game with every hint (loaded dice: the secret of "facile" is 5), and the colour each
   hint comes out in, read from the codes rich writes */
const COLOUR_GAME = { it: ["Ada", "facile", "0", "8", "2", "5", "no"], en: ["Ada", "easy", "0", "8", "2", "5", "no"] };
const COLOUR_IT = { red: "rosso", cyan: "azzurro", magenta: "viola", green: "verde" };
const colourTests = (lang) => (c) => {
  const T = GAME[lang], it = lang === "it", ins = COLOUR_GAME[lang];
  return [[T.out(10).replace(/:.*$/, ""), "red"], [T.low, "cyan"], [T.high, "magenta"], [T.win, "green"]].map(([text, col]) =>
    tcase(RIG("b // 2") + c, (o, raw) => colourOf(raw, text) === col,
      it ? `con le risposte ${ins.join(", ")}, «${text}» doveva uscire ${COLOUR_IT[col]} (${col})` : `with the answers ${ins.join(", ")}, “${text}” had to come out ${col}`,
      { inputs: ins, rand: true }));
};
/* Part 11: the game in a pygame window that works like a little terminal. GUESS_Q: the questions; guessWin: the lines
   the window has written after the answers typed, with loaded dice (the secret of a level up to m is m // 2) */
const GUESS_Q = { it: ["Come ti chiami? ", "Livello (facile/medio/difficile)? ", "Il tuo numero? ", "Giochi ancora? (si/no) "],
  en: ["What's your name? ", "Level (easy/medium/hard)? ", "Your number? ", "Play again? (yes/no) "] };
function guessWin(lang, ins) {
  const T = GAME[lang], Q = GUESS_Q[lang], out = [];
  let i = 0;
  const ask = (q) => { if (i >= ins.length) return null; const a = ins[i++]; out.push(q + a); return a; };
  const name = ask(Q[0]);
  if (name === null) return out;
  out.push(T.hello(name));
  let games = 0, record = 0;
  for (;;) {
    const lv = ask(Q[1]);
    if (lv === null) return out;
    const top = Object.prototype.hasOwnProperty.call(T.levels, lv) ? T.levels[lv] : 10, secret = Math.floor(top / 2);
    out.push(T.range(top));
    let t = 0, won = false;
    while (t < GAME_MAX) {
      const x = ask(Q[2]);
      if (x === null) return out;
      if (!isIntText(x)) { out.push(T.nan); continue; }
      const n = toInt(x);
      t++;
      if (n < 1 || n > top) out.push(T.out(top));
      else if (n === secret) { out.push(T.win); won = true; break; }
      else out.push(n < secret ? T.low : T.high);
    }
    const points = won ? gamePoints(t) : 0;
    out.push(won ? T.won(t, points) : T.lost(secret));
    games++;
    if (points > record) { record = points; out.push(T.record); }
    const again = ask(Q[3]);
    if (again === null) return out;
    if (again !== T.yes) break;
  }
  out.push(T.summary(name, games, record));
  return out;
}
const GUESS_N = { it: { lines: "righe", typed: "scritto", cls: "Giocatore", reg: "registra", games: "partite" },
  en: { lines: "lines", typed: "typed", cls: "Player", reg: "register", games: "games" } };
const guessType = (ins) => `for _a in ${JSON.stringify(ins)}:\n    _t.write(_a)\n    _t.tap('return')\n`;
const guessPgTests = (lang) => (c) => {
  const it = lang === "it", N = GUESS_N[lang], T = GAME[lang], Q = GUESS_Q[lang];
  const games = it ? [["Ada", "medio", "30", "12", "25", "si", "facile", "5", "no"], ["Bob", "difficile", "1", "2", "3", "4", "5", "no"], ["Cleo", "facile", "5", "si", "facile", "1", "5", "si", "boh", "x", "5", "no"]]
    : [["Ada", "medium", "30", "12", "25", "yes", "easy", "5", "no"], ["Bob", "hard", "1", "2", "3", "4", "5", "no"], ["Cleo", "easy", "5", "yes", "easy", "1", "5", "yes", "what", "x", "5", "no"]];
  const colours = COLOUR_GAME[lang], hints = [T.out(10), T.high, T.low, T.win];
  return pgBaseTests(lang, 600, 360)(c).concat(games.map((ins) => {
    const want = guessWin(lang, ins).join("\n");
    return pgcase(RIG("b // 2") + c, guessType(ins) + `print("\\n".join(_r[0] for _r in ${N.lines}))`, (o) => o === want,
      it ? `scrivendo con i tasti ${ins.join(", ")} (e Invio dopo ognuna), nella lista righe dovevano esserci le domande con le risposte e gli stessi messaggi della parte 10, fino a ${want.split("\n").pop()}`
        : `typing ${ins.join(", ")} with the keys (and Enter after each), the list lines had to have the questions with the answers and the same messages as part 10, down to ${want.split("\n").pop()}`);
  }), [
    pgcase(RIG("b // 2") + c, guessType(colours) + `_c = {}\nfor _r in ${N.lines}:\n    _c[_r[0]] = str(_r[1]).lower()\nprint([_c.get(_h) for _h in ${JSON.stringify(hints)}], _c.get(${JSON.stringify(Q[0] + colours[0])}), _c.get(${JSON.stringify(T.hello(colours[0]))}))`,
      (o) => o === "['#ef5350', '#ba68c8', '#4dd0e1', '#6fd39a'] #f2c14e #dbe3f1",
      it ? `con le risposte ${colours.join(", ")}, gli indizi dovevano essere rosso #ef5350, viola #ba68c8, azzurro #4dd0e1 e verde #6fd39a, le righe con domanda e risposta gialle #f2c14e e le altre #dbe3f1`
        : `with the answers ${colours.join(", ")}, the hints had to be red #ef5350, purple #ba68c8, cyan #4dd0e1 and green #6fd39a, the lines with question and answer yellow #f2c14e and the others #dbe3f1`),
    pgcase(c, `_t.step()\n_t.write('Adx')\n_t.tap('backspace')\n_a = [${JSON.stringify(Q[0] + "Ad")} in _t.texts(), ${N.typed}, _t.rects('#f2c14e')]\n_t.write('a')\n_b = _t.rects('#f2c14e')\n_t.wait(0.5)\n_c2 = _t.rects('#f2c14e')\n_t.wait(0.5)\nprint(_a[0], _a[1], len(_a[2]), len(_b), _b[0][0] > _a[2][0][0], _b[0][2:], len(_c2), len(_t.rects('#f2c14e')), _t.background())`,
      (o) => o === "True Ad 1 1 True (10, 18) 0 1 #0e1628",
      it ? "scrivendo Adx e poi Backspace, sullo schermo c'è Come ti chiami? Ad, in scritto c'è Ad, e il cursore giallo di 10 × 18 si sposta a destra a ogni lettera; lampeggia, mezzo secondo sì e mezzo no, e lo sfondo è #0e1628"
        : "typing Adx and then Backspace, the screen shows What's your name? Ad, typed holds Ad, and the yellow 10 × 18 cursor moves right at every letter; it blinks, half a second on and half off, and the background is #0e1628"),
    pgcase(RIG("b // 2") + c, guessType(games[1]) + `_t.write('abc')\n_t.wait(1)\nprint(len(_t.rects('#f2c14e')), ${N.typed} == '', ${JSON.stringify(T.summary("Bob", 1, 0))} in _t.texts(), ${JSON.stringify(it ? "Invio: conferma    Esc: esci" : "Enter: confirm    Esc: quit")} in _t.texts())`,
      (o) => o === "0 True True True",
      it ? "alla fine il riepilogo resta sullo schermo, non c'è più la domanda né il cursore, i tasti non scrivono più, e in basso c'è Invio: conferma    Esc: esci"
        : "at the end the summary stays on the screen, there's no question or cursor any more, the keys don't write any more, and at the bottom it says Enter: confirm    Esc: quit"),
    pgcase(c, `_g = ${N.cls}("Zoe")\nprint(_g.${N.reg}(30), _g.${N.reg}(20), _g.${N.reg}(40))\nprint(_g.record, _g.${N.games})`, (o) => o === "True False True\n40 3",
      it ? "Giocatore(\"Zoe\") con registra(30), registra(20) e registra(40) doveva dare True, False, True, con record 40 e 3 partite"
        : "Player(\"Zoe\") with register(30), register(20) and register(40) had to give True, False, True, with record 40 and 3 games")]);
};
const guessNeed = (re, it, en) => [re, it, en];
const GUESS_PG = [
  guessNeed(/^(?![\s\S]*\binput\s*\()/, "Nella finestra input non c'è più: le risposte arrivano dai tasti, in tasto(evento), e Invio chiama risposta.", "In the window there's no more input: the answers come from the keys, in key_pressed(event), and Enter calls answer."),
  guessNeed(/^(?![\s\S]*\bfrom\s+rich\b)/, "rich colora il terminale, ma ora sei in una finestra: i colori li dai a render, e verdetto restituisce [testo, colore].", "rich colours the terminal, but now you're in a window: you give the colours to render, and verdict gives back [text, colour].")
].concat(PG_GAME, [
  guessNeed(/^(?=[\s\S]*\bpygame\.K_RETURN\b)(?=[\s\S]*\bpygame\.K_BACKSPACE\b)/, "Invio è pygame.K_RETURN e conferma la risposta; pygame.K_BACKSPACE cancella l'ultima lettera.", "Enter is pygame.K_RETURN and confirms the answer; pygame.K_BACKSPACE deletes the last letter."),
  guessNeed(/\.unicode\b/, "Il carattere scritto da un tasto è in evento.unicode: aggiungilo a scritto.", "The character a key writes is in event.unicode: add it to typed."),
  guessNeed(/\bpygame\.font\.SysFont\s*\(/, "Le righe del terminale usano un carattere con le lettere larghe uguali: pygame.font.SysFont(\"dejavusansmono, couriernew, menlo\", 20).", "The terminal's lines use a font with letters all the same width: pygame.font.SysFont(\"dejavusansmono, couriernew, menlo\", 20)."),
  guessNeed(/\bpygame\.time\.get_ticks\s*\(\s*\)/, "Il cursore lampeggia con pygame.time.get_ticks(), i millisecondi da pygame.init().", "The cursor blinks with pygame.time.get_ticks(), the milliseconds since pygame.init()."),
  guessNeed(/\brandom\.randint\s*\(/, "Il segreto lo sceglie ancora random.randint.", "random.randint still picks the secret.")
]);
const guessPg = (lang) => GUESS_PG.concat([lang === "it" ? [/class\s+Giocatore/, "La classe Giocatore resta, con registra.", ""] : [/class\s+Player/, "", "The class Player stays, with register."],
  lang === "it" ? [/def\s+registra\s*\(\s*self/, "Il metodo registra(self, punti) resta com'era.", ""] : [/def\s+register\s*\(\s*self/, "", "The method register(self, points) stays as it was."]]);
const CBONUS = [
{
  id: "pip", needs: "full", teaches: ["ModuleNotFoundError"],
  it: {
    title: "pip: installare le librerie",
    theory: [
`<p>La libreria standard è grande, ma fuori ce ne sono molte di più, scritte da altri programmatori: per i numeri (<code>numpy</code>), le tabelle di dati (<code>pandas</code>), i grafici (<code>matplotlib</code>), i giochi, i siti e quasi tutto il resto. Sono raccolte in un grande archivio online, <b>PyPI</b> (pypi.org), e si installano con <b>pip</b>, il programma che le scarica e le prepara per Python.</p>
<p>Sul tuo computer pip si usa nel terminale del sistema, non dentro un programma: scrivi <code>pip install numpy</code> e da lì in poi <code>import numpy</code> funziona in tutti i tuoi programmi. Con <code>pip list</code> vedi cosa hai installato. A volte il nome da installare e quello da importare sono diversi: per esempio <code>pip install pillow</code>, e poi <code>import PIL</code>.</p>
<p>Se importi una libreria che non è installata, Python si ferma con un <code>ModuleNotFoundError</code>:</p>`,
{ code: `import pinguino_volante`, error: true },
`<p>Vuol dire che quella libreria qui non c'è: va installata, oppure il nome è scritto male. Come gli altri errori, si può intercettare con <code>try</code> ed <code>except ModuleNotFoundError</code>, per esempio per usare dei dati di riserva.</p>
<p>In Arcode il terminale qui sotto fa anche da pip: <code>numpy</code>, <code>pandas</code> e <code>matplotlib</code> si scaricano da sole quando le importi, e per le altre puoi scrivere <code>pip install nome</code>. Prova: nel terminale scrivi <code>pip install emoji</code>, poi <code>import emoji</code> e <code>print(emoji.emojize(":snake:"))</code>.</p>`],
    task: `Questo programma usa <code>meteo_facile</code>, una libreria che qui non è installata: eseguilo e leggi l'errore. Poi fallo funzionare lo stesso: se l'import fallisce, stampa <code>Manca meteo_facile: si installa con pip install meteo_facile</code> e usa i dati di riserva <code>[18, 21, 25, 22]</code>. Alla fine deve uscire anche <code>Media: 21.5</code>. Proverò anche con altri dati di riserva.`,
    starter: `import meteo_facile

temperature = meteo_facile.ultima_settimana()
print("Media:", sum(temperature) / len(temperature))
`,
    solution: `try:
    import meteo_facile
    temperature = meteo_facile.ultima_settimana()
except ModuleNotFoundError:
    print("Manca meteo_facile: si installa con pip install meteo_facile")
    temperature = [18, 21, 25, 22]

print("Media:", sum(temperature) / len(temperature))`,
    hints: ["Quale riga fa fermare il programma, e con quale errore? Cosa deve succedere quando quella riga fallisce, e cosa invece quando funziona?",
      "Metti l'import e la riga che usa meteo_facile in un try. Nell'except ModuleNotFoundError stampa il messaggio e metti i dati di riserva in temperature. Il print della media resta dopo, senza rientro."],
    check: (o, c) => o === "Manca meteo_facile: si installa con pip install meteo_facile\nMedia: 21.5" && /\btry\b/.test(c) && /except\s+(\(\s*)?(ModuleNotFoundError|ImportError)/.test(c),
    why: (o, c) => (/except\s*:/.test(c) ? "Un except senza nome intercetta qualsiasi errore, anche quelli che non c'entrano: scrivi except ModuleNotFoundError."
      : /\bexcept\b/.test(c) && !/except\s+(\(\s*)?(ModuleNotFoundError|ImportError)/.test(c) ? "Qui l'errore da intercettare è quello della libreria che manca: except ModuleNotFoundError." : null),
    tests: (c) => tlist(tcase(swapRe(c, /\[\s*18\s*,\s*21\s*,\s*25\s*,\s*22\s*\]/, "[10, 20]"), (o) => o === "Manca meteo_facile: si installa con pip install meteo_facile\nMedia: 15.0", "con i dati di riserva [10, 20] doveva stampare Media: 15.0")),
    expect: "Manca meteo_facile: si installa con pip install meteo_facile\nMedia: 21.5"
  },
  en: {
    title: "pip: installing libraries",
    theory: [
`<p>The standard library is big, but outside it there are many more, written by other programmers: for numbers (<code>numpy</code>), data tables (<code>pandas</code>), charts (<code>matplotlib</code>), games, websites and almost everything else. They're collected in a big online archive, <b>PyPI</b> (pypi.org), and you install them with <b>pip</b>, the program that downloads them and gets them ready for Python.</p>
<p>On your computer you use pip in the system's terminal, not inside a program: type <code>pip install numpy</code> and from then on <code>import numpy</code> works in all your programs. With <code>pip list</code> you see what you've installed. Sometimes the name to install and the one to import are different: for example <code>pip install pillow</code>, and then <code>import PIL</code>.</p>
<p>If you import a library that isn't installed, Python stops with a <code>ModuleNotFoundError</code>:</p>`,
{ code: `import flying_penguin`, error: true },
`<p>It means that library isn't here: it needs installing, or the name is misspelled. Like other errors, you can catch it with <code>try</code> and <code>except ModuleNotFoundError</code>, for example to use some backup data.</p>
<p>In Arcode the terminal below also works as pip: <code>numpy</code>, <code>pandas</code> and <code>matplotlib</code> download by themselves when you import them, and for others you can type <code>pip install name</code>. Try it: in the terminal type <code>pip install emoji</code>, then <code>import emoji</code> and <code>print(emoji.emojize(":snake:"))</code>.</p>`],
    task: `This program uses <code>easy_weather</code>, a library that isn't installed here: run it and read the error. Then make it work anyway: if the import fails, print <code>easy_weather is missing: install it with pip install easy_weather</code> and use the backup data <code>[18, 21, 25, 22]</code>. At the end the output must also have <code>Average: 21.5</code>. I'll also try other backup data.`,
    starter: `import easy_weather

temperatures = easy_weather.last_week()
print("Average:", sum(temperatures) / len(temperatures))
`,
    solution: `try:
    import easy_weather
    temperatures = easy_weather.last_week()
except ModuleNotFoundError:
    print("easy_weather is missing: install it with pip install easy_weather")
    temperatures = [18, 21, 25, 22]

print("Average:", sum(temperatures) / len(temperatures))`,
    hints: ["Which line makes the program stop, and with which error? What should happen when that line fails, and what when it works?",
      "Put the import and the line that uses easy_weather in a try. In the except ModuleNotFoundError print the message and put the backup data in temperatures. The print of the average stays after, without indentation."],
    check: (o, c) => o === "easy_weather is missing: install it with pip install easy_weather\nAverage: 21.5" && /\btry\b/.test(c) && /except\s+(\(\s*)?(ModuleNotFoundError|ImportError)/.test(c),
    why: (o, c) => (/except\s*:/.test(c) ? "An except without a name catches any error, even ones that have nothing to do with it: write except ModuleNotFoundError."
      : /\bexcept\b/.test(c) && !/except\s+(\(\s*)?(ModuleNotFoundError|ImportError)/.test(c) ? "Here the error to catch is the one of the missing library: except ModuleNotFoundError." : null),
    tests: (c) => tlist(tcase(swapRe(c, /\[\s*18\s*,\s*21\s*,\s*25\s*,\s*22\s*\]/, "[10, 20]"), (o) => o === "easy_weather is missing: install it with pip install easy_weather\nAverage: 15.0", "with the backup data [10, 20] it had to print Average: 15.0")),
    expect: "easy_weather is missing: install it with pip install easy_weather\nAverage: 21.5"
  }
},
{
  id: "build7", build: true, part: 10, from: "final", needs: "full", teaches: [], rig: "b // 2",
  it: {
    title: "Costruisci: indovina il numero a colori",
    sample: ["Ada", "medio", "30", "12", "25", "si", "facile", "5", "no"],
    theory: [
`<p>L'ultima parte del tuo progetto usa una libreria che non è dentro Python: <b>rich</b>, che colora il testo nel terminale. Sul tuo computer si installa una volta sola, nel terminale del sistema, con <code>pip install rich</code>. Qui in Arcode lo scrivi nel terminale qui sotto: l'app se lo ricorda, e se Python riparte la reinstalla da sola.</p>
<p>In cima al programma, <code>from rich import print</code> prende il <code>print</code> di rich al posto di quello di Python. Funziona come prima, ma capisce i <b>tag</b> tra parentesi quadre: il testo tra <code>[green]</code> e <code>[/green]</code> esce verde.</p>`,
{ code: `from rich import print

print("[green]Tutto a posto![/green]")
print("[bold red]Attenzione:[/bold red] il ponte è chiuso")
print("Il cielo è [blue]blu[/blue] e il prato [green]verde[/green]")` },
`<p>I colori hanno il nome inglese: <code>red</code>, <code>green</code>, <code>yellow</code>, <code>blue</code>, <code>magenta</code>, <code>cyan</code>, <code>white</code>; <code>bold</code> scrive in grassetto, e si possono unire, come in <code>[bold red]</code>. I tag possono stare anche in una f-string o nel testo che una funzione restituisce: basta che arrivino al <code>print</code> di rich. <code>input</code> invece resta quello di sempre, senza colori.</p>`],
    task: `Nel terminale scrivi <code>pip install rich</code>, poi colora gli indizi del gioco: il messaggio <code>Fuori dal campo</code> in rosso (<code>red</code>), <code>Troppo basso!</code> in azzurro (<code>cyan</code>), <code>Troppo alto!</code> in viola (<code>magenta</code>) e <code>Indovinato!</code> in verde (<code>green</code>). Tutto il resto resta com'è. Proverò una partita con un numero fuori dal campo e tutti gli indizi, e guarderò i colori.`,
    solution: `import random
from rich import print

max_tentativi = 5
livelli = {"facile": 10, "medio": 50, "difficile": 100}

def verdetto(n, segreto, massimo):
    if n < 1 or n > massimo:
        return f"[red]Fuori dal campo: scegli da 1 a {massimo}![/red]"
    elif n == segreto:
        return "[green]Indovinato![/green]"
    elif n < segreto:
        return "[cyan]Troppo basso![/cyan]"
    return "[magenta]Troppo alto![/magenta]"

def punti_per(tentativi):
    return 10 * (max_tentativi + 1 - tentativi)

def leggi_numero():
    while True:
        try:
            return int(input("Il tuo numero? "))
        except ValueError:
            print("Scrivi un numero!")

def partita(segreto, massimo):
    tentativi = 0
    while tentativi < max_tentativi:
        tentativo = leggi_numero()
        tentativi += 1
        print(verdetto(tentativo, segreto, massimo))
        if tentativo == segreto:
            return tentativi
    return 0

class Giocatore:
    def __init__(self, nome):
        self.nome = nome
        self.partite = 0
        self.record = 0

    def registra(self, punti):
        self.partite += 1
        if punti > self.record:
            self.record = punti
            return True
        return False

giocatore = Giocatore(input("Come ti chiami? "))
print(f"Ciao {giocatore.nome}!")
while True:
    scelta = input("Livello (facile/medio/difficile)? ")
    massimo = livelli.get(scelta, 10)
    segreto = random.randint(1, massimo)
    print(f"Ho un numero segreto da 1 a {massimo}.")
    tentativi = partita(segreto, massimo)
    punti = 0
    if tentativi > 0:
        punti = punti_per(tentativi)
        print(f"Ce l'hai fatta! Tentativi: {tentativi}, punti: {punti}")
    else:
        print(f"Tentativi finiti! Il segreto era {segreto}. Punti: 0")
    if giocatore.registra(punti):
        print("Nuovo record!")
    if input("Giochi ancora? (si/no) ") != "si":
        break
print(f"{giocatore.nome}, partite giocate: {giocatore.partite}. Record: {giocatore.record} punti")`,
    hints: ["Quale riga dà al programma il print di rich? E dove nascono i testi degli indizi: in quale funzione li racchiudi tra i tag?",
      "In cima, sotto import random, prendi print da rich. Poi in verdetto racchiudi ogni testo restituito tra i tag del suo colore, per esempio [green] prima e [/green] dopo Indovinato!; il resto del programma non cambia."],
    check: gameCheck("it", 10, [/class\s+Giocatore/, /def\s+registra\s*\(\s*self/, /randint/, RICH_PRINT]), expect: (x) => gameExpect("it", 10, x.inputs, x.out),
    why: (o, c) => richWhy(o, c, "it"),
    tests: (c) => gameTests("it", 10, [["Ada", "medio", "30", "12", "25", "si", "facile", "5", "no"], ["Bob", "difficile", "1", "2", "3", "4", "5", "no"], ["Cleo", "facile", "5", "si", "facile", "1", "5", "si", "boh", "x", "5", "no"]])(c).concat([
      tcase(RIG("b // 2") + c + `\ng = Giocatore("Zoe")\nprint(g.registra(30), g.registra(20), g.registra(40))\nprint(g.record, g.partite)`,
        (o) => lastLines(o, 2) === "True False True\n40 3",
        "Giocatore(\"Zoe\") con registra(30), registra(20) e registra(40) doveva dare True, False, True, con record 40 e 3 partite", { inputs: ["X", "facile", "5", "no"], rand: true })], colourTests("it")(c))
  },
  en: {
    title: "Build: guess the number in colour",
    sample: ["Ada", "medium", "30", "12", "25", "yes", "easy", "5", "no"],
    theory: [
`<p>The last part of your project uses a library that isn't inside Python: <b>rich</b>, which colours the text in the terminal. On your computer you install it just once, in the system's terminal, with <code>pip install rich</code>. Here in Arcode you type it in the terminal below: the app remembers it, and if Python restarts it installs it again by itself.</p>
<p>At the top of the program, <code>from rich import print</code> takes rich's <code>print</code> instead of Python's. It works as before, but it understands the <b>tags</b> in square brackets: the text between <code>[green]</code> and <code>[/green]</code> comes out green.</p>`,
{ code: `from rich import print

print("[green]All good![/green]")
print("[bold red]Warning:[/bold red] the bridge is closed")
print("The sky is [blue]blue[/blue] and the lawn [green]green[/green]")` },
`<p>Colours are called by their name: <code>red</code>, <code>green</code>, <code>yellow</code>, <code>blue</code>, <code>magenta</code>, <code>cyan</code>, <code>white</code>; <code>bold</code> writes in bold, and they can be combined, as in <code>[bold red]</code>. Tags can also go in an f-string or in the text a function gives back: all that matters is that they reach rich's <code>print</code>. <code>input</code> stays the usual one, without colours.</p>`],
    task: `In the terminal type <code>pip install rich</code>, then colour the game's hints: the <code>Out of range</code> message in red (<code>red</code>), <code>Too low!</code> in cyan (<code>cyan</code>), <code>Too high!</code> in purple (<code>magenta</code>) and <code>You got it!</code> in green (<code>green</code>). Everything else stays as it is. I'll test a game with a number out of range and all the hints, and check the colours.`,
    solution: `import random
from rich import print

max_attempts = 5
levels = {"easy": 10, "medium": 50, "hard": 100}

def verdict(n, secret, top):
    if n < 1 or n > top:
        return f"[red]Out of range: pick from 1 to {top}![/red]"
    elif n == secret:
        return "[green]You got it![/green]"
    elif n < secret:
        return "[cyan]Too low![/cyan]"
    return "[magenta]Too high![/magenta]"

def points_for(attempts):
    return 10 * (max_attempts + 1 - attempts)

def read_number():
    while True:
        try:
            return int(input("Your number? "))
        except ValueError:
            print("Type a number!")

def play(secret, top):
    attempts = 0
    while attempts < max_attempts:
        guess = read_number()
        attempts += 1
        print(verdict(guess, secret, top))
        if guess == secret:
            return attempts
    return 0

class Player:
    def __init__(self, name):
        self.name = name
        self.games = 0
        self.record = 0

    def register(self, points):
        self.games += 1
        if points > self.record:
            self.record = points
            return True
        return False

player = Player(input("What's your name? "))
print(f"Hi {player.name}!")
while True:
    choice = input("Level (easy/medium/hard)? ")
    top = levels.get(choice, 10)
    secret = random.randint(1, top)
    print(f"I have a secret number from 1 to {top}.")
    attempts = play(secret, top)
    points = 0
    if attempts > 0:
        points = points_for(attempts)
        print(f"You made it! Attempts: {attempts}, points: {points}")
    else:
        print(f"Out of attempts! The secret was {secret}. Points: 0")
    if player.register(points):
        print("New record!")
    if input("Play again? (yes/no) ") != "yes":
        break
print(f"{player.name}, games played: {player.games}. Record: {player.record} points")`,
    hints: ["Which line gives the program rich's print? And where are the hints' texts born: in which function do you wrap them in tags?",
      "At the top, below import random, take print from rich. Then in verdict wrap every text given back in the tags of its colour, for example [green] before and [/green] after You got it!; the rest of the program doesn't change."],
    check: gameCheck("en", 10, [/class\s+Player/, /def\s+register\s*\(\s*self/, /randint/, RICH_PRINT]), expect: (x) => gameExpect("en", 10, x.inputs, x.out),
    why: (o, c) => richWhy(o, c, "en"),
    tests: (c) => gameTests("en", 10, [["Ada", "medium", "30", "12", "25", "yes", "easy", "5", "no"], ["Bob", "hard", "1", "2", "3", "4", "5", "no"], ["Cleo", "easy", "5", "yes", "easy", "1", "5", "yes", "what", "x", "5", "no"]])(c).concat([
      tcase(RIG("b // 2") + c + `\ng = Player("Zoe")\nprint(g.register(30), g.register(20), g.register(40))\nprint(g.record, g.games)`,
        (o) => lastLines(o, 2) === "True False True\n40 3",
        "Player(\"Zoe\") with register(30), register(20) and register(40) had to give True, False, True, with record 40 and 3 games", { inputs: ["X", "easy", "5", "no"], rand: true })], colourTests("en")(c))
  }
},
{
  id: "build8", build: true, part: 11, from: "build7", needs: "full", teaches: ["pygame", "None"], file: ["costruisci_finestra.py", "build_window.py"],
  it: {
    title: "Costruisci: indovina il numero con pygame",
    theory: pgTheory("it", { game: "Indovina il numero", file: "indovina.py", translate: false, lead: "Parte 11, l'ultima: Indovina il numero esce dal terminale ed entra in una finestra, con <b>pygame</b>, la libreria su cui è costruito Pygame Zero, che hai conosciuto in 04.", own: [
`<p>La finestra di questa parte è un piccolo <b>terminale</b> che costruisci tu. Le righe già scritte stanno nella lista <code>righe</code>, ognuna una lista <code>[testo, colore]</code>, e <code>scrivi(testo)</code> ne aggiunge una del colore normale, <code>"#dbe3f1"</code>, come faceva <code>print</code>. <code>domanda</code> è la domanda che aspetta una risposta, e <code>scritto</code> quello che stai scrivendo. <code>disegna_tutto()</code> riempie lo schermo di <code>"#0e1628"</code>, scrive le ultime 11 righe, <code>righe[-11:]</code>, da <code>(16, 12)</code> in giù, una ogni 26 pixel, e sotto di loro, in giallo <code>"#f2c14e"</code>, <code>domanda + scritto</code> con il cursore. In fondo, in <code>(16, 338)</code>, grande 20 e in grigio <code>"#8592ad"</code>, c'è scritto <code>Invio: conferma    Esc: esci</code>.</p>
<p>Le righe vogliono un carattere con le lettere tutte larghe uguali, come nei terminali: <code>pygame.font.SysFont("dejavusansmono, couriernew, menlo", 20)</code> cerca tra i caratteri installati sul computer il primo di quei nomi che c'è (su Linux, su Windows e sul Mac), e se non ne trova nessuno usa quello normale. <code>CARATTERE.size(testo)</code> restituisce la larghezza e l'altezza di un testo scritto con quel carattere: con <code>[0]</code> sai dove finisce la riga, e lì, 2 pixel più in là, va il cursore, un rettangolo giallo di 10 × 18. <code>pygame.time.get_ticks()</code> dà i millisecondi passati da <code>pygame.init()</code>: il cursore si vede quando <code>pygame.time.get_ticks() // 500 % 2</code> vale 0, cioè mezzo secondo sì e mezzo no.</p>`,
`<p>La differenza più grande però è un'altra: <code>input</code> non c'è più. <code>input</code> fermava il programma finché non arrivava la risposta, ma il ciclo del gioco non si può fermare, se no la finestra non si ridisegna. Allora il gioco si ricorda in <code>stato</code> che cosa sta aspettando: <code>"nome"</code>, <code>"livello"</code>, <code>"numero"</code>, <code>"ancora"</code> e alla fine <code>"fine"</code>. Ogni tasto va a <code>tasto(evento)</code>: Invio, <code>pygame.K_RETURN</code>, chiama <code>risposta(scritto)</code> e svuota <code>scritto</code>; <code>pygame.K_BACKSPACE</code> toglie l'ultima lettera, con <code>scritto[:-1]</code>; ogni altro tasto aggiunge a <code>scritto</code> il suo carattere, <code>evento.unicode</code> (vuoto per i tasti che non scrivono, come Shift), finché le lettere sono meno di 20. Alla fine i tasti non fanno più niente.</p>
<p><code>risposta(testo)</code> fa quello che nella parte 10 veniva dopo ogni <code>input</code>: aggiunge in giallo la riga con la domanda e la risposta, poi, a seconda dello stato, crea il <code>Giocatore</code>, sceglie <code>massimo</code> e il segreto, o controlla il numero con <code>int</code>, con <code>Scrivi un numero!</code> se non lo è. <code>verdetto</code> ora restituisce una lista con il testo e il colore al posto dei tag di rich (rosso <code>"#ef5350"</code>, azzurro <code>"#4dd0e1"</code>, viola <code>"#ba68c8"</code> e verde <code>"#6fd39a"</code>), che va così com'è in <code>righe</code>. Al numero giusto o al quinto tentativo, <code>fine_partita(tentativi)</code> scrive il risultato e il record e chiede <code>Giochi ancora? (si/no) </code>; con <code>si</code> si torna al livello, se no arriva il riepilogo e <code>domanda</code> resta vuota. <code>partita</code> e <code>leggi_numero</code> spariscono: i loro cicli adesso li fa il ciclo del gioco.</p>`] }),
    task: `Porta Indovina il numero in una finestra di pygame grande 600 × 360, con il suo titolo e il ciclo del gioco con <code>tick(60)</code>: un piccolo terminale come qui sopra, con <code>righe</code>, <code>domanda</code>, <code>scritto</code> e <code>stato</code>, i tasti in <code>tasto(evento)</code> e le risposte in <code>risposta(testo)</code>, con le stesse domande e gli stessi messaggi della parte 10 e gli indizi nei loro colori. Proverò delle partite intere scritte con i tasti, i colori, il cursore e Backspace, e la finestra che si chiude con Esc e con la X.`,
    solution: `# Indovina il numero, parte 11: con pygame
import pygame
import random

WIDTH = 600
HEIGHT = 360
TITLE = "Indovina il numero"
max_tentativi = 5
livelli = {"facile": 10, "medio": 50, "difficile": 100}

pygame.init()
schermo = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption(TITLE)
orologio = pygame.time.Clock()
CARATTERE = pygame.font.SysFont("dejavusansmono, couriernew, menlo", 20)
PICCOLO = pygame.font.Font(None, 20)


def verdetto(n, segreto, massimo):
    if n < 1 or n > massimo:
        return [f"Fuori dal campo: scegli da 1 a {massimo}!", "#ef5350"]
    elif n == segreto:
        return ["Indovinato!", "#6fd39a"]
    elif n < segreto:
        return ["Troppo basso!", "#4dd0e1"]
    return ["Troppo alto!", "#ba68c8"]


def punti_per(tentativi):
    return 10 * (max_tentativi + 1 - tentativi)


class Giocatore:
    def __init__(self, nome):
        self.nome = nome
        self.partite = 0
        self.record = 0

    def registra(self, punti):
        self.partite += 1
        if punti > self.record:
            self.record = punti
            return True
        return False


righe = []
domanda = "Come ti chiami? "
scritto = ""
stato = "nome"


def scrivi(testo):
    righe.append([testo, "#dbe3f1"])


def fine_partita(tentativi):
    global stato, domanda
    punti = 0
    if tentativi > 0:
        punti = punti_per(tentativi)
        scrivi(f"Ce l'hai fatta! Tentativi: {tentativi}, punti: {punti}")
    else:
        scrivi(f"Tentativi finiti! Il segreto era {segreto}. Punti: 0")
    if giocatore.registra(punti):
        scrivi("Nuovo record!")
    stato = "ancora"
    domanda = "Giochi ancora? (si/no) "


def risposta(testo):
    global giocatore, massimo, segreto, tentativi, stato, domanda
    righe.append([domanda + testo, "#f2c14e"])
    if stato == "nome":
        giocatore = Giocatore(testo)
        scrivi(f"Ciao {giocatore.nome}!")
        stato = "livello"
        domanda = "Livello (facile/medio/difficile)? "
    elif stato == "livello":
        massimo = livelli.get(testo, 10)
        segreto = random.randint(1, massimo)
        scrivi(f"Ho un numero segreto da 1 a {massimo}.")
        tentativi = 0
        stato = "numero"
        domanda = "Il tuo numero? "
    elif stato == "numero":
        try:
            n = int(testo)
        except ValueError:
            scrivi("Scrivi un numero!")
            return
        tentativi += 1
        righe.append(verdetto(n, segreto, massimo))
        if n == segreto:
            fine_partita(tentativi)
        elif tentativi == max_tentativi:
            fine_partita(0)
    elif testo == "si":
        stato = "livello"
        domanda = "Livello (facile/medio/difficile)? "
    else:
        scrivi(f"{giocatore.nome}, partite giocate: {giocatore.partite}. Record: {giocatore.record} punti")
        stato = "fine"
        domanda = ""


def tasto(evento):
    global scritto
    if stato == "fine":
        return
    if evento.key == pygame.K_RETURN:
        risposta(scritto)
        scritto = ""
    elif evento.key == pygame.K_BACKSPACE:
        scritto = scritto[:-1]
    elif len(scritto) < 20:
        scritto += evento.unicode


def disegna_tutto():
    schermo.fill("#0e1628")
    y = 12
    for testo, colore in righe[-11:]:
        schermo.blit(CARATTERE.render(testo, True, colore), (16, y))
        y += 26
    if domanda != "":
        riga = domanda + scritto
        schermo.blit(CARATTERE.render(riga, True, "#f2c14e"), (16, y))
        if pygame.time.get_ticks() // 500 % 2 == 0:
            x = 16 + CARATTERE.size(riga)[0]
            pygame.draw.rect(schermo, "#f2c14e", pygame.Rect(x + 2, y + 2, 10, 18))
    schermo.blit(PICCOLO.render("Invio: conferma    Esc: esci", True, "#8592ad"), (16, 338))


in_corso = True
while in_corso:
    orologio.tick(60)
    for evento in pygame.event.get():
        if evento.type == pygame.QUIT:
            in_corso = False
        elif evento.type == pygame.KEYDOWN:
            if evento.key == pygame.K_ESCAPE:
                in_corso = False
            else:
                tasto(evento)
    disegna_tutto()
    pygame.display.flip()
pygame.quit()`,
    hints: ["Che cosa aspetta il gioco in ogni momento, e come se lo ricorda senza input? Cosa deve succedere quando arriva Invio?",
      "In cima import pygame, la finestra, il titolo, l'orologio e i due caratteri; verdetto restituisce [testo, colore]. Poi righe, domanda, scritto e stato, e le funzioni scrivi, fine_partita, risposta (un if per ogni stato), tasto (Invio, Backspace o una lettera) e disegna_tutto. In fondo il while con tick(60), gli eventi, disegna_tutto e flip, e dopo il ciclo pygame.quit()."],
    check: (o, c) => !pgWhy(c, "it", guessPg("it")),
    why: (o, c) => pgWhy(c, "it", guessPg("it")),
    tests: guessPgTests("it")
  },
  en: {
    title: "Build: guess the number with pygame",
    theory: pgTheory("en", { game: "Guess the number", file: "guess.py", translate: false, lead: "Part 11, the last one: Guess the number leaves the terminal and goes into a window, with <b>pygame</b>, the library Pygame Zero is built on, which you met in 04.", own: [
`<p>This part's window is a little <b>terminal</b> that you build yourself. The lines already written are in the list <code>lines</code>, each one a list <code>[text, colour]</code>, and <code>write(text)</code> adds one in the normal colour, <code>"#dbe3f1"</code>, as <code>print</code> did. <code>question</code> is the question waiting for an answer, and <code>typed</code> what you're typing. <code>draw_all()</code> fills the screen with <code>"#0e1628"</code>, writes the last 11 lines, <code>lines[-11:]</code>, from <code>(16, 12)</code> down, one every 26 pixels, and below them, in yellow <code>"#f2c14e"</code>, <code>question + typed</code> with the cursor. At the bottom, at <code>(16, 338)</code>, size 20 and in grey <code>"#8592ad"</code>, it says <code>Enter: confirm    Esc: quit</code>.</p>
<p>The lines want a font with letters all the same width, as in terminals: <code>pygame.font.SysFont("dejavusansmono, couriernew, menlo", 20)</code> looks among the fonts installed on the computer for the first of those names that's there (on Linux, on Windows and on the Mac), and if it finds none it uses the normal one. <code>FONT.size(text)</code> gives back the width and the height of a text written with that font: with <code>[0]</code> you know where the line ends, and there, 2 pixels further on, goes the cursor, a yellow rectangle of 10 × 18. <code>pygame.time.get_ticks()</code> gives the milliseconds passed since <code>pygame.init()</code>: the cursor shows when <code>pygame.time.get_ticks() // 500 % 2</code> is 0, that is half a second on and half off.</p>`,
`<p>The biggest difference is another one though: there's no more <code>input</code>. <code>input</code> stopped the program until the answer came, but the game loop can't stop, or the window doesn't get drawn again. So the game remembers in <code>state</code> what it's waiting for: <code>"name"</code>, <code>"level"</code>, <code>"number"</code>, <code>"again"</code> and at the end <code>"over"</code>. Every key goes to <code>key_pressed(event)</code>: Enter, <code>pygame.K_RETURN</code>, calls <code>answer(typed)</code> and empties <code>typed</code>; <code>pygame.K_BACKSPACE</code> takes away the last letter, with <code>typed[:-1]</code>; any other key adds its character, <code>event.unicode</code>, to <code>typed</code> (it's empty for keys that don't write, like Shift), as long as there are fewer than 20 letters. At the end the keys don't do anything any more.</p>
<p><code>answer(text)</code> does what came after every <code>input</code> in part 10: it adds in yellow the line with the question and the answer, then, depending on the state, it makes the <code>Player</code>, picks <code>top</code> and the secret, or checks the number with <code>int</code>, with <code>Type a number!</code> if it isn't one. <code>verdict</code> now gives back a list with the text and the colour instead of rich's tags (red <code>"#ef5350"</code>, cyan <code>"#4dd0e1"</code>, purple <code>"#ba68c8"</code> and green <code>"#6fd39a"</code>), which goes as it is into <code>lines</code>. At the right number or at the fifth attempt, <code>end_of_game(attempts)</code> writes the result and the record and asks <code>Play again? (yes/no) </code>; with <code>yes</code> you go back to the level, otherwise the summary comes and <code>question</code> stays empty. <code>play</code> and <code>read_number</code> disappear: their loops are now done by the game loop.</p>`] }),
    task: `Take Guess the number into a 600 × 360 pygame window, with its title and the game loop with <code>tick(60)</code>: a little terminal as above, with <code>lines</code>, <code>question</code>, <code>typed</code> and <code>state</code>, the keys in <code>key_pressed(event)</code> and the answers in <code>answer(text)</code>, with the same questions and the same messages as part 10 and the hints in their colours. I'll test whole games typed with the keys, the colours, the cursor and Backspace, and the window closing with Esc and with the X.`,
    solution: `# Guess the number, part 11: with pygame
import pygame
import random

WIDTH = 600
HEIGHT = 360
TITLE = "Guess the number"
max_attempts = 5
levels = {"easy": 10, "medium": 50, "hard": 100}

pygame.init()
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption(TITLE)
clock = pygame.time.Clock()
FONT = pygame.font.SysFont("dejavusansmono, couriernew, menlo", 20)
SMALL = pygame.font.Font(None, 20)


def verdict(n, secret, top):
    if n < 1 or n > top:
        return [f"Out of range: pick from 1 to {top}!", "#ef5350"]
    elif n == secret:
        return ["You got it!", "#6fd39a"]
    elif n < secret:
        return ["Too low!", "#4dd0e1"]
    return ["Too high!", "#ba68c8"]


def points_for(attempts):
    return 10 * (max_attempts + 1 - attempts)


class Player:
    def __init__(self, name):
        self.name = name
        self.games = 0
        self.record = 0

    def register(self, points):
        self.games += 1
        if points > self.record:
            self.record = points
            return True
        return False


lines = []
question = "What's your name? "
typed = ""
state = "name"


def write(text):
    lines.append([text, "#dbe3f1"])


def end_of_game(attempts):
    global state, question
    points = 0
    if attempts > 0:
        points = points_for(attempts)
        write(f"You made it! Attempts: {attempts}, points: {points}")
    else:
        write(f"Out of attempts! The secret was {secret}. Points: 0")
    if player.register(points):
        write("New record!")
    state = "again"
    question = "Play again? (yes/no) "


def answer(text):
    global player, top, secret, attempts, state, question
    lines.append([question + text, "#f2c14e"])
    if state == "name":
        player = Player(text)
        write(f"Hi {player.name}!")
        state = "level"
        question = "Level (easy/medium/hard)? "
    elif state == "level":
        top = levels.get(text, 10)
        secret = random.randint(1, top)
        write(f"I have a secret number from 1 to {top}.")
        attempts = 0
        state = "number"
        question = "Your number? "
    elif state == "number":
        try:
            n = int(text)
        except ValueError:
            write("Type a number!")
            return
        attempts += 1
        lines.append(verdict(n, secret, top))
        if n == secret:
            end_of_game(attempts)
        elif attempts == max_attempts:
            end_of_game(0)
    elif text == "yes":
        state = "level"
        question = "Level (easy/medium/hard)? "
    else:
        write(f"{player.name}, games played: {player.games}. Record: {player.record} points")
        state = "over"
        question = ""


def key_pressed(event):
    global typed
    if state == "over":
        return
    if event.key == pygame.K_RETURN:
        answer(typed)
        typed = ""
    elif event.key == pygame.K_BACKSPACE:
        typed = typed[:-1]
    elif len(typed) < 20:
        typed += event.unicode


def draw_all():
    screen.fill("#0e1628")
    y = 12
    for text, colour in lines[-11:]:
        screen.blit(FONT.render(text, True, colour), (16, y))
        y += 26
    if question != "":
        line = question + typed
        screen.blit(FONT.render(line, True, "#f2c14e"), (16, y))
        if pygame.time.get_ticks() // 500 % 2 == 0:
            x = 16 + FONT.size(line)[0]
            pygame.draw.rect(screen, "#f2c14e", pygame.Rect(x + 2, y + 2, 10, 18))
    screen.blit(SMALL.render("Enter: confirm    Esc: quit", True, "#8592ad"), (16, 338))


running = True
while running:
    clock.tick(60)
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_ESCAPE:
                running = False
            else:
                key_pressed(event)
    draw_all()
    pygame.display.flip()
pygame.quit()`,
    hints: ["What is the game waiting for at every moment, and how does it remember it without input? What has to happen when Enter comes?",
      "At the top import pygame, the window, the title, the clock and the two fonts; verdict gives back [text, colour]. Then lines, question, typed and state, and the functions write, end_of_game, answer (an if for every state), key_pressed (Enter, Backspace or a letter) and draw_all. At the bottom the while with tick(60), the events, draw_all and flip, and after the loop pygame.quit()."],
    check: (o, c) => !pgWhy(c, "en", guessPg("en")),
    why: (o, c) => pgWhy(c, "en", guessPg("en")),
    tests: guessPgTests("en")
  }
},
{
  id: "numpy", needs: "full", teaches: ["np", "m:mean", "m:max"],
  it: {
    title: "Numeri con numpy",
    theory: [
`<p><code>numpy</code> è la libreria più usata per lavorare con tanti numeri insieme. Un <b>array</b> è come una lista, ma i calcoli valgono per tutti gli elementi in un colpo solo.</p>`,
{ code: `import numpy as np

voti = np.array([6, 8, 7, 9])
print(voti * 10)        # moltiplica ogni elemento
print(voti.mean())      # media
print(voti.max())       # il più alto
print(voti[voti >= 8])  # solo quelli da 8 in su` },
`<p><code>import numpy as np</code> carica numpy e, con <code>as</code>, gli dà il nome corto che usano tutti: da lì in poi scrivi <code>np</code>. Sul tuo computer la installeresti con <code>pip install numpy</code>; qui l'app la scarica da sola la prima volta che la importi, e può volerci qualche secondo.</p>`],
    task: `Importa numpy con il nome corto <code>np</code>, crea un array con le temperature <code>[18, 21, 25, 22]</code> e stampa la media e poi la temperatura più alta. Deve uscire <code>21.5</code> e <code>25</code>.`,
    starter: `# numpy: media e massimo\n\n`,
    solution: `import numpy as np

temperature = np.array([18, 21, 25, 22])
print(temperature.mean())
print(temperature.max())`,
    hints: ["Come si importa numpy con il nome corto? E quali due metodi dell'esempio ti servono?",
      "In cima l'import con as. Poi np.array con la lista delle temperature, salvato in una variabile; infine due print, uno con la media e uno con il massimo."],
    check: (o, c) => o === "21.5\n25" && /\bimport\s+numpy\b/.test(c) && /\.mean\s*\(/.test(c),
    expect: "21.5\n25"
  },
  en: {
    title: "Numbers with numpy",
    theory: [
`<p><code>numpy</code> is the most used library for working with lots of numbers at once. An <b>array</b> is like a list, but math applies to every item in one go.</p>`,
{ code: `import numpy as np

scores = np.array([6, 8, 7, 9])
print(scores * 10)          # multiplies every item
print(scores.mean())        # average
print(scores.max())         # the highest
print(scores[scores >= 8])  # only 8 and above` },
`<p><code>import numpy as np</code> loads numpy and, with <code>as</code>, gives it the short name everybody uses: from then on you write <code>np</code>. On your computer you'd install it with <code>pip install numpy</code>; here the app downloads it by itself the first time you import it, and it can take a few seconds.</p>`],
    task: `Import numpy with the short name <code>np</code>, create an array with the temperatures <code>[18, 21, 25, 22]</code> and print the average and then the highest temperature. The output must be <code>21.5</code> and <code>25</code>.`,
    starter: `# numpy: average and maximum\n\n`,
    solution: `import numpy as np

temperatures = np.array([18, 21, 25, 22])
print(temperatures.mean())
print(temperatures.max())`,
    hints: ["How do you import numpy with the short name? And which two methods from the example do you need?",
      "At the top the import with as. Then np.array with the list of temperatures, stored in a variable; finally two prints, one with the average and one with the maximum."],
    check: (o, c) => o === "21.5\n25" && /\bimport\s+numpy\b/.test(c) && /\.mean\s*\(/.test(c),
    expect: "21.5\n25"
  }
},
{
  id: "plot", needs: "full", teaches: ["plt"],
  it: {
    title: "Il tuo primo grafico",
    theory: [
`<p><code>matplotlib</code> disegna grafici. <code>plt.plot</code> crea una linea e <code>plt.show()</code> la mostra nel terminale.</p>`,
{ code: `import matplotlib.pyplot as plt

giorni = [1, 2, 3, 4, 5]
passi = [3000, 5200, 4100, 7800, 6500]

plt.plot(giorni, passi, marker="o")
plt.xlabel("Giorno")
plt.ylabel("Passi")
plt.show()` },
`<p>Nell'esempio prova a cambiare i numeri, o a usare <code>plt.bar</code> al posto di <code>plt.plot</code> per un grafico a barre, e <code>plt.title</code> per dargli un titolo.</p>`],
    task: `Disegna con <code>plt.bar</code> un grafico a barre dei voti <code>[6, 8, 7]</code> per le materie <code>["Mate", "Storia", "Inglese"]</code>, dagli il titolo <code>Voti del quadrimestre</code> e mostralo.`,
    starter: `import matplotlib.pyplot as plt\n\n`,
    solution: `import matplotlib.pyplot as plt

materie = ["Mate", "Storia", "Inglese"]
voti = [6, 8, 7]

plt.bar(materie, voti)
plt.title("Voti del quadrimestre")
plt.show()`,
    hints: ["Quale lista va sull'asse orizzontale e quale dà l'altezza delle barre? E cosa serve per vedere davvero il grafico?",
      "Le due liste in due variabili, poi plt.bar con le materie e i voti, plt.title con il titolo e infine plt.show()."],
    check: (o, c, x) => x.images > 0 && /\.bar\s*\(/.test(c) && /\.title\s*\(/.test(c),
    why: (o, c, x) => (x.images ? null : "Il grafico non è comparso: ricordati plt.show() alla fine.")
  },
  en: {
    title: "Your first chart",
    theory: [
`<p><code>matplotlib</code> draws charts. <code>plt.plot</code> makes a line and <code>plt.show()</code> displays it in the terminal.</p>`,
{ code: `import matplotlib.pyplot as plt

days = [1, 2, 3, 4, 5]
steps = [3000, 5200, 4100, 7800, 6500]

plt.plot(days, steps, marker="o")
plt.xlabel("Day")
plt.ylabel("Steps")
plt.show()` },
`<p>In the example try changing the numbers, or use <code>plt.bar</code> instead of <code>plt.plot</code> for a bar chart, and <code>plt.title</code> to give it a title.</p>`],
    task: `With <code>plt.bar</code>, draw a bar chart of the grades <code>[6, 8, 7]</code> for the subjects <code>["Math", "History", "English"]</code>, give it the title <code>Term grades</code> and show it.`,
    starter: `import matplotlib.pyplot as plt\n\n`,
    solution: `import matplotlib.pyplot as plt

subjects = ["Math", "History", "English"]
grades = [6, 8, 7]

plt.bar(subjects, grades)
plt.title("Term grades")
plt.show()`,
    hints: ["Which list goes on the horizontal axis and which gives the bars' heights? And what do you need to actually see the chart?",
      "The two lists in two variables, then plt.bar with subjects and grades, plt.title with the title and finally plt.show()."],
    check: (o, c, x) => x.images > 0 && /\.bar\s*\(/.test(c) && /\.title\s*\(/.test(c),
    why: (o, c, x) => (x.images ? null : "The chart didn't show up: remember plt.show() at the end.")
  }
}
];
