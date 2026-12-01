
/* ---------- 05_strumenti: dictionaries, missing keys, counting, try/except, modules, comprehensions ---------- */
/* "try": one answer, the year of birth; "retry": ask again until the number of tickets is right */
const yearIn = (lang, ins) => {
  const it = lang === "it", s = (ins || [])[0];
  if (s === undefined || ins.length !== 1) return null;
  const first = isIntText(s) ? (it ? `Nel 2040 avrai ${2040 - toInt(s)} anni` : `In 2040 you'll be ${2040 - toInt(s)}`) : (it ? "Scrivi l'anno in cifre" : "Write the year in digits");
  return first + "\n" + (it ? "Grazie!" : "Thanks!");
};
const tickets = (lang, ins) => {
  const it = lang === "it", out = [];
  for (let k = 0; k < (ins || []).length; k++) {
    const s = ins[k];
    if (!isIntText(s)) { out.push(it ? "Non è un numero, riprova." : "Not a number, try again."); continue; }
    const n = toInt(s);
    if (n >= 1 && n <= 10) { out.push(it ? `Totale: ${n * 5} euro` : `Total: ${n * 5} euros`); return k === ins.length - 1 ? out.join("\n") : null; }
    out.push(it ? "Da 1 a 10, riprova." : "From 1 to 10, try again.");
  }
  return null;
};
const diceWhy = (lang) => (o) => {
  const it = lang === "it", r = o.split("\n");
  if (r.length !== 2) return it ? "Devono uscire esattamente 2 righe: i dadi e chi gioca." : "Exactly 2 lines must come out: the dice and who plays.";
  const m = r[0].match(it ? /^Dadi: ([1-6]) e ([1-6]), totale (\d+)$/ : /^Dice: ([1-6]) and ([1-6]), total (\d+)$/);
  if (!m) return it ? "La prima riga deve essere come Dadi: 3 e 5, totale 8, con due numeri da 1 a 6." : "The first line must be like Dice: 3 and 5, total 8, with two numbers from 1 to 6.";
  if (+m[1] + +m[2] !== +m[3]) return it ? "Il totale non è la somma dei due dadi." : "The total isn't the sum of the two dice.";
  if (!(it ? /^Tocca a (Ada|Bob|Cleo)$/ : /^(Ada|Bob|Cleo)'s turn$/).test(r[1])) return it ? "La seconda riga deve essere Tocca a seguito da uno dei tre nomi." : "The second line must be one of the three names followed by 's turn.";
  return null;
};
/* raise and finally: what the program needs besides the right output */
const raiseWhy = (c, lang) => {
  const it = lang === "it";
  if (!/\braise\s+ValueError\s*\(/.test(c)) return it ? "La funzione deve far nascere l'errore con raise ValueError(...), con il messaggio tra parentesi." : "The function has to raise the error with raise ValueError(...), with the message in brackets.";
  if (!/^[ \t]*finally\s*:/m.test(c)) return it ? "Fine va stampato in un blocco finally, dopo l'except: così esce sempre." : "End has to be printed in a finally block, after the except: that way it always comes out.";
  return null;
};
const C05 = [
{
  id: "dict", teaches: ["dict"],
  it: {
    title: "Dizionari",
    theory: [
`<p>Un <b>dizionario</b> collega delle <b>chiavi</b> a dei <b>valori</b>, come una rubrica collega i nomi ai numeri. Si scrive tra graffe, con coppie <code>chiave: valore</code> separate da virgole.</p>`,
{ code: `auto = {"marca": "Fiat", "anno": 2019}
print(auto["marca"])        # Fiat
auto["anno"] = 2021         # cambia un valore
auto["colore"] = "rosso"    # aggiunge una chiave nuova
print(len(auto))            # 3 coppie
print(auto)` },
`<p>Dentro una f-string, per leggere una chiave usa le virgolette dell'altro tipo, <code>f"{auto['marca']}"</code>, perché quelle doppie chiudono già la stringa.</p>`],
    task: `Il personaggio prende un colpo da 30 punti (togli 30 alla <code>vita</code>), sale di un <code>livello</code> e trova un'arma: aggiungi la chiave <code>arma</code> con il valore <code>spada</code>. Poi stampa <code>Kai ha 70 punti vita</code> leggendo i dati dal dizionario, e il numero di chiavi: <code>4</code>. Alla fine controllerò anche cosa c'è nel dizionario.`,
    starter: `eroe = {"nome": "Kai", "vita": 100, "livello": 3}\n\n`,
    solution: `eroe = {"nome": "Kai", "vita": 100, "livello": 3}

eroe["vita"] -= 30
eroe["livello"] += 1
eroe["arma"] = "spada"
print(f"{eroe['nome']} ha {eroe['vita']} punti vita")
print(len(eroe))`,
    hints: ["Quali due valori cambiano e quale chiave è nuova? Come si legge un valore da un dizionario?",
      "Togli 30 alla chiave della vita, aggiungi 1 a quella del livello e assegna la spada alla chiave nuova. Nel print leggi nome e vita con le parentesi quadre, poi stampa len() del dizionario."],
    check: (o, c) => o === "Kai ha 70 punti vita\n4" && /\[\s*["']arma["']\s*\]\s*=/.test(c),
    tests: (c) => [tcase(c + '\nprint(eroe["livello"], eroe["arma"])', (o) => o.split("\n").pop() === "4 spada", 'alla fine eroe["livello"] doveva valere 4 ed eroe["arma"] spada')],
    expect: "Kai ha 70 punti vita\n4"
  },
  en: {
    title: "Dictionaries",
    theory: [
`<p>A <b>dictionary</b> links <b>keys</b> to <b>values</b>, like a phone book links names to numbers. It's written between braces, with <code>key: value</code> pairs separated by commas.</p>`,
{ code: `car = {"make": "Fiat", "year": 2019}
print(car["make"])          # Fiat
car["year"] = 2021          # changes a value
car["colour"] = "red"       # adds a new key
print(len(car))             # 3 pairs
print(car)` },
`<p>Inside an f-string, to read a key use the other kind of quotes, <code>f"{car['make']}"</code>, because the double ones already close the string.</p>`],
    task: `The character takes a 30-point hit (take 30 off <code>life</code>), goes up a <code>level</code> and finds a weapon: add the key <code>weapon</code> with the value <code>sword</code>. Then print <code>Kai has 70 life points</code> reading the data from the dictionary, and the number of keys: <code>4</code>. At the end I'll also check what's in the dictionary.`,
    starter: `hero = {"name": "Kai", "life": 100, "level": 3}\n\n`,
    solution: `hero = {"name": "Kai", "life": 100, "level": 3}

hero["life"] -= 30
hero["level"] += 1
hero["weapon"] = "sword"
print(f"{hero['name']} has {hero['life']} life points")
print(len(hero))`,
    hints: ["Which two values change and which key is new? How do you read a value from a dictionary?",
      "Take 30 off the life key, add 1 to the level one and assign the sword to the new key. In the print read name and life with square brackets, then print len() of the dictionary."],
    check: (o, c) => o === "Kai has 70 life points\n4" && /\[\s*["']weapon["']\s*\]\s*=/.test(c),
    tests: (c) => [tcase(c + '\nprint(hero["level"], hero["weapon"])', (o) => o.split("\n").pop() === "4 sword", 'at the end hero["level"] had to be 4 and hero["weapon"] sword')],
    expect: "Kai has 70 life points\n4"
  }
},
{
  id: "dictget", teaches: ["m:get", "KeyError"],
  it: {
    title: "Chiavi che mancano",
    theory: [
`<p>Se chiedi una chiave che non c'è, Python si ferma con un <code>KeyError</code>. Due modi per evitarlo: controllare prima con <code>in</code>, oppure usare <code>.get(chiave, predefinito)</code>, che restituisce il valore predefinito quando la chiave manca.</p>`,
{ code: `rubrica = {"Ada": "333 111", "Bob": "333 222"}
print("Ada" in rubrica)                     # True
print(rubrica.get("Cleo", "sconosciuto"))   # sconosciuto
# print(rubrica["Cleo"])  ->  KeyError: 'Cleo'` }],
    task: `Il cliente chiede tre prodotti. Per ognuno stampa il prezzo, oppure che non è disponibile, così: <code>pane: 1.5</code>, <code>uova: non disponibile</code>, <code>latte: 1.2</code>. Usa un ciclo sulla lista <code>richiesta</code>. Proverò anche con un'altra lista di richieste.`,
    starter: `listino = {"pane": 1.5, "latte": 1.2, "mele": 2.0}\nrichiesta = ["pane", "uova", "latte"]\n\n`,
    solution: `listino = {"pane": 1.5, "latte": 1.2, "mele": 2.0}
richiesta = ["pane", "uova", "latte"]

for prodotto in richiesta:
    prezzo = listino.get(prodotto, "non disponibile")
    print(f"{prodotto}: {prezzo}")`,
    hints: ["Cosa succederebbe chiedendo direttamente il prezzo delle uova? Quale dei due modi della spiegazione evita il problema?",
      "Un for sulla lista richiesta; per ogni prodotto prendi il prezzo con get, dando \"non disponibile\" come valore predefinito, e stampalo con una f-string. Va bene anche un if con in."],
    check: (o, c) => o === "pane: 1.5\nuova: non disponibile\nlatte: 1.2" && /\bfor\b/.test(c) && (/\.get\s*\(/.test(c) || /\bin\s+listino\b/.test(c)),
    tests: (c) => tlist(tcase(swapRe(c, /richiesta\s*=\s*\[[^\]]*\]/, 'richiesta = ["mele", "caffè"]'), (o) => o === "mele: 2.0\ncaffè: non disponibile", 'con richiesta = ["mele", "caffè"] doveva stampare mele: 2.0 e caffè: non disponibile')),
    expect: "pane: 1.5\nuova: non disponibile\nlatte: 1.2"
  },
  en: {
    title: "Missing keys",
    theory: [
`<p>If you ask for a key that isn't there, Python stops with a <code>KeyError</code>. Two ways to avoid it: check first with <code>in</code>, or use <code>.get(key, default)</code>, which gives back the default value when the key is missing.</p>`,
{ code: `phonebook = {"Ada": "333 111", "Bob": "333 222"}
print("Ada" in phonebook)                 # True
print(phonebook.get("Cleo", "unknown"))   # unknown
# print(phonebook["Cleo"])  ->  KeyError: 'Cleo'` }],
    task: `The customer asks for three products. For each one print the price, or that it's not available, like this: <code>bread: 1.5</code>, <code>eggs: not available</code>, <code>milk: 1.2</code>. Use a loop over the list <code>order</code>. I'll also try another list of requests.`,
    starter: `prices = {"bread": 1.5, "milk": 1.2, "apples": 2.0}\norder = ["bread", "eggs", "milk"]\n\n`,
    solution: `prices = {"bread": 1.5, "milk": 1.2, "apples": 2.0}
order = ["bread", "eggs", "milk"]

for product in order:
    price = prices.get(product, "not available")
    print(f"{product}: {price}")`,
    hints: ["What would happen if you asked directly for the price of eggs? Which of the two ways in the explanation avoids the problem?",
      "A for over the order list; for each product take the price with get, giving \"not available\" as the default value, and print it with an f-string. An if with in works too."],
    check: (o, c) => o === "bread: 1.5\neggs: not available\nmilk: 1.2" && /\bfor\b/.test(c) && (/\.get\s*\(/.test(c) || /\bin\s+prices\b/.test(c)),
    tests: (c) => tlist(tcase(swapRe(c, /order\s*=\s*\[[^\]]*\]/, 'order = ["apples", "coffee"]'), (o) => o === "apples: 2.0\ncoffee: not available", 'with order = ["apples", "coffee"] it had to print apples: 2.0 and coffee: not available')),
    expect: "bread: 1.5\neggs: not available\nmilk: 1.2"
  }
},
{
  id: "dictloop", teaches: ["m:items"],
  it: {
    title: "Scorrere e contare con un dizionario",
    theory: [
`<p>Con <code>.items()</code> scorri un dizionario prendendo insieme chiave e valore: <code>for chiave, valore in d.items():</code>.</p>`,
{ code: `colori = ["rosso", "blu", "rosso", "verde", "rosso"]
conteggio = {}
for c in colori:
    conteggio[c] = conteggio.get(c, 0) + 1

for colore, quanti in conteggio.items():
    print(colore, quanti)` },
`<p>È lo schema per <b>contare</b>: per ogni elemento prendi il conteggio attuale (0 se non c'è ancora) e aggiungi 1.</p>
<p>E per trovare il più votato? Lo schema del <b>migliore finora</b>, come nei cicli sulle liste. Questa volta però ti servono due variabili che cambiano insieme: il numero di voti più alto visto finora e il nome di chi li ha.</p>`],
    task: `Conta i voti dell'elezione del rappresentante di classe e stampa, nell'ordine in cui compaiono i candidati, <code>Ada: 3</code>, <code>Bob: 2</code> e <code>Cleo: 1</code>. Poi stampa <code>Vince Ada</code>, trovando chi ha più voti con un ciclo. Proverò anche con altri voti.`,
    starter: `voti = ["Ada", "Bob", "Ada", "Cleo", "Ada", "Bob"]\n\n`,
    solution: `voti = ["Ada", "Bob", "Ada", "Cleo", "Ada", "Bob"]

conteggio = {}
for nome in voti:
    conteggio[nome] = conteggio.get(nome, 0) + 1

vincitore = ""
massimo = 0
for nome, n in conteggio.items():
    print(f"{nome}: {n}")
    if n > massimo:
        massimo = n
        vincitore = nome
print(f"Vince {vincitore}")`,
    hints: ["Come conti un nome che non hai ancora visto? E per trovare il vincitore, cosa devi ricordarti mentre scorri il dizionario?",
      "Primo ciclo: per ogni nome il suo conteggio diventa quello attuale (0 se manca, con get) più 1. Secondo ciclo con .items(): stampa ogni riga e, se i voti superano il massimo visto finora, aggiorna il massimo e il vincitore."],
    check: (o, c) => o === "Ada: 3\nBob: 2\nCleo: 1\nVince Ada" && /\.items\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /voti\s*=\s*\[[^\]]*\]/, 'voti = ["Zoe", "Max", "Max"]'), (o) => o === "Zoe: 1\nMax: 2\nVince Max", 'con voti = ["Zoe", "Max", "Max"] doveva vincere Max')),
    expect: "Ada: 3\nBob: 2\nCleo: 1\nVince Ada"
  },
  en: {
    title: "Looping and counting with a dictionary",
    theory: [
`<p>With <code>.items()</code> you go through a dictionary taking key and value together: <code>for key, value in d.items():</code>.</p>`,
{ code: `colours = ["red", "blue", "red", "green", "red"]
counts = {}
for c in colours:
    counts[c] = counts.get(c, 0) + 1

for colour, how_many in counts.items():
    print(colour, how_many)` },
`<p>It's the pattern for <b>counting</b>: for each item take the current count (0 if it isn't there yet) and add 1.</p>
<p>And to find who got the most? The <b>best so far</b> pattern, as in the loops over lists. This time, though, you need two variables that change together: the highest number of votes seen so far and the name of whoever has them.</p>`],
    task: `Count the votes in the class representative election and print, in the order the candidates appear, <code>Ada: 3</code>, <code>Bob: 2</code> and <code>Cleo: 1</code>. Then print <code>Ada wins</code>, finding who has most votes with a loop. I'll also try other votes.`,
    starter: `votes = ["Ada", "Bob", "Ada", "Cleo", "Ada", "Bob"]\n\n`,
    solution: `votes = ["Ada", "Bob", "Ada", "Cleo", "Ada", "Bob"]

counts = {}
for name in votes:
    counts[name] = counts.get(name, 0) + 1

winner = ""
best = 0
for name, n in counts.items():
    print(f"{name}: {n}")
    if n > best:
        best = n
        winner = name
print(f"{winner} wins")`,
    hints: ["How do you count a name you haven't seen yet? And to find the winner, what must you remember while going through the dictionary?",
      "First loop: for each name its count becomes the current one (0 if missing, with get) plus 1. Second loop with .items(): print each line and, if the votes beat the best so far, update the best and the winner."],
    check: (o, c) => o === "Ada: 3\nBob: 2\nCleo: 1\nAda wins" && /\.items\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /votes\s*=\s*\[[^\]]*\]/, 'votes = ["Zoe", "Max", "Max"]'), (o) => o === "Zoe: 1\nMax: 2\nMax wins", 'with votes = ["Zoe", "Max", "Max"] Max had to win')),
    expect: "Ada: 3\nBob: 2\nCleo: 1\nAda wins"
  }
},
{
  id: "dictkeys", teaches: ["m:keys", "m:values"],
  it: {
    title: "Solo le chiavi o solo i valori",
    theory: [
`<p>A volte di un dizionario ti servono solo le chiavi, o solo i valori: <code>d.keys()</code> dà tutte le chiavi e <code>d.values()</code> tutti i valori, nell'ordine in cui sono entrati nel dizionario. Si scorrono con <code>for</code> e si passano alle funzioni che conosci, come <code>sum</code>, <code>max</code> e <code>sorted</code>, proprio come una lista.</p>`,
{ code: `voti = {"Ada": 8, "Bob": 6, "Cleo": 9}
print(sorted(voti.keys()))   # ['Ada', 'Bob', 'Cleo']: i nomi in ordine
print(sum(voti.values()))    # 23: i voti sommati
for v in voti.values():
    print(v)` },
`<p>Un <code>for</code> scritto direttamente sul dizionario, <code>for nome in voti:</code>, scorre le chiavi: <code>keys()</code> rende solo più chiaro cosa stai scorrendo. E quando ti servono chiave e valore insieme, c'è <code>items()</code>.</p>`],
    task: `Ecco le monete di ogni giocatore. Stampa i nomi in ordine alfabetico, uno per riga; poi <code>Totale: 60</code>, le monete di tutti insieme, e <code>Massimo: 25</code>, le monete di chi ne ha di più. Proverò anche con altri giocatori.`,
    starter: `monete = {"Ugo": 15, "Ada": 25, "Eva": 20}\n\n`,
    solution: `monete = {"Ugo": 15, "Ada": 25, "Eva": 20}

for nome in sorted(monete.keys()):
    print(nome)
print("Totale:", sum(monete.values()))
print("Massimo:", max(monete.values()))`,
    hints: ["Quale metodo dà i nomi e quale le monete? Con quali funzioni già pronte li metti in ordine, li sommi e trovi il più grande?",
      "Un for sui nomi messi in ordine da sorted, che ne stampa uno per riga. Poi stampa Totale: con sum dei valori e Massimo: con max dei valori."],
    check: (o, c) => o === "Ada\nEva\nUgo\nTotale: 60\nMassimo: 25" && /\.keys\s*\(/.test(c) && /\.values\s*\(/.test(c),
    why: (o) => (o === "Ada\nEva\nUgo\nTotale: 60\nMassimo: 25" ? "L'output è giusto, ma qui l'esercizio è usare keys() per i nomi e values() per le monete." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /monete\s*=\s*\{[^}]*\}/, 'monete = {"Zoe": 5, "Bob": 40}'), (o) => o === "Bob\nZoe\nTotale: 45\nMassimo: 40", 'con monete = {"Zoe": 5, "Bob": 40} doveva stampare Bob, Zoe, Totale: 45 e Massimo: 40'),
      tcase(swapRe(c, /monete\s*=\s*\{[^}]*\}/, 'monete = {"Max": 7}'), (o) => o === "Max\nTotale: 7\nMassimo: 7", 'con un giocatore solo, monete = {"Max": 7}, doveva stampare Max, Totale: 7 e Massimo: 7')),
    expect: "Ada\nEva\nUgo\nTotale: 60\nMassimo: 25"
  },
  en: {
    title: "Only the keys or only the values",
    theory: [
`<p>Sometimes you only need a dictionary's keys, or only its values: <code>d.keys()</code> gives all the keys and <code>d.values()</code> all the values, in the order they went into the dictionary. You go through them with <code>for</code> and pass them to the functions you know, like <code>sum</code>, <code>max</code> and <code>sorted</code>, just like a list.</p>`,
{ code: `grades = {"Ada": 8, "Bob": 6, "Cleo": 9}
print(sorted(grades.keys()))   # ['Ada', 'Bob', 'Cleo']: the names in order
print(sum(grades.values()))    # 23: the grades added up
for g in grades.values():
    print(g)` },
`<p>A <code>for</code> written straight on the dictionary, <code>for name in grades:</code>, goes through the keys: <code>keys()</code> just makes it clearer what you're going through. And when you need key and value together, there's <code>items()</code>.</p>`],
    task: `Here are each player's coins. Print the names in alphabetical order, one per line; then <code>Total: 60</code>, everyone's coins together, and <code>Highest: 25</code>, the coins of whoever has most. I'll also try other players.`,
    starter: `coins = {"Ugo": 15, "Ada": 25, "Eva": 20}\n\n`,
    solution: `coins = {"Ugo": 15, "Ada": 25, "Eva": 20}

for name in sorted(coins.keys()):
    print(name)
print("Total:", sum(coins.values()))
print("Highest:", max(coins.values()))`,
    hints: ["Which method gives the names and which the coins? Which ready-made functions put them in order, add them up and find the biggest?",
      "A for over the names put in order by sorted, printing one per line. Then print Total: with sum of the values and Highest: with max of the values."],
    check: (o, c) => o === "Ada\nEva\nUgo\nTotal: 60\nHighest: 25" && /\.keys\s*\(/.test(c) && /\.values\s*\(/.test(c),
    why: (o) => (o === "Ada\nEva\nUgo\nTotal: 60\nHighest: 25" ? "The output is right, but the exercise here is using keys() for the names and values() for the coins." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /coins\s*=\s*\{[^}]*\}/, 'coins = {"Zoe": 5, "Bob": 40}'), (o) => o === "Bob\nZoe\nTotal: 45\nHighest: 40", 'with coins = {"Zoe": 5, "Bob": 40} it had to print Bob, Zoe, Total: 45 and Highest: 40'),
      tcase(swapRe(c, /coins\s*=\s*\{[^}]*\}/, 'coins = {"Max": 7}'), (o) => o === "Max\nTotal: 7\nHighest: 7", 'with a single player, coins = {"Max": 7}, it had to print Max, Total: 7 and Highest: 7')),
    expect: "Ada\nEva\nUgo\nTotal: 60\nHighest: 25"
  }
},
{
  id: "dictq", kind: "quiz", teaches: [],
  it: {
    title: "Prevedi: dentro un dizionario",
    theory: [
`<p>Per prevedere un programma con un dizionario, tieni a mente le coppie chiave e valore e come cambiano riga dopo riga: un'assegnazione a una chiave che c'è la cambia, a una che non c'è la aggiunge.</p>`,
{ code: `scorte = {"mele": 4}
scorte["mele"] -= 1          # cambia: 3
scorte["pere"] = 6           # aggiunge
print(scorte)` }],
    task: `Prevedi cosa stampa ogni programma.`,
    quiz: [
      { code: `d = {"a": 1, "b": 2}
d["a"] += 10
print(d["a"], len(d))`, options: ["11 2", "11 3", "1 2", "10 2"], correct: 0, explain: "La chiave a esiste già: diventa 11. Le coppie restano due." },
      { code: `d = {}
for c in "aba":
    d[c] = d.get(c, 0) + 1
print(d)`, options: ["{'a': 2, 'b': 1}", "{'a': 1, 'b': 1}", "{'a': 2}", "{'aba': 1}"], correct: 0, explain: "È lo schema per contare: la a compare due volte, la b una." },
      { code: `prezzi = {"pane": 2}
print(prezzi.get("latte", 0) + prezzi.get("pane", 0))`, options: ["2", "0", "None", "KeyError"], correct: 0, explain: "Il latte non c'è e get dà 0; il pane vale 2: la somma fa 2." },
      { code: `d = {"x": 1}
if "y" in d:
    print("c'è")
else:
    print("manca")`, options: ["manca", "c'è", "1", "KeyError"], correct: 0, explain: "in controlla le chiavi: y non è tra le chiavi di d." }]
  },
  en: {
    title: "Predict: inside a dictionary",
    theory: [
`<p>To predict a program with a dictionary, keep the key and value pairs in mind and how they change line after line: assigning to a key that exists changes it, assigning to one that doesn't adds it.</p>`,
{ code: `stock = {"apples": 4}
stock["apples"] -= 1          # changes: 3
stock["pears"] = 6            # adds
print(stock)` }],
    task: `Predict what each program prints.`,
    quiz: [
      { code: `d = {"a": 1, "b": 2}
d["a"] += 10
print(d["a"], len(d))`, options: ["11 2", "11 3", "1 2", "10 2"], correct: 0, explain: "Key a already exists: it becomes 11. There are still two pairs." },
      { code: `d = {}
for c in "aba":
    d[c] = d.get(c, 0) + 1
print(d)`, options: ["{'a': 2, 'b': 1}", "{'a': 1, 'b': 1}", "{'a': 2}", "{'aba': 1}"], correct: 0, explain: "It's the counting pattern: a appears twice, b once." },
      { code: `prices = {"bread": 2}
print(prices.get("milk", 0) + prices.get("bread", 0))`, options: ["2", "0", "None", "KeyError"], correct: 0, explain: "Milk isn't there and get gives 0; bread is 2: the sum is 2." },
      { code: `d = {"x": 1}
if "y" in d:
    print("there")
else:
    print("missing")`, options: ["missing", "there", "1", "KeyError"], correct: 0, explain: "in checks the keys: y isn't one of d's keys." }]
  }
},
{
  id: "try", teaches: ["try", "except", "ValueError"], sample: ["2010"],
  it: {
    title: "Gestire gli errori",
    theory: [
`<p>Con <code>try</code> ed <code>except</code> puoi intercettare un errore e decidere tu cosa fare, invece di lasciare che il programma si fermi. Nel blocco <code>try</code> metti le righe che potrebbero fallire; nel blocco <code>except</code> cosa fare se falliscono.</p>`,
{ code: `try:
    n = int("ciao")
    print("Questa riga viene saltata")
except ValueError:
    print("Quello non è un numero")
print("Il programma continua")` },
`<p>Quando una riga del <code>try</code> fallisce, Python salta subito all'<code>except</code>: le righe del <code>try</code> sotto di lei non vengono eseguite. Poi il programma continua dopo l'<code>except</code>. Qui escono <code>Quello non è un numero</code> e <code>Il programma continua</code>.</p>
<p>Dopo <code>except</code> scrivi il nome dell'errore da intercettare, lo stesso che leggi nell'ultima riga del messaggio: <code>ValueError</code> quando un testo non diventa un numero, <code>ZeroDivisionError</code> quando dividi per zero, e così via. È utilissimo con <code>input()</code>: se l'utente scrive lettere invece di un numero, <code>int()</code> dà un <code>ValueError</code>, e tu puoi rispondere con un messaggio invece di fermarti.</p>`],
    task: `Chiedi all'utente in che anno è nato e stampa <code>Nel 2040 avrai 30 anni</code> (con il conto giusto). Se invece di un numero scrive qualcos'altro, il programma non deve fermarsi con un errore: stampa <code>Scrivi l'anno in cifre</code>. In tutti e due i casi, alla fine stampa <code>Grazie!</code>. Proverò con più risposte.`,
    starter: `# Chiedi l'anno di nascita\n\n`,
    solution: `try:
    anno = int(input("In che anno sei nato? "))
    print(f"Nel 2040 avrai {2040 - anno} anni")
except ValueError:
    print("Scrivi l'anno in cifre")
print("Grazie!")`,
    hints: ["Quale riga può fallire? E la riga che usa l'anno, dove deve stare, visto che se la conversione fallisce l'anno non c'è?",
      "Nel try metti la conversione dell'input in numero e, subito sotto, il print con il conto; nell'except ValueError il messaggio. Il Grazie! va dopo, senza rientro, così compare sempre."],
    check: (o, c, x) => /\btry\b/.test(c) && /except\s+ValueError/.test(c) && o === yearIn("it", x.inputs),
    expect: (x) => yearIn("it", x.inputs),
    tests: (c) => [["2000"], ["duemila"], ["2040"]].map((ins) => tcase(c, (o) => o === yearIn("it", ins), `rispondendo ${ins[0]} doveva stampare ${yearIn("it", ins).replace("\n", " e poi ")}`, { inputs: ins }))
  },
  en: {
    title: "Handling errors",
    sample: ["2010"],
    theory: [
`<p>With <code>try</code> and <code>except</code> you can catch an error and decide what to do yourself, instead of letting the program stop. In the <code>try</code> block go the lines that might fail; in the <code>except</code> block, what to do if they fail.</p>`,
{ code: `try:
    n = int("hello")
    print("This line gets skipped")
except ValueError:
    print("That's not a number")
print("The program carries on")` },
`<p>When a line in the <code>try</code> fails, Python jumps straight to the <code>except</code>: the lines of the <code>try</code> below it don't run. Then the program carries on after the <code>except</code>. Here the output is <code>That's not a number</code> and <code>The program carries on</code>.</p>
<p>After <code>except</code> you write the name of the error to catch, the same one you read on the last line of the message: <code>ValueError</code> when some text doesn't become a number, <code>ZeroDivisionError</code> when you divide by zero, and so on. It's really useful with <code>input()</code>: if the user types letters instead of a number, <code>int()</code> gives a <code>ValueError</code>, and you can answer with a message instead of stopping.</p>`],
    task: `Ask the user what year they were born and print <code>In 2040 you'll be 30</code> (with the right sum). If they type something other than a number, the program must not stop with an error: print <code>Write the year in digits</code>. Either way, at the end print <code>Thanks!</code>. I'll try several answers.`,
    starter: `# Ask for the year of birth\n\n`,
    solution: `try:
    year = int(input("What year were you born? "))
    print(f"In 2040 you'll be {2040 - year}")
except ValueError:
    print("Write the year in digits")
print("Thanks!")`,
    hints: ["Which line can fail? And the line that uses the year, where should it go, given that if the conversion fails there's no year?",
      "In the try put the conversion of the input to a number and, right below, the print with the sum; in the except ValueError the message. The Thanks! goes after, without indentation, so it always shows."],
    check: (o, c, x) => /\btry\b/.test(c) && /except\s+ValueError/.test(c) && o === yearIn("en", x.inputs),
    expect: (x) => yearIn("en", x.inputs),
    tests: (c) => [["2000"], ["two thousand"], ["2040"]].map((ins) => tcase(c, (o) => o === yearIn("en", ins), `answering ${ins[0]} it had to print ${yearIn("en", ins).replace("\n", " and then ")}`, { inputs: ins }))
  }
},
{
  id: "retry", teaches: ["retryloop"], sample: ["tre", "12", "3"],
  it: {
    title: "Chiedere finché va bene",
    theory: [
`<p>Ora unisci due cose che conosci: <code>while True</code>, che ripete, e <code>try</code>, che intercetta l'errore. Il <code>break</code> va nel <code>try</code>, subito dopo la riga che può fallire.</p>`,
{ code: `while True:
    try:
        eta = int(input("Quanti anni hai? "))
        break
    except ValueError:
        print("Scrivi l'età in cifre")
print("Tra un anno ne avrai", eta + 1)` },
`<p>Segui due risposte. Se scrivi <code>dieci</code>, <code>int()</code> fallisce: il <code>break</code> viene saltato, parte l'<code>except</code> e il ciclo ricomincia con la domanda. Se scrivi <code>10</code>, <code>int()</code> riesce, il <code>break</code> esce dal ciclo e si arriva all'ultima riga, con <code>eta</code> pronta da usare.</p>
<p>Dentro una funzione, al posto del <code>break</code> puoi scrivere <code>return</code>: la funzione finisce, e il ciclo con lei.</p>`],
    task: `Chiedi quanti biglietti vuole l'utente, da 1 a 10, finché la risposta va bene. Se non è un numero stampa <code>Non è un numero, riprova.</code>; se è un numero fuori da 1-10 stampa <code>Da 1 a 10, riprova.</code>. Quando va bene, stampa <code>Totale: 15 euro</code> (ogni biglietto costa 5 euro). Proverò con tante risposte.`,
    starter: `# Chiedi i biglietti finché la risposta va bene\n\n`,
    solution: `while True:
    try:
        biglietti = int(input("Quanti biglietti? "))
        if biglietti >= 1 and biglietti <= 10:
            break
        print("Da 1 a 10, riprova.")
    except ValueError:
        print("Non è un numero, riprova.")
print(f"Totale: {biglietti * 5} euro")`,
    hints: ["Quando deve finire il ciclo: appena la risposta è un numero, o solo quando è anche tra 1 e 10? E dove va allora il break?",
      "while True; nel try converti la risposta e, con un if, fai break solo se è tra 1 e 10, altrimenti stampa il messaggio del numero fuori campo; nell'except ValueError l'altro messaggio. Dopo il ciclo il totale, 5 euro a biglietto."],
    check: (o, c, x) => /\bwhile\b/.test(c) && /\btry\b/.test(c) && /except\s+ValueError/.test(c) && o === tickets("it", x.inputs),
    expect: (x) => tickets("it", x.inputs),
    tests: (c) => [["x", "0", "3"], ["12", "dieci", "10"], ["1"]].map((ins) => tcase(c, (o) => o === tickets("it", ins), `con le risposte ${ins.join(", ")} doveva finire con ${tickets("it", ins).split("\n").pop()}`, { inputs: ins }))
  },
  en: {
    title: "Ask until it's right",
    sample: ["three", "12", "3"],
    theory: [
`<p>Now put together two things you know: <code>while True</code>, which repeats, and <code>try</code>, which catches the error. The <code>break</code> goes in the <code>try</code>, right after the line that can fail.</p>`,
{ code: `while True:
    try:
        age = int(input("How old are you? "))
        break
    except ValueError:
        print("Write your age in digits")
print("In a year you'll be", age + 1)` },
`<p>Follow two answers. If you type <code>ten</code>, <code>int()</code> fails: the <code>break</code> is skipped, the <code>except</code> runs and the loop starts again with the question. If you type <code>10</code>, <code>int()</code> works, the <code>break</code> leaves the loop and you reach the last line, with <code>age</code> ready to use.</p>
<p>Inside a function, instead of <code>break</code> you can write <code>return</code>: the function ends, and the loop with it.</p>`],
    task: `Ask how many tickets the user wants, from 1 to 10, until the answer is fine. If it isn't a number print <code>Not a number, try again.</code>; if it's a number outside 1-10 print <code>From 1 to 10, try again.</code>. When it's fine, print <code>Total: 15 euros</code> (each ticket costs 5 euros). I'll try lots of answers.`,
    starter: `# Ask for the tickets until the answer is fine\n\n`,
    solution: `while True:
    try:
        tickets = int(input("How many tickets? "))
        if tickets >= 1 and tickets <= 10:
            break
        print("From 1 to 10, try again.")
    except ValueError:
        print("Not a number, try again.")
print(f"Total: {tickets * 5} euros")`,
    hints: ["When should the loop end: as soon as the answer is a number, or only when it's also between 1 and 10? So where does the break go?",
      "while True; in the try convert the answer and, with an if, break only if it's between 1 and 10, otherwise print the out-of-range message; in the except ValueError the other message. After the loop the total, 5 euros a ticket."],
    check: (o, c, x) => /\bwhile\b/.test(c) && /\btry\b/.test(c) && /except\s+ValueError/.test(c) && o === tickets("en", x.inputs),
    expect: (x) => tickets("en", x.inputs),
    tests: (c) => [["x", "0", "3"], ["12", "ten", "10"], ["1"]].map((ins) => tcase(c, (o) => o === tickets("en", ins), `with the answers ${ins.join(", ")} it had to end with ${tickets("en", ins).split("\n").pop()}`, { inputs: ins }))
  }
},
{
  id: "raisefinally", teaches: ["raise", "finally", "as"],
  it: {
    title: "Errori tuoi: raise e finally",
    theory: [
`<p>Finora gli errori li faceva nascere Python. Puoi farlo anche tu, con <code>raise</code>: una funzione che riceve un valore impossibile si ferma con un errore che dice cosa non va, invece di andare avanti con un risultato sbagliato. <code>raise ValueError("messaggio")</code> fa nascere un <code>ValueError</code> con il tuo messaggio, e chi chiama la funzione lo può intercettare con <code>try</code>. Scrivendo <code>except ValueError as e</code>, la parola <code>as</code> dà un nome all'errore intercettato: stampando <code>e</code> esce il suo messaggio.</p>
<p><code>finally</code>, scritto dopo <code>try</code> ed <code>except</code>, è un blocco che viene eseguito <b>sempre</b>, che l'errore ci sia stato o no: si usa per le cose da fare comunque, come chiudere o salutare.</p>`,
{ code: `def eta_valida(eta):
    if eta < 0:
        raise ValueError("l'età non può essere negativa")
    return eta

try:
    print(eta_valida(12))      # 12
    print(eta_valida(-3))      # qui nasce l'errore
except ValueError as e:
    print("Non va:", e)        # Non va: l'età non può essere negativa
finally:
    print("Controllo finito")  # questa riga c'è sempre` }],
    task: `Scrivi la funzione <code>preleva(monete, quante)</code>: restituisce le monete che restano dopo averne prese <code>quante</code>, ma se non bastano fa nascere un <code>ValueError</code> con il messaggio <code>monete insufficienti</code>. Nel programma, dentro un <code>try</code>, preleva 5 monete dal borsellino e stampa <code>Restano 15</code>, poi prova a prelevarne 30 e a stampare quante ne restano. Intercetta l'errore e stampa <code>Errore: monete insufficienti</code>; con <code>finally</code>, alla fine stampa sempre <code>Fine</code>. Proverò anche la funzione con altri numeri.`,
    starter: `borsellino = 20\n\n`,
    solution: `borsellino = 20

def preleva(monete, quante):
    if quante > monete:
        raise ValueError("monete insufficienti")
    return monete - quante

try:
    borsellino = preleva(borsellino, 5)
    print("Restano", borsellino)
    borsellino = preleva(borsellino, 30)
    print("Restano", borsellino)
except ValueError as e:
    print("Errore:", e)
finally:
    print("Fine")`,
    hints: ["Quando deve fermarsi la funzione con un errore? E perché il secondo Restano non deve uscire?",
      "Nella funzione un if: se quante supera le monete, raise di un ValueError con il messaggio; altrimenti return della differenza. Nel try i due prelievi, ognuno seguito dal suo print; except ValueError as e stampa Errore: e il messaggio; finally stampa Fine."],
    check: (o, c) => o === "Restano 15\nErrore: monete insufficienti\nFine" && !raiseWhy(c, "it"),
    why: (o, c) => raiseWhy(c, "it"),
    tests: (c) => tlist(
      tcase(c + "\nprint(preleva(10, 10))", (o) => o.split("\n").pop() === "0", "preleva(10, 10) doveva restituire 0: si possono prendere tutte le monete che ci sono"),
      tcase(c + "\ntry:\n    preleva(3, 4)\nexcept ValueError as x:\n    print('preso:', x)", (o) => o.split("\n").pop() === "preso: monete insufficienti", "preleva(3, 4) doveva far nascere un ValueError con il messaggio monete insufficienti"),
      tcase(swapRe(c, /borsellino\s*=\s*20\b/, "borsellino = 50"), (o) => o === "Restano 45\nRestano 15\nFine", "con borsellino = 50 i due prelievi bastavano: doveva stampare Restano 45, Restano 15 e Fine")),
    expect: "Restano 15\nErrore: monete insufficienti\nFine"
  },
  en: {
    title: "Your own errors: raise and finally",
    theory: [
`<p>So far errors were raised by Python. You can raise them too, with <code>raise</code>: a function that gets an impossible value stops with an error saying what's wrong, instead of carrying on with a wrong result. <code>raise ValueError("message")</code> raises a <code>ValueError</code> with your message, and whoever calls the function can catch it with <code>try</code>. Writing <code>except ValueError as e</code>, the word <code>as</code> gives the caught error a name: printing <code>e</code> shows its message.</p>
<p><code>finally</code>, written after <code>try</code> and <code>except</code>, is a block that runs <b>always</b>, whether there was an error or not: it's for the things to do anyway, like closing or saying goodbye.</p>`,
{ code: `def valid_age(age):
    if age < 0:
        raise ValueError("age can't be negative")
    return age

try:
    print(valid_age(12))      # 12
    print(valid_age(-3))      # the error happens here
except ValueError as e:
    print("Not right:", e)    # Not right: age can't be negative
finally:
    print("Check over")       # this line is always there` }],
    task: `Write the function <code>withdraw(coins, how_many)</code>: it gives back the coins left after taking <code>how_many</code>, but if there aren't enough it raises a <code>ValueError</code> with the message <code>not enough coins</code>. In the program, inside a <code>try</code>, withdraw 5 coins from the purse and print <code>Left 15</code>, then try to withdraw 30 and to print how many are left. Catch the error and print <code>Error: not enough coins</code>; with <code>finally</code>, at the end always print <code>End</code>. I'll also try the function with other numbers.`,
    starter: `purse = 20\n\n`,
    solution: `purse = 20

def withdraw(coins, how_many):
    if how_many > coins:
        raise ValueError("not enough coins")
    return coins - how_many

try:
    purse = withdraw(purse, 5)
    print("Left", purse)
    purse = withdraw(purse, 30)
    print("Left", purse)
except ValueError as e:
    print("Error:", e)
finally:
    print("End")`,
    hints: ["When must the function stop with an error? And why mustn't the second Left come out?",
      "In the function an if: if how_many is more than the coins, raise a ValueError with the message; otherwise return the difference. In the try the two withdrawals, each followed by its print; except ValueError as e prints Error: and the message; finally prints End."],
    check: (o, c) => o === "Left 15\nError: not enough coins\nEnd" && !raiseWhy(c, "en"),
    why: (o, c) => raiseWhy(c, "en"),
    tests: (c) => tlist(
      tcase(c + "\nprint(withdraw(10, 10))", (o) => o.split("\n").pop() === "0", "withdraw(10, 10) had to give back 0: all the coins there are can be taken"),
      tcase(c + "\ntry:\n    withdraw(3, 4)\nexcept ValueError as x:\n    print('caught:', x)", (o) => o.split("\n").pop() === "caught: not enough coins", "withdraw(3, 4) had to raise a ValueError with the message not enough coins"),
      tcase(swapRe(c, /purse\s*=\s*20\b/, "purse = 50"), (o) => o === "Left 45\nLeft 15\nEnd", "with purse = 50 both withdrawals were fine: it had to print Left 45, Left 15 and End")),
    expect: "Left 15\nError: not enough coins\nEnd"
  }
},
{
  id: "mod", teaches: ["random.randint", "random.choice"],
  it: {
    title: "Moduli: il caso con random",
    theory: [
`<p>Python ha tanti <b>moduli</b> pronti, come <code>pgzrun</code> per le finestre: raccolte di funzioni che carichi con <code>import</code> e usi con il punto. Il modulo <code>random</code> fa scelte a caso.</p>`,
{ code: `import random

print(random.randint(1, 100))              # un intero da 1 a 100, estremi compresi
print(random.choice(["sasso", "carta"]))   # un elemento a caso della lista` },
`<p>Premi più volte ▶ Prova: i numeri cambiano ogni volta. Se un numero casuale ti serve più di una volta, salvalo in una variabile: ogni chiamata a <code>randint</code> ne tira fuori uno nuovo.</p>`],
    task: `Simula un turno di gioco. Lancia due dadi da 6 e stampa <code>Dadi: 3 e 5, totale 8</code> (con i numeri usciti). Poi scegli a caso chi gioca tra Ada, Bob e Cleo e stampa <code>Tocca a Bob</code>. Per controllarlo truccherò i dadi.`,
    starter: `import random\n\n`,
    solution: `import random

d1 = random.randint(1, 6)
d2 = random.randint(1, 6)
print(f"Dadi: {d1} e {d2}, totale {d1 + d2}")
giocatore = random.choice(["Ada", "Bob", "Cleo"])
print(f"Tocca a {giocatore}")`,
    hints: ["Quante volte devi lanciare un dado? Ti serve salvare i numeri usciti, visto che li usi due volte?",
      "Due variabili con randint da 1 a 6 e una f-string con la loro somma; poi una variabile con choice sulla lista dei nomi e la seconda frase."],
    check: (o, c) => !diceWhy("it")(o) && /randint/.test(c) && /choice/.test(c),
    why: diceWhy("it"),
    tests: (c) => [tcase(RIG("b") + "random.choice = lambda s: s[-1]\n" + c, (o) => o === "Dadi: 6 e 6, totale 12\nTocca a Cleo", "con i dadi truccati sul 6 doveva stampare Dadi: 6 e 6, totale 12 e Tocca a Cleo", { rand: true })]
  },
  en: {
    title: "Modules: chance with random",
    theory: [
`<p>Python has lots of ready-made <b>modules</b>, like <code>pgzrun</code> for windows: collections of functions that you load with <code>import</code> and use with a dot. The <code>random</code> module makes random choices.</p>`,
{ code: `import random

print(random.randint(1, 100))              # a whole number from 1 to 100, both included
print(random.choice(["rock", "paper"]))    # a random item of the list` },
`<p>Press ▶ Try it a few times: the numbers change every time. If you need a random number more than once, store it in a variable: every call to <code>randint</code> draws a new one.</p>`],
    task: `Simulate a game turn. Roll two 6-sided dice and print <code>Dice: 3 and 5, total 8</code> (with the numbers rolled). Then pick at random who plays among Ada, Bob and Cleo and print <code>Bob's turn</code>. To check it I'll load the dice.`,
    starter: `import random\n\n`,
    solution: `import random

d1 = random.randint(1, 6)
d2 = random.randint(1, 6)
print(f"Dice: {d1} and {d2}, total {d1 + d2}")
player = random.choice(["Ada", "Bob", "Cleo"])
print(f"{player}'s turn")`,
    hints: ["How many times do you roll a die? Do you need to store the numbers rolled, since you use them twice?",
      "Two variables with randint from 1 to 6 and an f-string with their sum; then a variable with choice over the list of names and the second sentence."],
    check: (o, c) => !diceWhy("en")(o) && /randint/.test(c) && /choice/.test(c),
    why: diceWhy("en"),
    tests: (c) => [tcase(RIG("b") + "random.choice = lambda s: s[-1]\n" + c, (o) => o === "Dice: 6 and 6, total 12\nCleo's turn", "with dice loaded on 6 it had to print Dice: 6 and 6, total 12 and Cleo's turn", { rand: true })]
  }
},
{
  id: "build5a", build: true, part: 6, from: "build4", teaches: [], rig: "b // 2",
  it: {
    title: "Costruisci: indovina il numero, parte 6",
    sample: ["Ada", "cinque", "3", "5"],
    theory: [
`<p>Parte 6: due novità che rendono il gioco vero, con gli strumenti di questa cartella.</p>
<ul><li>Il segreto non è più sempre 7: lo sceglie <code>random.randint(1, 10)</code>, quindi cambia a ogni partita.</li>
<li>Se il giocatore scrive qualcosa che non è un numero, il programma non si ferma più con un errore: dice <code>Scrivi un numero!</code> e richiede, senza contare il tentativo. Mettilo in una funzione <code>leggi_numero()</code>, che <code>partita</code> usa al posto di <code>int(input(...))</code>.</li></ul>
<pre class="term-sample">Come ti chiami? Ada
Ciao Ada! Ho un numero segreto da 1 a 10.
Il tuo numero? cinque
Scrivi un numero!
Il tuo numero? 3
Troppo basso!
Il tuo numero? 5
Indovinato!
Ce l'hai fatta! Tentativi: 2, punti: 40</pre>`],
    task: `Fai crescere il gioco con il segreto casuale e la funzione <code>leggi_numero()</code>. Per controllarlo truccherò i dadi: saprò io quale numero esce.`,
    solution: `import random

segreto = random.randint(1, 10)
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

def leggi_numero():
    while True:
        try:
            return int(input("Il tuo numero? "))
        except ValueError:
            print("Scrivi un numero!")

def partita(segreto):
    tentativi = 0
    while tentativi < max_tentativi:
        tentativo = leggi_numero()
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
    hints: ["Cosa deve succedere quando la conversione in numero fallisce, e chi deve ripetere la domanda? E da dove arriva il segreto, ora che non è più sempre 7?",
      "In cima import random, e il segreto con randint da 1 a 10. leggi_numero: while True con un try che restituisce l'input convertito in numero, ed except ValueError con il messaggio. In partita il tentativo arriva da leggi_numero()."],
    check: gameCheck("it", 6, [/randint/, /\btry\b/, /def\s+leggi_numero\s*\(/]), expect: (x) => gameExpect("it", 6, x.inputs, x.out),
    tests: (c) => gameTests("it", 6, [["Bob", "x", "5"], ["Cleo", "3", "boh", "8", "5"], ["Dan", "1", "2", "3", "4", "6"]])(c).concat([
      tcase(RIG("b // 2") + c + `\nprint(leggi_numero() + 1)`, (o) => lastLines(o, 2) === "Scrivi un numero!\n4",
        "leggi_numero(), con le risposte tre e 3, doveva dire Scrivi un numero! e restituire il numero 3", { inputs: ["Eva", "5", "tre", "3"], rand: true })])
  },
  en: {
    title: "Build: guess the number, part 6",
    sample: ["Ada", "five", "3", "5"],
    theory: [
`<p>Part 6: two new things that make the game real, with the tools of this folder.</p>
<ul><li>The secret isn't always 7 any more: <code>random.randint(1, 10)</code> picks it, so it changes every game.</li>
<li>If the player types something that isn't a number, the program no longer stops with an error: it says <code>Type a number!</code> and asks again, without counting the attempt. Put that in a function <code>read_number()</code>, which <code>play</code> uses instead of <code>int(input(...))</code>.</li></ul>
<pre class="term-sample">What's your name? Ada
Hi Ada! I have a secret number from 1 to 10.
Your number? five
Type a number!
Your number? 3
Too low!
Your number? 5
You got it!
You made it! Attempts: 2, points: 40</pre>`],
    task: `Grow the game with the random secret and the function <code>read_number()</code>. To check it I'll load the dice: I'll know which number comes up.`,
    solution: `import random

secret = random.randint(1, 10)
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

def read_number():
    while True:
        try:
            return int(input("Your number? "))
        except ValueError:
            print("Type a number!")

def play(secret):
    attempts = 0
    while attempts < max_attempts:
        guess = read_number()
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
    hints: ["What should happen when the conversion to a number fails, and who should ask again? And where does the secret come from, now that it isn't always 7?",
      "At the top import random, and the secret with randint from 1 to 10. read_number: while True with a try that gives back the input converted to a number, and except ValueError with the message. In play the guess comes from read_number()."],
    check: gameCheck("en", 6, [/randint/, /\btry\b/, /def\s+read_number\s*\(/]), expect: (x) => gameExpect("en", 6, x.inputs, x.out),
    tests: (c) => gameTests("en", 6, [["Bob", "x", "5"], ["Cleo", "3", "what", "8", "5"], ["Dan", "1", "2", "3", "4", "6"]])(c).concat([
      tcase(RIG("b // 2") + c + `\nprint(read_number() + 1)`, (o) => lastLines(o, 2) === "Type a number!\n4",
        "read_number(), with the answers three and 3, had to say Type a number! and give back the number 3", { inputs: ["Eva", "5", "three", "3"], rand: true })])
  }
},
{
  id: "math", teaches: ["math.sqrt", "math.pi", "round"],
  it: {
    title: "Moduli: math e round",
    theory: [
`<p>Il modulo <code>math</code> ha le funzioni e le costanti della matematica: per esempio <code>math.sqrt</code>, la radice quadrata, e <code>math.pi</code>, pi greco. Si importa come <code>random</code>.</p>`,
{ code: `import math

print(math.sqrt(81))        # 9.0: la radice quadrata
print(math.pi)              # 3.141592653589793
print(round(math.pi, 2))    # 3.14: arrotondato a 2 decimali
print(round(2.567, 1))      # 2.6` },
`<p><code>round(numero, cifre)</code> arrotonda un numero alle cifre dopo la virgola che vuoi. Non serve importarlo: è già dentro Python, come <code>print</code>. E nota che <code>math.sqrt</code> dà sempre un <code>float</code>, anche per 81.</p>`],
    task: `Un quadrato ha area <code>area_quadrato</code> e un cerchio ha raggio <code>raggio</code>. Stampa il lato del quadrato (la radice quadrata dell'area) e poi l'area del cerchio (pi greco per il raggio al quadrato) arrotondata a 2 decimali. Deve uscire <code>7.0</code> e <code>28.27</code>. Proverò anche con altre misure.`,
    starter: `import math\n\narea_quadrato = 49\nraggio = 3\n\n`,
    solution: `import math

area_quadrato = 49
raggio = 3

print(math.sqrt(area_quadrato))
print(round(math.pi * raggio ** 2, 2))`,
    hints: ["Quale funzione di math dà la radice quadrata? E come si arrotonda un numero a 2 decimali?",
      "Due print: nel primo math.sqrt dell'area del quadrato; nel secondo round del calcolo con math.pi e il raggio al quadrato, con 2 come secondo numero."],
    check: (o, c) => o === "7.0\n28.27" && /math\.sqrt\s*\(/.test(c) && /math\.pi/.test(c) && /round\s*\(/.test(c),
    tests: (c) => tlist(
      tcase(swapRe(c, /area_quadrato\s*=\s*49\b/, "area_quadrato = 16"), (o) => o === "4.0\n28.27", "con area_quadrato = 16 doveva stampare 4.0 e 28.27"),
      tcase(swapRe(c, /raggio\s*=\s*3\b/, "raggio = 1"), (o) => o === "7.0\n3.14", "con raggio = 1 doveva stampare 7.0 e 3.14")),
    expect: "7.0\n28.27"
  },
  en: {
    title: "Modules: math and round",
    theory: [
`<p>The <code>math</code> module has the functions and constants of mathematics: for example <code>math.sqrt</code>, the square root, and <code>math.pi</code>, pi. You import it like <code>random</code>.</p>`,
{ code: `import math

print(math.sqrt(81))        # 9.0: the square root
print(math.pi)              # 3.141592653589793
print(round(math.pi, 2))    # 3.14: rounded to 2 decimals
print(round(2.567, 1))      # 2.6` },
`<p><code>round(number, digits)</code> rounds a number to the digits after the point you want. It doesn't need importing: it's already built into Python, like <code>print</code>. And note that <code>math.sqrt</code> always gives a <code>float</code>, even for 81.</p>`],
    task: `A square has area <code>square_area</code> and a circle has radius <code>radius</code>. Print the side of the square (the square root of the area) and then the area of the circle (pi times the radius squared) rounded to 2 decimals. The output must be <code>7.0</code> and <code>28.27</code>. I'll also try other sizes.`,
    starter: `import math\n\nsquare_area = 49\nradius = 3\n\n`,
    solution: `import math

square_area = 49
radius = 3

print(math.sqrt(square_area))
print(round(math.pi * radius ** 2, 2))`,
    hints: ["Which math function gives the square root? And how do you round a number to 2 decimals?",
      "Two prints: in the first math.sqrt of the square's area; in the second round of the calculation with math.pi and the radius squared, with 2 as the second number."],
    check: (o, c) => o === "7.0\n28.27" && /math\.sqrt\s*\(/.test(c) && /math\.pi/.test(c) && /round\s*\(/.test(c),
    tests: (c) => tlist(
      tcase(swapRe(c, /square_area\s*=\s*49\b/, "square_area = 16"), (o) => o === "4.0\n28.27", "with square_area = 16 it had to print 4.0 and 28.27"),
      tcase(swapRe(c, /radius\s*=\s*3\b/, "radius = 1"), (o) => o === "7.0\n3.14", "with radius = 1 it had to print 7.0 and 3.14")),
    expect: "7.0\n28.27"
  }
},
{
  id: "fmt", teaches: ["fmtspec"],
  it: {
    title: "Numeri in bella copia: :.2f",
    theory: [
`<p>In una f-string, dopo il valore puoi scrivere i due punti e un <b>formato</b>, che dice come scriverlo. <code>:.2f</code> scrive il numero con <b>due cifre dopo la virgola</b>, arrotondando: <code>f"{3.14159:.2f}"</code> dà <code>3.14</code>, e <code>f"{5:.2f}"</code> dà <code>5.00</code>. Il numero dopo il punto dice quante cifre: <code>:.1f</code> una, <code>:.0f</code> nessuna.</p>`,
{ code: `prezzo = 7.5
media = 10 / 3
print(f"Prezzo: {prezzo:.2f} euro")   # Prezzo: 7.50 euro
print(f"Media: {media:.1f}")          # Media: 3.3
print(round(prezzo, 2))               # 7.5: round dà un numero` },
`<p>La differenza con <code>round</code>: <code>round</code> restituisce un numero, che Python poi scrive senza zeri in fondo; il formato decide come il numero appare nel testo, con tutte le cifre che chiedi. Per i soldi e per le colonne di numeri si usa il formato. E nasconde anche i piccoli errori dei numeri con la virgola: <code>0.1 + 0.2</code> fa <code>0.30000000000000004</code>, ma con <code>:.2f</code> si legge <code>0.30</code>.</p>`],
    task: `Lo scontrino dei gettoni: per ogni gettone della lista stampa il suo prezzo con due cifre dopo la virgola, <code>Gettone: 2.00 euro</code>; poi il totale, <code>Totale: 4.25 euro</code>, e la media, <code>Media: 1.42 euro</code>, sempre con due cifre. Proverò anche con altri prezzi.`,
    starter: `prezzi = [2, 1.5, 0.75]\n\n`,
    solution: `prezzi = [2, 1.5, 0.75]

for p in prezzi:
    print(f"Gettone: {p:.2f} euro")
totale = sum(prezzi)
print(f"Totale: {totale:.2f} euro")
print(f"Media: {totale / len(prezzi):.2f} euro")`,
    hints: ["Dove si scrive il formato, dentro la f-string? E quante cifre dopo la virgola vuole lo scontrino?",
      "Un for sui prezzi con una f-string che scrive il prezzo seguito da :.2f. Poi il totale con sum, stampato con lo stesso formato, e la media, cioè il totale diviso len della lista, anche lei con :.2f."],
    check: (o, c) => o === "Gettone: 2.00 euro\nGettone: 1.50 euro\nGettone: 0.75 euro\nTotale: 4.25 euro\nMedia: 1.42 euro" && /:\s*\.2f\s*\}/.test(c),
    why: (o) => (o === "Gettone: 2.00 euro\nGettone: 1.50 euro\nGettone: 0.75 euro\nTotale: 4.25 euro\nMedia: 1.42 euro" ? "L'output è giusto, ma qui l'esercizio è scrivere i numeri con il formato :.2f, dentro le f-string." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /prezzi\s*=\s*\[[^\]]*\]/, "prezzi = [1, 2]"), (o) => o === "Gettone: 1.00 euro\nGettone: 2.00 euro\nTotale: 3.00 euro\nMedia: 1.50 euro", "con prezzi = [1, 2] doveva stampare 1.00, 2.00, Totale: 3.00 euro e Media: 1.50 euro"),
      tcase(swapRe(c, /prezzi\s*=\s*\[[^\]]*\]/, "prezzi = [0.1, 0.2]"), (o) => o === "Gettone: 0.10 euro\nGettone: 0.20 euro\nTotale: 0.30 euro\nMedia: 0.15 euro", "con prezzi = [0.1, 0.2] doveva stampare 0.10, 0.20, Totale: 0.30 euro e Media: 0.15 euro")),
    expect: "Gettone: 2.00 euro\nGettone: 1.50 euro\nGettone: 0.75 euro\nTotale: 4.25 euro\nMedia: 1.42 euro"
  },
  en: {
    title: "Numbers written neatly: :.2f",
    theory: [
`<p>In an f-string, after the value you can write a colon and a <b>format</b>, which says how to write it. <code>:.2f</code> writes the number with <b>two digits after the point</b>, rounding: <code>f"{3.14159:.2f}"</code> gives <code>3.14</code>, and <code>f"{5:.2f}"</code> gives <code>5.00</code>. The number after the point says how many digits: <code>:.1f</code> one, <code>:.0f</code> none.</p>`,
{ code: `price = 7.5
average = 10 / 3
print(f"Price: {price:.2f} euros")    # Price: 7.50 euros
print(f"Average: {average:.1f}")      # Average: 3.3
print(round(price, 2))                # 7.5: round gives a number` },
`<p>The difference from <code>round</code>: <code>round</code> gives back a number, which Python then writes without zeros at the end; the format decides how the number looks in the text, with all the digits you ask for. For money and for columns of numbers you use the format. It also hides the small errors of decimal numbers: <code>0.1 + 0.2</code> makes <code>0.30000000000000004</code>, but with <code>:.2f</code> it reads <code>0.30</code>.</p>`],
    task: `The receipt for the tokens: for every token in the list print its price with two digits after the point, <code>Token: 2.00 euros</code>; then the total, <code>Total: 4.25 euros</code>, and the average, <code>Average: 1.42 euros</code>, always with two digits. I'll also try other prices.`,
    starter: `prices = [2, 1.5, 0.75]\n\n`,
    solution: `prices = [2, 1.5, 0.75]

for p in prices:
    print(f"Token: {p:.2f} euros")
total = sum(prices)
print(f"Total: {total:.2f} euros")
print(f"Average: {total / len(prices):.2f} euros")`,
    hints: ["Where does the format go, inside the f-string? And how many digits after the point does the receipt want?",
      "A for over the prices with an f-string that writes the price followed by :.2f. Then the total with sum, printed with the same format, and the average, that is the total divided by len of the list, also with :.2f."],
    check: (o, c) => o === "Token: 2.00 euros\nToken: 1.50 euros\nToken: 0.75 euros\nTotal: 4.25 euros\nAverage: 1.42 euros" && /:\s*\.2f\s*\}/.test(c),
    why: (o) => (o === "Token: 2.00 euros\nToken: 1.50 euros\nToken: 0.75 euros\nTotal: 4.25 euros\nAverage: 1.42 euros" ? "The output is right, but the exercise here is writing the numbers with the :.2f format, inside the f-strings." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /prices\s*=\s*\[[^\]]*\]/, "prices = [1, 2]"), (o) => o === "Token: 1.00 euros\nToken: 2.00 euros\nTotal: 3.00 euros\nAverage: 1.50 euros", "with prices = [1, 2] it had to print 1.00, 2.00, Total: 3.00 euros and Average: 1.50 euros"),
      tcase(swapRe(c, /prices\s*=\s*\[[^\]]*\]/, "prices = [0.1, 0.2]"), (o) => o === "Token: 0.10 euros\nToken: 0.20 euros\nTotal: 0.30 euros\nAverage: 0.15 euros", "with prices = [0.1, 0.2] it had to print 0.10, 0.20, Total: 0.30 euros and Average: 0.15 euros")),
    expect: "Token: 2.00 euros\nToken: 1.50 euros\nToken: 0.75 euros\nTotal: 4.25 euros\nAverage: 1.42 euros"
  }
},
{
  id: "imports", teaches: ["fromimport"], sample: [],
  it: {
    title: "Tre modi di importare",
    theory: [
`<p><code>random</code> e <code>math</code> sono <b>librerie</b>: codice già scritto da altri, pronto da usare (in Python si chiamano anche moduli). Arrivano insieme a Python, come tante altre: tutte insieme formano la <b>libreria standard</b>. Ci sono tre modi di importarle:</p>`,
{ code: `import math               # tutta la libreria: si scrive math.sqrt
from math import pi       # solo un pezzo: si scrive pi, senza math.
import random as rnd      # con un nome corto: si scrive rnd.choice

print(math.sqrt(49))           # 7.0
print(round(pi, 2))            # 3.14
print(rnd.choice(["sì", "no"]))  # sì oppure no` },
`<p>Con <code>from ... import</code> prendi solo i pezzi che ti servono, anche più di uno separati da virgole, e li usi senza il nome della libreria davanti. Con <code>as</code> dai alla libreria un nome più corto: lo vedrai sempre con le librerie esterne, per esempio <code>import numpy as np</code>.</p>
<p>Per scoprire cosa c'è in una libreria, scrivi nel terminale <code>import math</code> e poi <code>help(math)</code> oppure <code>dir(math)</code>.</p>`],
    task: `Importa da <code>math</code> soltanto <code>sqrt</code> e <code>pi</code>, e importa <code>random</code> con il nome corto <code>rnd</code>. Poi stampa, una per riga: il lato di un quadrato di area 81, la circonferenza di un cerchio di raggio 5 arrotondata a 2 cifre (2 per pi greco per il raggio) e il tiro di un dado da 1 a 6. Deve uscire <code>9.0</code>, <code>31.42</code> e un numero da 1 a 6. Per controllarlo truccherò il dado.`,
    starter: `# Tre import, poi tre print\n\n`,
    solution: `from math import sqrt, pi
import random as rnd

print(sqrt(81))
print(round(2 * pi * 5, 2))
print(rnd.randint(1, 6))`,
    hints: ["Quale forma di import ti fa scrivere sqrt senza math davanti? E quale dà a random il nome rnd?",
      "Prima riga: from math import con i due nomi separati da una virgola. Seconda: import random as rnd. Poi i tre print: sqrt di 81, round della circonferenza con 2 cifre, rnd.randint da 1 a 6."],
    check: (o, c) => { const l = o.split("\n"); return l.length === 3 && l[0] === "9.0" && l[1] === "31.42" && /^[1-6]$/.test(l[2]) && /^\s*from\s+math\s+import\s+[^\n]*\bsqrt\b/m.test(c) && /^\s*from\s+math\s+import\s+[^\n]*\bpi\b/m.test(c) && /^\s*import\s+random\s+as\s+rnd\b/m.test(c) && !/\bmath\s*\./.test(c); },
    why: (o, c) => (/\bmath\s*\./.test(c) ? "Qui sqrt e pi vanno importati con from math import: così si scrivono senza math. davanti." : /^\s*import\s+random\b(?!\s+as)/m.test(c) ? "Importa random con il nome corto: import random as rnd." : null),
    tests: (c) => tlist(tcase(RIG("b // 2") + c, (o) => o === "9.0\n31.42\n3", "con il dado truccato doveva uscire 9.0, 31.42 e 3", { rand: true })),
    expect: (x) => { const last = (x.out || "").split("\n")[2]; return "9.0\n31.42\n" + (/^[1-6]$/.test(last) ? last : "un numero da 1 a 6"); }
  },
  en: {
    title: "Three ways to import",
    theory: [
`<p><code>random</code> and <code>math</code> are <b>libraries</b>: code already written by others, ready to use (in Python they're also called modules). They come with Python, like many others: all together they make up the <b>standard library</b>. There are three ways to import them:</p>`,
{ code: `import math               # the whole library: you write math.sqrt
from math import pi       # just one piece: you write pi, without math.
import random as rnd      # with a short name: you write rnd.choice

print(math.sqrt(49))              # 7.0
print(round(pi, 2))               # 3.14
print(rnd.choice(["yes", "no"]))  # yes or no` },
`<p>With <code>from ... import</code> you take only the pieces you need, even more than one separated by commas, and you use them without the library's name in front. With <code>as</code> you give the library a shorter name: you'll always see it with external libraries, for example <code>import numpy as np</code>.</p>
<p>To find out what's in a library, type in the terminal <code>import math</code> and then <code>help(math)</code> or <code>dir(math)</code>.</p>`],
    task: `Import from <code>math</code> only <code>sqrt</code> and <code>pi</code>, and import <code>random</code> with the short name <code>rnd</code>. Then print, one per line: the side of a square with area 81, the circumference of a circle with radius 5 rounded to 2 digits (2 times pi times the radius) and a die roll from 1 to 6. The output must be <code>9.0</code>, <code>31.42</code> and a number from 1 to 6. To check it I'll load the die.`,
    starter: `# Three imports, then three prints\n\n`,
    solution: `from math import sqrt, pi
import random as rnd

print(sqrt(81))
print(round(2 * pi * 5, 2))
print(rnd.randint(1, 6))`,
    hints: ["Which form of import lets you write sqrt without math in front? And which one gives random the name rnd?",
      "First line: from math import with the two names separated by a comma. Second: import random as rnd. Then the three prints: sqrt of 81, round of the circumference with 2 digits, rnd.randint from 1 to 6."],
    check: (o, c) => { const l = o.split("\n"); return l.length === 3 && l[0] === "9.0" && l[1] === "31.42" && /^[1-6]$/.test(l[2]) && /^\s*from\s+math\s+import\s+[^\n]*\bsqrt\b/m.test(c) && /^\s*from\s+math\s+import\s+[^\n]*\bpi\b/m.test(c) && /^\s*import\s+random\s+as\s+rnd\b/m.test(c) && !/\bmath\s*\./.test(c); },
    why: (o, c) => (/\bmath\s*\./.test(c) ? "Here sqrt and pi must be imported with from math import: that way you write them without math. in front." : /^\s*import\s+random\b(?!\s+as)/m.test(c) ? "Import random with the short name: import random as rnd." : null),
    tests: (c) => tlist(tcase(RIG("b // 2") + c, (o) => o === "9.0\n31.42\n3", "with the loaded die the output had to be 9.0, 31.42 and 3", { rand: true })),
    expect: (x) => { const last = (x.out || "").split("\n")[2]; return "9.0\n31.42\n" + (/^[1-6]$/.test(last) ? last : "a number from 1 to 6"); }
  }
},
{
  id: "comp", teaches: ["comprehension"],
  it: {
    title: "Liste in una riga",
    theory: [
`<p>Una <b>list comprehension</b> crea una lista nuova partendo da un'altra, in una sola riga. Queste due versioni fanno la stessa cosa:</p>`,
{ code: `numeri = [1, 2, 3, 4]

doppi = []
for n in numeri:
    doppi.append(n * 2)
print(doppi)

doppi = [n * 2 for n in numeri]
print(doppi)` },
`<p>Puoi anche filtrare, aggiungendo un if in fondo:</p>`,
{ code: `pari = [n for n in range(10) if n % 2 == 0]
print(pari)` }],
    task: `Dalle temperature della settimana crea con due list comprehension: la lista delle temperature calde (sopra i 27 gradi) e la lista di tutte le temperature in Fahrenheit (gradi per 9, diviso 5, più 32). Stampale: <code>[31, 35, 28]</code> e <code>[64.4, 77.0, 87.8, 71.6, 95.0, 82.4]</code>. Proverò anche con altre temperature.`,
    starter: `temperature = [18, 25, 31, 22, 35, 28]\n\n`,
    solution: `temperature = [18, 25, 31, 22, 35, 28]

caldi = [t for t in temperature if t > 27]
fahrenheit = [t * 9 / 5 + 32 for t in temperature]
print(caldi)
print(fahrenheit)`,
    hints: ["Quale delle due liste ha bisogno di un filtro, e quale di un calcolo su ogni elemento?",
      "La prima prende ogni temperatura così com'è, con un if in fondo per quelle sopra 27. La seconda mette la formula al posto dell'elemento, senza filtro."],
    check: (o, c) => o === "[31, 35, 28]\n[64.4, 77.0, 87.8, 71.6, 95.0, 82.4]" && (c.match(/\[[^\]\n]*\bfor\b[^\]\n]*\]/g) || []).length >= 2,
    tests: (c) => tlist(tcase(swapRe(c, /temperature\s*=\s*\[[^\]]*\]/, "temperature = [30, 20, 28]"), (o) => o === "[30, 28]\n[86.0, 68.0, 82.4]",
      "con temperature = [30, 20, 28] doveva stampare [30, 28] e [86.0, 68.0, 82.4]")),
    expect: "[31, 35, 28]\n[64.4, 77.0, 87.8, 71.6, 95.0, 82.4]"
  },
  en: {
    title: "Lists in one line",
    theory: [
`<p>A <b>list comprehension</b> builds a new list from another one, in a single line. These two versions do the same thing:</p>`,
{ code: `numbers = [1, 2, 3, 4]

doubles = []
for n in numbers:
    doubles.append(n * 2)
print(doubles)

doubles = [n * 2 for n in numbers]
print(doubles)` },
`<p>You can also filter, adding an if at the end:</p>`,
{ code: `evens = [n for n in range(10) if n % 2 == 0]
print(evens)` }],
    task: `From the week's temperatures build, with two list comprehensions: the list of hot temperatures (over 27 degrees) and the list of all the temperatures in Fahrenheit (degrees times 9, divided by 5, plus 32). Print them: <code>[31, 35, 28]</code> and <code>[64.4, 77.0, 87.8, 71.6, 95.0, 82.4]</code>. I'll also try other temperatures.`,
    starter: `temperatures = [18, 25, 31, 22, 35, 28]\n\n`,
    solution: `temperatures = [18, 25, 31, 22, 35, 28]

hot = [t for t in temperatures if t > 27]
fahrenheit = [t * 9 / 5 + 32 for t in temperatures]
print(hot)
print(fahrenheit)`,
    hints: ["Which of the two lists needs a filter, and which a calculation on every item?",
      "The first takes each temperature as it is, with an if at the end for those over 27. The second puts the formula in place of the item, with no filter."],
    check: (o, c) => o === "[31, 35, 28]\n[64.4, 77.0, 87.8, 71.6, 95.0, 82.4]" && (c.match(/\[[^\]\n]*\bfor\b[^\]\n]*\]/g) || []).length >= 2,
    tests: (c) => tlist(tcase(swapRe(c, /temperatures\s*=\s*\[[^\]]*\]/, "temperatures = [30, 20, 28]"), (o) => o === "[30, 28]\n[86.0, 68.0, 82.4]",
      "with temperatures = [30, 20, 28] it had to print [30, 28] and [86.0, 68.0, 82.4]")),
    expect: "[31, 35, 28]\n[64.4, 77.0, 87.8, 71.6, 95.0, 82.4]"
  }
},
{
  id: "sets", teaches: ["set_fn", "m:add"],
  it: {
    title: "Insiemi: niente doppioni",
    theory: [
`<p>Un <b>insieme</b>, in Python <code>set</code>, è una raccolta <b>senza doppioni</b>: ogni valore c'è una volta sola. <code>set(lista)</code> crea l'insieme dei valori di una lista, <code>add(valore)</code> ne aggiunge uno (se c'è già, non cambia niente), <code>in</code> chiede se un valore c'è e <code>len</code> dice quanti valori diversi contiene.</p>`,
{ code: `visite = ["Ada", "Bob", "Ada", "Cleo", "Bob"]
persone = set(visite)          # Ada, Bob e Cleo, una volta sola
print(len(persone))            # 3
persone.add("Dan")
persone.add("Ada")             # c'era già: non cambia niente
print(len(persone))            # 4
print("Eva" in persone)        # False
print(sorted(persone))         # ['Ada', 'Bob', 'Cleo', 'Dan']` },
`<p>Un insieme non ha posizioni: niente indici, e se lo stampi così com'è i valori possono uscire in un ordine qualsiasi. Per averli in ordine si passa l'insieme a <code>sorted</code>, che restituisce una lista. Un insieme vuoto si crea con <code>set()</code>, perché <code>{}</code> è un dizionario vuoto. E chiedere <code>in</code> a un insieme è velocissimo, anche quando i valori sono milioni.</p>`],
    task: `Nel registro della sala giochi c'è un nome per ogni partita giocata. Stampa quante partite ci sono, <code>Partite: 6</code>, e con un insieme quanti giocatori diversi, <code>Giocatori: 3</code>. Poi stampa i giocatori in ordine alfabetico, separati da una virgola e uno spazio: <code>Ada, Bob, Cleo</code>. Infine giocano anche Zoe e Ada: aggiungile all'insieme con <code>add</code> e stampa di nuovo quanti sono i giocatori, <code>Giocatori: 4</code>. Proverò anche con un altro registro.`,
    starter: `registro = ["Ada", "Bob", "Ada", "Cleo", "Bob", "Ada"]\n\n`,
    solution: `registro = ["Ada", "Bob", "Ada", "Cleo", "Bob", "Ada"]

giocatori = set(registro)
print("Partite:", len(registro))
print("Giocatori:", len(giocatori))
print(", ".join(sorted(giocatori)))
giocatori.add("Zoe")
giocatori.add("Ada")
print("Giocatori:", len(giocatori))`,
    hints: ["Quale raccolta tiene ogni valore una volta sola? E come stampi in ordine qualcosa che un ordine non ce l'ha?",
      "Crea l'insieme dal registro con set. Stampa len del registro e len dell'insieme; poi i giocatori messi in ordine da sorted e uniti da join con una virgola e uno spazio. Aggiungi Zoe e Ada con add e stampa di nuovo len dell'insieme."],
    check: (o, c) => o === "Partite: 6\nGiocatori: 3\nAda, Bob, Cleo\nGiocatori: 4" && /\bset\s*\(/.test(c) && /\.add\s*\(/.test(c),
    why: (o) => (o === "Partite: 6\nGiocatori: 3\nAda, Bob, Cleo\nGiocatori: 4" ? "L'output è giusto, ma qui l'esercizio è usare un insieme: set per i giocatori diversi e add per quelli che arrivano." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /registro\s*=\s*\[[^\]]*\]/, 'registro = ["Max", "Max"]'), (o) => o === "Partite: 2\nGiocatori: 1\nMax\nGiocatori: 3", 'con registro = ["Max", "Max"] doveva stampare Partite: 2, Giocatori: 1, Max e poi Giocatori: 3'),
      tcase(swapRe(c, /registro\s*=\s*\[[^\]]*\]/, 'registro = ["Zoe", "Ada"]'), (o) => o === "Partite: 2\nGiocatori: 2\nAda, Zoe\nGiocatori: 2", 'con registro = ["Zoe", "Ada"] Zoe e Ada c\'erano già: alla fine i giocatori dovevano restare 2')),
    expect: "Partite: 6\nGiocatori: 3\nAda, Bob, Cleo\nGiocatori: 4"
  },
  en: {
    title: "Sets: no duplicates",
    theory: [
`<p>A <b>set</b>, written <code>set</code> in Python, is a collection <b>without duplicates</b>: each value is there only once. <code>set(items)</code> makes the set of a list's values, <code>add(value)</code> adds one (if it's already there, nothing changes), <code>in</code> asks whether a value is there and <code>len</code> says how many different values it holds.</p>`,
{ code: `visits = ["Ada", "Bob", "Ada", "Cleo", "Bob"]
people = set(visits)           # Ada, Bob and Cleo, once each
print(len(people))             # 3
people.add("Dan")
people.add("Ada")              # already there: nothing changes
print(len(people))             # 4
print("Eva" in people)         # False
print(sorted(people))          # ['Ada', 'Bob', 'Cleo', 'Dan']` },
`<p>A set has no positions: no indexes, and if you print it as it is the values can come out in any order. To have them in order you pass the set to <code>sorted</code>, which gives back a list. An empty set is made with <code>set()</code>, because <code>{}</code> is an empty dictionary. And asking a set with <code>in</code> is really fast, even when there are millions of values.</p>`],
    task: `The arcade's register has a name for every game played. Print how many games there are, <code>Games: 6</code>, and with a set how many different players, <code>Players: 3</code>. Then print the players in alphabetical order, separated by a comma and a space: <code>Ada, Bob, Cleo</code>. Finally Zoe and Ada play too: add them to the set with <code>add</code> and print again how many players there are, <code>Players: 4</code>. I'll also try another register.`,
    starter: `register = ["Ada", "Bob", "Ada", "Cleo", "Bob", "Ada"]\n\n`,
    solution: `register = ["Ada", "Bob", "Ada", "Cleo", "Bob", "Ada"]

players = set(register)
print("Games:", len(register))
print("Players:", len(players))
print(", ".join(sorted(players)))
players.add("Zoe")
players.add("Ada")
print("Players:", len(players))`,
    hints: ["Which collection keeps each value only once? And how do you print in order something that has no order?",
      "Make the set from the register with set. Print len of the register and len of the set; then the players put in order by sorted and joined by join with a comma and a space. Add Zoe and Ada with add and print len of the set again."],
    check: (o, c) => o === "Games: 6\nPlayers: 3\nAda, Bob, Cleo\nPlayers: 4" && /\bset\s*\(/.test(c) && /\.add\s*\(/.test(c),
    why: (o) => (o === "Games: 6\nPlayers: 3\nAda, Bob, Cleo\nPlayers: 4" ? "The output is right, but the exercise here is using a set: set for the different players and add for the ones who arrive." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /register\s*=\s*\[[^\]]*\]/, 'register = ["Max", "Max"]'), (o) => o === "Games: 2\nPlayers: 1\nMax\nPlayers: 3", 'with register = ["Max", "Max"] it had to print Games: 2, Players: 1, Max and then Players: 3'),
      tcase(swapRe(c, /register\s*=\s*\[[^\]]*\]/, 'register = ["Zoe", "Ada"]'), (o) => o === "Games: 2\nPlayers: 2\nAda, Zoe\nPlayers: 2", 'with register = ["Zoe", "Ada"] Zoe and Ada were already there: at the end the players had to stay 2')),
    expect: "Games: 6\nPlayers: 3\nAda, Bob, Cleo\nPlayers: 4"
  }
},
{
  id: "sortkey", teaches: ["keyarg", "lambda"],
  it: {
    title: "Ordinare a modo tuo: key e lambda",
    theory: [
`<p><code>sorted</code> confronta gli elementi così come sono: i numeri per grandezza, le parole in ordine alfabetico, le tuple guardando prima il primo valore. Con <code>key=</code> decidi tu <b>cosa</b> confrontare: gli dai una funzione, e <code>sorted</code> la chiama su ogni elemento e mette in ordine secondo i risultati.</p>
<p>La funzione si può scrivere al volo con <code>lambda</code>: <code>lambda p: len(p)</code> è una funzione senza nome che riceve <code>p</code> e restituisce <code>len(p)</code>. È come un <code>def</code> con dentro solo un <code>return</code>, scritto in una riga.</p>`,
{ code: `parole = ["kiwi", "fragola", "uva"]
print(sorted(parole))                        # ['fragola', 'kiwi', 'uva']
print(sorted(parole, key=lambda p: len(p)))  # ['uva', 'kiwi', 'fragola']: per lunghezza
coppie = [("Ada", 30), ("Bob", 10)]
print(min(coppie, key=lambda c: c[1]))       # ('Bob', 10): il punteggio più basso` },
`<p><code>key</code> funziona anche con <code>max</code>, <code>min</code> e <code>sort()</code>, e si può unire a <code>reverse=True</code>. Al posto di una lambda puoi dare anche il nome di una funzione che c'è già, senza parentesi: <code>sorted(parole, key=len)</code> fa lo stesso della lambda dell'esempio.</p>`],
    task: `La classifica è una lista di tuple <code>(nome, punti)</code>. Stampala dal punteggio più alto, numerata da 1: <code>1. Cleo: 50 punti</code>, e così via. Poi stampa chi ha il punteggio più basso, trovato con <code>min</code> e <code>key</code>: <code>Ultimo posto: Dan</code>. Proverò anche con un'altra classifica.`,
    starter: `classifica = [("Ada", 30), ("Bob", 45), ("Cleo", 50), ("Dan", 20)]\n\n`,
    solution: `classifica = [("Ada", 30), ("Bob", 45), ("Cleo", 50), ("Dan", 20)]

ordinata = sorted(classifica, key=lambda g: g[1], reverse=True)
for posto, giocatore in enumerate(ordinata, 1):
    nome, punti = giocatore
    print(f"{posto}. {nome}: {punti} punti")
ultimo = min(classifica, key=lambda g: g[1])
print("Ultimo posto:", ultimo[0])`,
    hints: ["Quale dei due valori di ogni tupla deve decidere l'ordine, e in che posizione si trova? E da che parte va l'ordine?",
      "sorted della classifica con key una lambda che restituisce il secondo valore della tupla, e reverse=True. Un for con enumerate da 1 sulla lista ordinata spacchetta ogni tupla e stampa la riga. Per l'ultimo posto, min della classifica con la stessa key, e stampa il nome che c'è nella tupla."],
    check: (o, c) => o === "1. Cleo: 50 punti\n2. Bob: 45 punti\n3. Ada: 30 punti\n4. Dan: 20 punti\nUltimo posto: Dan" && /\blambda\b/.test(c) && /\bsorted\s*\([^\n]*\bkey\s*=/.test(c) && /\bmin\s*\([^\n]*\bkey\s*=/.test(c),
    why: (o) => (o === "1. Cleo: 50 punti\n2. Bob: 45 punti\n3. Ada: 30 punti\n4. Dan: 20 punti\nUltimo posto: Dan" ? "L'output è giusto, ma qui l'esercizio è ordinare con sorted e una lambda in key, e trovare l'ultimo posto con min e key." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /classifica\s*=\s*\[[^\]]*\]/, 'classifica = [("Zoe", 5), ("Max", 9)]'), (o) => o === "1. Max: 9 punti\n2. Zoe: 5 punti\nUltimo posto: Zoe", 'con classifica = [("Zoe", 5), ("Max", 9)] doveva stampare 1. Max: 9 punti, 2. Zoe: 5 punti e Ultimo posto: Zoe'),
      tcase(swapRe(c, /classifica\s*=\s*\[[^\]]*\]/, 'classifica = [("Eva", 70), ("Ugo", 80), ("Ida", 60)]'), (o) => o === "1. Ugo: 80 punti\n2. Eva: 70 punti\n3. Ida: 60 punti\nUltimo posto: Ida", 'con classifica = [("Eva", 70), ("Ugo", 80), ("Ida", 60)] doveva vincere Ugo, e l\'ultimo posto era di Ida')),
    expect: "1. Cleo: 50 punti\n2. Bob: 45 punti\n3. Ada: 30 punti\n4. Dan: 20 punti\nUltimo posto: Dan"
  },
  en: {
    title: "Sorting your way: key and lambda",
    theory: [
`<p><code>sorted</code> compares the items as they are: numbers by size, words in alphabetical order, tuples looking at the first value first. With <code>key=</code> you decide <b>what</b> to compare: you give it a function, and <code>sorted</code> calls it on every item and puts them in order by the results.</p>
<p>The function can be written on the spot with <code>lambda</code>: <code>lambda w: len(w)</code> is a function with no name that gets <code>w</code> and gives back <code>len(w)</code>. It's like a <code>def</code> with only a <code>return</code> inside, written in one line.</p>`,
{ code: `words = ["kiwi", "apple", "fig"]
print(sorted(words))                        # ['apple', 'fig', 'kiwi']
print(sorted(words, key=lambda w: len(w)))  # ['fig', 'kiwi', 'apple']: by length
pairs = [("Ada", 30), ("Bob", 10)]
print(min(pairs, key=lambda p: p[1]))       # ('Bob', 10): the lowest score` },
`<p><code>key</code> also works with <code>max</code>, <code>min</code> and <code>sort()</code>, and it can go together with <code>reverse=True</code>. Instead of a lambda you can also give the name of a function that already exists, without brackets: <code>sorted(words, key=len)</code> does the same as the lambda in the example.</p>`],
    task: `The ranking is a list of tuples <code>(name, points)</code>. Print it from the highest score, numbered from 1: <code>1. Cleo: 50 points</code>, and so on. Then print who has the lowest score, found with <code>min</code> and <code>key</code>: <code>Last place: Dan</code>. I'll also try another ranking.`,
    starter: `ranking = [("Ada", 30), ("Bob", 45), ("Cleo", 50), ("Dan", 20)]\n\n`,
    solution: `ranking = [("Ada", 30), ("Bob", 45), ("Cleo", 50), ("Dan", 20)]

ordered = sorted(ranking, key=lambda g: g[1], reverse=True)
for place, player in enumerate(ordered, 1):
    name, points = player
    print(f"{place}. {name}: {points} points")
last = min(ranking, key=lambda g: g[1])
print("Last place:", last[0])`,
    hints: ["Which of the two values of each tuple must decide the order, and in which position is it? And which way does the order go?",
      "sorted of the ranking with key a lambda that gives back the tuple's second value, and reverse=True. A for with enumerate from 1 over the sorted list unpacks each tuple and prints the line. For last place, min of the ranking with the same key, and print the name that's in the tuple."],
    check: (o, c) => o === "1. Cleo: 50 points\n2. Bob: 45 points\n3. Ada: 30 points\n4. Dan: 20 points\nLast place: Dan" && /\blambda\b/.test(c) && /\bsorted\s*\([^\n]*\bkey\s*=/.test(c) && /\bmin\s*\([^\n]*\bkey\s*=/.test(c),
    why: (o) => (o === "1. Cleo: 50 points\n2. Bob: 45 points\n3. Ada: 30 points\n4. Dan: 20 points\nLast place: Dan" ? "The output is right, but the exercise here is sorting with sorted and a lambda in key, and finding last place with min and key." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /ranking\s*=\s*\[[^\]]*\]/, 'ranking = [("Zoe", 5), ("Max", 9)]'), (o) => o === "1. Max: 9 points\n2. Zoe: 5 points\nLast place: Zoe", 'with ranking = [("Zoe", 5), ("Max", 9)] it had to print 1. Max: 9 points, 2. Zoe: 5 points and Last place: Zoe'),
      tcase(swapRe(c, /ranking\s*=\s*\[[^\]]*\]/, 'ranking = [("Eva", 70), ("Ugo", 80), ("Ida", 60)]'), (o) => o === "1. Ugo: 80 points\n2. Eva: 70 points\n3. Ida: 60 points\nLast place: Ida", 'with ranking = [("Eva", 70), ("Ugo", 80), ("Ida", 60)] Ugo had to win, and last place was Ida\'s')),
    expect: "1. Cleo: 50 points\n2. Bob: 45 points\n3. Ada: 30 points\n4. Dan: 20 points\nLast place: Dan"
  }
},
{
  id: "ripasso5", kind: "quiz", review: true, teaches: [],
  it: {
    title: "Ripasso: gli strumenti",
    theory: [`<p>Dizionari, errori e moduli, insieme a quello che sai già.</p>`],
    task: `Rispondi alle domande una alla volta.`,
    quiz: [
      { q: "Cosa stampa?", code: `d = {"a": 1}
d["b"] = d.get("a", 0) + 5
print(d)`, options: ["{'a': 1, 'b': 6}", "{'a': 1, 'b': 5}", "{'b': 6}", "{'a': 6}"], correct: 0, explain: "get(\"a\", 0) trova la chiave a e dà 1; più 5 fa 6, che finisce nella chiave nuova b." },
      { q: "Cosa stampa?", code: `try:
    n = int("tre")
except ValueError:
    print("non è un numero")
print("fine")`, options: ["non è un numero\nfine", "non è un numero", "fine", "3\nfine"], correct: 0, explain: "int(\"tre\") non può diventare un numero: il ValueError viene intercettato, parte il blocco except e poi il programma continua con fine." },
      { q: "Python si ferma con un KeyError alla riga 3. La rubrica è scritta bene: quale riga va corretta?", code: `rubrica = {"Ada": "333", "Bob": "444"}
nome = "ada"
print(rubrica[nome])`, spot: true, correct: 1,
        explain: "Nella rubrica i nomi hanno la maiuscola, e \"ada\" non è \"Ada\": il nome sbagliato nasce alla riga 2, ed è lì che va corretto." },
      { q: "Cosa stampa?", code: `print([n * 10 for n in range(4) if n % 2 == 1])`, options: ["[10, 30]", "[0, 20]", "[10, 20, 30]", "[1, 3]"], correct: 0, explain: "range(4) dà 0, 1, 2, 3; il filtro tiene i dispari, 1 e 3, che diventano 10 e 30." },
      { q: "Cosa stampa?", code: `import math
print(round(math.pi, 1) * 2)`, options: ["6.2", "6.28", "3.1", "6"], correct: 0, explain: "round(math.pi, 1) arrotonda pi greco a una cifra dopo la virgola: 3.1. Per 2 fa 6.2." },
      { q: "Cosa stampa?", code: `from math import sqrt
import random as rnd
print(sqrt(9), rnd.randint(4, 4))`, options: ["3.0 4", "3 4", "9 4", "si ferma: math non è stato importato"], correct: 0, explain: "sqrt arriva da math con from, quindi si scrive senza math. davanti: sqrt(9) fa 3.0. rnd è random con un altro nome, e randint(4, 4) può dare solo 4." },
      { q: "Cosa stampa?", code: `monete = {"Ada": 5, "Bob": 9}
print(sum(monete.values()), sorted(monete.keys())[-1])`, options: ["14 Bob", "14 Ada", "2 Bob", "Ada Bob"], correct: 0, explain: "values() dà le monete, 5 e 9, che sommate fanno 14. keys() dà i nomi: in ordine sono ['Ada', 'Bob'], e l'ultimo è Bob." },
      { q: "Cosa stampa?", code: `s = set([3, 1, 3, 2, 1])
s.add(4)
print(len(s), f"{sum(s) / len(s):.1f}")`, options: ["4 2.5", "6 2.3", "5 2.6", "4 2.50"], correct: 0, explain: "L'insieme tiene 1, 2 e 3 una volta sola, poi arriva il 4: sono 4 valori, che sommati fanno 10. 10 / 4 fa 2.5, scritto con una cifra dopo la virgola." }]
  },
  en: {
    title: "Review: the tools",
    theory: [`<p>Dictionaries, errors and modules, together with what you already know.</p>`],
    task: `Answer the questions one at a time.`,
    quiz: [
      { q: "What does it print?", code: `d = {"a": 1}
d["b"] = d.get("a", 0) + 5
print(d)`, options: ["{'a': 1, 'b': 6}", "{'a': 1, 'b': 5}", "{'b': 6}", "{'a': 6}"], correct: 0, explain: "get(\"a\", 0) finds key a and gives 1; plus 5 is 6, which goes into the new key b." },
      { q: "What does it print?", code: `try:
    n = int("three")
except ValueError:
    print("not a number")
print("done")`, options: ["not a number\ndone", "not a number", "done", "3\ndone"], correct: 0, explain: "int(\"three\") can't become a number: the ValueError is caught, the except block runs and then the program carries on with done." },
      { q: "Python stops with a KeyError on line 3. The phone book is written correctly: which line needs fixing?", code: `phonebook = {"Ada": "333", "Bob": "444"}
name = "ada"
print(phonebook[name])`, spot: true, correct: 1,
        explain: "In the phone book the names have a capital, and \"ada\" isn't \"Ada\": the wrong name comes from line 2, and that's where it needs fixing." },
      { q: "What does it print?", code: `print([n * 10 for n in range(4) if n % 2 == 1])`, options: ["[10, 30]", "[0, 20]", "[10, 20, 30]", "[1, 3]"], correct: 0, explain: "range(4) gives 0, 1, 2, 3; the filter keeps the odd ones, 1 and 3, which become 10 and 30." },
      { q: "What does it print?", code: `import math
print(round(math.pi, 1) * 2)`, options: ["6.2", "6.28", "3.1", "6"], correct: 0, explain: "round(math.pi, 1) rounds pi to one digit after the point: 3.1. Times 2 is 6.2." },
      { q: "What does it print?", code: `from math import sqrt
import random as rnd
print(sqrt(9), rnd.randint(4, 4))`, options: ["3.0 4", "3 4", "9 4", "it stops: math wasn't imported"], correct: 0, explain: "sqrt comes from math with from, so you write it without math. in front: sqrt(9) is 3.0. rnd is random with another name, and randint(4, 4) can only give 4." },
      { q: "What does it print?", code: `coins = {"Ada": 5, "Bob": 9}
print(sum(coins.values()), sorted(coins.keys())[-1])`, options: ["14 Bob", "14 Ada", "2 Bob", "Ada Bob"], correct: 0, explain: "values() gives the coins, 5 and 9, which add up to 14. keys() gives the names: in order they're ['Ada', 'Bob'], and the last one is Bob." },
      { q: "What does it print?", code: `s = set([3, 1, 3, 2, 1])
s.add(4)
print(len(s), f"{sum(s) / len(s):.1f}")`, options: ["4 2.5", "6 2.3", "5 2.6", "4 2.50"], correct: 0, explain: "The set keeps 1, 2 and 3 once each, then 4 comes in: that's 4 values, which add up to 10. 10 / 4 is 2.5, written with one digit after the point." }]
  }
},
{
  id: "build5", build: true, part: 7, from: "build5a", teaches: [], rig: "b // 2",
  it: {
    title: "Costruisci: indovina il numero, parte 7",
    sample: ["Ada", "medio", "trenta", "30", "12", "25"],
    theory: [
`<p>Parte 7: i <b>livelli</b>. Dopo il nome il giocatore sceglie <code>facile</code> (da 1 a 10), <code>medio</code> (da 1 a 50) o <code>difficile</code> (da 1 a 100). Tieni i livelli in un dizionario e prendi il massimo con <code>get</code>: un livello che non esiste vale come facile. Il segreto si sceglie dopo il livello, da 1 al massimo.</p>
<p>Il fuori campo ora dipende dal livello, quindi <code>verdetto</code> e <code>partita</code> ricevono anche il massimo. Il saluto si divide in due righe, perché il livello si sceglie dopo il nome. I tentativi restano 5 a ogni livello: a difficile serve un po' di strategia.</p>
<pre class="term-sample">Come ti chiami? Ada
Ciao Ada!
Livello (facile/medio/difficile)? medio
Ho un numero segreto da 1 a 50.
Il tuo numero? trenta
Scrivi un numero!
Il tuo numero? 30
Troppo alto!
Il tuo numero? 12
Troppo basso!
Il tuo numero? 25
Indovinato!
Ce l'hai fatta! Tentativi: 3, punti: 30</pre>`],
    task: `Fai crescere il gioco con i livelli. Per controllarlo truccherò i dadi: saprò io quale numero esce.`,
    solution: `import random

max_tentativi = 5
livelli = {"facile": 10, "medio": 50, "difficile": 100}

def verdetto(n, segreto, massimo):
    if n < 1 or n > massimo:
        return f"Fuori dal campo: scegli da 1 a {massimo}!"
    elif n == segreto:
        return "Indovinato!"
    elif n < segreto:
        return "Troppo basso!"
    return "Troppo alto!"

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

nome = input("Come ti chiami? ")
print(f"Ciao {nome}!")
scelta = input("Livello (facile/medio/difficile)? ")
massimo = livelli.get(scelta, 10)
segreto = random.randint(1, massimo)
print(f"Ho un numero segreto da 1 a {massimo}.")
tentativi = partita(segreto, massimo)
if tentativi > 0:
    print(f"Ce l'hai fatta! Tentativi: {tentativi}, punti: {punti_per(tentativi)}")
else:
    print(f"Tentativi finiti! Il segreto era {segreto}. Punti: 0")`,
    hints: ["Dove tieni i livelli, e cosa succede se il livello scritto non c'è? Quali funzioni devono sapere il massimo, e quando va scelto il segreto?",
      "In cima il dizionario dei livelli. verdetto e partita ricevono anche il massimo, e il fuori campo lo usa. Sotto: nome, saluto, scelta del livello, massimo con get (10 se manca), segreto con randint da 1 al massimo e la riga con il massimo."],
    check: gameCheck("it", 7, [/randint/, /\btry\b/, /def\s+leggi_numero\s*\(/, /\.get\s*\(/]), expect: (x) => gameExpect("it", 7, x.inputs, x.out),
    tests: gameTests("it", 7, [["Ada", "medio", "trenta", "30", "12", "25"], ["Bob", "boh", "11", "5"], ["Cleo", "difficile", "1", "2", "3", "4", "99"]])
  },
  en: {
    title: "Build: guess the number, part 7",
    sample: ["Ada", "medium", "thirty", "30", "12", "25"],
    theory: [
`<p>Part 7: the <b>levels</b>. After the name the player picks <code>easy</code> (1 to 10), <code>medium</code> (1 to 50) or <code>hard</code> (1 to 100). Keep the levels in a dictionary and take the top with <code>get</code>: a level that doesn't exist counts as easy. The secret is picked after the level, from 1 to the top.</p>
<p>Out of range now depends on the level, so <code>verdict</code> and <code>play</code> also receive the top. The hello splits into two lines, because the level is chosen after the name. The attempts stay 5 at every level: on hard you need some strategy.</p>
<pre class="term-sample">What's your name? Ada
Hi Ada!
Level (easy/medium/hard)? medium
I have a secret number from 1 to 50.
Your number? thirty
Type a number!
Your number? 30
Too high!
Your number? 12
Too low!
Your number? 25
You got it!
You made it! Attempts: 3, points: 30</pre>`],
    task: `Grow the game with the levels. To check it I'll load the dice: I'll know which number comes up.`,
    solution: `import random

max_attempts = 5
levels = {"easy": 10, "medium": 50, "hard": 100}

def verdict(n, secret, top):
    if n < 1 or n > top:
        return f"Out of range: pick from 1 to {top}!"
    elif n == secret:
        return "You got it!"
    elif n < secret:
        return "Too low!"
    return "Too high!"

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

name = input("What's your name? ")
print(f"Hi {name}!")
choice = input("Level (easy/medium/hard)? ")
top = levels.get(choice, 10)
secret = random.randint(1, top)
print(f"I have a secret number from 1 to {top}.")
attempts = play(secret, top)
if attempts > 0:
    print(f"You made it! Attempts: {attempts}, points: {points_for(attempts)}")
else:
    print(f"Out of attempts! The secret was {secret}. Points: 0")`,
    hints: ["Where do you keep the levels, and what happens if the level typed isn't there? Which functions need to know the top, and when should the secret be picked?",
      "At the top the levels dictionary. verdict and play also receive the top, and out of range uses it. Below: name, hello, level choice, top with get (10 if missing), secret with randint from 1 to the top and the line with the top."],
    check: gameCheck("en", 7, [/randint/, /\btry\b/, /def\s+read_number\s*\(/, /\.get\s*\(/]), expect: (x) => gameExpect("en", 7, x.inputs, x.out),
    tests: gameTests("en", 7, [["Ada", "medium", "thirty", "30", "12", "25"], ["Bob", "what", "11", "5"], ["Cleo", "hard", "1", "2", "3", "4", "99"]])
  }
},
{
  id: "boss5", boss: true, teaches: [],
  it: {
    title: "La rubrica capricciosa",
    theory: [`<p>Tre bug: due hanno la stessa causa (ricordi la prima regola della cartella 00_inizio?), il terzo è un errore di aritmetica. Nessuno dei tre ferma il programma: confronta bene l'output con quello richiesto.</p>`],
    task: `Correggi il programma: deve stampare il numero di Ada, la lista dei nomi che iniziano con A e la metà dei contatti arrotondata per difetto: <code>333 111</code>, <code>['Ada', 'Alan']</code> e <code>Metà: 1</code>. Proverò anche con più contatti.`,
    starter: `rubrica = {"Ada": "333 111", "Alan": "333 222", "Grace": "333 333"}\n\ntry:\n    print(rubrica["ada"])\nexcept KeyError:\n    print("Contatto non trovato")\n\ncon_a = [nome for nome in rubrica if nome[0] == "a"]\nprint(con_a)\nprint("Metà:", len(rubrica) / 2)\n`,
    solution: `rubrica = {"Ada": "333 111", "Alan": "333 222", "Grace": "333 333"}

try:
    print(rubrica["Ada"])
except KeyError:
    print("Contatto non trovato")

con_a = [nome for nome in rubrica if nome[0] == "A"]
print(con_a)
print("Metà:", len(rubrica) // 2)`,
    hints: ["La chiave che cerchi è scritta come quella nel dizionario? E la lettera con cui confronti l'iniziale?",
      "Per la metà: quale operazione divide senza lasciare la virgola?"],
    check: (o) => o === "333 111\n['Ada', 'Alan']\nMetà: 1",
    tests: (c) => [tcase(c.replace(/"Grace":\s*"333 333"\s*\}/, '"Grace": "333 333", "Anna": "333 444", "Bea": "333 555"}'), (o) => lastLines(o, 2) === "['Ada', 'Alan', 'Anna']\nMetà: 2", "con cinque contatti doveva trovare Ada, Alan e Anna, e Metà: 2")],
    expect: "333 111\n['Ada', 'Alan']\nMetà: 1"
  },
  en: {
    title: "The moody phone book",
    theory: [`<p>Three bugs: two have the same cause (remember the first rule of the 00_start folder?), the third is an arithmetic mistake. None of them stops the program: compare the output carefully with the one required.</p>`],
    task: `Fix the program: it must print Ada's number, the list of names starting with A and half the contacts rounded down: <code>333 111</code>, <code>['Ada', 'Alan']</code> and <code>Half: 1</code>. I'll also try more contacts.`,
    starter: `phonebook = {"Ada": "333 111", "Alan": "333 222", "Grace": "333 333"}\n\ntry:\n    print(phonebook["ada"])\nexcept KeyError:\n    print("Contact not found")\n\nwith_a = [name for name in phonebook if name[0] == "a"]\nprint(with_a)\nprint("Half:", len(phonebook) / 2)\n`,
    solution: `phonebook = {"Ada": "333 111", "Alan": "333 222", "Grace": "333 333"}

try:
    print(phonebook["Ada"])
except KeyError:
    print("Contact not found")

with_a = [name for name in phonebook if name[0] == "A"]
print(with_a)
print("Half:", len(phonebook) // 2)`,
    hints: ["Is the key you're looking for written like the one in the dictionary? And the letter you compare the initial with?",
      "For the half: which operation divides without leaving decimals?"],
    check: (o) => o === "333 111\n['Ada', 'Alan']\nHalf: 1",
    tests: (c) => [tcase(c.replace(/"Grace":\s*"333 333"\s*\}/, '"Grace": "333 333", "Anna": "333 444", "Bea": "333 555"}'), (o) => lastLines(o, 2) === "['Ada', 'Alan', 'Anna']\nHalf: 2", "with five contacts it had to find Ada, Alan and Anna, and Half: 2")],
    expect: "333 111\n['Ada', 'Alan']\nHalf: 1"
  }
}
];
