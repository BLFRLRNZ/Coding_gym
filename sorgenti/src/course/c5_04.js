
/* ---------- 04_funzioni: strings as sequences, string methods, def, parameters, return and None, then the
   Pygame Zero window (draw, keys, clicks and time), which every project uses from here on ---------- */
/* The window levels: what each one needs besides import, draw() and pgzrun.go() (see pgzWhy), and the hidden tests
   that play the program without a screen */
const PGZ_GLOBAL = [/^[ \t]+global\s+\w+/m, "Una funzione che cambia una variabile di fuori ha bisogno di global, per esempio global nave_x.", "A function that changes a variable outside needs global, for example global ship_x."];
const WIN_NEEDS = [[/\bRect\s*\(/, "I rettangoli si disegnano con un Rect: screen.draw.filled_rect(Rect((x, y), (larghezza, altezza)), colore).", "Rectangles are drawn with a Rect: screen.draw.filled_rect(Rect((x, y), (width, height)), colour)."]];
const KEYS_NEEDS = [
  [/^def\s+update\s*\(\s*\)\s*:/m, "Il movimento va in def update():, che Pygame Zero chiama 60 volte al secondo.", "The movement goes in def update():, which Pygame Zero calls 60 times a second."],
  [/\bkeyboard\.right\b/, "Dentro update(), keyboard.right dice se la freccia destra è tenuta premuta.", "Inside update(), keyboard.right says whether the right arrow is held down."],
  [/\bkeyboard\.left\b/, "Dentro update(), keyboard.left dice se la freccia sinistra è tenuta premuta.", "Inside update(), keyboard.left says whether the left arrow is held down."],
  PGZ_GLOBAL,
  [/^def\s+on_key_down\s*\(/m, "Lo Spazio va in def on_key_down(key):, che Pygame Zero chiama una volta per ogni tasto premuto.", "Space goes in def on_key_down(key):, which Pygame Zero calls once for every key pressed."],
  [/\bkeys\.SPACE\b/, "In on_key_down confronta key con keys.SPACE, il nome del tasto Spazio.", "In on_key_down compare key with keys.SPACE, the name of the Space key."]
];
const CLICK_NEEDS = [
  [/^def\s+on_mouse_down\s*\(/m, "Il clic va in def on_mouse_down(pos):, che Pygame Zero chiama a ogni clic con il punto cliccato.", "The click goes in def on_mouse_down(pos):, which Pygame Zero calls at every click with the point clicked."],
  PGZ_GLOBAL,
  [/\bclock\.schedule_interval\s*\(/, "Per far scendere il tempo, consegna la tua funzione a clock.schedule_interval, con 1 secondo.", "To make the time go down, hand your function to clock.schedule_interval, with 1 second."],
  [/\bclock\.schedule_interval\s*\(\s*\w+\s*,/, "In clock.schedule_interval scrivi il nome della funzione senza parentesi: a chiamarla ci pensa l'orologio.", "In clock.schedule_interval write the function's name without brackets: the clock takes care of calling it."]
];
const winTests = (c, lang) => {
  const it = lang === "it", label = it ? "Casa mia" : "My house";
  return [
    gtcase(c, "_t.step()\nprint(_t.size)", (o) => o === "(400, 300)", it ? "la finestra è larga 400 e alta 300" : "the window is 400 wide and 300 high"),
    gtcase(c, "_t.step()\nprint(_t.background())", (o) => o === "skyblue", it ? "lo sfondo è skyblue" : "the background is skyblue"),
    gtcase(c, "_t.step()\nprint(_t.rects('white'))", (o) => o === "[(100, 120, 200, 150)]",
      it ? "il muro è un rettangolo white in (100, 120), largo 200 e alto 150" : "the wall is a white rectangle at (100, 120), 200 wide and 150 high"),
    gtcase(c, "_t.step()\nr, d, m = _t.rects(), (180, 190, 40, 80), (100, 120, 200, 150)\nprint(d in _t.rects('brown') and m in r and r.index(d) > r.index(m))", (o) => o === "True",
      it ? "la porta è un rettangolo brown in (180, 190), largo 40 e alto 80, disegnato dopo il muro" : "the door is a brown rectangle at (180, 190), 40 wide and 80 high, drawn after the wall"),
    gtcase(c, "_t.step()\nprint(" + JSON.stringify(label) + " in _t.texts())", (o) => o === "True", it ? `c'è la scritta ${label}` : `the text ${label} is there`)
  ];
};
const keysTests = (c, lang) => {
  const it = lang === "it";
  return [
    gtcase(c, "_t.step()\n_t.hold('right', 10)\nprint(_t.rects('cyan'))", (o) => o === "[(170, 160, 40, 20)]",
      it ? "tenendo premuta la freccia destra per 10 chiamate di update(), la navicella va avanti di 40 pixel" : "holding the right arrow for 10 calls of update(), the ship moves 40 pixels right"),
    gtcase(c, "_t.step()\n_t.hold('left', 10)\nprint(_t.rects('cyan'))", (o) => o === "[(90, 160, 40, 20)]",
      it ? "tenendo premuta la freccia sinistra per 10 chiamate di update(), la navicella torna indietro di 40 pixel" : "holding the left arrow for 10 calls of update(), the ship moves 40 pixels left"),
    gtcase(c, "_t.step(30)\nprint(_t.rects('cyan'))", (o) => o === "[(130, 160, 40, 20)]",
      it ? "senza tasti premuti la navicella sta ferma" : "with no keys pressed the ship stays still"),
    gtcase(c, "_t.step()\n_t.tap('space')\nprint(_t.rects('white'), _t.rects('cyan'))", (o) => o === "[(130, 160, 40, 20)] []",
      it ? "premendo Spazio la navicella diventa white" : "pressing Space turns the ship white")
  ];
};
const clickTests = (c, lang) => {
  const it = lang === "it", w = it ? "Tempo" : "Time";
  return [
    gtcase(c, "_t.step()\nprint(_t.circles('red'), " + JSON.stringify(w + ": 30") + " in _t.texts())", (o) => o === "[(200, 150, 20)] True",
      it ? "all'inizio il cerchio rosso è in (200, 150), con raggio 20, e c'è scritto Tempo: 30" : "at the start the red circle is at (200, 150), with radius 20, and it says Time: 30"),
    gtcase(c, "_t.step()\n_t.click((60, 70))\nprint(_t.circles('red'))", (o) => o === "[(60, 70, 20)]",
      it ? "dopo un clic in (60, 70) il cerchio rosso è lì" : "after a click at (60, 70) the red circle is there"),
    gtcase(c, "_t.step()\n_t.wait(3.5)\nprint(" + JSON.stringify(w + ": 27") + " in _t.texts())", (o) => o === "True",
      it ? "dopo 3 secondi e mezzo c'è scritto Tempo: 27" : "after 3 and a half seconds it says Time: 27"),
    gtcase(c, "_t.step()\n_t.wait(33)\nprint(" + JSON.stringify(w + ": 0") + " in _t.texts())", (o) => o === "True",
      it ? "dopo 33 secondi il tempo si è fermato a 0" : "after 33 seconds the time has stopped at 0")
  ];
};
/* The tuples level: what the program needs besides the right output (the function, a return with two values, the
   result unpacked, the swap in one line), [regex, Italian, English] */
const TUPLE_NEEDS = {
  it: [[/^def\s+quanto_manca\s*\(/m, "Serve la funzione quanto_manca(partenza, arrivo), scritta con def."],
    [/\breturn\b[^\n]*,/, "quanto_manca deve restituire i due valori con un return solo, separati da una virgola."],
    [/^[ \t]*\w+\s*,\s*\w+\s*=\s*quanto_manca\s*\(/m, "Il risultato di quanto_manca va spacchettato in due variabili, scritte a sinistra dell'uguale e separate da una virgola."],
    [/^[ \t]*(giocatore\s*,\s*tesoro\s*=\s*tesoro\s*,\s*giocatore|tesoro\s*,\s*giocatore\s*=\s*giocatore\s*,\s*tesoro)[ \t]*$/m, "Lo scambio va fatto in una riga sola: a sinistra dell'uguale giocatore e tesoro, a destra gli stessi due, al contrario."]],
  en: [[/^def\s+how_far\s*\(/m, "You need the function how_far(start, goal), written with def."],
    [/\breturn\b[^\n]*,/, "how_far has to give back the two values with a single return, separated by a comma."],
    [/^[ \t]*\w+\s*,\s*\w+\s*=\s*how_far\s*\(/m, "The result of how_far has to be unpacked into two variables, written left of the equals sign and separated by a comma."],
    [/^[ \t]*(player\s*,\s*treasure\s*=\s*treasure\s*,\s*player|treasure\s*,\s*player\s*=\s*player\s*,\s*treasure)[ \t]*$/m, "The swap has to be done in a single line: left of the equals sign player and treasure, on the right the same two, the other way round."]]
};
const tupleWhy = (c, lang) => { const n = TUPLE_NEEDS[lang].find(([re]) => !re.test(c)); return n ? n[1] : null; };
const C04 = [
{
  id: "str", teaches: ["slice"],
  it: {
    title: "Il testo è una fila di lettere",
    theory: [
`<p>Una stringa funziona come una lista di lettere: ha la lunghezza (<code>len</code>), gli indici che partono da 0, gli indici negativi, e puoi chiedere se contiene qualcosa con <code>in</code>. In più puoi prendere una <b>fetta</b>: <code>testo[a:b]</code> va dall'indice <code>a</code> fino a <code>b</code> escluso.</p>`,
{ code: `parola = "Python"
print(len(parola))     # 6
print(parola[0])       # P
print(parola[-1])      # n
print(parola[1:4])     # yth
print(parola[:2])      # Py: dall'inizio
print("th" in parola)  # True` },
`<p>Una differenza importante dalle liste: le lettere di una stringa <b>non si possono cambiare</b>. Se provi ad assegnarne una, come faresti con una lista, Python si ferma:</p>`,
{ code: `parola = "Python"
parola[0] = "J"`, error: true },
`<p>L'errore è <code>TypeError: 'str' object does not support item assignment</code>: una stringa non accetta assegnazioni alle sue posizioni. Per avere un testo diverso se ne crea uno <b>nuovo</b>, unendo dei pezzi con <code>+</code>: <code>"J" + parola[1:]</code> dà <code>Jython</code>, e <code>parola</code> resta com'era.</p>
<p>E con <code>for</code> puoi scorrere le lettere una alla volta: <code>for lettera in parola:</code>.</p>`],
    task: `Il codice di un biglietto è fatto così: le prime 3 lettere sono la città, poi 4 cifre per l'anno, poi il posto. Stampa, una per riga, la città, l'anno, il posto (dall'indice 7 alla fine) e quanti caratteri ha il codice. Poi il biglietto cambia città: stampa il codice nuovo, con <code>TOR</code> al posto della città. Deve uscire <code>ROM</code>, <code>2026</code>, <code>A12</code>, <code>10</code> e <code>TOR2026A12</code>. Proverò anche con un altro codice.`,
    starter: `codice = "ROM2026A12"\n\n`,
    solution: `codice = "ROM2026A12"

print(codice[0:3])
print(codice[3:7])
print(codice[7:])
print(len(codice))
print("TOR" + codice[3:])`,
    hints: ["Contando da 0, in che posizione comincia l'anno e dove finisce? E per il codice nuovo: puoi cambiare le lettere della stringa, o ti serve un testo nuovo?",
      "Tre fette: dall'inizio a 3, da 3 a 7, e da 7 senza secondo numero, che vuol dire fino alla fine. Poi len() del codice. Per il codice nuovo unisci con + il testo TOR e la fetta che parte dall'indice 3."],
    check: (o, c) => o === "ROM\n2026\nA12\n10\nTOR2026A12" && /codice\s*\[\s*\d*\s*:/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /codice\s*=\s*"ROM2026A12"/, 'codice = "MIL2027B7"'), (o) => o === "MIL\n2027\nB7\n9\nTOR2027B7", 'con codice = "MIL2027B7" doveva stampare MIL, 2027, B7, 9 e TOR2027B7')),
    expect: "ROM\n2026\nA12\n10\nTOR2026A12"
  },
  en: {
    title: "Text is a row of letters",
    theory: [
`<p>A string works like a list of letters: it has a length (<code>len</code>), indexes starting at 0, negative indexes, and you can ask whether it contains something with <code>in</code>. On top of that you can take a <b>slice</b>: <code>text[a:b]</code> goes from index <code>a</code> up to <code>b</code>, left out.</p>`,
{ code: `word = "Python"
print(len(word))     # 6
print(word[0])       # P
print(word[-1])      # n
print(word[1:4])     # yth
print(word[:2])      # Py: from the start
print("th" in word)  # True` },
`<p>One big difference from lists: the letters of a string <b>can't be changed</b>. If you try to assign one, as you would with a list, Python stops:</p>`,
{ code: `word = "Python"
word[0] = "J"`, error: true },
`<p>The error is <code>TypeError: 'str' object does not support item assignment</code>: a string doesn't accept assignments to its positions. To get a different text you make a <b>new</b> one, joining pieces with <code>+</code>: <code>"J" + word[1:]</code> gives <code>Jython</code>, and <code>word</code> stays as it was.</p>
<p>And with <code>for</code> you can go through the letters one at a time: <code>for letter in word:</code>.</p>`],
    task: `A ticket code works like this: the first 3 letters are the city, then 4 digits for the year, then the seat. Print, one per line, the city, the year, the seat (from index 7 to the end) and how many characters the code has. Then the ticket changes city: print the new code, with <code>NYC</code> instead of the city. The output must be <code>LON</code>, <code>2026</code>, <code>A12</code>, <code>10</code> and <code>NYC2026A12</code>. I'll also try another code.`,
    starter: `code = "LON2026A12"\n\n`,
    solution: `code = "LON2026A12"

print(code[0:3])
print(code[3:7])
print(code[7:])
print(len(code))
print("NYC" + code[3:])`,
    hints: ["Counting from 0, where does the year start and where does it end? And for the new code: can you change the string's letters, or do you need a new text?",
      "Three slices: from the start to 3, from 3 to 7, and from 7 with no second number, which means to the end. Then len() of the code. For the new code join with + the text NYC and the slice starting at index 3."],
    check: (o, c) => o === "LON\n2026\nA12\n10\nNYC2026A12" && /code\s*\[\s*\d*\s*:/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /code\s*=\s*"LON2026A12"/, 'code = "PAR2027B7"'), (o) => o === "PAR\n2027\nB7\n9\nNYC2027B7", 'with code = "PAR2027B7" it had to print PAR, 2027, B7, 9 and NYC2027B7')),
    expect: "LON\n2026\nA12\n10\nNYC2026A12"
  }
},
{
  id: "strmeth", teaches: ["m:upper", "m:lower", "m:strip", "m:replace"],
  it: {
    title: "Gli attrezzi del testo",
    theory: [
`<p>Le stringhe hanno tanti attrezzi pronti, chiamati <b>metodi</b>: si scrivono dopo un punto e restituiscono una stringa nuova (quella di partenza non cambia).</p>`,
{ code: `frase = "  Ciao Mondo  "
print(frase.upper())          # "  CIAO MONDO  "
print(frase.lower())          # "  ciao mondo  "
print(frase.strip())          # "Ciao Mondo": via gli spazi ai lati
print(frase.replace("o", "0"))  # "  Cia0 M0nd0  ": ogni o diventa 0` },
`<p><code>replace(vecchio, nuovo)</code> sostituisce il primo testo con il secondo, tutte le volte che compare. Distingue maiuscole e minuscole: qui la <code>o</code> minuscola cambia, una <code>O</code> maiuscola resterebbe com'è.</p>
<p>Puoi anche metterne più di uno in fila: <code>frase.strip().upper()</code> prima toglie gli spazi, poi fa tutto maiuscolo.</p>`],
    task: `Gli utenti scrivono le risposte in modo disordinato. Partendo da <code>risposta</code>, stampa: la risposta pulita (senza spazi ai lati e tutta minuscola), poi la stessa con <code>certo</code> sostituito da <code>volentieri</code>, poi la risposta pulita tutta maiuscola. Deve uscire <code>sì, certo</code>, <code>sì, volentieri</code> e <code>SÌ, CERTO</code>. Proverò anche con un'altra risposta.`,
    starter: `risposta = "   Sì, CERTO "\n\n`,
    solution: `risposta = "   Sì, CERTO "

pulita = risposta.strip().lower()
print(pulita)
print(pulita.replace("certo", "volentieri"))
print(pulita.upper())`,
    hints: ["Quale metodo toglie gli spazi e quale fa le minuscole? Conviene salvare la risposta pulita in una variabile, visto che ti serve tre volte?",
      "Salva in una variabile la risposta senza spazi e minuscola (due metodi in fila) e stampala; poi stampa la stessa variabile passata a replace e a upper."],
    check: (o, c) => o === "sì, certo\nsì, volentieri\nSÌ, CERTO" && /\.strip\s*\(/.test(c) && /\.replace\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /risposta\s*=\s*"[^"]*"/, 'risposta = " certo che sì   "'), (o) => o === "certo che sì\nvolentieri che sì\nCERTO CHE SÌ", "con un'altra risposta doveva pulirla allo stesso modo")),
    expect: "sì, certo\nsì, volentieri\nSÌ, CERTO"
  },
  en: {
    title: "Text tools",
    theory: [
`<p>Strings come with lots of ready tools, called <b>methods</b>: you write them after a dot and they return a new string (the original doesn't change).</p>`,
{ code: `phrase = "  Hello World  "
print(phrase.upper())          # "  HELLO WORLD  "
print(phrase.lower())          # "  hello world  "
print(phrase.strip())          # "Hello World": spaces gone from the sides
print(phrase.replace("o", "0"))  # "  Hell0 W0rld  ": every o becomes 0` },
`<p><code>replace(old, new)</code> swaps the first text for the second, every time it appears. It tells uppercase from lowercase: here the lowercase <code>o</code> changes, an uppercase <code>O</code> would stay as it is.</p>
<p>You can chain more than one: <code>phrase.strip().upper()</code> first removes the spaces, then makes everything uppercase.</p>`],
    task: `Users type their answers messily. Starting from <code>answer</code>, print: the clean answer (no spaces at the sides and all lowercase), then the same with <code>sure</code> replaced by <code>gladly</code>, then the clean answer all uppercase. The output must be <code>yes, sure</code>, <code>yes, gladly</code> and <code>YES, SURE</code>. I'll also try another answer.`,
    starter: `answer = "   Yes, SURE "\n\n`,
    solution: `answer = "   Yes, SURE "

clean = answer.strip().lower()
print(clean)
print(clean.replace("sure", "gladly"))
print(clean.upper())`,
    hints: ["Which method removes the spaces and which makes it lowercase? Is it worth storing the clean answer in a variable, since you need it three times?",
      "Store in a variable the answer without spaces and lowercase (two methods in a row) and print it; then print the same variable passed to replace and to upper."],
    check: (o, c) => o === "yes, sure\nyes, gladly\nYES, SURE" && /\.strip\s*\(/.test(c) && /\.replace\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /answer\s*=\s*"[^"]*"/, 'answer = " sure thing   "'), (o) => o === "sure thing\ngladly thing\nSURE THING", "with another answer it had to clean it the same way")),
    expect: "yes, sure\nyes, gladly\nYES, SURE"
  }
},
{
  id: "splitjoin", teaches: ["m:split", "m:join"],
  it: {
    title: "Spezzare e unire: split e join",
    theory: [
`<p>Due metodi passano dal testo alle liste, e ritorno:</p>
<ul><li><code>testo.split()</code> spezza il testo dove ci sono spazi e restituisce la <b>lista</b> dei pezzi; con un separatore, come <code>split(",")</code>, lo spezza dove c'è quel separatore;</li>
<li><code>separatore.join(lista)</code> fa il contrario: unisce gli elementi di una lista di stringhe in un testo solo, con il separatore in mezzo. Si scrive al contrario di come ti aspetti: prima il separatore, poi <code>.join</code> con la lista.</li></ul>`,
{ code: `testo = "rosso,verde,blu"
colori = testo.split(",")      # ['rosso', 'verde', 'blu']
print(len(colori))             # 3
print(" e ".join(colori))      # rosso e verde e blu
print("ciao a tutti".split())  # ['ciao', 'a', 'tutti']` },
`<p>I pezzi di <code>split</code> sono sempre stringhe, anche quando sono cifre: <code>"4 5".split()</code> dà <code>['4', '5']</code>, e per fare i conti ogni pezzo va trasformato con <code>int()</code>. Per lo stesso motivo <code>join</code> vuole una lista di stringhe. È il modo più comune per leggere più valori scritti su una riga sola, come quelli che arrivano da <code>input()</code>.</p>`],
    task: `I punti delle partite di Ada arrivano tutti su una riga, separati da spazi. Spezza la riga e stampa quante partite ci sono, <code>Partite: 3</code>; poi la somma scritta per intero, cioè i pezzi uniti con il separatore <code>" + "</code>, poi <code>=</code> e il totale: <code>30 + 45 + 12 = 87</code>. Proverò anche con un'altra riga.`,
    starter: `riga = "30 45 12"\n\n`,
    solution: `riga = "30 45 12"

pezzi = riga.split()
print("Partite:", len(pezzi))
totale = 0
for p in pezzi:
    totale += int(p)
print(" + ".join(pezzi), "=", totale)`,
    hints: ["Quale metodo trasforma la riga in una lista di pezzi? E i pezzi sono numeri o stringhe: puoi sommarli così come sono?",
      "Salva in una variabile la riga spezzata e stampa Partite: con il suo len. Poi un totale a zero e un for sui pezzi che ci aggiunge ogni pezzo trasformato con int. Alla fine un print con i pezzi uniti da join, con il separatore del più, poi l'uguale e il totale."],
    check: (o, c) => o === "Partite: 3\n30 + 45 + 12 = 87" && /\.split\s*\(/.test(c) && /\.join\s*\(/.test(c),
    why: (o) => (o === "Partite: 3\n30 + 45 + 12 = 87" ? "L'output è giusto, ma qui l'esercizio è usare split per spezzare la riga e join per unire i pezzi." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /riga\s*=\s*"[^"]*"/, 'riga = "5 10"'), (o) => o === "Partite: 2\n5 + 10 = 15", 'con riga = "5 10" doveva stampare Partite: 2 e 5 + 10 = 15'),
      tcase(swapRe(c, /riga\s*=\s*"[^"]*"/, 'riga = "100 1 2 3"'), (o) => o === "Partite: 4\n100 + 1 + 2 + 3 = 106", 'con riga = "100 1 2 3" doveva stampare Partite: 4 e 100 + 1 + 2 + 3 = 106'),
      tcase(swapRe(c, /riga\s*=\s*"[^"]*"/, 'riga = "7"'), (o) => o === "Partite: 1\n7 = 7", 'con una partita sola, riga = "7", doveva stampare Partite: 1 e 7 = 7')),
    expect: "Partite: 3\n30 + 45 + 12 = 87"
  },
  en: {
    title: "Splitting and joining: split and join",
    theory: [
`<p>Two methods go from text to lists, and back:</p>
<ul><li><code>text.split()</code> splits the text where there are spaces and gives back the <b>list</b> of pieces; with a separator, like <code>split(",")</code>, it splits it where that separator is;</li>
<li><code>separator.join(items)</code> does the opposite: it joins the items of a list of strings into a single text, with the separator in between. It's written the other way round from what you'd expect: first the separator, then <code>.join</code> with the list.</li></ul>`,
{ code: `text = "red,green,blue"
colours = text.split(",")      # ['red', 'green', 'blue']
print(len(colours))            # 3
print(" and ".join(colours))   # red and green and blue
print("hello to all".split())  # ['hello', 'to', 'all']` },
`<p>The pieces from <code>split</code> are always strings, even when they're digits: <code>"4 5".split()</code> gives <code>['4', '5']</code>, and to do sums each piece has to be turned into a number with <code>int()</code>. For the same reason <code>join</code> wants a list of strings. It's the most common way to read several values written on a single line, like the ones that come from <code>input()</code>.</p>`],
    task: `The points of Ada's games all come on one line, separated by spaces. Split the line and print how many games there are, <code>Games: 3</code>; then the sum written out in full, that is the pieces joined with the separator <code>" + "</code>, then <code>=</code> and the total: <code>30 + 45 + 12 = 87</code>. I'll also try another line.`,
    starter: `line = "30 45 12"\n\n`,
    solution: `line = "30 45 12"

pieces = line.split()
print("Games:", len(pieces))
total = 0
for p in pieces:
    total += int(p)
print(" + ".join(pieces), "=", total)`,
    hints: ["Which method turns the line into a list of pieces? And are the pieces numbers or strings: can you add them up as they are?",
      "Store the split line in a variable and print Games: with its len. Then a total at zero and a for over the pieces that adds each piece turned into a number with int. At the end a print with the pieces joined by join, with the plus separator, then the equals sign and the total."],
    check: (o, c) => o === "Games: 3\n30 + 45 + 12 = 87" && /\.split\s*\(/.test(c) && /\.join\s*\(/.test(c),
    why: (o) => (o === "Games: 3\n30 + 45 + 12 = 87" ? "The output is right, but the exercise here is using split to split the line and join to join the pieces." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /line\s*=\s*"[^"]*"/, 'line = "5 10"'), (o) => o === "Games: 2\n5 + 10 = 15", 'with line = "5 10" it had to print Games: 2 and 5 + 10 = 15'),
      tcase(swapRe(c, /line\s*=\s*"[^"]*"/, 'line = "100 1 2 3"'), (o) => o === "Games: 4\n100 + 1 + 2 + 3 = 106", 'with line = "100 1 2 3" it had to print Games: 4 and 100 + 1 + 2 + 3 = 106'),
      tcase(swapRe(c, /line\s*=\s*"[^"]*"/, 'line = "7"'), (o) => o === "Games: 1\n7 = 7", 'with a single game, line = "7", it had to print Games: 1 and 7 = 7')),
    expect: "Games: 3\n30 + 45 + 12 = 87"
  }
},
{
  id: "vowels", teaches: [],
  it: {
    title: "Contare le lettere",
    theory: [
`<p>Con <code>for lettera in testo:</code> scorri le lettere una alla volta. Insieme a un contatore e a un <code>if</code>, ti permette di contare le lettere che ti interessano.</p>`,
{ code: `testo = "banana"
conta_a = 0
for lettera in testo:
    if lettera == "a":
        conta_a += 1
print(conta_a)   # 3` },
`<p>Per sapere se una lettera è una vocale basta <code>lettera in "aeiou"</code>; e se il testo ha delle maiuscole, scorri <code>testo.lower()</code>.</p>`],
    task: `Conta le vocali e gli spazi della frase, maiuscole comprese, e stampa <code>Vocali: 9</code> e poi <code>Spazi: 4</code>. Proverò anche con un'altra frase.`,
    starter: `frase = "Il Codice Non Mente Mai"\n\n`,
    solution: `frase = "Il Codice Non Mente Mai"

vocali = 0
spazi = 0
for lettera in frase.lower():
    if lettera in "aeiou":
        vocali += 1
    elif lettera == " ":
        spazi += 1
print(f"Vocali: {vocali}")
print(f"Spazi: {spazi}")`,
    hints: ["Quanti contatori ti servono? E perché la I di Il rischia di non essere contata?",
      "Due contatori a zero; un for sulla frase tutta minuscola; dentro, un if che controlla se la lettera è tra le vocali e un elif per lo spazio. Stampa i due risultati dopo il ciclo."],
    check: (o, c) => o === "Vocali: 9\nSpazi: 4" && /\bfor\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /frase\s*=\s*"[^"]*"/, 'frase = "AEIOU xyz"'), (o) => o === "Vocali: 5\nSpazi: 1", 'con "AEIOU xyz" doveva contare 5 vocali e 1 spazio')),
    expect: "Vocali: 9\nSpazi: 4"
  },
  en: {
    title: "Counting letters",
    theory: [
`<p>With <code>for letter in text:</code> you go through the letters one at a time. Together with a counter and an <code>if</code>, it lets you count the letters you care about.</p>`,
{ code: `text = "banana"
count_a = 0
for letter in text:
    if letter == "a":
        count_a += 1
print(count_a)   # 3` },
`<p>To know whether a letter is a vowel, <code>letter in "aeiou"</code> is enough; and if the text has capitals, loop over <code>text.lower()</code>.</p>`],
    task: `Count the vowels and the spaces in the sentence, capitals included, and print <code>Vowels: 9</code> and then <code>Spaces: 4</code>. I'll also try another sentence.`,
    starter: `sentence = "Code Never Lies To You"\n\n`,
    solution: `sentence = "Code Never Lies To You"

vowels = 0
spaces = 0
for letter in sentence.lower():
    if letter in "aeiou":
        vowels += 1
    elif letter == " ":
        spaces += 1
print(f"Vowels: {vowels}")
print(f"Spaces: {spaces}")`,
    hints: ["How many counters do you need? And which letters risk not being counted because they're capitals?",
      "Two counters at zero; a for over the sentence in lowercase; inside, an if that checks whether the letter is among the vowels and an elif for the space. Print the two results after the loop."],
    check: (o, c) => o === "Vowels: 9\nSpaces: 4" && /\bfor\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /sentence\s*=\s*"[^"]*"/, 'sentence = "AEIOU xyz"'), (o) => o === "Vowels: 5\nSpaces: 1", 'with "AEIOU xyz" it had to count 5 vowels and 1 space')),
    expect: "Vowels: 9\nSpaces: 4"
  }
},
{
  id: "strsearch", teaches: ["m:count", "m:find", "m:startswith"],
  it: {
    title: "Cercare nel testo: count, find e startswith",
    theory: [
`<p>Con <code>in</code> sai <b>se</b> un pezzo di testo c'è. Tre metodi rispondono a domande più precise:</p>
<ul><li><code>testo.count(pezzo)</code> dice <b>quante volte</b> c'è il pezzo: il contatore della lezione di prima, già pronto;</li>
<li><code>testo.find(pezzo)</code> dice <b>dove</b> si trova la prima volta, cioè l'indice da cui comincia, oppure <code>-1</code> se non c'è;</li>
<li><code>testo.startswith(pezzo)</code> dice se il testo <b>comincia</b> con quel pezzo, <code>True</code> o <code>False</code>. Il suo gemello <code>endswith</code> guarda la fine.</li></ul>`,
{ code: `nome_file = "foto_mare_2026.jpg"
print(nome_file.count("o"))          # 2: la o c'è due volte
print(nome_file.find("mare"))        # 5: comincia all'indice 5
print(nome_file.find("monti"))       # -1: non c'è
print(nome_file.startswith("foto"))  # True` },
`<p>Come <code>replace</code>, distinguono le maiuscole dalle minuscole: se non ti importa, cerca in <code>testo.lower()</code>. E il <code>-1</code> di <code>find</code> va controllato con un <code>if</code>, prima di usare il risultato come posizione.</p>`],
    task: `Questo è il registro delle mosse di una partita: <code>S</code> è un salto, <code>D</code> un passo a destra, <code>X</code> il momento in cui un nemico ti colpisce. Stampa quanti salti ci sono, <code>Salti: 5</code>; poi a quale mossa sei stato colpito la prima volta, contando da 1, <code>Colpito alla mossa 6</code>, oppure <code>Mai colpito</code> se la X non c'è; infine se la partita comincia con un doppio salto, <code>Doppio salto in partenza: True</code>. Proverò anche con altre partite.`,
    starter: `mosse = "SSDSSXSD"\n\n`,
    solution: `mosse = "SSDSSXSD"

print("Salti:", mosse.count("S"))
dove = mosse.find("X")
if dove == -1:
    print("Mai colpito")
else:
    print("Colpito alla mossa", dove + 1)
print("Doppio salto in partenza:", mosse.startswith("SS"))`,
    hints: ["Quale metodo conta, quale dice dove si trova la X e quale guarda l'inizio? E cosa restituisce quello che cerca, quando la X non c'è?",
      "Stampa Salti: con il count della S. Salva in una variabile il find della X: con un if, se vale -1 stampa Mai colpito, altrimenti la mossa, cioè quell'indice più 1. Per l'ultima riga, startswith con due S."],
    check: (o, c) => o === "Salti: 5\nColpito alla mossa 6\nDoppio salto in partenza: True" && /\.count\s*\(/.test(c) && /\.find\s*\(/.test(c) && /\.startswith\s*\(/.test(c),
    why: (o) => (o === "Salti: 5\nColpito alla mossa 6\nDoppio salto in partenza: True" ? "L'output è giusto, ma qui l'esercizio è usare i tre metodi: count, find e startswith." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /mosse\s*=\s*"[^"]*"/, 'mosse = "DSDS"'), (o) => o === "Salti: 2\nMai colpito\nDoppio salto in partenza: False", 'con mosse = "DSDS" doveva stampare Salti: 2, Mai colpito e Doppio salto in partenza: False'),
      tcase(swapRe(c, /mosse\s*=\s*"[^"]*"/, 'mosse = "XSS"'), (o) => o === "Salti: 2\nColpito alla mossa 1\nDoppio salto in partenza: False", 'con mosse = "XSS" doveva stampare Salti: 2, Colpito alla mossa 1 e Doppio salto in partenza: False'),
      tcase(swapRe(c, /mosse\s*=\s*"[^"]*"/, 'mosse = "SSDX"'), (o) => o === "Salti: 2\nColpito alla mossa 4\nDoppio salto in partenza: True", 'con mosse = "SSDX" doveva stampare Salti: 2, Colpito alla mossa 4 e Doppio salto in partenza: True')),
    expect: "Salti: 5\nColpito alla mossa 6\nDoppio salto in partenza: True"
  },
  en: {
    title: "Searching text: count, find and startswith",
    theory: [
`<p>With <code>in</code> you know <b>whether</b> a piece of text is there. Three methods answer more precise questions:</p>
<ul><li><code>text.count(piece)</code> says <b>how many times</b> the piece is there: the counter of the lesson before, ready-made;</li>
<li><code>text.find(piece)</code> says <b>where</b> it is the first time, that is the index it starts at, or <code>-1</code> if it isn't there;</li>
<li><code>text.startswith(piece)</code> says whether the text <b>starts</b> with that piece, <code>True</code> or <code>False</code>. Its twin <code>endswith</code> looks at the end.</li></ul>`,
{ code: `file_name = "photo_sea_2026.jpg"
print(file_name.count("o"))           # 2: o is there twice
print(file_name.find("sea"))          # 6: it starts at index 6
print(file_name.find("hills"))        # -1: not there
print(file_name.startswith("photo"))  # True` },
`<p>Like <code>replace</code>, they tell uppercase from lowercase: if you don't care, search in <code>text.lower()</code>. And the <code>-1</code> from <code>find</code> has to be checked with an <code>if</code>, before using the result as a position.</p>`],
    task: `This is the log of a game's moves: <code>J</code> is a jump, <code>R</code> a step right, <code>X</code> the moment an enemy hits you. Print how many jumps there are, <code>Jumps: 5</code>; then at which move you were first hit, counting from 1, <code>Hit at move 6</code>, or <code>Never hit</code> if there's no X; finally whether the game starts with a double jump, <code>Double jump at the start: True</code>. I'll also try other games.`,
    starter: `moves = "JJRJJXJR"\n\n`,
    solution: `moves = "JJRJJXJR"

print("Jumps:", moves.count("J"))
where = moves.find("X")
if where == -1:
    print("Never hit")
else:
    print("Hit at move", where + 1)
print("Double jump at the start:", moves.startswith("JJ"))`,
    hints: ["Which method counts, which says where the X is and which looks at the start? And what does the one that searches give back when there's no X?",
      "Print Jumps: with the count of J. Keep the find of X in a variable: with an if, if it's -1 print Never hit, otherwise the move, that is that index plus 1. For the last line, startswith with two J's."],
    check: (o, c) => o === "Jumps: 5\nHit at move 6\nDouble jump at the start: True" && /\.count\s*\(/.test(c) && /\.find\s*\(/.test(c) && /\.startswith\s*\(/.test(c),
    why: (o) => (o === "Jumps: 5\nHit at move 6\nDouble jump at the start: True" ? "The output is right, but the exercise here is using the three methods: count, find and startswith." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /moves\s*=\s*"[^"]*"/, 'moves = "RJRJ"'), (o) => o === "Jumps: 2\nNever hit\nDouble jump at the start: False", 'with moves = "RJRJ" it had to print Jumps: 2, Never hit and Double jump at the start: False'),
      tcase(swapRe(c, /moves\s*=\s*"[^"]*"/, 'moves = "XJJ"'), (o) => o === "Jumps: 2\nHit at move 1\nDouble jump at the start: False", 'with moves = "XJJ" it had to print Jumps: 2, Hit at move 1 and Double jump at the start: False'),
      tcase(swapRe(c, /moves\s*=\s*"[^"]*"/, 'moves = "JJRX"'), (o) => o === "Jumps: 2\nHit at move 4\nDouble jump at the start: True", 'with moves = "JJRX" it had to print Jumps: 2, Hit at move 4 and Double jump at the start: True')),
    expect: "Jumps: 5\nHit at move 6\nDouble jump at the start: True"
  }
},
{
  id: "builtins", teaches: ["sum", "max", "min", "sorted"],
  it: {
    title: "Funzioni già pronte: sum, max, min, sorted",
    theory: [
`<p>Alcuni schemi che hai scritto a mano con i cicli sono così comuni che Python li ha già pronti, come funzioni che ricevono una lista e <b>restituiscono</b> un risultato:</p>
<ul><li><code>sum(lista)</code> restituisce la somma dei numeri, come il totale accumulato nel ciclo;</li>
<li><code>max(lista)</code> e <code>min(lista)</code> restituiscono il più grande e il più piccolo, come il migliore finora;</li>
<li><code>sorted(lista)</code> restituisce una lista <b>nuova</b> con gli elementi in ordine crescente; con <code>sorted(lista, reverse=True)</code> l'ordine è decrescente. La lista di partenza non cambia: è la differenza con <code>sort()</code>, che mette in ordine la lista stessa.</li></ul>`,
{ code: `voti = [7, 9, 6, 8]
print(sum(voti))      # 30
print(max(voti))      # 9
print(min(voti))      # 6
print(sorted(voti))   # [6, 7, 8, 9]
print(voti)           # non è cambiata` },
`<p>Insieme a <code>len</code> ti danno anche la media: <code>sum(voti) / len(voti)</code>. Funzionano pure con il testo: <code>sorted(["Ugo", "Ada", "Bob"])</code> mette i nomi in ordine alfabetico. E siccome somme e massimi li hai già calcolati a mano, sai cosa succede dentro.</p>`],
    task: `Questi sono i punteggi delle partite di Ada. Stampa, una per riga: il totale, il punteggio migliore, il peggiore, la media e il podio, cioè i tre punteggi più alti, dal più alto in giù. Deve uscire <code>240</code>, <code>70</code>, <code>10</code>, <code>40.0</code> e <code>[70, 60, 50]</code>. Proverò anche con altri punteggi.`,
    starter: `punti = [50, 20, 70, 30, 60, 10]\n\n`,
    solution: `punti = [50, 20, 70, 30, 60, 10]

print(sum(punti))
print(max(punti))
print(min(punti))
print(sum(punti) / len(punti))
print(sorted(punti, reverse=True)[:3])`,
    hints: ["Quale funzione già pronta dà il totale, quale il più grande e quale il più piccolo? E per il podio: come metti i punteggi dal più alto, e come ne prendi solo i primi tre?",
      "sum, max e min sulla lista, ognuna nel suo print. La media è la somma divisa per len. Il podio: sorted con reverse=True, e poi una fetta dall'inizio fino a 3."],
    check: (o, c) => o === "240\n70\n10\n40.0\n[70, 60, 50]" && /\bsum\s*\(/.test(c) && /(^|[^.\w])max\s*\(/.test(c) && /(^|[^.\w])min\s*\(/.test(c) && /\bsorted\s*\(/.test(c),
    why: (o, c) => (o === "240\n70\n10\n40.0\n[70, 60, 50]" ? "L'output è giusto, ma qui l'esercizio è usare le funzioni già pronte: sum, max, min e sorted." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /punti\s*=\s*\[[^\]]*\]/, "punti = [5, 15, 10]"), (o) => o === "30\n15\n5\n10.0\n[15, 10, 5]", "con punti = [5, 15, 10] doveva stampare 30, 15, 5, 10.0 e [15, 10, 5]"),
      tcase(swapRe(c, /punti\s*=\s*\[[^\]]*\]/, "punti = [8, 3, 9, 1]"), (o) => o === "21\n9\n1\n5.25\n[9, 8, 3]", "con punti = [8, 3, 9, 1] doveva stampare 21, 9, 1, 5.25 e [9, 8, 3]")),
    expect: "240\n70\n10\n40.0\n[70, 60, 50]"
  },
  en: {
    title: "Ready-made functions: sum, max, min, sorted",
    theory: [
`<p>Some patterns you wrote by hand with loops are so common that Python already has them ready, as functions that receive a list and <b>give back</b> a result:</p>
<ul><li><code>sum(list)</code> gives back the sum of the numbers, like the total built up in a loop;</li>
<li><code>max(list)</code> and <code>min(list)</code> give back the biggest and the smallest, like the best so far;</li>
<li><code>sorted(list)</code> gives back a <b>new</b> list with the items in increasing order; with <code>sorted(list, reverse=True)</code> the order is decreasing. The starting list doesn't change: that's the difference from <code>sort()</code>, which puts the list itself in order.</li></ul>`,
{ code: `grades = [7, 9, 6, 8]
print(sum(grades))      # 30
print(max(grades))      # 9
print(min(grades))      # 6
print(sorted(grades))   # [6, 7, 8, 9]
print(grades)           # unchanged` },
`<p>Together with <code>len</code> they also give you the average: <code>sum(grades) / len(grades)</code>. They work with text too: <code>sorted(["Ugo", "Ada", "Bob"])</code> puts the names in alphabetical order. And since you've already worked out sums and maximums by hand, you know what happens inside.</p>`],
    task: `These are the scores of Ada's games. Print, one per line: the total, the best score, the worst, the average and the podium, that is the three highest scores, from the highest down. The output must be <code>240</code>, <code>70</code>, <code>10</code>, <code>40.0</code> and <code>[70, 60, 50]</code>. I'll also try other scores.`,
    starter: `scores = [50, 20, 70, 30, 60, 10]\n\n`,
    solution: `scores = [50, 20, 70, 30, 60, 10]

print(sum(scores))
print(max(scores))
print(min(scores))
print(sum(scores) / len(scores))
print(sorted(scores, reverse=True)[:3])`,
    hints: ["Which ready-made function gives the total, which the biggest and which the smallest? And for the podium: how do you put the scores from the highest, and how do you take only the first three?",
      "sum, max and min on the list, each in its own print. The average is the sum divided by len. The podium: sorted with reverse=True, then a slice from the start up to 3."],
    check: (o, c) => o === "240\n70\n10\n40.0\n[70, 60, 50]" && /\bsum\s*\(/.test(c) && /(^|[^.\w])max\s*\(/.test(c) && /(^|[^.\w])min\s*\(/.test(c) && /\bsorted\s*\(/.test(c),
    why: (o, c) => (o === "240\n70\n10\n40.0\n[70, 60, 50]" ? "The output is right, but the exercise here is using the ready-made functions: sum, max, min and sorted." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /scores\s*=\s*\[[^\]]*\]/, "scores = [5, 15, 10]"), (o) => o === "30\n15\n5\n10.0\n[15, 10, 5]", "with scores = [5, 15, 10] it had to print 30, 15, 5, 10.0 and [15, 10, 5]"),
      tcase(swapRe(c, /scores\s*=\s*\[[^\]]*\]/, "scores = [8, 3, 9, 1]"), (o) => o === "21\n9\n1\n5.25\n[9, 8, 3]", "with scores = [8, 3, 9, 1] it had to print 21, 9, 1, 5.25 and [9, 8, 3]")),
    expect: "240\n70\n10\n40.0\n[70, 60, 50]"
  }
},
{
  id: "def0", kind: "order", indent: true, teaches: ["def"],
  it: {
    title: "Funzioni: un nome per un pezzo di codice",
    theory: [
`<p>Una <b>funzione</b> è un gruppo di righe con un nome. La crei con <code>def</code>, il nome, le parentesi e i due punti; il blocco rientrato è il suo contenuto. Non parte da sola: parte quando la <b>chiami</b>, scrivendo il suo nome con le parentesi.</p>`,
{ code: `def saluta():
    print("Ciao!")
    print("Benvenuto in Arcode")

saluta()
saluta()` },
`<p>Qui le due righe vengono stampate due volte, perché la funzione è chiamata due volte. La scrivi una volta, la usi quante volte vuoi. Ma va definita <b>prima</b> di chiamarla: Python legge dall'alto in basso.</p>`],
    task: `Metti in ordine le righe e sistema i rientri: la funzione <code>sigla()</code> stampa <code>~~ Arcode ~~</code> e <code>Livello superato!</code>; il programma la chiama, stampa <code>Passiamo al prossimo</code> e la chiama di nuovo.`,
    lines: [`def sigla():`, `    print("~~ Arcode ~~")`, `    print("Livello superato!")`, `sigla()`, `print("Passiamo al prossimo")`, `sigla()`],
    hints: ["Cosa deve venire prima: la definizione della funzione o la sua chiamata? Quali righe stanno dentro la funzione?",
      "In cima il def con i due punti e, rientrate, le due stampe della sigla. Sotto, senza rientro: la chiamata, la frase, la seconda chiamata."],
    check: (o) => o === "~~ Arcode ~~\nLivello superato!\nPassiamo al prossimo\n~~ Arcode ~~\nLivello superato!",
    expect: "~~ Arcode ~~\nLivello superato!\nPassiamo al prossimo\n~~ Arcode ~~\nLivello superato!"
  },
  en: {
    title: "Functions: a name for a piece of code",
    theory: [
`<p>A <b>function</b> is a group of lines with a name. You create it with <code>def</code>, the name, parentheses and a colon; the indented block is its content. It doesn't run by itself: it runs when you <b>call</b> it, writing its name with parentheses.</p>`,
{ code: `def greet():
    print("Hi!")
    print("Welcome to Arcode")

greet()
greet()` },
`<p>Here the two lines are printed twice, because the function is called twice. You write it once and use it as often as you like. But it must be defined <b>before</b> you call it: Python reads from top to bottom.</p>`],
    task: `Put the lines in order and set the indentation: the function <code>jingle()</code> prints <code>~~ Arcode ~~</code> and <code>Level complete!</code>; the program calls it, prints <code>On to the next one</code> and calls it again.`,
    lines: [`def jingle():`, `    print("~~ Arcode ~~")`, `    print("Level complete!")`, `jingle()`, `print("On to the next one")`, `jingle()`],
    hints: ["What must come first: the function's definition or its call? Which lines go inside the function?",
      "At the top the def with the colon and, indented, the two jingle prints. Below, not indented: the call, the sentence, the second call."],
    check: (o) => o === "~~ Arcode ~~\nLevel complete!\nOn to the next one\n~~ Arcode ~~\nLevel complete!",
    expect: "~~ Arcode ~~\nLevel complete!\nOn to the next one\n~~ Arcode ~~\nLevel complete!"
  }
},
{
  id: "params", teaches: ["defparam"],
  it: {
    title: "Parametri",
    theory: [
`<p>Tra le parentesi del <code>def</code> puoi mettere dei <b>parametri</b>: nomi che, quando chiami la funzione, ricevono i valori che passi, gli <b>argomenti</b>. Così la stessa funzione lavora con dati diversi.</p>`,
{ code: `def presenta(nome, citta):
    print(f"{nome} viene da {citta}")

presenta("Ada", "Londra")
presenta("Leo", "Vinci")` },
`<p>Un parametro può avere un <b>valore predefinito</b>, usato quando l'argomento manca: <code>def saluta(nome, saluto="Ciao"):</code>. I parametri con il valore predefinito vanno in fondo.</p>`],
    task: `Scrivi <code>biglietto(nome, posto, classe="seconda")</code> che stampa <code>Ada, posto 12, seconda classe</code> (con i dati ricevuti). Poi chiamala una volta senza la classe, per Ada al posto 12, e una volta per Bob al posto 3 in <code>prima</code> classe. Proverò anche la funzione con altri dati.`,
    starter: `# Scrivi la funzione biglietto e chiamala due volte\n\n`,
    solution: `def biglietto(nome, posto, classe="seconda"):
    print(f"{nome}, posto {posto}, {classe} classe")

biglietto("Ada", 12)
biglietto("Bob", 3, "prima")`,
    hints: ["Quanti parametri ha la funzione, e quale dei tre ha già un valore se non lo passi?",
      "Nel def il terzo parametro ha il valore predefinito \"seconda\". Dentro, un print con una f-string. Poi due chiamate: una con due argomenti, una con tre."],
    check: (o, c) => o === "Ada, posto 12, seconda classe\nBob, posto 3, prima classe" && /def\s+biglietto\s*\([^)]*=/.test(c),
    tests: (c) => [tcase(c + '\nbiglietto("Cleo", 7)', (o) => o.split("\n").pop() === "Cleo, posto 7, seconda classe", 'biglietto("Cleo", 7) doveva stampare Cleo, posto 7, seconda classe')],
    expect: "Ada, posto 12, seconda classe\nBob, posto 3, prima classe"
  },
  en: {
    title: "Parameters",
    theory: [
`<p>Between the <code>def</code>'s parentheses you can put <b>parameters</b>: names that, when you call the function, receive the values you pass, the <b>arguments</b>. That way the same function works with different data.</p>`,
{ code: `def introduce(name, city):
    print(f"{name} comes from {city}")

introduce("Ada", "London")
introduce("Leo", "Vinci")` },
`<p>A parameter can have a <b>default value</b>, used when the argument is missing: <code>def greet(name, greeting="Hi"):</code>. Parameters with a default value go last.</p>`],
    task: `Write <code>ticket(name, seat, travel_class="economy")</code> that prints <code>Ada, seat 12, economy class</code> (with the data it receives). Then call it once without the class, for Ada in seat 12, and once for Bob in seat 3 in <code>first</code> class. I'll also try the function with other data.`,
    starter: `# Write the ticket function and call it twice\n\n`,
    solution: `def ticket(name, seat, travel_class="economy"):
    print(f"{name}, seat {seat}, {travel_class} class")

ticket("Ada", 12)
ticket("Bob", 3, "first")`,
    hints: ["How many parameters does the function have, and which of the three already has a value if you don't pass it?",
      "In the def the third parameter has the default value \"economy\". Inside, a print with an f-string. Then two calls: one with two arguments, one with three."],
    check: (o, c) => o === "Ada, seat 12, economy class\nBob, seat 3, first class" && /def\s+ticket\s*\([^)]*=/.test(c),
    tests: (c) => [tcase(c + '\nticket("Cleo", 7)', (o) => o.split("\n").pop() === "Cleo, seat 7, economy class", 'ticket("Cleo", 7) had to print Cleo, seat 7, economy class')],
    expect: "Ada, seat 12, economy class\nBob, seat 3, first class"
  }
},
{
  id: "retq", kind: "quiz", teaches: [],
  it: {
    title: "Prevedi: return, None e variabili locali",
    theory: [
`<p>Prima di rispondere, per ogni chiamata chiediti: la funzione <b>restituisce</b> qualcosa con <code>return</code>, o lo <b>stampa</b> soltanto? Quello che restituisce prende il posto della chiamata; se non c'è <code>return</code>, al suo posto c'è <code>None</code>. E le variabili create dentro la funzione restano lì dentro.</p>`,
{ code: `def triplo(n):
    return n * 3

print(triplo(2) + triplo(1))   # 6 + 3` },
`<p>Qui <code>triplo(2)</code> diventa 6 e <code>triplo(1)</code> diventa 3: il print stampa 9.</p>`],
    task: `Prevedi cosa stampa ogni programma.`,
    quiz: [
      { code: `def doppio(n):
    return n * 2

print(doppio(4) + 1)`, options: ["9", "8", "10", "None"], correct: 0, explain: "doppio(4) restituisce 8, e 8 + 1 fa 9." },
      { code: `def doppio(n):
    print(n * 2)

risultato = doppio(4)
print(risultato)`, options: ["8\nNone", "8\n8", "None", "8"], correct: 0, explain: "La funzione stampa 8, ma non ha return: restituisce None, che finisce in risultato." },
      { code: `def saluta(nome):
    return "Ciao " + nome
    print("fine")

print(saluta("Ada"))`, options: ["Ciao Ada", "Ciao Ada\nfine", "fine\nCiao Ada", "None"], correct: 0, explain: "Dopo return la funzione è finita: il print(\"fine\") non parte mai." },
      { code: `def massimo(a, b):
    if a > b:
        return a
    return b

print(massimo(3, 9), massimo(7, 2))`, options: ["9 7", "3 7", "9 2", "None None"], correct: 0, explain: "Con 3 e 9 l'if è falso e si arriva al secondo return; con 7 e 2 il primo return esce subito con 7." },
      { q: "Cosa stampa?", code: `def prova():
    x = 5
    return x + 1

x = 1
print(prova(), x)`, options: ["6 1", "6 5", "2 1", "6 6"], correct: 0, explain: "Dentro prova la x è locale e vale 5, quindi la funzione restituisce 6; la x di fuori è un'altra variabile e resta 1." }]
  },
  en: {
    title: "Predict: return, None and local variables",
    theory: [
`<p>Before answering, ask yourself for every call: does the function <b>give back</b> something with <code>return</code>, or does it only <b>print</b> it? What it gives back takes the place of the call; if there's no <code>return</code>, in its place there's <code>None</code>. And variables created inside the function stay in there.</p>`,
{ code: `def triple(n):
    return n * 3

print(triple(2) + triple(1))   # 6 + 3` },
`<p>Here <code>triple(2)</code> becomes 6 and <code>triple(1)</code> becomes 3: the print shows 9.</p>`],
    task: `Predict what each program prints.`,
    quiz: [
      { code: `def double(n):
    return n * 2

print(double(4) + 1)`, options: ["9", "8", "10", "None"], correct: 0, explain: "double(4) gives back 8, and 8 + 1 is 9." },
      { code: `def double(n):
    print(n * 2)

result = double(4)
print(result)`, options: ["8\nNone", "8\n8", "None", "8"], correct: 0, explain: "The function prints 8, but it has no return: it gives back None, which ends up in result." },
      { code: `def greet(name):
    return "Hi " + name
    print("done")

print(greet("Ada"))`, options: ["Hi Ada", "Hi Ada\ndone", "done\nHi Ada", "None"], correct: 0, explain: "After return the function is over: print(\"done\") never runs." },
      { code: `def biggest(a, b):
    if a > b:
        return a
    return b

print(biggest(3, 9), biggest(7, 2))`, options: ["9 7", "3 7", "9 2", "None None"], correct: 0, explain: "With 3 and 9 the if is false and we reach the second return; with 7 and 2 the first return leaves at once with 7." },
      { q: "What does it print?", code: `def test():
    x = 5
    return x + 1

x = 1
print(test(), x)`, options: ["6 1", "6 5", "2 1", "6 6"], correct: 0, explain: "Inside test the x is local and is 5, so the function gives back 6; the x outside is a different variable and stays 1." }]
  }
},
{
  id: "def", teaches: ["return"],
  it: {
    title: "Restituire un risultato",
    theory: [
`<p>Le funzioni più utili <b>calcolano</b> qualcosa e lo restituiscono con <code>return</code>: la funzione finisce e il valore torna a chi l'ha chiamata, che può usarlo come vuole: salvarlo in una variabile, stamparlo, usarlo in un altro calcolo.</p>`,
{ code: `def area_quadrato(lato):
    return lato * lato

a = area_quadrato(3)
print(a)                                    # 9
print(area_quadrato(2) + area_quadrato(4))  # 20` },
`<p><code>print</code> e <code>return</code> sono diversi: <code>print</code> mostra un valore nel terminale e basta, <code>return</code> lo consegna al programma. Una funzione senza <code>return</code> restituisce un valore speciale, <code>None</code>, cioè "niente". E dopo <code>return</code> la funzione è finita: le righe sotto non vengono eseguite.</p>
<p>Le variabili create dentro una funzione, come i suoi parametri, sono <b>locali</b>: esistono solo mentre la funzione lavora, e fuori non si vedono. Quello che serve fuori esce con <code>return</code>.</p>`,
{ code: `def doppio(n):
    risultato = n * 2
    return risultato

print(doppio(5))
print(risultato)`, error: true },
`<p>La prima riga stampa 10; la seconda si ferma con un <code>NameError</code>, perché fuori dalla funzione <code>risultato</code> non esiste. E se fuori c'è una variabile con lo stesso nome, è un'altra variabile: la funzione non la tocca.</p>`],
    task: `Scrivi <code>prezzo_scontato(prezzo, sconto)</code> che restituisce il prezzo dopo lo sconto in percentuale (il prezzo meno prezzo per sconto diviso 100). Poi stampa quanto spendi in tutto per una felpa da 80 euro scontata del 25% e un cappello da 20 euro scontato del 10%: deve uscire <code>78.0</code>. Proverò anche la funzione con altri prezzi e sconti.`,
    starter: `# Scrivi la funzione, poi usala due volte\n\n`,
    solution: `def prezzo_scontato(prezzo, sconto):
    risparmio = prezzo * sconto / 100
    return prezzo - risparmio

print(prezzo_scontato(80, 25) + prezzo_scontato(20, 10))`,
    hints: ["La funzione deve stampare o restituire? Come fai a sommare i risultati di due chiamate?",
      "Nel def calcola quanto risparmi in una variabile locale, poi return del prezzo meno il risparmio. Fuori, un print con la somma di due chiamate."],
    check: (o, c) => o === "78.0" && /\breturn\b/.test(c) && /def\s+prezzo_scontato\s*\(/.test(c),
    tests: (c) => [tcase(c + "\nprint(prezzo_scontato(50, 50))\nprint(prezzo_scontato(10, 0))", (o) => lastLines(o, 2) === "25.0\n10.0", "prezzo_scontato(50, 50) doveva dare 25.0 e prezzo_scontato(10, 0) 10.0")],
    expect: "78.0"
  },
  en: {
    title: "Giving back a result",
    theory: [
`<p>The most useful functions <b>work something out</b> and give it back with <code>return</code>: the function ends and the value goes back to whoever called it, who can use it however they like: store it in a variable, print it, use it in another calculation.</p>`,
{ code: `def square_area(side):
    return side * side

a = square_area(3)
print(a)                                # 9
print(square_area(2) + square_area(4))  # 20` },
`<p><code>print</code> and <code>return</code> are different: <code>print</code> shows a value in the terminal and that's it, <code>return</code> hands it to the program. A function without <code>return</code> gives back a special value, <code>None</code>, meaning "nothing". And after <code>return</code> the function is over: the lines below don't run.</p>
<p>Variables created inside a function, like its parameters, are <b>local</b>: they only exist while the function is working, and outside they can't be seen. Whatever is needed outside comes out with <code>return</code>.</p>`,
{ code: `def double(n):
    result = n * 2
    return result

print(double(5))
print(result)`, error: true },
`<p>The first line prints 10; the second stops with a <code>NameError</code>, because outside the function <code>result</code> doesn't exist. And if outside there's a variable with the same name, it's a different variable: the function doesn't touch it.</p>`],
    task: `Write <code>discounted(price, discount)</code> that gives back the price after the percentage discount (the price minus price times discount divided by 100). Then print how much you spend in total on an 80-euro hoodie with 25% off and a 20-euro cap with 10% off: the output must be <code>78.0</code>. I'll also try the function with other prices and discounts.`,
    starter: `# Write the function, then use it twice\n\n`,
    solution: `def discounted(price, discount):
    saving = price * discount / 100
    return price - saving

print(discounted(80, 25) + discounted(20, 10))`,
    hints: ["Must the function print or give back? How do you add up the results of two calls?",
      "In the def work out how much you save in a local variable, then return the price minus the saving. Outside, a print with the sum of two calls."],
    check: (o, c) => o === "78.0" && /\breturn\b/.test(c) && /def\s+discounted\s*\(/.test(c),
    tests: (c) => [tcase(c + "\nprint(discounted(50, 50))\nprint(discounted(10, 0))", (o) => lastLines(o, 2) === "25.0\n10.0", "discounted(50, 50) had to give 25.0 and discounted(10, 0) 10.0")],
    expect: "78.0"
  }
},
{
  id: "tuple", teaches: ["tuple", "multassign"],
  it: {
    title: "Tuple: più valori insieme",
    theory: [
`<p>Una <b>tupla</b> è una fila di valori tra parentesi tonde, come <code>(3, 5)</code>. Si legge con gli indici, come una lista, ma <b>non si può cambiare</b>: si usa per i valori che vanno sempre insieme, come le due coordinate di un punto.</p>
<p>Una tupla si può <b>spacchettare</b>: a sinistra dell'uguale scrivi tante variabili, separate da virgole, quanti sono i valori, e ognuna prende il suo. Con lo stesso trucco si scambiano due variabili in una riga sola: <code>a, b = b, a</code>.</p>`,
{ code: `punto = (3, 5)        # una tupla: x e y insieme
print(punto[0])       # 3
x, y = punto          # spacchettare: x vale 3, y vale 5
a, b = 1, 2
a, b = b, a           # scambio: ora a vale 2 e b vale 1
print(a, b)` },
`<p>Se provi a cambiare un valore, Python si ferma con un <code>TypeError</code>, come con le lettere di una stringa:</p>`,
{ code: `punto = (3, 5)
punto[0] = 4`, error: true },
`<p>Lo spacchettamento lo hai già visto nel <code>for</code> con <code>enumerate</code> e <code>zip</code>: a ogni giro arriva una tupla, e le due variabili se la dividono. E serve alle funzioni: <code>return</code> restituisce un valore solo, ma quel valore può essere una tupla, così una funzione ne restituisce due. Le parentesi si possono lasciare fuori: <code>return a, b</code> restituisce la tupla <code>(a, b)</code>.</p>`,
{ code: `def estremi(numeri):
    return min(numeri), max(numeri)   # una tupla di due valori

basso, alto = estremi([4, 9, 1])
print(basso, alto)    # 1 9` }],
    task: `Le posizioni nel gioco sono tuple <code>(x, y)</code>. Scrivi la funzione <code>quanto_manca(partenza, arrivo)</code>, che restituisce <b>due</b> valori: quanti passi mancano in orizzontale (la x di <code>arrivo</code> meno la x di <code>partenza</code>) e quanti in verticale (lo stesso con la y). Chiamala con il giocatore e il tesoro, spacchetta il risultato in due variabili e stampa <code>Passi: 3 in orizzontale, 4 in verticale</code>. Poi giocatore e tesoro si scambiano di posto: scambiali in una riga sola e stampali, <code>(5, 7) (2, 3)</code>. Proverò anche la funzione e lo scambio con altre posizioni.`,
    starter: `giocatore = (2, 3)\ntesoro = (5, 7)\n\n`,
    solution: `giocatore = (2, 3)
tesoro = (5, 7)

def quanto_manca(partenza, arrivo):
    x1, y1 = partenza
    x2, y2 = arrivo
    return x2 - x1, y2 - y1

dx, dy = quanto_manca(giocatore, tesoro)
print(f"Passi: {dx} in orizzontale, {dy} in verticale")
giocatore, tesoro = tesoro, giocatore
print(giocatore, tesoro)`,
    hints: ["Una funzione può restituire due valori con un return solo? E quando la chiami, come metti i due valori in due variabili?",
      "Nella funzione spacchetta le due tuple nelle loro x e y, poi un return con le due differenze separate da una virgola. Fuori, due variabili a sinistra dell'uguale prendono il risultato della chiamata, e una f-string stampa la frase. Per lo scambio, una riga con i due nomi a sinistra e gli stessi nomi, invertiti, a destra."],
    check: (o, c) => o === "Passi: 3 in orizzontale, 4 in verticale\n(5, 7) (2, 3)" && !tupleWhy(c, "it"),
    why: (o, c) => tupleWhy(c, "it"),
    tests: (c) => tlist(
      tcase(c + "\nprint(quanto_manca((1, 1), (3, 0)))", (o) => o.split("\n").pop() === "(2, -1)", "quanto_manca((1, 1), (3, 0)) doveva restituire (2, -1)"),
      tcase(swapEach(c, [/giocatore\s*=\s*\(\s*2\s*,\s*3\s*\)/, "giocatore = (0, 0)"], [/tesoro\s*=\s*\(\s*5\s*,\s*7\s*\)/, "tesoro = (4, 1)"]),
        (o) => o === "Passi: 4 in orizzontale, 1 in verticale\n(4, 1) (0, 0)", "con giocatore = (0, 0) e tesoro = (4, 1) doveva stampare Passi: 4 in orizzontale, 1 in verticale e poi (4, 1) (0, 0)")),
    expect: "Passi: 3 in orizzontale, 4 in verticale\n(5, 7) (2, 3)"
  },
  en: {
    title: "Tuples: several values together",
    theory: [
`<p>A <b>tuple</b> is a row of values in round brackets, like <code>(3, 5)</code>. You read it with indexes, like a list, but it <b>can't be changed</b>: it's used for values that always go together, like the two coordinates of a point.</p>
<p>A tuple can be <b>unpacked</b>: left of the equals sign you write as many variables, separated by commas, as there are values, and each one takes its own. With the same trick you swap two variables in a single line: <code>a, b = b, a</code>.</p>`,
{ code: `point = (3, 5)        # a tuple: x and y together
print(point[0])       # 3
x, y = point          # unpacking: x is 3, y is 5
a, b = 1, 2
a, b = b, a           # swap: now a is 2 and b is 1
print(a, b)` },
`<p>If you try to change a value, Python stops with a <code>TypeError</code>, as with the letters of a string:</p>`,
{ code: `point = (3, 5)
point[0] = 4`, error: true },
`<p>You've already seen unpacking in the <code>for</code> with <code>enumerate</code> and <code>zip</code>: each round a tuple comes in, and the two variables share it out. And it's handy for functions: <code>return</code> gives back a single value, but that value can be a tuple, so a function can give back two. The brackets can be left out: <code>return a, b</code> gives back the tuple <code>(a, b)</code>.</p>`,
{ code: `def extremes(numbers):
    return min(numbers), max(numbers)   # a tuple of two values

low, high = extremes([4, 9, 1])
print(low, high)      # 1 9` }],
    task: `Positions in the game are tuples <code>(x, y)</code>. Write the function <code>how_far(start, goal)</code>, which gives back <b>two</b> values: how many steps are left horizontally (the x of <code>goal</code> minus the x of <code>start</code>) and how many vertically (the same with y). Call it with the player and the treasure, unpack the result into two variables and print <code>Steps: 3 horizontally, 4 vertically</code>. Then player and treasure swap places: swap them in a single line and print them, <code>(5, 7) (2, 3)</code>. I'll also try the function and the swap with other positions.`,
    starter: `player = (2, 3)\ntreasure = (5, 7)\n\n`,
    solution: `player = (2, 3)
treasure = (5, 7)

def how_far(start, goal):
    x1, y1 = start
    x2, y2 = goal
    return x2 - x1, y2 - y1

dx, dy = how_far(player, treasure)
print(f"Steps: {dx} horizontally, {dy} vertically")
player, treasure = treasure, player
print(player, treasure)`,
    hints: ["Can a function give back two values with a single return? And when you call it, how do you put the two values into two variables?",
      "In the function unpack the two tuples into their x and y, then a return with the two differences separated by a comma. Outside, two variables left of the equals sign take the result of the call, and an f-string prints the sentence. For the swap, a line with the two names on the left and the same names, the other way round, on the right."],
    check: (o, c) => o === "Steps: 3 horizontally, 4 vertically\n(5, 7) (2, 3)" && !tupleWhy(c, "en"),
    why: (o, c) => tupleWhy(c, "en"),
    tests: (c) => tlist(
      tcase(c + "\nprint(how_far((1, 1), (3, 0)))", (o) => o.split("\n").pop() === "(2, -1)", "how_far((1, 1), (3, 0)) had to give back (2, -1)"),
      tcase(swapEach(c, [/player\s*=\s*\(\s*2\s*,\s*3\s*\)/, "player = (0, 0)"], [/treasure\s*=\s*\(\s*5\s*,\s*7\s*\)/, "treasure = (4, 1)"]),
        (o) => o === "Steps: 4 horizontally, 1 vertically\n(4, 1) (0, 0)", "with player = (0, 0) and treasure = (4, 1) it had to print Steps: 4 horizontally, 1 vertically and then (4, 1) (0, 0)")),
    expect: "Steps: 3 horizontally, 4 vertically\n(5, 7) (2, 3)"
  }
},
{
  id: "build4a", build: true, part: 4, from: "build3", teaches: [], sample: ["Ada", "4", "9", "7"],
  it: {
    title: "Costruisci: indovina il numero, parte 4",
    theory: [
`<p>Parte 4: il gioco è cresciuto, ed è ora di metterlo in ordine con le <b>funzioni</b>. Per chi gioca non cambia niente: l'output resta identico. Cambia per chi legge il codice, che si divide in pezzi con un nome e un compito solo. In questa parte ne crei due:</p>
<ul><li><code>verdetto(n, segreto)</code> <b>restituisce</b> la frase del verdetto, invece di stamparla: nel ciclo la catena di <code>if</code> diventa una riga sola, che stampa quello che la funzione restituisce;</li>
<li><code>punti_per(tentativi)</code> restituisce i punti, e la riga del risultato la usa.</li></ul>
<p>Il <code>break</code> resta nel ciclo, perché una funzione non può far uscire dal ciclo chi la chiama: dopo aver stampato il verdetto, controlla tu se il numero è giusto.</p>
<p>I parametri possono chiamarsi come le variabili di fuori, per esempio <code>segreto</code> e <code>tentativi</code>: dentro la funzione sono variabili locali, e valgono i valori che la funzione riceve.</p>`],
    task: `Crea le funzioni <code>verdetto</code> e <code>punti_per</code>, con questi nomi, e usale nel gioco senza cambiare quello che stampa. Proverò anche le funzioni da sole e una partita con un altro segreto.`,
    solution: `segreto = 7
max_tentativi = 5
tentativi = 0

def verdetto(n, segreto):
    if n < 1 or n > 10:
        return "Fuori dal campo: scegli da 1 a 10!"
    elif n == segreto:
        return "Indovinato!"
    elif n < segreto:
        return "Troppo basso!"
    return "Troppo alto!"

def punti_per(tentativi):
    return 10 * (max_tentativi + 1 - tentativi)

nome = input("Come ti chiami? ")
print(f"Ciao {nome}! Ho un numero segreto da 1 a 10.")
while tentativi < max_tentativi:
    tentativo = int(input("Il tuo numero? "))
    tentativi += 1
    print(verdetto(tentativo, segreto))
    if tentativo == segreto:
        break
if tentativo == segreto:
    print(f"Ce l'hai fatta! Tentativi: {tentativi}, punti: {punti_per(tentativi)}")
else:
    print(f"Tentativi finiti! Il segreto era {segreto}. Punti: 0")`,
    hints: ["Quale parte del ciclo decide la frase da stampare? E cosa cambia se una funzione la restituisce invece di stamparla?",
      "verdetto: la catena di if spostata nella funzione, con return della frase al posto di print. punti_per: un return con il calcolo dei punti. Nel ciclo stampa quello che restituisce verdetto e, se il numero è giusto, fai break; nella riga del risultato usa punti_per."],
    check: gameCheck("it", 4, [/def\s+verdetto\s*\(/, /def\s+punti_per\s*\(/]), expect: (x) => gameExpect("it", 4, x.inputs),
    tests: (c) => gameTests("it", 4, [["Bob", "7"], ["Bob", "1", "2", "3", "4", "5"], ["Bob", "10", "0", "9", "2", "7"]])(c).concat([
      tcase(c + `\nprint(verdetto(0, 5))\nprint(verdetto(5, 5))\nprint(verdetto(3, 5))\nprint(verdetto(9, 5))\nprint(punti_per(1), punti_per(5))`,
        (o) => lastLines(o, 5) === "Fuori dal campo: scegli da 1 a 10!\nIndovinato!\nTroppo basso!\nTroppo alto!\n50 10",
        "verdetto(0, 5), verdetto(5, 5), verdetto(3, 5) e verdetto(9, 5) dovevano restituire le quattro frasi, punti_per(1) 50 e punti_per(5) 10", { inputs: ["Eva", "7"] }),
      tcase(swapRe(c, /segreto\s*=\s*7\b/, "segreto = 3"), (o) => o === runGame("it", 4, ["Fede", "5", "3"], () => 3).lines.join("\n"),
        "con segreto = 3 e le risposte 5 e 3 doveva finire con Ce l'hai fatta! Tentativi: 2, punti: 40", { inputs: ["Fede", "5", "3"] })])
  },
  en: {
    title: "Build: guess the number, part 4",
    theory: [
`<p>Part 4: the game has grown, and it's time to tidy it up with <b>functions</b>. For the player nothing changes: the output stays identical. It changes for whoever reads the code, which splits into pieces with a name and a single job. In this part you create two of them:</p>
<ul><li><code>verdict(n, secret)</code> <b>gives back</b> the verdict sentence, instead of printing it: in the loop the chain of <code>if</code>s becomes a single line, which prints what the function gives back;</li>
<li><code>points_for(attempts)</code> gives back the points, and the result line uses it.</li></ul>
<p>The <code>break</code> stays in the loop, because a function can't make whoever calls it leave a loop: after printing the verdict, check yourself whether the number is right.</p>
<p>Parameters can have the same names as the variables outside, for example <code>secret</code> and <code>attempts</code>: inside the function they're local variables, and they hold the values the function receives.</p>`],
    task: `Create the functions <code>verdict</code> and <code>points_for</code>, with these names, and use them in the game without changing what it prints. I'll also try the functions on their own and a game with another secret.`,
    solution: `secret = 7
max_attempts = 5
attempts = 0

def verdict(n, secret):
    if n < 1 or n > 10:
        return "Out of range: pick from 1 to 10!"
    elif n == secret:
        return "You got it!"
    elif n < secret:
        return "Too low!"
    return "Too high!"

def points_for(attempts):
    return 10 * (max_attempts + 1 - attempts)

name = input("What's your name? ")
print(f"Hi {name}! I have a secret number from 1 to 10.")
while attempts < max_attempts:
    guess = int(input("Your number? "))
    attempts += 1
    print(verdict(guess, secret))
    if guess == secret:
        break
if guess == secret:
    print(f"You made it! Attempts: {attempts}, points: {points_for(attempts)}")
else:
    print(f"Out of attempts! The secret was {secret}. Points: 0")`,
    hints: ["Which part of the loop decides the sentence to print? And what changes if a function gives it back instead of printing it?",
      "verdict: the chain of ifs moved into the function, with return of the sentence instead of print. points_for: a return with the points calculation. In the loop print what verdict gives back and, if the number is right, break; in the result line use points_for."],
    check: gameCheck("en", 4, [/def\s+verdict\s*\(/, /def\s+points_for\s*\(/]), expect: (x) => gameExpect("en", 4, x.inputs),
    tests: (c) => gameTests("en", 4, [["Bob", "7"], ["Bob", "1", "2", "3", "4", "5"], ["Bob", "10", "0", "9", "2", "7"]])(c).concat([
      tcase(c + `\nprint(verdict(0, 5))\nprint(verdict(5, 5))\nprint(verdict(3, 5))\nprint(verdict(9, 5))\nprint(points_for(1), points_for(5))`,
        (o) => lastLines(o, 5) === "Out of range: pick from 1 to 10!\nYou got it!\nToo low!\nToo high!\n50 10",
        "verdict(0, 5), verdict(5, 5), verdict(3, 5) and verdict(9, 5) had to give back the four sentences, points_for(1) 50 and points_for(5) 10", { inputs: ["Eva", "7"] }),
      tcase(swapRe(c, /secret\s*=\s*7\b/, "secret = 3"), (o) => o === runGame("en", 4, ["Fede", "5", "3"], () => 3).lines.join("\n"),
        "with secret = 3 and the answers 5 and 3 it had to end with You made it! Attempts: 2, points: 40", { inputs: ["Fede", "5", "3"] })])
  }
},
{
  id: "fcall", teaches: [],
  it: {
    title: "Funzioni che lavorano insieme",
    theory: [
`<p>Dentro una funzione puoi usare tutto quello che conosci: cicli, if, e anche altre funzioni. Spezzare un problema in funzioni piccole lo rende più facile da scrivere e da controllare.</p>`,
{ code: `def e_pari(n):
    return n % 2 == 0

def descrivi(n):
    if e_pari(n):
        return f"{n} è pari"
    return f"{n} è dispari"

print(descrivi(4))
print(descrivi(7))` }],
    task: `Scrivi <code>conta_vocali(testo)</code> che restituisce quante vocali ha il testo (maiuscole comprese). Poi scrivi <code>piu_vocali(a, b)</code> che, usando <code>conta_vocali</code>, restituisce la parola con più vocali (la prima, se ne hanno lo stesso numero). Stampa <code>piu_vocali("cane", "elefante")</code>: deve uscire <code>elefante</code>. Proverò anche le funzioni con altre parole.`,
    starter: `# Due funzioni: la seconda usa la prima\n\n`,
    solution: `def conta_vocali(testo):
    conta = 0
    for lettera in testo.lower():
        if lettera in "aeiou":
            conta += 1
    return conta

def piu_vocali(a, b):
    if conta_vocali(b) > conta_vocali(a):
        return b
    return a

print(piu_vocali("cane", "elefante"))`,
    hints: ["conta_vocali assomiglia a un livello che hai già fatto: quale? E in piu_vocali, quando va restituita b invece di a?",
      "conta_vocali: contatore, for sul testo minuscolo, if sulla vocale, return del contatore. piu_vocali: se le vocali di b sono più di quelle di a restituisci b, altrimenti a."],
    check: (o, c) => o === "elefante" && /def\s+conta_vocali/.test(c) && /def\s+piu_vocali/.test(c),
    tests: (c) => [tcase(c + '\nprint(conta_vocali("ALBERO"))\nprint(conta_vocali("xyz"))\nprint(piu_vocali("Aria", "mare"))\nprint(piu_vocali("sole", "luna"))',
      (o) => lastLines(o, 4) === "3\n0\nAria\nsole", 'conta_vocali("ALBERO") doveva dare 3, conta_vocali("xyz") 0, piu_vocali("Aria", "mare") Aria e piu_vocali("sole", "luna") sole')],
    expect: "elefante"
  },
  en: {
    title: "Functions working together",
    theory: [
`<p>Inside a function you can use everything you know: loops, ifs, and other functions too. Breaking a problem into small functions makes it easier to write and to check.</p>`,
{ code: `def is_even(n):
    return n % 2 == 0

def describe(n):
    if is_even(n):
        return f"{n} is even"
    return f"{n} is odd"

print(describe(4))
print(describe(7))` }],
    task: `Write <code>count_vowels(text)</code> that gives back how many vowels the text has (capitals included). Then write <code>more_vowels(a, b)</code> that, using <code>count_vowels</code>, gives back the word with more vowels (the first one, if they have the same number). Print <code>more_vowels("cat", "elephant")</code>: the output must be <code>elephant</code>. I'll also try the functions with other words.`,
    starter: `# Two functions: the second uses the first\n\n`,
    solution: `def count_vowels(text):
    count = 0
    for letter in text.lower():
        if letter in "aeiou":
            count += 1
    return count

def more_vowels(a, b):
    if count_vowels(b) > count_vowels(a):
        return b
    return a

print(more_vowels("cat", "elephant"))`,
    hints: ["count_vowels looks like a level you've already done: which one? And in more_vowels, when should b be given back instead of a?",
      "count_vowels: counter, for over the lowercase text, if on the vowel, return the counter. more_vowels: if b's vowels are more than a's give back b, otherwise a."],
    check: (o, c) => o === "elephant" && /def\s+count_vowels/.test(c) && /def\s+more_vowels/.test(c),
    tests: (c) => [tcase(c + '\nprint(count_vowels("TREE"))\nprint(count_vowels("xyz"))\nprint(more_vowels("Area", "boat"))\nprint(more_vowels("sun", "sky"))',
      (o) => lastLines(o, 4) === "2\n0\nArea\nsun", 'count_vowels("TREE") had to give 2, count_vowels("xyz") 0, more_vowels("Area", "boat") Area and more_vowels("sun", "sky") sun')],
    expect: "elephant"
  }
},
{
  id: "pgzwin", needs: "full", teaches: ["import", "pgzrun", "draw()", "screen", "Rect"],
  it: {
    title: "La finestra del gioco",
    theory: [
`<p>Finora i tuoi programmi scrivevano nel terminale. Adesso apri una <b>finestra</b> e ci disegni dentro, con <b>Pygame Zero</b>. È un <b>modulo</b>, cioè un pezzo di Python già scritto da altri: lo carichi con <code>import</code>, e si chiama <code>pgzrun</code>.</p>`,
{ code: `import pgzrun

WIDTH = 300      # la larghezza della finestra, in pixel
HEIGHT = 200     # l'altezza

def draw():
    screen.fill("navy")
    screen.draw.filled_rect(Rect((20, 130), (260, 50)), "green")
    screen.draw.filled_circle((240, 50), 25, "yellow")
    screen.draw.text("Che bel prato!", (20, 20))

pgzrun.go()` },
`<p>Premi ▶ Prova e si apre la finestra. <code>WIDTH</code> e <code>HEIGHT</code> dicono quanto è grande. Dentro <code>draw()</code> scrivi cosa c'è sullo schermo: è Pygame Zero a chiamarla, ogni volta che la finestra va disegnata, tu non la chiami mai. <code>screen</code> è lo schermo: <code>screen.fill</code> lo colora tutto, <code>screen.draw</code> ci disegna sopra, una riga dopo l'altra, e quello che viene dopo copre quello che c'era. L'ultima riga, <code>pgzrun.go()</code>, fa partire il gioco.</p>
<p>Le posizioni sono tuple di due numeri, <code>(x, y)</code>, come quelle che conosci: x va da sinistra a destra, y <b>dall'alto in basso</b>, quindi <code>(0, 0)</code> è l'angolo in alto a sinistra. Un rettangolo è un <code>Rect</code>: la posizione del suo angolo in alto a sinistra e la sua misura, <code>Rect((x, y), (larghezza, altezza))</code>. I colori si scrivono con il nome inglese: "red", "white", "skyblue"...</p>`],
    task: `Disegna una casetta in una finestra larga 400 e alta 300: lo sfondo <code>"skyblue"</code>, il muro un rettangolo <code>"white"</code> con l'angolo in (100, 120), largo 200 e alto 150, la porta un rettangolo <code>"brown"</code> in (180, 190), largo 40 e alto 80, e la scritta <code>Casa mia</code> in (10, 10). Esegui per vederla: quando chiudi la finestra, proverò il gioco senza schermo, e misure, colori e rettangoli devono essere proprio questi.`,
    starter: `# La casetta, in una finestra di Pygame Zero\n\n`,
    solution: `import pgzrun

WIDTH = 400
HEIGHT = 300

def draw():
    screen.fill("skyblue")
    screen.draw.filled_rect(Rect((100, 120), (200, 150)), "white")
    screen.draw.filled_rect(Rect((180, 190), (40, 80)), "brown")
    screen.draw.text("Casa mia", (10, 10))

pgzrun.go()`,
    hints: ["Quali righe ha ogni programma di Pygame Zero, in cima e in fondo? E se la porta sta sopra il muro, quale dei due va disegnato prima?",
      "In cima import pgzrun, WIDTH e HEIGHT. Poi def draw(): con dentro, rientrati, screen.fill con lo sfondo, due screen.draw.filled_rect con un Rect ciascuno (prima il muro, poi la porta) e screen.draw.text con la scritta. In fondo, senza rientro, pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "it", WIN_NEEDS),
    why: (o, c) => pgzWhy(c, "it", WIN_NEEDS),
    tests: (c) => winTests(c, "it")
  },
  en: {
    title: "The game window",
    theory: [
`<p>So far your programs wrote in the terminal. Now you open a <b>window</b> and draw in it, with <b>Pygame Zero</b>. It's a <b>module</b>, that is a piece of Python already written by other people: you load it with <code>import</code>, and it's called <code>pgzrun</code>.</p>`,
{ code: `import pgzrun

WIDTH = 300      # the width of the window, in pixels
HEIGHT = 200     # the height

def draw():
    screen.fill("navy")
    screen.draw.filled_rect(Rect((20, 130), (260, 50)), "green")
    screen.draw.filled_circle((240, 50), 25, "yellow")
    screen.draw.text("What a nice lawn!", (20, 20))

pgzrun.go()` },
`<p>Press ▶ Try and the window opens. <code>WIDTH</code> and <code>HEIGHT</code> say how big it is. Inside <code>draw()</code> you write what's on the screen: Pygame Zero calls it, every time the window needs drawing, you never call it yourself. <code>screen</code> is the screen: <code>screen.fill</code> colours all of it, <code>screen.draw</code> draws on it, one line after the other, and what comes later covers what was there. The last line, <code>pgzrun.go()</code>, starts the game.</p>
<p>Positions are tuples of two numbers, <code>(x, y)</code>, like the ones you know: x goes from left to right, y <b>from top to bottom</b>, so <code>(0, 0)</code> is the top left corner. A rectangle is a <code>Rect</code>: the position of its top left corner and its size, <code>Rect((x, y), (width, height))</code>. Colours are written by their name: "red", "white", "skyblue"...</p>`],
    task: `Draw a little house in a window 400 wide and 300 high: the background <code>"skyblue"</code>, the wall a <code>"white"</code> rectangle with its corner at (100, 120), 200 wide and 150 high, the door a <code>"brown"</code> rectangle at (180, 190), 40 wide and 80 high, and the text <code>My house</code> at (10, 10). Run it to see it: when you close the window, I'll test the game without a screen, and sizes, colours and rectangles must be exactly these.`,
    starter: `# The little house, in a Pygame Zero window\n\n`,
    solution: `import pgzrun

WIDTH = 400
HEIGHT = 300

def draw():
    screen.fill("skyblue")
    screen.draw.filled_rect(Rect((100, 120), (200, 150)), "white")
    screen.draw.filled_rect(Rect((180, 190), (40, 80)), "brown")
    screen.draw.text("My house", (10, 10))

pgzrun.go()`,
    hints: ["Which lines does every Pygame Zero program have, at the top and at the bottom? And if the door is on top of the wall, which of the two must be drawn first?",
      "At the top import pgzrun, WIDTH and HEIGHT. Then def draw(): with, indented inside, screen.fill with the background, two screen.draw.filled_rect with a Rect each (first the wall, then the door) and screen.draw.text with the text. At the bottom, without indentation, pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "en", WIN_NEEDS),
    why: (o, c) => pgzWhy(c, "en", WIN_NEEDS),
    tests: (c) => winTests(c, "en")
  }
},
{
  id: "pgzkeys", needs: "full", teaches: ["update()", "keyboard", "global", "on_key_down", "keys"],
  it: {
    title: "Tasti e movimento",
    theory: [
`<p>In un gioco le cose si muovono: a ogni istante qualcosa cambia e la finestra si ridisegna. Oltre a <code>draw()</code>, Pygame Zero chiama da solo altre funzioni, se le scrivi: per esempio <code>update()</code> e <code>on_key_down(key)</code>.</p>`,
{ code: `import pgzrun

WIDTH = 300
HEIGHT = 200
x = 140
colore = "orange"

def draw():
    screen.fill("black")
    screen.draw.filled_circle((x, 100), 15, colore)

def update():
    global x                 # la x di fuori, non una nuova
    if keyboard.right:       # vero finché tieni premuta la freccia destra
        x += 3
    if keyboard.left:
        x -= 3

def on_key_down(key):
    global colore
    if key == keys.SPACE:    # una volta sola, quando premi Spazio
        colore = "red"

pgzrun.go()` },
`<p><code>update()</code> viene chiamata 60 volte al secondo, prima di ogni disegno: è il posto dove muovere le cose. <code>keyboard</code> dice quali tasti sono tenuti premuti in quel momento: <code>keyboard.right</code> è vero finché tieni premuta la freccia destra, e a ogni chiamata il cerchio avanza di 3 pixel. Le altre frecce sono <code>keyboard.left</code>, <code>keyboard.up</code> e <code>keyboard.down</code>, le lettere <code>keyboard.a</code>, <code>keyboard.w</code> e così via.</p>
<p><code>on_key_down(key)</code> invece viene chiamata <b>una volta</b> per ogni tasto premuto, e <code>key</code> dice quale: lo confronti con i nomi di <code>keys</code>, come <code>keys.SPACE</code> per lo Spazio, <code>keys.UP</code> o <code>keys.A</code>. Sul telefono, accanto al gioco compaiono le frecce e i pulsanti dei tasti che il programma usa.</p>
<p>E <code>global</code>? Quando una funzione assegna un valore a una variabile, Python ne crea una nuova, solo sua, che sparisce a fine chiamata. Con <code>global x</code> la funzione usa invece la <code>x</code> di fuori, la stessa che <code>draw()</code> disegna. Senza, Python si ferma con un <code>UnboundLocalError</code>.</p>`],
    task: `Fai muovere la navicella: finché tieni premuta una freccia, destra o sinistra, <code>nave_x</code> cambia di 4 pixel a ogni chiamata di <code>update()</code>. Premendo Spazio la navicella diventa bianca (<code>"white"</code>). Esegui e provala: quando chiudi la finestra, proverò io, tenendo premute le frecce e premendo Spazio.`,
    starter: `import pgzrun

WIDTH = 300
HEIGHT = 200
nave_x = 130
colore = "cyan"

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((nave_x, 160), (40, 20)), colore)

`,
    solution: `import pgzrun

WIDTH = 300
HEIGHT = 200
nave_x = 130
colore = "cyan"

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((nave_x, 160), (40, 20)), colore)

def update():
    global nave_x
    if keyboard.right:
        nave_x += 4
    if keyboard.left:
        nave_x -= 4

def on_key_down(key):
    global colore
    if key == keys.SPACE:
        colore = "white"

pgzrun.go()`,
    hints: ["Quale funzione chiama Pygame Zero 60 volte al secondo, e quale una volta per ogni tasto? E cosa serve perché una funzione cambi la nave_x di fuori, invece di crearne una nuova?",
      "Scrivi def update(): con global nave_x e due if, uno con keyboard.right e uno con keyboard.left, che aggiungono o tolgono 4. Poi def on_key_down(key): con global colore e un if che confronta key con keys.SPACE e mette il bianco nel colore. In fondo pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "it", KEYS_NEEDS),
    why: (o, c) => pgzWhy(c, "it", KEYS_NEEDS),
    tests: (c) => keysTests(c, "it")
  },
  en: {
    title: "Keys and movement",
    theory: [
`<p>In a game things move: at every moment something changes and the window is drawn again. Besides <code>draw()</code>, Pygame Zero calls other functions by itself, if you write them: for example <code>update()</code> and <code>on_key_down(key)</code>.</p>`,
{ code: `import pgzrun

WIDTH = 300
HEIGHT = 200
x = 140
colour = "orange"

def draw():
    screen.fill("black")
    screen.draw.filled_circle((x, 100), 15, colour)

def update():
    global x                 # the x outside, not a new one
    if keyboard.right:       # true as long as you hold the right arrow
        x += 3
    if keyboard.left:
        x -= 3

def on_key_down(key):
    global colour
    if key == keys.SPACE:    # just once, when you press Space
        colour = "red"

pgzrun.go()` },
`<p><code>update()</code> is called 60 times a second, before every drawing: it's the place to move things. <code>keyboard</code> says which keys are held down at that moment: <code>keyboard.right</code> is true as long as you hold the right arrow, and at every call the circle moves 3 pixels. The other arrows are <code>keyboard.left</code>, <code>keyboard.up</code> and <code>keyboard.down</code>, the letters <code>keyboard.a</code>, <code>keyboard.w</code> and so on.</p>
<p><code>on_key_down(key)</code> instead is called <b>once</b> for every key pressed, and <code>key</code> says which one: you compare it with the names in <code>keys</code>, like <code>keys.SPACE</code> for Space, <code>keys.UP</code> or <code>keys.A</code>. On a phone, the arrows and the buttons for the keys the program uses show up beside the game.</p>
<p>And <code>global</code>? When a function assigns a value to a variable, Python makes a new one, all its own, that disappears when the call ends. With <code>global x</code> the function uses the <code>x</code> outside instead, the same one <code>draw()</code> draws. Without it, Python stops with an <code>UnboundLocalError</code>.</p>`],
    task: `Make the spaceship move: as long as you hold an arrow, right or left, <code>ship_x</code> changes by 4 pixels at every call of <code>update()</code>. Pressing Space turns the ship white (<code>"white"</code>). Run it and try it: when you close the window, I'll test it, holding the arrows and pressing Space.`,
    starter: `import pgzrun

WIDTH = 300
HEIGHT = 200
ship_x = 130
colour = "cyan"

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((ship_x, 160), (40, 20)), colour)

`,
    solution: `import pgzrun

WIDTH = 300
HEIGHT = 200
ship_x = 130
colour = "cyan"

def draw():
    screen.fill("black")
    screen.draw.filled_rect(Rect((ship_x, 160), (40, 20)), colour)

def update():
    global ship_x
    if keyboard.right:
        ship_x += 4
    if keyboard.left:
        ship_x -= 4

def on_key_down(key):
    global colour
    if key == keys.SPACE:
        colour = "white"

pgzrun.go()`,
    hints: ["Which function does Pygame Zero call 60 times a second, and which one once for every key? And what's needed so that a function changes the ship_x outside, instead of making a new one?",
      "Write def update(): with global ship_x and two ifs, one with keyboard.right and one with keyboard.left, that add or take away 4. Then def on_key_down(key): with global colour and an if that compares key with keys.SPACE and puts white in the colour. At the bottom pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "en", KEYS_NEEDS),
    why: (o, c) => pgzWhy(c, "en", KEYS_NEEDS),
    tests: (c) => keysTests(c, "en")
  }
},
{
  id: "pgzclick", needs: "full", teaches: ["on_mouse_down", "clock"],
  it: {
    title: "Clic e tempo",
    theory: [
`<p>Due cose che servono a quasi tutti i giochi: sapere dove clicchi e far passare il tempo.</p>`,
{ code: `import pgzrun

WIDTH = 300
HEIGHT = 200
punto = (150, 100)
secondi = 0

def draw():
    screen.fill("darkgreen")
    screen.draw.filled_circle(punto, 10, "yellow")
    screen.draw.text(f"Secondi: {secondi}", (10, 10))

def on_mouse_down(pos):     # a ogni clic: pos è il punto cliccato
    global punto
    punto = pos

def conta():
    global secondi
    secondi += 1

clock.schedule_interval(conta, 1)    # conta() una volta al secondo
pgzrun.go()` },
`<p><code>on_mouse_down(pos)</code> viene chiamata a ogni clic, o a ogni tocco sul telefono: <code>pos</code> è la coppia <code>(x, y)</code> del punto toccato, e nell'esempio il cerchio ci salta sopra.</p>
<p><code>clock</code> è l'orologio di Pygame Zero. <code>clock.schedule_interval(conta, 1)</code> gli chiede di chiamare <code>conta</code> ogni secondo, per sempre; <code>clock.schedule(conta, 3)</code> una volta sola, dopo 3 secondi. Attento: qui <code>conta</code> va scritta <b>senza parentesi</b>, perché non la chiami tu adesso, la consegni all'orologio, che la chiamerà al momento giusto.</p>`],
    task: `Un bersaglio: il cerchio rosso salta dove clicchi, e il tempo in alto parte da 30 e scende di 1 ogni secondo, fino a fermarsi a 0. Esegui e provalo: quando chiudi la finestra, proverò io a cliccare e ad aspettare.`,
    starter: `import pgzrun

WIDTH = 400
HEIGHT = 300
bersaglio = (200, 150)
tempo = 30

def draw():
    screen.fill("navy")
    screen.draw.filled_circle(bersaglio, 20, "red")
    screen.draw.text(f"Tempo: {tempo}", (10, 10))

`,
    solution: `import pgzrun

WIDTH = 400
HEIGHT = 300
bersaglio = (200, 150)
tempo = 30

def draw():
    screen.fill("navy")
    screen.draw.filled_circle(bersaglio, 20, "red")
    screen.draw.text(f"Tempo: {tempo}", (10, 10))

def on_mouse_down(pos):
    global bersaglio
    bersaglio = pos

def scendi():
    global tempo
    if tempo > 0:
        tempo -= 1

clock.schedule_interval(scendi, 1)
pgzrun.go()`,
    hints: ["Quale funzione chiama Pygame Zero a ogni clic, e cosa le passa? E per far scendere il tempo, chi deve chiamare la tua funzione ogni secondo?",
      "Scrivi def on_mouse_down(pos): che, con global, mette pos nel bersaglio. Poi una funzione senza parametri che, con global, toglie 1 al tempo solo se è più di 0, e consegnala a clock.schedule_interval con 1 secondo, prima di pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "it", CLICK_NEEDS),
    why: (o, c) => pgzWhy(c, "it", CLICK_NEEDS),
    tests: (c) => clickTests(c, "it")
  },
  en: {
    title: "Clicks and time",
    theory: [
`<p>Two things almost every game needs: knowing where you click and letting time pass.</p>`,
{ code: `import pgzrun

WIDTH = 300
HEIGHT = 200
spot = (150, 100)
seconds = 0

def draw():
    screen.fill("darkgreen")
    screen.draw.filled_circle(spot, 10, "yellow")
    screen.draw.text(f"Seconds: {seconds}", (10, 10))

def on_mouse_down(pos):     # at every click: pos is the point clicked
    global spot
    spot = pos

def count():
    global seconds
    seconds += 1

clock.schedule_interval(count, 1)    # count() once a second
pgzrun.go()` },
`<p><code>on_mouse_down(pos)</code> is called at every click, or every tap on a phone: <code>pos</code> is the pair <code>(x, y)</code> of the point touched, and in the example the circle jumps onto it.</p>
<p><code>clock</code> is Pygame Zero's clock. <code>clock.schedule_interval(count, 1)</code> asks it to call <code>count</code> every second, forever; <code>clock.schedule(count, 3)</code> just once, after 3 seconds. Careful: here <code>count</code> is written <b>without brackets</b>, because you don't call it now, you hand it to the clock, which will call it at the right time.</p>`],
    task: `A target: the red circle jumps where you click, and the time at the top starts at 30 and goes down by 1 every second, until it stops at 0. Run it and try it: when you close the window, I'll test it, clicking and waiting.`,
    starter: `import pgzrun

WIDTH = 400
HEIGHT = 300
target = (200, 150)
time_left = 30

def draw():
    screen.fill("navy")
    screen.draw.filled_circle(target, 20, "red")
    screen.draw.text(f"Time: {time_left}", (10, 10))

`,
    solution: `import pgzrun

WIDTH = 400
HEIGHT = 300
target = (200, 150)
time_left = 30

def draw():
    screen.fill("navy")
    screen.draw.filled_circle(target, 20, "red")
    screen.draw.text(f"Time: {time_left}", (10, 10))

def on_mouse_down(pos):
    global target
    target = pos

def tick():
    global time_left
    if time_left > 0:
        time_left -= 1

clock.schedule_interval(tick, 1)
pgzrun.go()`,
    hints: ["Which function does Pygame Zero call at every click, and what does it pass to it? And to make the time go down, who must call your function every second?",
      "Write def on_mouse_down(pos): that, with global, puts pos in the target. Then a function without parameters that, with global, takes 1 away from the time only if it's more than 0, and hand it to clock.schedule_interval with 1 second, before pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "en", CLICK_NEEDS),
    why: (o, c) => pgzWhy(c, "en", CLICK_NEEDS),
    tests: (c) => clickTests(c, "en")
  }
},
{
  id: "ripasso4", kind: "quiz", review: true, teaches: [],
  it: {
    title: "Ripasso: testo e funzioni",
    theory: [`<p>Testo e funzioni, mescolati con cicli e liste. Ricorda: return consegna un valore, print lo mostra soltanto.</p>`],
    task: `Rispondi alle domande una alla volta.`,
    quiz: [
      { q: "Cosa stampa?", code: `parola = "Arcode"
print(parola[1:4].upper())`, options: ["RCO", "rco", "ARC", "RCOD"], correct: 0, explain: "La fetta [1:4] prende gli indici 1, 2 e 3: rco. upper() la fa maiuscola." },
      { q: "Cosa stampa?", code: `def segno(x):
    if x > 0:
        return "più"
    return "meno"

print(segno(3), segno(-1))`, options: ["più meno", "più più", "meno meno", "None None"], correct: 0, explain: "Con 3 il primo return esce con più; con -1 l'if è falso e si arriva a meno." },
      { q: "Il programma stampa None invece del saluto. Tocca la riga da correggere.", code: `def saluta(nome):
    messaggio = "Ciao " + nome

print(saluta("Ada"))`, spot: true, correct: 1,
        explain: "La funzione costruisce il messaggio ma non lo restituisce, quindi la chiamata vale None: la riga 2 deve diventare un return, per esempio return \"Ciao \" + nome." },
      { q: "Cosa stampa?", code: `conta = 0
for c in "mississippi":
    if c == "s":
        conta += 1
print(conta)`, options: ["4", "2", "11", "1"], correct: 0, explain: "Nella parola ci sono quattro s." },
      { q: "Cosa stampa?", code: `numeri = [4, 7, 10]
for i in range(len(numeri)):
    numeri[i] = numeri[i] // 2
print(numeri)`, options: ["[2, 3, 5]", "[2, 3.5, 5]", "[4, 7, 10]", "[2.0, 3.5, 5.0]"], correct: 0, explain: "Ogni elemento viene sostituito dalla sua metà intera: 4 // 2, 7 // 2, 10 // 2." },
      { q: "Cosa stampa?", code: `punti = [4, 9, 2]
print(max(punti) - min(punti), sorted(punti)[0])`, options: ["7 2", "5 4", "7 4", "11 2"], correct: 0, explain: "max dà 9 e min dà 2, quindi 9 - 2 fa 7. sorted(punti) è [2, 4, 9], e il suo primo elemento è 2." },
      { q: "Cosa stampa?", code: `pezzi = "10,20,30".split(",")
print(len(pezzi), pezzi[1] + pezzi[2])`, options: ["3 2030", "3 50", "2 2030", "3 20 30"], correct: 0, explain: "split dà tre pezzi, ['10', '20', '30'], e sono stringhe: il + le attacca una all'altra, e \"20\" + \"30\" fa 2030." },
      { q: "Cosa stampa?", code: `a, b = 3, 8
a, b = b, a + b
print(a, b)`, options: ["8 11", "8 16", "3 8", "11 8"], correct: 0, explain: "A destra dell'uguale si calcola tutto prima di assegnare: b vale 8 e a + b vale 11. Poi a prende 8 e b prende 11." }]
  },
  en: {
    title: "Review: text and functions",
    theory: [`<p>Text and functions, mixed with loops and lists. Remember: return hands a value back, print only shows it.</p>`],
    task: `Answer the questions one at a time.`,
    quiz: [
      { q: "What does it print?", code: `word = "Arcode"
print(word[1:4].upper())`, options: ["RCO", "rco", "ARC", "RCOD"], correct: 0, explain: "The slice [1:4] takes indexes 1, 2 and 3: rco. upper() makes it uppercase." },
      { q: "What does it print?", code: `def sign(x):
    if x > 0:
        return "plus"
    return "minus"

print(sign(3), sign(-1))`, options: ["plus minus", "plus plus", "minus minus", "None None"], correct: 0, explain: "With 3 the first return leaves with plus; with -1 the if is false and we reach minus." },
      { q: "The program prints None instead of the greeting. Tap the line to fix.", code: `def greet(name):
    message = "Hi " + name

print(greet("Ada"))`, spot: true, correct: 1,
        explain: "The function builds the message but doesn't give it back, so the call is worth None: line 2 must become a return, for example return \"Hi \" + name." },
      { q: "What does it print?", code: `count = 0
for c in "mississippi":
    if c == "s":
        count += 1
print(count)`, options: ["4", "2", "11", "1"], correct: 0, explain: "There are four s's in the word." },
      { q: "What does it print?", code: `numbers = [4, 7, 10]
for i in range(len(numbers)):
    numbers[i] = numbers[i] // 2
print(numbers)`, options: ["[2, 3, 5]", "[2, 3.5, 5]", "[4, 7, 10]", "[2.0, 3.5, 5.0]"], correct: 0, explain: "Each item is replaced by its whole half: 4 // 2, 7 // 2, 10 // 2." },
      { q: "What does it print?", code: `scores = [4, 9, 2]
print(max(scores) - min(scores), sorted(scores)[0])`, options: ["7 2", "5 4", "7 4", "11 2"], correct: 0, explain: "max gives 9 and min gives 2, so 9 - 2 is 7. sorted(scores) is [2, 4, 9], and its first item is 2." },
      { q: "What does it print?", code: `pieces = "10,20,30".split(",")
print(len(pieces), pieces[1] + pieces[2])`, options: ["3 2030", "3 50", "2 2030", "3 20 30"], correct: 0, explain: "split gives three pieces, ['10', '20', '30'], and they're strings: + sticks them together, and \"20\" + \"30\" makes 2030." },
      { q: "What does it print?", code: `a, b = 3, 8
a, b = b, a + b
print(a, b)`, options: ["8 11", "8 16", "3 8", "11 8"], correct: 0, explain: "Right of the equals sign everything is worked out before assigning: b is 8 and a + b is 11. Then a takes 8 and b takes 11." }]
  }
},
{
  id: "build4", build: true, part: 5, from: "build4a", teaches: [], sample: ["Ada", "4", "9", "7"],
  it: {
    title: "Costruisci: indovina il numero, parte 5",
    theory: [
`<p>Parte 5: manca l'ultimo pezzo, la <b>partita</b>. Sposta il contatore e il ciclo in una funzione <code>partita(segreto)</code>, che fa giocare una partita e restituisce i tentativi usati, oppure 0 se sono finiti.</p>
<p>Dentro la funzione, al posto del <code>break</code> usa <code>return</code>: <code>return tentativi</code> fa finire subito la funzione, e con lei il ciclo. Se invece il ciclo arriva in fondo senza che il numero sia uscito, dopo il ciclo c'è <code>return 0</code>.</p>
<p>Fuori dalle funzioni restano il nome, il saluto, la chiamata a <code>partita</code> e la riga del risultato, che ora guarda se i tentativi sono più di 0. L'output, ancora una volta, non cambia. Con il gioco diviso così, nelle prossime parti aggiungerai i numeri casuali e i livelli quasi senza toccare il resto.</p>`],
    task: `Sposta la partita nella funzione <code>partita(segreto)</code>, con questo nome, senza cambiare quello che stampa. Proverò anche la funzione da sola e una partita con un altro segreto.`,
    solution: `segreto = 7
max_tentativi = 5

def verdetto(n, segreto):
    if n < 1 or n > 10:
        return "Fuori dal campo: scegli da 1 a 10!"
    elif n == segreto:
        return "Indovinato!"
    elif n < segreto:
        return "Troppo basso!"
    return "Troppo alto!"

def punti_per(tentativi):
    return 10 * (max_tentativi + 1 - tentativi)

def partita(segreto):
    tentativi = 0
    while tentativi < max_tentativi:
        tentativo = int(input("Il tuo numero? "))
        tentativi += 1
        print(verdetto(tentativo, segreto))
        if tentativo == segreto:
            return tentativi
    return 0

nome = input("Come ti chiami? ")
print(f"Ciao {nome}! Ho un numero segreto da 1 a 10.")
tentativi = partita(segreto)
if tentativi > 0:
    print(f"Ce l'hai fatta! Tentativi: {tentativi}, punti: {punti_per(tentativi)}")
else:
    print(f"Tentativi finiti! Il segreto era {segreto}. Punti: 0")`,
    hints: ["Quali righe fanno giocare una partita? Cosa deve consegnare partita a chi la chiama, quando il numero è giusto e quando i tentativi finiscono?",
      "In partita metti il contatore a 0 e il ciclo; dentro, al posto del break, return dei tentativi; dopo il ciclo return 0. Sotto, salva in tentativi quello che restituisce la chiamata a partita e stampa il risultato giusto se è più di 0."],
    check: gameCheck("it", 5, [/def\s+verdetto\s*\(/, /def\s+punti_per\s*\(/, /def\s+partita\s*\(/]), expect: (x) => gameExpect("it", 5, x.inputs),
    tests: (c) => gameTests("it", 5, [["Bob", "7"], ["Bob", "1", "2", "3", "4", "5"], ["Bob", "10", "0", "9", "2", "7"]])(c).concat([
      tcase(c + `\nprint(partita(4))`, (o) => lastLines(o, 3) === "Troppo basso!\nIndovinato!\n2",
        "partita(4), con le risposte 1 e 4, doveva restituire 2", { inputs: ["Gio", "7", "1", "4"] }),
      tcase(c + `\nprint(partita(9))`, (o) => lastLines(o, 1) === "0",
        "partita(9), con cinque risposte sbagliate, doveva restituire 0", { inputs: ["Gio", "7", "1", "2", "3", "4", "5"] }),
      tcase(swapRe(c, /segreto\s*=\s*7\b/, "segreto = 3"), (o) => o === runGame("it", 5, ["Fede", "5", "3"], () => 3).lines.join("\n"),
        "con segreto = 3 e le risposte 5 e 3 doveva finire con Ce l'hai fatta! Tentativi: 2, punti: 40", { inputs: ["Fede", "5", "3"] })])
  },
  en: {
    title: "Build: guess the number, part 5",
    theory: [
`<p>Part 5: the last piece is missing, the <b>game</b> itself. Move the counter and the loop into a function <code>play(secret)</code>, which plays one game and gives back the attempts used, or 0 if they ran out.</p>
<p>Inside the function, instead of <code>break</code> use <code>return</code>: <code>return attempts</code> ends the function straight away, and the loop with it. If instead the loop reaches the end without the number coming up, after the loop there's <code>return 0</code>.</p>
<p>Outside the functions you keep the name, the hello, the call to <code>play</code> and the result line, which now checks whether the attempts are more than 0. The output, once again, doesn't change. With the game split like this, in the next parts you'll add random numbers and levels almost without touching the rest.</p>`],
    task: `Move the game into the function <code>play(secret)</code>, with this name, without changing what it prints. I'll also try the function on its own and a game with another secret.`,
    solution: `secret = 7
max_attempts = 5

def verdict(n, secret):
    if n < 1 or n > 10:
        return "Out of range: pick from 1 to 10!"
    elif n == secret:
        return "You got it!"
    elif n < secret:
        return "Too low!"
    return "Too high!"

def points_for(attempts):
    return 10 * (max_attempts + 1 - attempts)

def play(secret):
    attempts = 0
    while attempts < max_attempts:
        guess = int(input("Your number? "))
        attempts += 1
        print(verdict(guess, secret))
        if guess == secret:
            return attempts
    return 0

name = input("What's your name? ")
print(f"Hi {name}! I have a secret number from 1 to 10.")
attempts = play(secret)
if attempts > 0:
    print(f"You made it! Attempts: {attempts}, points: {points_for(attempts)}")
else:
    print(f"Out of attempts! The secret was {secret}. Points: 0")`,
    hints: ["Which lines play one game? What must play hand back to whoever calls it, when the number is right and when the attempts run out?",
      "In play put the counter at 0 and the loop; inside, instead of break, return the attempts; after the loop return 0. Below, store in attempts what the call to play gives back and print the right result if it's more than 0."],
    check: gameCheck("en", 5, [/def\s+verdict\s*\(/, /def\s+points_for\s*\(/, /def\s+play\s*\(/]), expect: (x) => gameExpect("en", 5, x.inputs),
    tests: (c) => gameTests("en", 5, [["Bob", "7"], ["Bob", "1", "2", "3", "4", "5"], ["Bob", "10", "0", "9", "2", "7"]])(c).concat([
      tcase(c + `\nprint(play(4))`, (o) => lastLines(o, 3) === "Too low!\nYou got it!\n2",
        "play(4), with the answers 1 and 4, had to give back 2", { inputs: ["Gio", "7", "1", "4"] }),
      tcase(c + `\nprint(play(9))`, (o) => lastLines(o, 1) === "0",
        "play(9), with five wrong answers, had to give back 0", { inputs: ["Gio", "7", "1", "2", "3", "4", "5"] }),
      tcase(swapRe(c, /secret\s*=\s*7\b/, "secret = 3"), (o) => o === runGame("en", 5, ["Fede", "5", "3"], () => 3).lines.join("\n"),
        "with secret = 3 and the answers 5 and 3 it had to end with You made it! Attempts: 2, points: 40", { inputs: ["Fede", "5", "3"] })])
  }
},
{
  id: "boss4", boss: true, teaches: [],
  it: {
    title: "Le funzioni distratte",
    theory: [`<p>Due funzioni, due bug. Una lavora ma non consegna il risultato, l'altra prende la lettera sbagliata.</p>`],
    task: `Correggi il programma: deve stampare <code>Ciao, Ada!</code> e poi le iniziali <code>AL</code>. Proverò anche le funzioni con altri nomi.`,
    starter: `def saluta(nome):\n    messaggio = "Ciao, " + nome + "!"\n\ndef iniziali(nome, cognome):\n    return nome[1] + cognome[1]\n\nprint(saluta("Ada"))\nprint(iniziali("Ada", "Lovelace"))\n`,
    solution: `def saluta(nome):
    messaggio = "Ciao, " + nome + "!"
    return messaggio

def iniziali(nome, cognome):
    return nome[0] + cognome[0]

print(saluta("Ada"))
print(iniziali("Ada", "Lovelace"))`,
    hints: ["Cosa restituisce una funzione che non ha return? È quello che vedi nel terminale?",
      "E da quale numero si comincia a contare le lettere di una stringa?"],
    check: (o) => o === "Ciao, Ada!\nAL",
    tests: (c) => [tcase(c + '\nprint(saluta("Bob"))\nprint(iniziali("Grace", "Hopper"))', (o) => lastLines(o, 2) === "Ciao, Bob!\nGH", 'saluta("Bob") doveva dare Ciao, Bob! e iniziali("Grace", "Hopper") GH')],
    expect: "Ciao, Ada!\nAL"
  },
  en: {
    title: "The absent-minded functions",
    theory: [`<p>Two functions, two bugs. One does the work but doesn't hand over the result, the other takes the wrong letter.</p>`],
    task: `Fix the program: it must print <code>Hi, Ada!</code> and then the initials <code>AL</code>. I'll also try the functions with other names.`,
    starter: `def greet(name):\n    message = "Hi, " + name + "!"\n\ndef initials(name, surname):\n    return name[1] + surname[1]\n\nprint(greet("Ada"))\nprint(initials("Ada", "Lovelace"))\n`,
    solution: `def greet(name):
    message = "Hi, " + name + "!"
    return message

def initials(name, surname):
    return name[0] + surname[0]

print(greet("Ada"))
print(initials("Ada", "Lovelace"))`,
    hints: ["What does a function without a return give back? Is that what you see in the terminal?",
      "And from which number do you start counting a string's letters?"],
    check: (o) => o === "Hi, Ada!\nAL",
    tests: (c) => [tcase(c + '\nprint(greet("Bob"))\nprint(initials("Grace", "Hopper"))', (o) => lastLines(o, 2) === "Hi, Bob!\nGH", 'greet("Bob") had to give Hi, Bob! and initials("Grace", "Hopper") GH')],
    expect: "Hi, Ada!\nAL"
  }
}
];
