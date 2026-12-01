
/* ---------- 03_cicli: for and range, counters, lists, changing lists, positions, while, break ---------- */
const table = (n) => Array.from({ length: 10 }, (_, k) => `${n} x ${k + 1} = ${n * (k + 1)}`).join("\n");
const menu = (lang, ins) => {
  const it = lang === "it", out = [];
  for (const w of ins) {
    if (w === (it ? "esci" : "exit")) { out.push(it ? "Ciao!" : "Bye!"); return out.join("\n"); }
    out.push(w === (it ? "aiuto" : "help") ? (it ? "Comandi: aiuto, esci" : "Commands: help, exit") : (it ? `Comando sconosciuto: ${w}` : `Unknown command: ${w}`));
  }
  return null;
};

const C03 = [
{
  id: "for", teaches: ["for", "range"],
  it: {
    title: "Ripetere con for",
    theory: [
`<p>Il ciclo <code>for</code> ripete un blocco di righe. Con <code>range()</code> ottieni una sequenza di numeri: a ogni giro, la variabile del ciclo prende il numero successivo.</p>`,
{ code: `for i in range(3):
    print("giro", i)

for n in range(1, 4):
    print(n, "al quadrato fa", n ** 2)` },
`<p><code>range(3)</code> conta 0, 1, 2: parte da 0 e l'ultimo numero è escluso. <code>range(1, 4)</code> conta 1, 2, 3. Come per l'if, il blocco del for ha i due punti e il rientro.</p>`],
    task: `Usando la variabile <code>numero</code>, stampa la sua tabellina da 1 a 10, una riga per volta: <code>7 x 1 = 7</code>, <code>7 x 2 = 14</code> e così via fino a <code>7 x 10 = 70</code>. Proverò anche con un altro numero.`,
    starter: `numero = 7\n\n`,
    solution: `numero = 7

for i in range(1, 11):
    print(f"{numero} x {i} = {numero * i}")`,
    hints: ["Quante righe deve stampare il ciclo, e da quale numero a quale? Quale range ti dà proprio quei numeri?",
      "Un for con il range che va da 1 a 10 compreso (ricorda che l'ultimo è escluso); dentro, un print con una f-string: il numero, la x, il contatore e il prodotto."],
    check: (o, c) => o === table(7) && /\bfor\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /numero\s*=\s*7/, "numero = 3"), (o) => o === table(3), "con numero = 3 doveva stampare la tabellina del 3")),
    expect: table(7)
  },
  en: {
    title: "Repeating with for",
    theory: [
`<p>The <code>for</code> loop repeats a block of lines. With <code>range()</code> you get a sequence of numbers: on each round, the loop variable takes the next number.</p>`,
{ code: `for i in range(3):
    print("round", i)

for n in range(1, 4):
    print(n, "squared is", n ** 2)` },
`<p><code>range(3)</code> counts 0, 1, 2: it starts from 0 and the last number is left out. <code>range(1, 4)</code> counts 1, 2, 3. As with if, the for's block has a colon and indentation.</p>`],
    task: `Using the variable <code>number</code>, print its times table from 1 to 10, one line at a time: <code>7 x 1 = 7</code>, <code>7 x 2 = 14</code> and so on up to <code>7 x 10 = 70</code>. I'll also try another number.`,
    starter: `number = 7\n\n`,
    solution: `number = 7

for i in range(1, 11):
    print(f"{number} x {i} = {number * i}")`,
    hints: ["How many lines must the loop print, and from which number to which? Which range gives you exactly those numbers?",
      "A for with the range from 1 to 10 included (remember the last one is left out); inside, a print with an f-string: the number, the x, the counter and the product."],
    check: (o, c) => o === table(7) && /\bfor\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /number\s*=\s*7/, "number = 3"), (o) => o === table(3), "with number = 3 it had to print the 3 times table")),
    expect: table(7)
  }
},
{
  id: "step", teaches: ["range3"],
  it: {
    title: "Contare a salti: il passo",
    theory: [
`<p><code>range</code> può avere un terzo numero, il <b>passo</b>: di quanto cambia il numero a ogni giro. <code>range(2, 11, 2)</code> conta 2, 4, 6, 8, 10.</p>`,
{ code: `for n in range(2, 11, 2):
    print(n)` },
`<p>Con un passo negativo il ciclo conta all'indietro: <code>range(5, 0, -1)</code> fa 5, 4, 3, 2, 1. Il secondo numero resta sempre escluso: per arrivare fino a 0 devi fermarti un passo più in là, per esempio a -1.</p>`,
{ code: `for n in range(3, 0, -1):
    print(n)
print("Via!")` }],
    task: `Conto alla rovescia del razzo: partendo da <code>partenza</code>, stampa i numeri scendendo di 5 alla volta fino a 0 compreso, uno per riga, e poi <code>Decollo!</code>. Con 20 deve uscire 20, 15, 10, 5, 0 e Decollo!. Usa un for con il passo di range. Lo proverò anche con un'altra partenza.`,
    starter: `partenza = 20\n\n`,
    solution: `partenza = 20

for n in range(partenza, -1, -5):
    print(n)
print("Decollo!")`,
    hints: ["Il passo è positivo o negativo? E quale numero metti come fine, visto che la fine è esclusa e lo 0 deve comparire?",
      "Un for con un range che parte da partenza, si ferma a -1 (così lo 0 è compreso) e ha passo -5; dentro, il print del numero. Il Decollo! dopo il ciclo, senza rientro."],
    check: (o, c) => o === "20\n15\n10\n5\n0\nDecollo!" && /range\s*\([^()]*,[^()]*,[^()]*\)/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /partenza\s*=\s*20\b/, "partenza = 15"), (o) => o === "15\n10\n5\n0\nDecollo!", "con partenza = 15 doveva stampare 15, 10, 5, 0 e Decollo!")),
    expect: "20\n15\n10\n5\n0\nDecollo!"
  },
  en: {
    title: "Counting in steps",
    theory: [
`<p><code>range</code> can take a third number, the <b>step</b>: how much the number changes at each round. <code>range(2, 11, 2)</code> counts 2, 4, 6, 8, 10.</p>`,
{ code: `for n in range(2, 11, 2):
    print(n)` },
`<p>With a negative step the loop counts backwards: <code>range(5, 0, -1)</code> gives 5, 4, 3, 2, 1. The second number is always left out: to get down to 0 you have to stop one step further, for example at -1.</p>`,
{ code: `for n in range(3, 0, -1):
    print(n)
print("Go!")` }],
    task: `Rocket countdown: starting from <code>start</code>, print the numbers going down by 5 each time, down to 0 included, one per line, then <code>Liftoff!</code>. With 20 the output must be 20, 15, 10, 5, 0 and Liftoff!. Use a for with range's step. I'll also try it with another start.`,
    starter: `start = 20\n\n`,
    solution: `start = 20

for n in range(start, -1, -5):
    print(n)
print("Liftoff!")`,
    hints: ["Is the step positive or negative? And which number do you put as the end, since the end is left out and 0 must show up?",
      "A for with a range that starts from start, stops at -1 (so 0 is included) and has step -5; inside, print the number. Liftoff! after the loop, not indented."],
    check: (o, c) => o === "20\n15\n10\n5\n0\nLiftoff!" && /range\s*\([^()]*,[^()]*,[^()]*\)/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /start\s*=\s*20\b/, "start = 15"), (o) => o === "15\n10\n5\n0\nLiftoff!", "with start = 15 it had to print 15, 10, 5, 0 and Liftoff!")),
    expect: "20\n15\n10\n5\n0\nLiftoff!"
  }
},
{
  id: "rangeq", kind: "quiz", teaches: [],
  it: {
    title: "Prevedi: range e cicli",
    theory: [
`<p>Per prevedere un ciclo fai come Python: annota il valore della variabile a ogni giro, e ricorda che la fine di <code>range</code> è sempre esclusa. Guarda anche i rientri: solo le righe rientrate si ripetono.</p>`,
{ code: `for n in range(10, 31, 10):
    print(n)
print("Fine")` },
`<p>Qui <code>n</code> vale 10, poi 20, poi 30: il 31 è escluso. <code>Fine</code> non è rientrato, quindi esce una volta sola, dopo il ciclo.</p>`],
    task: `Prevedi cosa stampa ogni ciclo.`,
    quiz: [
      { code: `for i in range(2, 9, 3):
    print(i)`, options: ["2\n5\n8", "2\n5\n8\n11", "2\n3\n4\n5\n6\n7\n8", "3\n6\n9"], correct: 0, explain: "Parte da 2 e aggiunge 3 a ogni giro: 2, 5, 8. L'11 supererebbe il 9, che è escluso." },
      { code: `for i in range(5, 0, -2):
    print(i)`, options: ["5\n3\n1", "5\n3\n1\n-1", "5\n4\n3\n2\n1", "1\n3\n5"], correct: 0, explain: "Passo -2: 5, 3, 1. Il -1 sarebbe oltre lo 0, che è escluso." },
      { code: `totale = 0
for i in range(1, 4):
    totale += i
print(totale)`, options: ["6", "3", "1\n3\n6", "10"], correct: 0, explain: "i vale 1, 2, 3 e totale li accumula: 6. Il print è fuori dal ciclo, quindi stampa una volta sola." },
      { code: `for i in range(2):
    print("a")
    print("b")
print("c")`, options: ["a\nb\na\nb\nc", "a\na\nb\nc", "a\nb\nc\na\nb\nc", "a\nb\nc"], correct: 0, explain: "Il blocco del ciclo (a e b) si ripete due volte; c è fuori e parte alla fine." }]
  },
  en: {
    title: "Predict: range and loops",
    theory: [
`<p>To predict a loop, do as Python does: write down the variable's value on each round, and remember that the end of <code>range</code> is always left out. Watch the indentation too: only the indented lines repeat.</p>`,
{ code: `for n in range(10, 31, 10):
    print(n)
print("Done")` },
`<p>Here <code>n</code> is 10, then 20, then 30: 31 is left out. <code>Done</code> isn't indented, so it comes out only once, after the loop.</p>`],
    task: `Predict what each loop prints.`,
    quiz: [
      { code: `for i in range(2, 9, 3):
    print(i)`, options: ["2\n5\n8", "2\n5\n8\n11", "2\n3\n4\n5\n6\n7\n8", "3\n6\n9"], correct: 0, explain: "It starts from 2 and adds 3 each round: 2, 5, 8. 11 would go past 9, which is left out." },
      { code: `for i in range(5, 0, -2):
    print(i)`, options: ["5\n3\n1", "5\n3\n1\n-1", "5\n4\n3\n2\n1", "1\n3\n5"], correct: 0, explain: "Step -2: 5, 3, 1. -1 would be past 0, which is left out." },
      { code: `total = 0
for i in range(1, 4):
    total += i
print(total)`, options: ["6", "3", "1\n3\n6", "10"], correct: 0, explain: "i is 1, 2, 3 and total adds them up: 6. The print is outside the loop, so it prints just once." },
      { code: `for i in range(2):
    print("a")
    print("b")
print("c")`, options: ["a\nb\na\nb\nc", "a\na\nb\nc", "a\nb\nc\na\nb\nc", "a\nb\nc"], correct: 0, explain: "The loop's block (a and b) repeats twice; c is outside and runs at the end." }]
  }
},
{
  id: "count", kind: "order", indent: true, teaches: [],
  it: {
    title: "Contare e sommare",
    theory: [
`<p>Due schemi che userai sempre: il <b>contatore</b> parte da 0 e cresce di 1 quando succede qualcosa; l'<b>accumulatore</b> parte da 0 e ci aggiungi dei valori. Dentro il blocco del for puoi mettere un if: così conti solo certi numeri.</p>`,
{ code: `pari = 0
somma = 0
for n in range(1, 11):
    somma += n
    if n % 2 == 0:
        pari += 1
print("Somma:", somma)
print("Pari:", pari)` },
`<p>Guarda i rientri: <code>somma += n</code> è dentro il for (4 spazi), <code>pari += 1</code> è dentro l'if che è dentro il for (8 spazi), i print sono fuori da tutto.</p>`],
    task: `Metti in ordine le righe e sistema i rientri: il programma conta quanti numeri da 1 a 50 sono multipli di 7 e ne fa la somma. Deve stampare <code>Multipli: 7</code> e <code>Somma: 196</code>. Lo proverò anche con un altro limite al posto di 50.`,
    lines: [`conta = 0`, `somma = 0`, `for n in range(1, 51):`, `    if n % 7 == 0:`, `        conta += 1`, `        somma += n`, `print("Multipli:", conta)`, `print("Somma:", somma)`],
    hints: ["Quali righe vanno prima del ciclo, quali dentro, quali dentro l'if e quali dopo?",
      "In cima i due valori a zero, poi il for e, rientrato, l'if con il resto della divisione per 7. Le due righe che aumentano conta e somma stanno dentro l'if, con due rientri. I print alla fine, senza rientro."],
    check: (o) => o === "Multipli: 7\nSomma: 196",
    tests: (c) => tlist(tcase(swapRe(c, /range\(1,\s*51\)/, "range(1, 22)"), (o) => o === "Multipli: 3\nSomma: 42", "fino a 21 doveva trovare 3 multipli, con somma 42")),
    expect: "Multipli: 7\nSomma: 196"
  },
  en: {
    title: "Counting and adding up",
    theory: [
`<p>Two patterns you'll use all the time: the <b>counter</b> starts at 0 and goes up by 1 when something happens; the <b>accumulator</b> starts at 0 and you add values to it. Inside the for's block you can put an if: that way you count only some numbers.</p>`,
{ code: `evens = 0
total = 0
for n in range(1, 11):
    total += n
    if n % 2 == 0:
        evens += 1
print("Total:", total)
print("Evens:", evens)` },
`<p>Look at the indentation: <code>total += n</code> is inside the for (4 spaces), <code>evens += 1</code> is inside the if, which is inside the for (8 spaces), the prints are outside everything.</p>`],
    task: `Put the lines in order and set the indentation: the program counts how many numbers from 1 to 50 are multiples of 7 and adds them up. It must print <code>Multiples: 7</code> and <code>Sum: 196</code>. I'll also try it with another limit instead of 50.`,
    lines: [`count = 0`, `total = 0`, `for n in range(1, 51):`, `    if n % 7 == 0:`, `        count += 1`, `        total += n`, `print("Multiples:", count)`, `print("Sum:", total)`],
    hints: ["Which lines go before the loop, which inside, which inside the if and which after?",
      "At the top the two values at zero, then the for and, indented, the if with the remainder of dividing by 7. The two lines that increase count and total go inside the if, with two indents. The prints at the end, not indented."],
    check: (o) => o === "Multiples: 7\nSum: 196",
    tests: (c) => tlist(tcase(swapRe(c, /range\(1,\s*51\)/, "range(1, 22)"), (o) => o === "Multiples: 3\nSum: 42", "up to 21 it had to find 3 multiples, adding up to 42")),
    expect: "Multiples: 7\nSum: 196"
  }
},
{
  id: "list", teaches: ["list", "index", "negindex"],
  it: {
    title: "Liste",
    theory: [
`<p>Una <b>lista</b> tiene più valori in ordine, tra parentesi quadre e separati da virgole. Ogni elemento ha una <b>posizione</b>, l'indice, che parte da 0: il primo elemento è <code>lista[0]</code>, il secondo <code>lista[1]</code>.</p>`,
{ code: `spesa = ["latte", "pane", "uova"]
print(spesa[0])     # latte: il primo
print(spesa[2])     # uova: il terzo
print(spesa[-1])    # uova: l'ultimo` },
`<p>Gli indici <b>negativi</b> contano dalla fine: <code>-1</code> è l'ultimo, <code>-2</code> il penultimo. Sono comodi perché funzionano anche quando non sai quanto è lunga la lista.</p>`],
    task: `Dalla classifica stampa, uno per riga: il primo, il secondo, l'ultimo e il penultimo, usando gli indici negativi per gli ultimi due. Deve uscire <code>Ada</code>, <code>Bob</code>, <code>Dan</code> e <code>Cleo</code>. Proverò anche con un'altra classifica.`,
    starter: `classifica = ["Ada", "Bob", "Cleo", "Dan"]\n\n`,
    solution: `classifica = ["Ada", "Bob", "Cleo", "Dan"]

print(classifica[0])
print(classifica[1])
print(classifica[-1])
print(classifica[-2])`,
    hints: ["Da quale numero partono gli indici? E se -1 è l'ultimo, come si indica il penultimo?",
      "Quattro print: gli indici 0 e 1 per i primi due, -1 e -2 per l'ultimo e il penultimo."],
    check: (o, c) => o === "Ada\nBob\nDan\nCleo" && /\[\s*-\s*1\s*\]/.test(c) && /\[\s*-\s*2\s*\]/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /classifica\s*=\s*\[[^\]]*\]/, 'classifica = ["Eva", "Fede", "Gio"]'), (o) => o === "Eva\nFede\nGio\nFede", 'con classifica = ["Eva", "Fede", "Gio"] doveva stampare Eva, Fede, Gio e Fede')),
    expect: "Ada\nBob\nDan\nCleo"
  },
  en: {
    title: "Lists",
    theory: [
`<p>A <b>list</b> holds several values in order, between square brackets and separated by commas. Each item has a <b>position</b>, the index, which starts at 0: the first item is <code>list[0]</code>, the second <code>list[1]</code>.</p>`,
{ code: `shopping = ["milk", "bread", "eggs"]
print(shopping[0])    # milk: the first
print(shopping[2])    # eggs: the third
print(shopping[-1])   # eggs: the last` },
`<p><b>Negative</b> indexes count from the end: <code>-1</code> is the last, <code>-2</code> the second to last. They're handy because they work even when you don't know how long the list is.</p>`],
    task: `From the ranking print, one per line: the first, the second, the last and the second to last, using negative indexes for the last two. The output must be <code>Ada</code>, <code>Bob</code>, <code>Dan</code> and <code>Cleo</code>. I'll also try another ranking.`,
    starter: `ranking = ["Ada", "Bob", "Cleo", "Dan"]\n\n`,
    solution: `ranking = ["Ada", "Bob", "Cleo", "Dan"]

print(ranking[0])
print(ranking[1])
print(ranking[-1])
print(ranking[-2])`,
    hints: ["Which number do indexes start from? And if -1 is the last, how do you point at the second to last?",
      "Four prints: indexes 0 and 1 for the first two, -1 and -2 for the last and the second to last."],
    check: (o, c) => o === "Ada\nBob\nDan\nCleo" && /\[\s*-\s*1\s*\]/.test(c) && /\[\s*-\s*2\s*\]/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /ranking\s*=\s*\[[^\]]*\]/, 'ranking = ["Eva", "Fede", "Gio"]'), (o) => o === "Eva\nFede\nGio\nFede", 'with ranking = ["Eva", "Fede", "Gio"] it had to print Eva, Fede, Gio and Fede')),
    expect: "Ada\nBob\nDan\nCleo"
  }
},
{
  id: "listlen", teaches: ["len", "in"], sample: ["Eva"],
  it: {
    title: "Quanti sono e chi c'è: len e in",
    theory: [
`<p>Due domande che farai spesso a una lista. <code>len(lista)</code> dice <b>quanti</b> elementi ha. <code>valore in lista</code> dice se un valore <b>c'è</b>: dà <code>True</code> o <code>False</code>, quindi si usa benissimo dentro un <code>if</code>.</p>`,
{ code: `spesa = ["latte", "pane", "uova"]
print(len(spesa))         # 3
print("pane" in spesa)    # True
if "burro" in spesa:
    print("C'è il burro")
else:
    print("Manca il burro")` },
`<p><code>in</code> cerca il valore identico, maiuscole comprese: <code>"Pane" in spesa</code> dà <code>False</code>.</p>`],
    task: `Stampa quanti giocatori ci sono in classifica, così: <code>In classifica ci sono 4 giocatori</code>. Poi chiedi un nome all'utente e rispondi <code>Eva non è in classifica</code> oppure <code>Bob è in classifica</code>, con il nome scritto. Proverò con altri nomi e un'altra classifica.`,
    starter: `classifica = ["Ada", "Bob", "Cleo", "Dan"]\n\n`,
    solution: `classifica = ["Ada", "Bob", "Cleo", "Dan"]

print(f"In classifica ci sono {len(classifica)} giocatori")
nome = input("Chi cerchi? ")
if nome in classifica:
    print(f"{nome} è in classifica")
else:
    print(f"{nome} non è in classifica")`,
    hints: ["Quale funzione conta gli elementi di una lista? E come chiedi a Python se il nome scritto sta nella lista?",
      "Una f-string con len() della lista; poi input() del nome e un if con in: nel blocco la frase di chi c'è, nell'else quella di chi non c'è."],
    check: (o, c, x) => /len\s*\(/.test(c) && /\bin\s+classifica\b/.test(c) && x.inputs.length === 1 && o === `In classifica ci sono 4 giocatori\n${x.inputs[0]} ${["Ada", "Bob", "Cleo", "Dan"].includes(x.inputs[0]) ? "è" : "non è"} in classifica`,
    expect: (x) => (x.inputs.length === 1 ? `In classifica ci sono 4 giocatori\n${x.inputs[0]} ${["Ada", "Bob", "Cleo", "Dan"].includes(x.inputs[0]) ? "è" : "non è"} in classifica` : null),
    tests: (c) => tlist(
      tcase(c, (o) => o === "In classifica ci sono 4 giocatori\nBob è in classifica", "rispondendo Bob doveva dire Bob è in classifica", { inputs: ["Bob"] }),
      tcase(c, (o) => o === "In classifica ci sono 4 giocatori\nbob non è in classifica", "rispondendo bob, minuscolo, doveva dire bob non è in classifica", { inputs: ["bob"] }),
      tcase(swapRe(c, /classifica\s*=\s*\[[^\]]*\]/, 'classifica = ["Eva", "Fede"]'), (o) => o === "In classifica ci sono 2 giocatori\nEva è in classifica", 'con classifica = ["Eva", "Fede"] e la risposta Eva doveva dire 2 giocatori ed Eva è in classifica', { inputs: ["Eva"] }))
  },
  en: {
    title: "How many and who's there: len and in",
    theory: [
`<p>Two questions you'll often ask a list. <code>len(list)</code> says <b>how many</b> items it has. <code>value in list</code> says whether a value <b>is there</b>: it gives <code>True</code> or <code>False</code>, so it works great inside an <code>if</code>.</p>`,
{ code: `shopping = ["milk", "bread", "eggs"]
print(len(shopping))         # 3
print("bread" in shopping)   # True
if "butter" in shopping:
    print("There's butter")
else:
    print("No butter")` },
`<p><code>in</code> looks for the identical value, capitals included: <code>"Bread" in shopping</code> gives <code>False</code>.</p>`],
    task: `Print how many players there are in the ranking, like this: <code>There are 4 players in the ranking</code>. Then ask the user for a name and answer <code>Eva isn't in the ranking</code> or <code>Bob is in the ranking</code>, with the name typed. I'll try other names and another ranking.`,
    starter: `ranking = ["Ada", "Bob", "Cleo", "Dan"]\n\n`,
    solution: `ranking = ["Ada", "Bob", "Cleo", "Dan"]

print(f"There are {len(ranking)} players in the ranking")
name = input("Who are you looking for? ")
if name in ranking:
    print(f"{name} is in the ranking")
else:
    print(f"{name} isn't in the ranking")`,
    hints: ["Which function counts the items of a list? And how do you ask Python whether the name typed is in the list?",
      "An f-string with len() of the list; then input() for the name and an if with in: in the block the sentence for who's there, in the else the one for who isn't."],
    check: (o, c, x) => /len\s*\(/.test(c) && /\bin\s+ranking\b/.test(c) && x.inputs.length === 1 && o === `There are 4 players in the ranking\n${x.inputs[0]} ${["Ada", "Bob", "Cleo", "Dan"].includes(x.inputs[0]) ? "is" : "isn't"} in the ranking`,
    expect: (x) => (x.inputs.length === 1 ? `There are 4 players in the ranking\n${x.inputs[0]} ${["Ada", "Bob", "Cleo", "Dan"].includes(x.inputs[0]) ? "is" : "isn't"} in the ranking` : null),
    tests: (c) => tlist(
      tcase(c, (o) => o === "There are 4 players in the ranking\nBob is in the ranking", "answering Bob it had to say Bob is in the ranking", { inputs: ["Bob"] }),
      tcase(c, (o) => o === "There are 4 players in the ranking\nbob isn't in the ranking", "answering bob, lowercase, it had to say bob isn't in the ranking", { inputs: ["bob"] }),
      tcase(swapRe(c, /ranking\s*=\s*\[[^\]]*\]/, 'ranking = ["Eva", "Fede"]'), (o) => o === "There are 2 players in the ranking\nEva is in the ranking", 'with ranking = ["Eva", "Fede"] and the answer Eva it had to say 2 players and Eva is in the ranking', { inputs: ["Eva"] }))
  }
},
{
  id: "listmod", teaches: ["m:append", "m:remove"],
  it: {
    title: "Modificare una lista",
    theory: [
`<p>Le liste si possono cambiare: <code>append()</code> aggiunge in fondo, <code>remove()</code> toglie un elemento (il primo uguale a quello che dai) e con l'indice sostituisci un elemento: <code>lista[1] = "nuovo"</code>.</p>`,
{ code: `spesa = ["latte", "pane"]
spesa.append("uova")     # ["latte", "pane", "uova"]
spesa.remove("latte")    # ["pane", "uova"]
spesa[0] = "pane nero"   # ["pane nero", "uova"]
print(spesa)` }],
    task: `Prepara lo zaino per l'avventura: sostituisci la <code>corda</code> con una <code>torcia</code> usando l'indice, aggiungi una <code>bussola</code> in fondo e togli la <code>mela</code>. Poi stampa lo zaino: <code>['torcia', 'mappa', 'bussola']</code>. Le tre modifiche puoi farle nell'ordine che vuoi. Proverò anche con uno zaino diverso.`,
    starter: `zaino = ["mela", "corda", "mappa"]\n\n`,
    solution: `zaino = ["mela", "corda", "mappa"]

zaino[1] = "torcia"
zaino.append("bussola")
zaino.remove("mela")
print(zaino)`,
    hints: ["In che posizione si trova la corda, contando da 0? Quale strumento aggiunge in fondo e quale toglie?",
      "Prima la sostituzione con l'indice della corda, poi append con la bussola, poi remove con la mela; infine stampa la lista."],
    check: (o, c) => o === "['torcia', 'mappa', 'bussola']" && /zaino\s*\[\s*-?\d+\s*\]\s*=/.test(c) && /\.append\s*\(/.test(c) && /\.remove\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /zaino\s*=\s*\["mela", "corda", "mappa"\]/, 'zaino = ["mela", "corda", "mappa", "pane"]'), (o) => o === "['torcia', 'mappa', 'pane', 'bussola']",
      'con zaino = ["mela", "corda", "mappa", "pane"] doveva stampare [\'torcia\', \'mappa\', \'pane\', \'bussola\']')),
    expect: "['torcia', 'mappa', 'bussola']"
  },
  en: {
    title: "Changing a list",
    theory: [
`<p>Lists can change: <code>append()</code> adds at the end, <code>remove()</code> takes out an item (the first one equal to what you give) and with the index you replace an item: <code>items[1] = "new"</code>.</p>`,
{ code: `shopping = ["milk", "bread"]
shopping.append("eggs")      # ["milk", "bread", "eggs"]
shopping.remove("milk")      # ["bread", "eggs"]
shopping[0] = "rye bread"    # ["rye bread", "eggs"]
print(shopping)` }],
    task: `Pack the backpack for the adventure: replace the <code>rope</code> with a <code>torch</code> using the index, add a <code>compass</code> at the end and take out the <code>apple</code>. Then print the backpack: <code>['torch', 'map', 'compass']</code>. You can make the three changes in any order. I'll also try another backpack.`,
    starter: `backpack = ["apple", "rope", "map"]\n\n`,
    solution: `backpack = ["apple", "rope", "map"]

backpack[1] = "torch"
backpack.append("compass")
backpack.remove("apple")
print(backpack)`,
    hints: ["In which position is the rope, counting from 0? Which tool adds at the end and which takes out?",
      "First the replacement with the rope's index, then append with the compass, then remove with the apple; finally print the list."],
    check: (o, c) => o === "['torch', 'map', 'compass']" && /backpack\s*\[\s*-?\d+\s*\]\s*=/.test(c) && /\.append\s*\(/.test(c) && /\.remove\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /backpack\s*=\s*\["apple", "rope", "map"\]/, 'backpack = ["apple", "rope", "map", "bread"]'), (o) => o === "['torch', 'map', 'bread', 'compass']",
      'with backpack = ["apple", "rope", "map", "bread"] it had to print [\'torch\', \'map\', \'bread\', \'compass\']')),
    expect: "['torch', 'map', 'compass']"
  }
},
{
  id: "listmore", teaches: ["m:insert", "m:pop", "m:sort"],
  it: {
    title: "Altri attrezzi delle liste: insert, pop e sort",
    theory: [
`<p>Oltre ad <code>append</code> e <code>remove</code>, le liste hanno altri <b>metodi</b>, gli attrezzi che si scrivono dopo il punto:</p>
<ul><li><code>insert(posizione, elemento)</code> mette l'elemento in quella posizione, e quelli che c'erano da lì in poi si spostano avanti di uno;</li>
<li><code>pop()</code> toglie l'<b>ultimo</b> elemento e te lo <b>restituisce</b>, così puoi salvarlo in una variabile; con una posizione, come <code>pop(0)</code>, toglie l'elemento che sta lì;</li>
<li><code>sort()</code> mette in ordine la lista, dal più piccolo al più grande, e le parole in ordine alfabetico; con <code>sort(reverse=True)</code> al contrario.</li></ul>`,
{ code: `fila = ["Bob", "Cleo"]
fila.insert(0, "Ada")       # ["Ada", "Bob", "Cleo"]: Ada passa davanti
ultimo = fila.pop()         # toglie "Cleo", l'ultimo, e lo restituisce
primo = fila.pop(0)         # toglie "Ada", il primo
print(primo, ultimo, fila)  # Ada Cleo ['Bob']
numeri = [5, 2, 9]
numeri.sort()               # [2, 5, 9]
print(numeri)` },
`<p>La differenza con <code>remove</code>: <code>remove</code> cerca un elemento uguale a quello che gli dai, <code>pop</code> lavora con la posizione e ti dà l'elemento che ha tolto. E <code>sort()</code> non crea una lista nuova: mette in ordine proprio quella, e non restituisce niente. Per questo si scrive da solo, <code>numeri.sort()</code>, e non dentro un'assegnazione.</p>`],
    task: `La coda della sala giochi. Il primo della coda va a giocare: toglilo con <code>pop(0)</code>, salvalo in una variabile e stampa <code>Tocca a Eva</code>. Poi arriva Zoe con il biglietto prioritario: mettila in testa alla coda con <code>insert</code> e stampa la coda, <code>['Zoe', 'Bob', 'Dan']</code>. Infine il tabellone mostra chi aspetta in ordine alfabetico: metti in ordine la coda con <code>sort()</code> e stampala, <code>['Bob', 'Dan', 'Zoe']</code>. Proverò anche con un'altra coda.`,
    starter: `coda = ["Eva", "Bob", "Dan"]\n\n`,
    solution: `coda = ["Eva", "Bob", "Dan"]

turno = coda.pop(0)
print("Tocca a", turno)
coda.insert(0, "Zoe")
print(coda)
coda.sort()
print(coda)`,
    hints: ["Quale metodo toglie un elemento e te lo restituisce, e quale posizione gli dai per il primo della coda? Per mettere Zoe in testa, in quale posizione va?",
      "pop con la posizione 0, salvando quello che restituisce in una variabile da stampare dopo Tocca a; poi insert con la posizione 0 e il nome di Zoe, e stampa la coda; infine sort sulla coda, e stampala di nuovo."],
    check: (o, c) => o === "Tocca a Eva\n['Zoe', 'Bob', 'Dan']\n['Bob', 'Dan', 'Zoe']" && /\.pop\s*\(/.test(c) && /\.insert\s*\(/.test(c) && /\.sort\s*\(/.test(c),
    why: (o) => (o === "Tocca a Eva\n['Zoe', 'Bob', 'Dan']\n['Bob', 'Dan', 'Zoe']" ? "L'output è giusto, ma qui l'esercizio è usare i tre metodi: pop per il primo della coda, insert per Zoe e sort per il tabellone." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /coda\s*=\s*\[[^\]]*\]/, 'coda = ["Ugo", "Ada", "Cleo", "Bob"]'), (o) => o === "Tocca a Ugo\n['Zoe', 'Ada', 'Cleo', 'Bob']\n['Ada', 'Bob', 'Cleo', 'Zoe']",
        'con coda = ["Ugo", "Ada", "Cleo", "Bob"] doveva toccare a Ugo, e il tabellone doveva essere [\'Ada\', \'Bob\', \'Cleo\', \'Zoe\']'),
      tcase(swapRe(c, /coda\s*=\s*\[[^\]]*\]/, 'coda = ["Max"]'), (o) => o === "Tocca a Max\n['Zoe']\n['Zoe']", 'con coda = ["Max"] doveva toccare a Max, e poi in coda doveva restare solo Zoe')),
    expect: "Tocca a Eva\n['Zoe', 'Bob', 'Dan']\n['Bob', 'Dan', 'Zoe']"
  },
  en: {
    title: "More list tools: insert, pop and sort",
    theory: [
`<p>Besides <code>append</code> and <code>remove</code>, lists have other <b>methods</b>, the tools you write after the dot:</p>
<ul><li><code>insert(position, item)</code> puts the item in that position, and the ones that were there from that point on move forward by one;</li>
<li><code>pop()</code> takes out the <b>last</b> item and <b>gives it back</b> to you, so you can keep it in a variable; with a position, like <code>pop(0)</code>, it takes out the item that's there;</li>
<li><code>sort()</code> puts the list in order, from the smallest to the biggest, and words in alphabetical order; with <code>sort(reverse=True)</code> the other way round.</li></ul>`,
{ code: `line = ["Bob", "Cleo"]
line.insert(0, "Ada")       # ["Ada", "Bob", "Cleo"]: Ada goes in front
last = line.pop()           # takes out "Cleo", the last one, and gives it back
first = line.pop(0)         # takes out "Ada", the first one
print(first, last, line)    # Ada Cleo ['Bob']
numbers = [5, 2, 9]
numbers.sort()              # [2, 5, 9]
print(numbers)` },
`<p>The difference from <code>remove</code>: <code>remove</code> looks for an item equal to the one you give it, <code>pop</code> works with the position and gives you the item it took out. And <code>sort()</code> doesn't make a new list: it puts that very list in order, and gives back nothing. That's why it's written on its own, <code>numbers.sort()</code>, and not inside an assignment.</p>`],
    task: `The arcade queue. The first in the queue goes to play: take them out with <code>pop(0)</code>, keep them in a variable and print <code>Next up: Eva</code>. Then Zoe arrives with a priority ticket: put her at the front of the queue with <code>insert</code> and print the queue, <code>['Zoe', 'Bob', 'Dan']</code>. Finally the board shows who's waiting in alphabetical order: sort the queue with <code>sort()</code> and print it, <code>['Bob', 'Dan', 'Zoe']</code>. I'll also try another queue.`,
    starter: `queue = ["Eva", "Bob", "Dan"]\n\n`,
    solution: `queue = ["Eva", "Bob", "Dan"]

player = queue.pop(0)
print("Next up:", player)
queue.insert(0, "Zoe")
print(queue)
queue.sort()
print(queue)`,
    hints: ["Which method takes out an item and gives it back to you, and which position do you give it for the first in the queue? To put Zoe at the front, which position does she go in?",
      "pop with position 0, keeping what it gives back in a variable to print after Next up:; then insert with position 0 and Zoe's name, and print the queue; finally sort on the queue, and print it again."],
    check: (o, c) => o === "Next up: Eva\n['Zoe', 'Bob', 'Dan']\n['Bob', 'Dan', 'Zoe']" && /\.pop\s*\(/.test(c) && /\.insert\s*\(/.test(c) && /\.sort\s*\(/.test(c),
    why: (o) => (o === "Next up: Eva\n['Zoe', 'Bob', 'Dan']\n['Bob', 'Dan', 'Zoe']" ? "The output is right, but the exercise here is using the three methods: pop for the first in the queue, insert for Zoe and sort for the board." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /queue\s*=\s*\[[^\]]*\]/, 'queue = ["Ugo", "Ada", "Cleo", "Bob"]'), (o) => o === "Next up: Ugo\n['Zoe', 'Ada', 'Cleo', 'Bob']\n['Ada', 'Bob', 'Cleo', 'Zoe']",
        'with queue = ["Ugo", "Ada", "Cleo", "Bob"] Ugo had to be next, and the board had to be [\'Ada\', \'Bob\', \'Cleo\', \'Zoe\']'),
      tcase(swapRe(c, /queue\s*=\s*\[[^\]]*\]/, 'queue = ["Max"]'), (o) => o === "Next up: Max\n['Zoe']\n['Zoe']", 'with queue = ["Max"] Max had to be next, and then only Zoe had to be left in the queue')),
    expect: "Next up: Eva\n['Zoe', 'Bob', 'Dan']\n['Bob', 'Dan', 'Zoe']"
  }
},
{
  id: "loop", teaches: [],
  it: {
    title: "Scorrere una lista",
    theory: [
`<p>Con <code>for</code> puoi passare in rassegna gli elementi di una lista, uno per giro: la variabile del ciclo prende ogni volta l'elemento successivo.</p>`,
{ code: `voti = [7, 8, 6]
for v in voti:
    print("voto:", v)

totale = 0
for v in voti:
    totale += v
print("media:", totale / len(voti))` },
`<p>Ricordi i tipi? Se in una somma c'è anche un solo numero con la virgola, il risultato è un <code>float</code>: per questo a volte vedi <code>20.0</code> invece di <code>20</code>.</p>`],
    task: `Calcola il totale della spesa e conta quanti prodotti costano <b>più di 3 euro</b>. Stampa prima il totale, poi il conteggio. Con questa lista deve uscire <code>20.0</code> e <code>3</code>. Proverò anche con un'altra lista di prezzi.`,
    starter: `prezzi = [4.5, 2, 3.5, 10]\n\n`,
    solution: `prezzi = [4.5, 2, 3.5, 10]

totale = 0
cari = 0
for p in prezzi:
    totale += p
    if p > 3:
        cari += 1
print(totale)
print(cari)`,
    hints: ["Ti servono due variabili che partono da zero: quali? Quale delle due cresce sempre, e quale solo a volte?",
      "Nel for aggiungi ogni prezzo al totale; con un if dentro il for aumenti di 1 il conteggio quando il prezzo supera 3. I due print vanno dopo il ciclo."],
    check: (o, c) => o === "20.0\n3" && /\bfor\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /prezzi\s*=\s*\[[^\]]*\]/, "prezzi = [1, 2, 3]"), (o) => o === "6\n0", "con prezzi = [1, 2, 3] doveva stampare 6 e 0")),
    expect: "20.0\n3"
  },
  en: {
    title: "Looping over a list",
    theory: [
`<p>With <code>for</code> you can go through a list's items, one per round: each time the loop variable takes the next item.</p>`,
{ code: `grades = [7, 8, 6]
for g in grades:
    print("grade:", g)

total = 0
for g in grades:
    total += g
print("average:", total / len(grades))` },
`<p>Remember types? If a sum has even one decimal number in it, the result is a <code>float</code>: that's why you sometimes see <code>20.0</code> instead of <code>20</code>.</p>`],
    task: `Work out the shopping total and count how many products cost <b>more than 3 euros</b>. Print the total first, then the count. With this list the output must be <code>20.0</code> and <code>3</code>. I'll also try another price list.`,
    starter: `prices = [4.5, 2, 3.5, 10]\n\n`,
    solution: `prices = [4.5, 2, 3.5, 10]

total = 0
pricey = 0
for p in prices:
    total += p
    if p > 3:
        pricey += 1
print(total)
print(pricey)`,
    hints: ["You need two variables that start at zero: which ones? Which of the two always grows, and which only sometimes?",
      "In the for add each price to the total; with an if inside the for increase the count by 1 when the price is over 3. The two prints go after the loop."],
    check: (o, c) => o === "20.0\n3" && /\bfor\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /prices\s*=\s*\[[^\]]*\]/, "prices = [1, 2, 3]"), (o) => o === "6\n0", "with prices = [1, 2, 3] it had to print 6 and 0")),
    expect: "20.0\n3"
  }
},
{
  id: "best", teaches: ["bestloop"],
  it: {
    title: "Il migliore finora",
    theory: [
`<p>Per trovare il valore più grande di una lista con un ciclo si usa lo schema del <b>migliore finora</b>: una variabile tiene il valore più alto visto fino a quel momento. Parte dal primo elemento; a ogni giro, se l'elemento è più grande, prende il suo posto. Quando il ciclo finisce, contiene il più grande di tutti.</p>`,
{ code: `punti = [12, 30, 25, 41, 18]
migliore = punti[0]
for p in punti:
    if p > migliore:
        migliore = p
print("Record:", migliore)   # Record: 41` },
`<p>Segui i giri: <code>migliore</code> parte da 12, diventa 30, resta 30 con il 25, diventa 41 e resta 41 con il 18. Perché partire dal primo elemento e non da 0? Se i numeri fossero tutti negativi, lo 0 vincerebbe senza essere nella lista. Per trovare il più piccolo basta girare il confronto: <code>&lt;</code> al posto di <code>&gt;</code>.</p>`],
    task: `Questi sono i tempi in secondi dei giri di pista di Ada. Con un ciclo trova il giro più veloce (il tempo più basso) e il più lento (il più alto), e stampa <code>Giro più veloce: 58</code> e poi <code>Giro più lento: 71</code>. Proverò anche con altri tempi.`,
    starter: `tempi = [64, 58, 71, 60, 66]\n\n`,
    solution: `tempi = [64, 58, 71, 60, 66]

veloce = tempi[0]
lento = tempi[0]
for t in tempi:
    if t < veloce:
        veloce = t
    if t > lento:
        lento = t
print("Giro più veloce:", veloce)
print("Giro più lento:", lento)`,
    hints: ["Ti servono due variabili, una per il giro più veloce e una per il più lento: da quale valore conviene farle partire? E per il più veloce, da che parte va il confronto?",
      "Fai partire tutte e due dal primo tempo della lista. Nel for, con due if separati: se il tempo è minore del più veloce, diventa il nuovo più veloce; se è maggiore del più lento, il nuovo più lento. I print vanno dopo il ciclo."],
    check: (o, c) => o === "Giro più veloce: 58\nGiro più lento: 71" && /\bfor\b/.test(c) && !/\b(min|max)\s*\(/.test(c),
    why: (o, c) => (/\b(min|max)\s*\(/.test(c) ? "Qui il più veloce e il più lento vanno trovati con il ciclo, senza min() e max(): è proprio lo schema da allenare." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /tempi\s*=\s*\[[^\]]*\]/, "tempi = [70, 65, 80, 55]"), (o) => o === "Giro più veloce: 55\nGiro più lento: 80", "con tempi = [70, 65, 80, 55] doveva stampare 55 e 80"),
      tcase(swapRe(c, /tempi\s*=\s*\[[^\]]*\]/, "tempi = [50]"), (o) => o === "Giro più veloce: 50\nGiro più lento: 50", "con un giro solo, tempi = [50], doveva stampare 50 e 50"),
      tcase(swapRe(c, /tempi\s*=\s*\[[^\]]*\]/, "tempi = [90, 95, 99]"), (o) => o === "Giro più veloce: 90\nGiro più lento: 99", "con tempi = [90, 95, 99] doveva stampare 90 e 99")),
    expect: "Giro più veloce: 58\nGiro più lento: 71"
  },
  en: {
    title: "The best so far",
    theory: [
`<p>To find the biggest value in a list with a loop you use the <b>best so far</b> pattern: a variable holds the highest value seen up to that moment. It starts from the first item; each round, if the item is bigger, it takes its place. When the loop ends, it holds the biggest of all.</p>`,
{ code: `points = [12, 30, 25, 41, 18]
best = points[0]
for p in points:
    if p > best:
        best = p
print("Record:", best)   # Record: 41` },
`<p>Follow the rounds: <code>best</code> starts at 12, becomes 30, stays 30 with 25, becomes 41 and stays 41 with 18. Why start from the first item and not from 0? If the numbers were all negative, 0 would win without being in the list. To find the smallest, just flip the comparison: <code>&lt;</code> instead of <code>&gt;</code>.</p>`],
    task: `These are the times in seconds of Ada's laps. With a loop find the fastest lap (the lowest time) and the slowest (the highest), and print <code>Fastest lap: 58</code> and then <code>Slowest lap: 71</code>. I'll also try other times.`,
    starter: `times = [64, 58, 71, 60, 66]\n\n`,
    solution: `times = [64, 58, 71, 60, 66]

fastest = times[0]
slowest = times[0]
for t in times:
    if t < fastest:
        fastest = t
    if t > slowest:
        slowest = t
print("Fastest lap:", fastest)
print("Slowest lap:", slowest)`,
    hints: ["You need two variables, one for the fastest lap and one for the slowest: which value should they start from? And for the fastest, which way does the comparison go?",
      "Start both from the first time in the list. In the for, with two separate ifs: if the time is lower than the fastest, it becomes the new fastest; if it's higher than the slowest, the new slowest. The prints go after the loop."],
    check: (o, c) => o === "Fastest lap: 58\nSlowest lap: 71" && /\bfor\b/.test(c) && !/\b(min|max)\s*\(/.test(c),
    why: (o, c) => (/\b(min|max)\s*\(/.test(c) ? "Here the fastest and the slowest have to be found with the loop, without min() and max(): that's exactly the pattern to practise." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /times\s*=\s*\[[^\]]*\]/, "times = [70, 65, 80, 55]"), (o) => o === "Fastest lap: 55\nSlowest lap: 80", "with times = [70, 65, 80, 55] it had to print 55 and 80"),
      tcase(swapRe(c, /times\s*=\s*\[[^\]]*\]/, "times = [50]"), (o) => o === "Fastest lap: 50\nSlowest lap: 50", "with a single lap, times = [50], it had to print 50 and 50"),
      tcase(swapRe(c, /times\s*=\s*\[[^\]]*\]/, "times = [90, 95, 99]"), (o) => o === "Fastest lap: 90\nSlowest lap: 99", "with times = [90, 95, 99] it had to print 90 and 99")),
    expect: "Fastest lap: 58\nSlowest lap: 71"
  }
},
{
  id: "index", teaches: [],
  it: {
    title: "Le posizioni: range e len",
    theory: [
`<p>A volte ti serve anche la <b>posizione</b> di ogni elemento, per numerarli o per leggere due liste in parallelo. In quel caso fai girare il ciclo sugli indici con <code>range(len(lista))</code>.</p>`,
{ code: `frutti = ["mela", "pera", "kiwi"]
prezzi = [0.5, 0.8, 0.3]
for i in range(len(frutti)):
    print(frutti[i], "costa", prezzi[i])` },
`<p><code>len(frutti)</code> è 3, quindi <code>i</code> vale 0, 1 e 2: proprio gli indici validi. Se provi a leggere un indice che non esiste, come <code>frutti[3]</code>, Python si ferma con un <code>IndexError</code>.</p>`],
    task: `Stampa la classifica numerata partendo da 1: <code>1. Ada: 30 punti</code>, <code>2. Bob: 25 punti</code>, <code>3. Cleo: 40 punti</code>. Leggi nomi e punti dalle due liste. Proverò anche con una classifica più corta.`,
    starter: `nomi = ["Ada", "Bob", "Cleo"]\npunti = [30, 25, 40]\n\n`,
    solution: `nomi = ["Ada", "Bob", "Cleo"]
punti = [30, 25, 40]

for i in range(len(nomi)):
    print(f"{i + 1}. {nomi[i]}: {punti[i]} punti")`,
    hints: ["Gli indici partono da 0, ma la classifica parte da 1: come trasformi l'indice nel numero da stampare?",
      "Un for sugli indici della lista dei nomi; nella f-string metti l'indice più 1, il nome a quell'indice e i punti allo stesso indice."],
    check: (o, c) => o === "1. Ada: 30 punti\n2. Bob: 25 punti\n3. Cleo: 40 punti" && /range\s*\(\s*len\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /nomi\s*=\s*\[[^\]]*\]/, 'nomi = ["Eva", "Gio"]') && c.replace(/nomi\s*=\s*\[[^\]]*\]/, 'nomi = ["Eva", "Gio"]').replace(/punti\s*=\s*\[[^\]]*\]/, "punti = [5, 9]"),
      (o) => o === "1. Eva: 5 punti\n2. Gio: 9 punti", "con due giocatori doveva stampare due righe")),
    expect: "1. Ada: 30 punti\n2. Bob: 25 punti\n3. Cleo: 40 punti"
  },
  en: {
    title: "Positions: range and len",
    theory: [
`<p>Sometimes you also need each item's <b>position</b>, to number them or to read two lists side by side. Then you run the loop over the indexes with <code>range(len(items))</code>.</p>`,
{ code: `fruits = ["apple", "pear", "kiwi"]
prices = [0.5, 0.8, 0.3]
for i in range(len(fruits)):
    print(fruits[i], "costs", prices[i])` },
`<p><code>len(fruits)</code> is 3, so <code>i</code> takes 0, 1 and 2: exactly the valid indexes. If you try to read an index that doesn't exist, like <code>fruits[3]</code>, Python stops with an <code>IndexError</code>.</p>`],
    task: `Print the ranking numbered from 1: <code>1. Ada: 30 points</code>, <code>2. Bob: 25 points</code>, <code>3. Cleo: 40 points</code>. Read names and points from the two lists. I'll also try a shorter ranking.`,
    starter: `names = ["Ada", "Bob", "Cleo"]\npoints = [30, 25, 40]\n\n`,
    solution: `names = ["Ada", "Bob", "Cleo"]
points = [30, 25, 40]

for i in range(len(names)):
    print(f"{i + 1}. {names[i]}: {points[i]} points")`,
    hints: ["Indexes start at 0, but the ranking starts at 1: how do you turn the index into the number to print?",
      "A for over the indexes of the names list; in the f-string put the index plus 1, the name at that index and the points at the same index."],
    check: (o, c) => o === "1. Ada: 30 points\n2. Bob: 25 points\n3. Cleo: 40 points" && /range\s*\(\s*len\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /names\s*=\s*\[[^\]]*\]/, 'names = ["Eva", "Gio"]') && c.replace(/names\s*=\s*\[[^\]]*\]/, 'names = ["Eva", "Gio"]').replace(/points\s*=\s*\[[^\]]*\]/, "points = [5, 9]"),
      (o) => o === "1. Eva: 5 points\n2. Gio: 9 points", "with two players it had to print two lines")),
    expect: "1. Ada: 30 points\n2. Bob: 25 points\n3. Cleo: 40 points"
  }
},
{
  id: "enumzip", teaches: ["enumerate", "zip"],
  it: {
    title: "Numeri e coppie: enumerate e zip",
    theory: [
`<p>Nella lezione di prima, per numerare gli elementi o leggere due liste insieme, il ciclo girava sulle posizioni con <code>range(len(lista))</code>. Due funzioni di Python fanno lo stesso in modo più semplice, senza indici da scrivere:</p>
<ul><li><code>enumerate(lista)</code> a ogni giro dà due cose insieme, la posizione e l'elemento: nel <code>for</code> scrivi due variabili separate da una virgola, e la prima prende la posizione, la seconda l'elemento. Con <code>enumerate(lista, 1)</code> si conta da 1 invece che da 0;</li>
<li><code>zip(lista1, lista2)</code> cammina su due liste nello stesso momento: a ogni giro un elemento della prima e quello nella stessa posizione della seconda.</li></ul>`,
{ code: `frutti = ["mela", "pera", "kiwi"]
prezzi = [0.5, 0.8, 0.3]
for i, frutto in enumerate(frutti, 1):
    print(i, frutto)                  # 1 mela, poi 2 pera, poi 3 kiwi
for frutto, prezzo in zip(frutti, prezzi):
    print(frutto, "costa", prezzo)    # mela costa 0.5, poi pera...` },
`<p>Se le due liste non sono lunghe uguali, <code>zip</code> si ferma alla fine della più corta.</p>`],
    task: `Stampa la squadra numerata da 1 con <code>enumerate</code>: <code>1. Ada</code>, <code>2. Bob</code>, <code>3. Cleo</code>. Poi, con <code>zip</code>, stampa il ruolo di ognuno: <code>Ada gioca in attacco</code>, <code>Bob gioca in difesa</code>, <code>Cleo gioca in porta</code>. Proverò anche con un'altra squadra.`,
    starter: `giocatori = ["Ada", "Bob", "Cleo"]\nruoli = ["attacco", "difesa", "porta"]\n\n`,
    solution: `giocatori = ["Ada", "Bob", "Cleo"]
ruoli = ["attacco", "difesa", "porta"]

for n, nome in enumerate(giocatori, 1):
    print(f"{n}. {nome}")
for nome, ruolo in zip(giocatori, ruoli):
    print(f"{nome} gioca in {ruolo}")`,
    hints: ["Nel primo ciclo ti servono insieme il numero e il nome: da quale numero deve partire? Nel secondo, come cammini sulle due liste nello stesso momento?",
      "Un for con due variabili su enumerate dei giocatori, con 1 come secondo argomento, e una f-string con il numero, il punto e il nome. Poi un secondo for con due variabili su zip delle due liste, e una f-string con il nome, gioca in e il ruolo."],
    check: (o, c) => o === "1. Ada\n2. Bob\n3. Cleo\nAda gioca in attacco\nBob gioca in difesa\nCleo gioca in porta" && /\benumerate\s*\(/.test(c) && /\bzip\s*\(/.test(c),
    why: (o) => (o === "1. Ada\n2. Bob\n3. Cleo\nAda gioca in attacco\nBob gioca in difesa\nCleo gioca in porta" ? "L'output è giusto, ma qui l'esercizio è usare enumerate per i numeri e zip per le coppie, senza range(len(...))." : null),
    tests: (c) => tlist(
      tcase(swapEach(c, [/giocatori\s*=\s*\[[^\]]*\]/, 'giocatori = ["Eva", "Ugo"]'], [/ruoli\s*=\s*\[[^\]]*\]/, 'ruoli = ["porta", "attacco"]']),
        (o) => o === "1. Eva\n2. Ugo\nEva gioca in porta\nUgo gioca in attacco", 'con giocatori = ["Eva", "Ugo"] e ruoli = ["porta", "attacco"] doveva stampare 1. Eva, 2. Ugo, Eva gioca in porta e Ugo gioca in attacco'),
      tcase(swapEach(c, [/giocatori\s*=\s*\[[^\]]*\]/, 'giocatori = ["Zoe"]'], [/ruoli\s*=\s*\[[^\]]*\]/, 'ruoli = ["difesa"]']),
        (o) => o === "1. Zoe\nZoe gioca in difesa", 'con una sola giocatrice, Zoe in difesa, doveva stampare 1. Zoe e Zoe gioca in difesa')),
    expect: "1. Ada\n2. Bob\n3. Cleo\nAda gioca in attacco\nBob gioca in difesa\nCleo gioca in porta"
  },
  en: {
    title: "Numbers and pairs: enumerate and zip",
    theory: [
`<p>In the lesson before, to number the items or read two lists together, the loop went over the positions with <code>range(len(items))</code>. Two Python functions do the same more simply, with no indexes to write:</p>
<ul><li><code>enumerate(items)</code> gives two things together each round, the position and the item: in the <code>for</code> you write two variables separated by a comma, and the first takes the position, the second the item. With <code>enumerate(items, 1)</code> counting starts from 1 instead of 0;</li>
<li><code>zip(list1, list2)</code> walks over two lists at the same time: each round an item of the first and the one in the same position of the second.</li></ul>`,
{ code: `fruits = ["apple", "pear", "kiwi"]
prices = [0.5, 0.8, 0.3]
for i, fruit in enumerate(fruits, 1):
    print(i, fruit)                   # 1 apple, then 2 pear, then 3 kiwi
for fruit, price in zip(fruits, prices):
    print(fruit, "costs", price)      # apple costs 0.5, then pear...` },
`<p>If the two lists aren't the same length, <code>zip</code> stops at the end of the shorter one.</p>`],
    task: `Print the team numbered from 1 with <code>enumerate</code>: <code>1. Ada</code>, <code>2. Bob</code>, <code>3. Cleo</code>. Then, with <code>zip</code>, print each one's role: <code>Ada plays in attack</code>, <code>Bob plays in defence</code>, <code>Cleo plays in goal</code>. I'll also try another team.`,
    starter: `players = ["Ada", "Bob", "Cleo"]\nroles = ["attack", "defence", "goal"]\n\n`,
    solution: `players = ["Ada", "Bob", "Cleo"]
roles = ["attack", "defence", "goal"]

for n, name in enumerate(players, 1):
    print(f"{n}. {name}")
for name, role in zip(players, roles):
    print(f"{name} plays in {role}")`,
    hints: ["In the first loop you need the number and the name together: which number should it start from? In the second, how do you walk over the two lists at the same time?",
      "A for with two variables over enumerate of the players, with 1 as the second argument, and an f-string with the number, the dot and the name. Then a second for with two variables over zip of the two lists, and an f-string with the name, plays in and the role."],
    check: (o, c) => o === "1. Ada\n2. Bob\n3. Cleo\nAda plays in attack\nBob plays in defence\nCleo plays in goal" && /\benumerate\s*\(/.test(c) && /\bzip\s*\(/.test(c),
    why: (o) => (o === "1. Ada\n2. Bob\n3. Cleo\nAda plays in attack\nBob plays in defence\nCleo plays in goal" ? "The output is right, but the exercise here is using enumerate for the numbers and zip for the pairs, without range(len(...))." : null),
    tests: (c) => tlist(
      tcase(swapEach(c, [/players\s*=\s*\[[^\]]*\]/, 'players = ["Eva", "Ugo"]'], [/roles\s*=\s*\[[^\]]*\]/, 'roles = ["goal", "attack"]']),
        (o) => o === "1. Eva\n2. Ugo\nEva plays in goal\nUgo plays in attack", 'with players = ["Eva", "Ugo"] and roles = ["goal", "attack"] it had to print 1. Eva, 2. Ugo, Eva plays in goal and Ugo plays in attack'),
      tcase(swapEach(c, [/players\s*=\s*\[[^\]]*\]/, 'players = ["Zoe"]'], [/roles\s*=\s*\[[^\]]*\]/, 'roles = ["defence"]']),
        (o) => o === "1. Zoe\nZoe plays in defence", "with a single player, Zoe in defence, it had to print 1. Zoe and Zoe plays in defence")),
    expect: "1. Ada\n2. Bob\n3. Cleo\nAda plays in attack\nBob plays in defence\nCleo plays in goal"
  }
},
{
  id: "grid", teaches: ["index2"],
  it: {
    title: "Griglie: liste di liste",
    theory: [
`<p>Una lista può contenere altre liste. Così si costruisce una <b>griglia</b>, come il campo di un gioco: una lista di <b>righe</b>, e ogni riga è una lista di caselle.</p>`,
{ code: `mappa = [
    ["#", "#", "#", "#"],
    ["#", ".", ".", "#"],
    ["#", "#", "#", "#"],
]
print(mappa[1][2])     # riga 1, colonna 2
mappa[1][1] = "@"      # cambia una casella
for riga in mappa:     # una riga alla volta...
    disegno = ""
    for casella in riga:          # ...e le sue caselle
        disegno = disegno + casella
    print(disegno)` },
`<p><code>mappa[1]</code> è la riga di indice 1, e <code>mappa[1][2]</code> la casella di indice 2 dentro quella riga: <b>prima la riga, poi la colonna</b>. <code>len(mappa)</code> dice quante righe ci sono, <code>len(mappa[0])</code> quante caselle ha la prima riga.</p>
<p>Per stampare tutta la griglia servono due for, uno dentro l'altro: quello di fuori prende una riga alla volta, quello di dentro le sue caselle, che si attaccano in un testo da stampare.</p>`],
    task: `Metti il giocatore <code>@</code> nella casella della riga <code>r</code> e della colonna <code>c</code>, poi stampa il campo riga per riga, con ogni casella seguita da uno spazio, e sotto quante righe ha il campo: <code>Righe: 3</code>. Proverò anche con il giocatore in un'altra casella.`,
    starter: `campo = [
    [".", ".", ".", "."],
    [".", "#", ".", "T"],
    [".", ".", ".", "."],
]
r = 2
c = 3

`,
    solution: `campo = [
    [".", ".", ".", "."],
    [".", "#", ".", "T"],
    [".", ".", ".", "."],
]
r = 2
c = 3

campo[r][c] = "@"
for fila in campo:
    testo = ""
    for cella in fila:
        testo = testo + cella + " "
    print(testo)
print(f"Righe: {len(campo)}")`,
    hints: ["Per cambiare una casella servono due indici: quale viene prima, la riga o la colonna? E per stampare, chi scorre le righe e chi le caselle di una riga?",
      "Assegna la chiocciola al campo con l'indice r e poi l'indice c. Poi un for sulle righe del campo: dentro parti da un testo vuoto, con un secondo for aggiungi ogni casella seguita da uno spazio e stampa il testo. Alla fine stampa Righe: con len del campo."],
    check: (o, c) => o === ". . . .\n. # . T\n. . . @\nRighe: 3" && /\w[ \t]*\[[^\]\n]*\][ \t]*\[/.test(c) && /\bfor\b[\s\S]*\n\s+for\b/.test(c),
    why: (o, c) => (!/\bfor\b[\s\S]*\n\s+for\b/.test(c) ? "Per stampare la griglia servono due for, uno dentro l'altro: uno per le righe e uno per le caselle." : null),
    tests: (c) => tlist(tcase(swapRe(c, /\br\s*=\s*2\b/, "r = 0") && c.replace(/\br\s*=\s*2\b/, "r = 0").replace(/\bc\s*=\s*3\b/, "c = 0"),
      (o) => o === "@ . . .\n. # . T\n. . . .\nRighe: 3", "con r = 0 e c = 0 il giocatore doveva stare nell'angolo in alto a sinistra")),
    expect: ". . . .\n. # . T\n. . . @\nRighe: 3"
  },
  en: {
    title: "Grids: lists of lists",
    theory: [
`<p>A list can hold other lists. That's how you build a <b>grid</b>, like the field of a game: a list of <b>rows</b>, and each row is a list of squares.</p>`,
{ code: `level = [
    ["#", "#", "#", "#"],
    ["#", ".", ".", "#"],
    ["#", "#", "#", "#"],
]
print(level[1][2])     # row 1, column 2
level[1][1] = "@"      # change a square
for row in level:      # one row at a time...
    picture = ""
    for square in row:            # ...and its squares
        picture = picture + square
    print(picture)` },
`<p><code>level[1]</code> is the row at index 1, and <code>level[1][2]</code> is the square at index 2 inside that row: <b>first the row, then the column</b>. <code>len(level)</code> says how many rows there are, <code>len(level[0])</code> how many squares the first row has.</p>
<p>To print the whole grid you need two for loops, one inside the other: the outer one takes one row at a time, the inner one its squares, which get joined into a text to print.</p>`],
    task: `Put the player <code>@</code> on the square at row <code>r</code> and column <code>c</code>, then print the field row by row, with each square followed by a space, and below it how many rows the field has: <code>Rows: 3</code>. I'll also try with the player on another square.`,
    starter: `field = [
    [".", ".", ".", "."],
    [".", "#", ".", "T"],
    [".", ".", ".", "."],
]
r = 2
c = 3

`,
    solution: `field = [
    [".", ".", ".", "."],
    [".", "#", ".", "T"],
    [".", ".", ".", "."],
]
r = 2
c = 3

field[r][c] = "@"
for line in field:
    text = ""
    for cell in line:
        text = text + cell + " "
    print(text)
print(f"Rows: {len(field)}")`,
    hints: ["To change a square you need two indexes: which comes first, the row or the column? And to print, which loop goes through the rows and which through the squares of a row?",
      "Assign the at sign to the field with index r and then index c. Then a for over the rows of the field: inside, start from an empty text, with a second for add each square followed by a space, and print the text. At the end print Rows: with the len of the field."],
    check: (o, c) => o === ". . . .\n. # . T\n. . . @\nRows: 3" && /\w[ \t]*\[[^\]\n]*\][ \t]*\[/.test(c) && /\bfor\b[\s\S]*\n\s+for\b/.test(c),
    why: (o, c) => (!/\bfor\b[\s\S]*\n\s+for\b/.test(c) ? "To print the grid you need two for loops, one inside the other: one for the rows and one for the squares." : null),
    tests: (c) => tlist(tcase(swapRe(c, /\br\s*=\s*2\b/, "r = 0") && c.replace(/\br\s*=\s*2\b/, "r = 0").replace(/\bc\s*=\s*3\b/, "c = 0"),
      (o) => o === "@ . . .\n. # . T\n. . . .\nRows: 3", "with r = 0 and c = 0 the player had to be in the top left corner")),
    expect: ". . . .\n. # . T\n. . . @\nRows: 3"
  }
},
{
  id: "while", teaches: ["while"],
  it: {
    title: "Ripetere con while",
    theory: [
`<p><code>while</code> ripete il suo blocco <b>finché</b> la condizione è vera. Si usa quando non sai in anticipo quanti giri serviranno.</p>`,
{ code: `soldi = 10
while soldi > 0:
    print("Ho", soldi, "euro")
    soldi = soldi - 4
print("Finiti!")` },
`<p>Dentro il ciclo qualcosa deve cambiare, altrimenti la condizione resta vera per sempre e il ciclo non finisce mai. Se capita, premi <b>Ferma</b> (o Ctrl+C nel terminale).</p>`],
    task: `Metti da parte <code>quota</code> euro alla settimana, partendo da 0. Con un ciclo while scopri quante settimane servono per arrivare <b>almeno</b> a 100 euro, e stampa <code>Servono 7 settimane</code>. Proverò anche con un'altra quota.`,
    starter: `risparmi = 0\nsettimane = 0\nquota = 15\n\n`,
    solution: `risparmi = 0
settimane = 0
quota = 15

while risparmi < 100:
    risparmi += quota
    settimane += 1
print(f"Servono {settimane} settimane")`,
    hints: ["Finché i risparmi sono meno di 100, cosa succede ogni settimana? Quali due variabili cambiano a ogni giro?",
      "while con la condizione sui risparmi minori di 100; dentro aumenti i risparmi della quota e le settimane di 1. Il print va dopo il ciclo."],
    check: (o, c) => o === "Servono 7 settimane" && /\bwhile\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /quota\s*=\s*15/, "quota = 20"), (o) => o === "Servono 5 settimane", "con quota = 20 dovevano servire 5 settimane")),
    expect: "Servono 7 settimane"
  },
  en: {
    title: "Repeating with while",
    theory: [
`<p><code>while</code> repeats its block <b>as long as</b> the condition is true. You use it when you don't know in advance how many rounds it'll take.</p>`,
{ code: `money = 10
while money > 0:
    print("I have", money, "euros")
    money = money - 4
print("All gone!")` },
`<p>Something must change inside the loop, otherwise the condition stays true forever and the loop never ends. If that happens, press <b>Stop</b> (or Ctrl+C in the terminal).</p>`],
    task: `You save <code>amount</code> euros a week, starting from 0. With a while loop find out how many weeks it takes to reach <b>at least</b> 100 euros, and print <code>It takes 7 weeks</code>. I'll also try another weekly amount.`,
    starter: `savings = 0\nweeks = 0\namount = 15\n\n`,
    solution: `savings = 0
weeks = 0
amount = 15

while savings < 100:
    savings += amount
    weeks += 1
print(f"It takes {weeks} weeks")`,
    hints: ["As long as savings are under 100, what happens each week? Which two variables change on every round?",
      "while with the condition on savings below 100; inside, increase savings by the amount and weeks by 1. The print goes after the loop."],
    check: (o, c) => o === "It takes 7 weeks" && /\bwhile\b/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /amount\s*=\s*15/, "amount = 20"), (o) => o === "It takes 5 weeks", "with amount = 20 it had to take 5 weeks")),
    expect: "It takes 7 weeks"
  }
},
{
  id: "whilein", teaches: ["break"], sample: ["salta", "aiuto", "esci"],
  it: {
    title: "Finché non dici basta: break",
    theory: [
`<p>Un trucco comune: <code>while True:</code> ripete per sempre, e dentro, quando è il momento, <code>break</code> esce subito dal ciclo. È il modo più semplice per continuare a chiedere qualcosa all'utente finché non scrive la parola giusta.</p>`,
{ code: `while True:
    parola = input("Scrivi qualcosa (stop per finire): ")
    if parola == "stop":
        break
    print("Hai scritto", parola)
print("Finito")` }],
    task: `Fai un piccolo menu: chiedi un comando finché l'utente non scrive <code>esci</code>. Se scrive <code>aiuto</code> stampa <code>Comandi: aiuto, esci</code>; per ogni altro comando stampa <code>Comando sconosciuto: salta</code> (con il comando scritto). Quando esce, stampa <code>Ciao!</code>. Proverò con tanti comandi diversi.`,
    starter: `# Il menu che ripete\n\n`,
    solution: `while True:
    comando = input("Comando? ")
    if comando == "esci":
        break
    elif comando == "aiuto":
        print("Comandi: aiuto, esci")
    else:
        print(f"Comando sconosciuto: {comando}")
print("Ciao!")`,
    hints: ["Quando deve fermarsi il ciclo? Cosa va controllato per primo, appena l'utente ha scritto?",
      "while True con dentro l'input; un if che con esci fa break, un elif per aiuto e un else per il comando sconosciuto. Il saluto dopo il ciclo, senza rientro."],
    check: (o, c, x) => /\bbreak\b/.test(c) && /\bwhile\b/.test(c) && o === menu("it", x.inputs),
    expect: (x) => menu("it", x.inputs),
    tests: (c) => [["corri", "esci"], ["esci"], ["aiuto", "aiuto", "x", "esci"]].map((ins) => tcase(c, (o) => o === menu("it", ins), `con i comandi ${ins.join(", ")} doveva stampare ${menu("it", ins).replace(/\n/g, " / ")}`, { inputs: ins }))
  },
  en: {
    title: "Until you say stop: break",
    sample: ["jump", "help", "exit"],
    theory: [
`<p>A common trick: <code>while True:</code> repeats forever, and inside, when the moment comes, <code>break</code> leaves the loop at once. It's the simplest way to keep asking the user something until they type the right word.</p>`,
{ code: `while True:
    word = input("Type something (stop to finish): ")
    if word == "stop":
        break
    print("You typed", word)
print("Done")` }],
    task: `Make a little menu: ask for a command until the user types <code>exit</code>. If they type <code>help</code> print <code>Commands: help, exit</code>; for any other command print <code>Unknown command: jump</code> (with the command they typed). When they leave, print <code>Bye!</code>. I'll try lots of different commands.`,
    starter: `# The menu that repeats\n\n`,
    solution: `while True:
    command = input("Command? ")
    if command == "exit":
        break
    elif command == "help":
        print("Commands: help, exit")
    else:
        print(f"Unknown command: {command}")
print("Bye!")`,
    hints: ["When must the loop stop? What should be checked first, as soon as the user has typed?",
      "while True with the input inside; an if that does break on exit, an elif for help and an else for the unknown command. The goodbye after the loop, not indented."],
    check: (o, c, x) => /\bbreak\b/.test(c) && /\bwhile\b/.test(c) && o === menu("en", x.inputs),
    expect: (x) => menu("en", x.inputs),
    tests: (c) => [["run", "exit"], ["exit"], ["help", "help", "x", "exit"]].map((ins) => tcase(c, (o) => o === menu("en", ins), `with the commands ${ins.join(", ")} it had to print ${menu("en", ins).replace(/\n/g, " / ")}`, { inputs: ins }))
  }
},
{
  id: "continue", teaches: ["continue"],
  it: {
    title: "Saltare un giro: continue",
    theory: [
`<p><code>break</code> esce dal ciclo. Il suo fratello <code>continue</code> invece salta solo il <b>giro</b> di adesso: le righe del blocco che lo seguono non vengono eseguite, e il ciclo riparte subito con il giro dopo. Funziona sia nel <code>for</code> sia nel <code>while</code>.</p>`,
{ code: `voti = [7, 0, 9, 0, 6]
for v in voti:
    if v == 0:
        continue          # 0 vuol dire assente: passa al prossimo
    print("voto:", v)     # qui arrivano solo 7, 9 e 6` },
`<p>Si usa per scartare subito, in cima al blocco, i casi che non interessano, invece di mettere tutto il resto dentro un <code>if</code>.</p>`],
    task: `Le partite annullate valgono <code>-1</code>: saltale con <code>continue</code>. Per le altre stampa <code>Partita: 30</code> e somma i punti. Alla fine stampa <code>Totale: 100</code> e <code>Partite valide: 3</code>. Proverò anche con altre partite.`,
    starter: `partite = [30, -1, 50, -1, 20]\n\n`,
    solution: `partite = [30, -1, 50, -1, 20]

totale = 0
valide = 0
for punti in partite:
    if punti == -1:
        continue
    print("Partita:", punti)
    totale += punti
    valide += 1
print("Totale:", totale)
print("Partite valide:", valide)`,
    hints: ["Cosa deve succedere appena il ciclo trova una partita annullata? E quali due numeri tieni aggiornati per le altre?",
      "Due variabili a zero, una per il totale e una per le partite valide. Nel for, un if che con -1 fa continue; sotto, fuori dall'if, stampa la partita e aggiorna le due variabili. I due risultati si stampano dopo il ciclo."],
    check: (o, c) => o === "Partita: 30\nPartita: 50\nPartita: 20\nTotale: 100\nPartite valide: 3" && /\bcontinue\b/.test(c),
    why: (o) => (o === "Partita: 30\nPartita: 50\nPartita: 20\nTotale: 100\nPartite valide: 3" ? "L'output è giusto, ma qui l'esercizio è saltare le partite annullate con continue." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /partite\s*=\s*\[[^\]]*\]/, "partite = [-1, 10, -1]"), (o) => o === "Partita: 10\nTotale: 10\nPartite valide: 1", "con partite = [-1, 10, -1] doveva stampare Partita: 10, Totale: 10 e Partite valide: 1"),
      tcase(swapRe(c, /partite\s*=\s*\[[^\]]*\]/, "partite = [5, 15]"), (o) => o === "Partita: 5\nPartita: 15\nTotale: 20\nPartite valide: 2", "con partite = [5, 15], senza partite annullate, doveva stampare le due partite, Totale: 20 e Partite valide: 2")),
    expect: "Partita: 30\nPartita: 50\nPartita: 20\nTotale: 100\nPartite valide: 3"
  },
  en: {
    title: "Skipping a round: continue",
    theory: [
`<p><code>break</code> leaves the loop. Its sibling <code>continue</code> skips only the current <b>round</b> instead: the lines of the block after it don't run, and the loop starts the next round straight away. It works in both <code>for</code> and <code>while</code>.</p>`,
{ code: `grades = [7, 0, 9, 0, 6]
for g in grades:
    if g == 0:
        continue          # 0 means absent: on to the next one
    print("grade:", g)    # only 7, 9 and 6 get here` },
`<p>You use it to throw away, at the top of the block, the cases you don't care about, instead of putting everything else inside an <code>if</code>.</p>`],
    task: `Cancelled games are worth <code>-1</code>: skip them with <code>continue</code>. For the others print <code>Game: 30</code> and add up the points. At the end print <code>Total: 100</code> and <code>Valid games: 3</code>. I'll also try other games.`,
    starter: `games = [30, -1, 50, -1, 20]\n\n`,
    solution: `games = [30, -1, 50, -1, 20]

total = 0
valid = 0
for points in games:
    if points == -1:
        continue
    print("Game:", points)
    total += points
    valid += 1
print("Total:", total)
print("Valid games:", valid)`,
    hints: ["What must happen as soon as the loop finds a cancelled game? And which two numbers do you keep up to date for the others?",
      "Two variables at zero, one for the total and one for the valid games. In the for, an if that does continue on -1; below it, outside the if, print the game and update the two variables. The two results are printed after the loop."],
    check: (o, c) => o === "Game: 30\nGame: 50\nGame: 20\nTotal: 100\nValid games: 3" && /\bcontinue\b/.test(c),
    why: (o) => (o === "Game: 30\nGame: 50\nGame: 20\nTotal: 100\nValid games: 3" ? "The output is right, but the exercise here is skipping the cancelled games with continue." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /games\s*=\s*\[[^\]]*\]/, "games = [-1, 10, -1]"), (o) => o === "Game: 10\nTotal: 10\nValid games: 1", "with games = [-1, 10, -1] it had to print Game: 10, Total: 10 and Valid games: 1"),
      tcase(swapRe(c, /games\s*=\s*\[[^\]]*\]/, "games = [5, 15]"), (o) => o === "Game: 5\nGame: 15\nTotal: 20\nValid games: 2", "with games = [5, 15], no cancelled games, it had to print both games, Total: 20 and Valid games: 2")),
    expect: "Game: 30\nGame: 50\nGame: 20\nTotal: 100\nValid games: 3"
  }
},
{
  id: "ripasso3", kind: "quiz", review: true, teaches: [],
  it: {
    title: "Ripasso: cicli e liste",
    theory: [`<p>Cicli e liste, mescolati con le decisioni. Per i cicli, annota il valore delle variabili a ogni giro.</p>`],
    task: `Rispondi alle domande una alla volta.`,
    quiz: [
      { q: "Cosa stampa?", code: `lista = [3, 1, 2]
lista.append(5)
print(lista[-1] + lista[0])`, options: ["8", "5", "4", "3"], correct: 0, explain: "Dopo append la lista è [3, 1, 2, 5]: l'ultimo è 5, il primo 3." },
      { q: "Cosa stampa?", code: `totale = 0
for n in [1, 2, 3]:
    totale += n
    print(totale)`, options: ["1\n3\n6", "6", "1\n2\n3", "0\n1\n3"], correct: 0, explain: "Il print è dentro il ciclo: stampa il totale dopo ogni somma." },
      { q: "Cosa stampa?", code: `n = 10
while n > 3:
    n = n - 4
print(n)`, options: ["2", "6", "-2", "3"], correct: 0, explain: "10 diventa 6 (ancora maggiore di 3), poi 2: la condizione è falsa e il ciclo finisce." },
      { q: "Python si ferma con un IndexError alla riga 3. Quale riga va corretta?", code: `parole = ["a", "b", "c"]
for i in range(len(parole) + 1):
    print(parole[i])`, spot: true, correct: 1,
        explain: "Con + 1 il ciclo arriva all'indice 3, che non esiste: la causa è il range della riga 2." },
      { q: "Cosa stampa?", code: `x = 7
if x % 2 == 1 and x > 5:
    print("sì")
else:
    print("no")`, options: ["sì", "no", "sì\nno", "niente"], correct: 0, explain: "7 è dispari ed è maggiore di 5: tutte e due vere." },
      { q: "Cosa stampa?", code: `temperature = [-3, -8, -1, -5]
massima = 0
for t in temperature:
    if t > massima:
        massima = t
print(massima)`, options: ["0", "-1", "-8", "-3"], correct: 0, explain: "Nessuna temperatura supera lo 0 di partenza, quindi massima resta 0, che nella lista non c'è nemmeno. Per questo il migliore finora parte dal primo elemento." },
      { q: "Cosa stampa?", code: `numeri = [9, 4, 7, 2]
numeri.sort()
for n in numeri:
    if n % 2 == 0:
        continue
    print(n)`, options: ["7\n9", "9\n7", "2\n4", "2\n4\n7\n9"], correct: 0, explain: "sort() mette la lista in ordine: [2, 4, 7, 9]. I pari fanno continue e saltano il print: restano 7 e poi 9." },
      { q: "Cosa stampa?", code: `for i, c in enumerate(["x", "y", "z"], 1):
    if c == "y":
        print(i)`, options: ["2", "1", "y", "3"], correct: 0, explain: "Con enumerate(..., 1) le posizioni partono da 1: la x è la 1, la y è la 2." }]
  },
  en: {
    title: "Review: loops and lists",
    theory: [`<p>Loops and lists, mixed with decisions. For loops, write down the variables' values on each round.</p>`],
    task: `Answer the questions one at a time.`,
    quiz: [
      { q: "What does it print?", code: `items = [3, 1, 2]
items.append(5)
print(items[-1] + items[0])`, options: ["8", "5", "4", "3"], correct: 0, explain: "After append the list is [3, 1, 2, 5]: the last is 5, the first 3." },
      { q: "What does it print?", code: `total = 0
for n in [1, 2, 3]:
    total += n
    print(total)`, options: ["1\n3\n6", "6", "1\n2\n3", "0\n1\n3"], correct: 0, explain: "The print is inside the loop: it prints the total after each sum." },
      { q: "What does it print?", code: `n = 10
while n > 3:
    n = n - 4
print(n)`, options: ["2", "6", "-2", "3"], correct: 0, explain: "10 becomes 6 (still more than 3), then 2: the condition is false and the loop ends." },
      { q: "Python stops with an IndexError on line 3. Which line needs fixing?", code: `words = ["a", "b", "c"]
for i in range(len(words) + 1):
    print(words[i])`, spot: true, correct: 1,
        explain: "With + 1 the loop reaches index 3, which doesn't exist: the cause is the range on line 2." },
      { q: "What does it print?", code: `x = 7
if x % 2 == 1 and x > 5:
    print("yes")
else:
    print("no")`, options: ["yes", "no", "yes\nno", "nothing"], correct: 0, explain: "7 is odd and greater than 5: both true." },
      { q: "What does it print?", code: `temperatures = [-3, -8, -1, -5]
highest = 0
for t in temperatures:
    if t > highest:
        highest = t
print(highest)`, options: ["0", "-1", "-8", "-3"], correct: 0, explain: "No temperature beats the starting 0, so highest stays 0, which isn't even in the list. That's why the best so far starts from the first item." },
      { q: "What does it print?", code: `numbers = [9, 4, 7, 2]
numbers.sort()
for n in numbers:
    if n % 2 == 0:
        continue
    print(n)`, options: ["7\n9", "9\n7", "2\n4", "2\n4\n7\n9"], correct: 0, explain: "sort() puts the list in order: [2, 4, 7, 9]. The even ones do continue and skip the print: 7 and then 9 are left." },
      { q: "What does it print?", code: `for i, c in enumerate(["x", "y", "z"], 1):
    if c == "y":
        print(i)`, options: ["2", "1", "y", "3"], correct: 0, explain: "With enumerate(..., 1) the positions start from 1: x is 1, y is 2." }]
  }
},
{
  id: "build3", build: true, part: 3, from: "build2", teaches: [], sample: ["Ada", "4", "9", "7"],
  it: {
    title: "Costruisci: indovina il numero, parte 3",
    theory: [
`<p>Parte 3: ora il giocatore ha fino a <b>5 tentativi</b>. Il programma continua a chiedere, dando ogni volta il verdetto, finché il numero non è giusto o i tentativi sono finiti. Anche un numero fuori dal campo conta come tentativo.</p>
<p>Con più tentativi non puoi più svelare il segreto dopo ogni numero: togli le due righe con il segreto e la distanza. Cambiano anche i punti: ora dipendono dai tentativi usati, <code>10 * (6 - tentativi)</code>. Al primo colpo fai 50 punti, al quinto 10.</p>
<pre class="term-sample">Come ti chiami? Ada
Ciao Ada! Ho un numero segreto da 1 a 10.
Il tuo numero? 4
Troppo basso!
Il tuo numero? 9
Troppo alto!
Il tuo numero? 7
Indovinato!
Ce l'hai fatta! Tentativi: 3, punti: 30</pre>
<p>Se dopo 5 tentativi il numero non è uscito, l'ultima riga è <code>Tentativi finiti! Il segreto era 7. Punti: 0</code>.</p>`],
    task: `Fai crescere il gioco: metti la domanda e il verdetto in un ciclo che si ferma quando il numero è giusto o dopo 5 tentativi, poi stampa la riga del risultato. Tieni il limite in <code>max_tentativi</code> e il conteggio in <code>tentativi</code>. Proverò con tante partite.`,
    solution: `segreto = 7
max_tentativi = 5
tentativi = 0

nome = input("Come ti chiami? ")
print(f"Ciao {nome}! Ho un numero segreto da 1 a 10.")
while tentativi < max_tentativi:
    tentativo = int(input("Il tuo numero? "))
    tentativi += 1
    if tentativo < 1 or tentativo > 10:
        print("Fuori dal campo: scegli da 1 a 10!")
    elif tentativo == segreto:
        print("Indovinato!")
        break
    elif tentativo < segreto:
        print("Troppo basso!")
    else:
        print("Troppo alto!")
if tentativo == segreto:
    punti = 10 * (max_tentativi + 1 - tentativi)
    print(f"Ce l'hai fatta! Tentativi: {tentativi}, punti: {punti}")
else:
    print(f"Tentativi finiti! Il segreto era {segreto}. Punti: 0")`,
    hints: ["Quali righe vanno ripetute a ogni tentativo, e quali una volta sola? Quali sono le due ragioni per uscire dal ciclo?",
      "In cima max_tentativi = 5 e tentativi = 0. Poi un while finché i tentativi sono meno di max_tentativi: dentro la domanda, un tentativo in più nel conteggio e la catena di if, con break dopo Indovinato!. Togli le righe della distanza; dopo il ciclo un if: se l'ultimo numero è il segreto stampa tentativi e punti, altrimenti Tentativi finiti!."],
    check: gameCheck("it", 3, [/\b(while|for)\b/]), expect: (x) => gameExpect("it", 3, x.inputs),
    tests: gameTests("it", 3, [["Bob", "7"], ["Bob", "1", "2", "3", "4", "5"], ["Bob", "8", "6", "7"], ["Bob", "10", "0", "9", "2", "7"], ["Bob", "11", "7"]])
  },
  en: {
    title: "Build: guess the number, part 3",
    theory: [
`<p>Part 3: now the player has up to <b>5 attempts</b>. The program keeps asking, giving the verdict every time, until the number is right or the attempts are over. A number out of range counts as an attempt too.</p>
<p>With more attempts you can't reveal the secret after each number any more: remove the two lines with the secret and the distance. The points change too: now they depend on the attempts used, <code>10 * (6 - attempts)</code>. First time right gives 50 points, the fifth time 10.</p>
<pre class="term-sample">What's your name? Ada
Hi Ada! I have a secret number from 1 to 10.
Your number? 4
Too low!
Your number? 9
Too high!
Your number? 7
You got it!
You made it! Attempts: 3, points: 30</pre>
<p>If after 5 attempts the number hasn't come up, the last line is <code>Out of attempts! The secret was 7. Points: 0</code>.</p>`],
    task: `Make the game grow: put the question and the verdict in a loop that stops when the number is right or after 5 attempts, then print the result line. Keep the limit in <code>max_attempts</code> and the count in <code>attempts</code>. I'll try lots of games.`,
    solution: `secret = 7
max_attempts = 5
attempts = 0

name = input("What's your name? ")
print(f"Hi {name}! I have a secret number from 1 to 10.")
while attempts < max_attempts:
    guess = int(input("Your number? "))
    attempts += 1
    if guess < 1 or guess > 10:
        print("Out of range: pick from 1 to 10!")
    elif guess == secret:
        print("You got it!")
        break
    elif guess < secret:
        print("Too low!")
    else:
        print("Too high!")
if guess == secret:
    points = 10 * (max_attempts + 1 - attempts)
    print(f"You made it! Attempts: {attempts}, points: {points}")
else:
    print(f"Out of attempts! The secret was {secret}. Points: 0")`,
    hints: ["Which lines must repeat at every attempt, and which only once? What are the two reasons to leave the loop?",
      "At the top max_attempts = 5 and attempts = 0. Then a while as long as the attempts are fewer than max_attempts: inside the question, one more attempt in the count and the if chain, with break after You got it!. Remove the distance lines; after the loop an if: if the last number is the secret print attempts and points, otherwise Out of attempts!."],
    check: gameCheck("en", 3, [/\b(while|for)\b/]), expect: (x) => gameExpect("en", 3, x.inputs),
    tests: gameTests("en", 3, [["Bob", "7"], ["Bob", "1", "2", "3", "4", "5"], ["Bob", "8", "6", "7"], ["Bob", "10", "0", "9", "2", "7"], ["Bob", "11", "7"]])
  }
},
{
  id: "boss3", boss: true, teaches: [],
  it: {
    title: "Lo scontrino sbagliato",
    theory: [`<p>Lo scontrino salta un prodotto e il totale non torna. I bug sono due, ed entrambi riguardano il ciclo: uno nel numero di giri, uno nel rientro.</p>`],
    task: `Correggi il programma: deve elencare tutti e tre i prodotti con il prezzo e stampare il totale giusto. Proverò anche con altri prezzi.`,
    starter: `spesa = ["pane", "latte", "uova"]\nprezzi = [1.5, 1.2, 2.3]\ntotale = 0\n\nfor i in range(len(spesa) - 1):\n    print(spesa[i], prezzi[i])\ntotale = totale + prezzi[i]\n\nprint("Totale:", totale)\n`,
    solution: `spesa = ["pane", "latte", "uova"]
prezzi = [1.5, 1.2, 2.3]
totale = 0

for i in range(len(spesa)):
    print(spesa[i], prezzi[i])
    totale = totale + prezzi[i]

print("Totale:", totale)`,
    hints: ["Quanti giri fa il ciclo, e quanti prodotti ci sono? Quali valori prende i?",
      "E la riga che aggiorna il totale: sta dentro o fuori dal ciclo? Quante volte viene eseguita?"],
    check: (o) => o === "pane 1.5\nlatte 1.2\nuova 2.3\nTotale: 5.0",
    tests: (c) => [tcase(c.replace(/prezzi\s*=\s*\[[^\]]*\]/, "prezzi = [1, 2, 3]"), (o) => o.split("\n").pop() === "Totale: 6", "con prezzi = [1, 2, 3] il totale doveva essere 6")],
    expect: "pane 1.5\nlatte 1.2\nuova 2.3\nTotale: 5.0"
  },
  en: {
    title: "The wrong receipt",
    theory: [`<p>The receipt skips a product and the total doesn't add up. There are two bugs, both about the loop: one in the number of rounds, one in the indentation.</p>`],
    task: `Fix the program: it must list all three products with their price and print the right total. I'll also try other prices.`,
    starter: `shopping = ["bread", "milk", "eggs"]\nprices = [1.5, 1.2, 2.3]\ntotal = 0\n\nfor i in range(len(shopping) - 1):\n    print(shopping[i], prices[i])\ntotal = total + prices[i]\n\nprint("Total:", total)\n`,
    solution: `shopping = ["bread", "milk", "eggs"]
prices = [1.5, 1.2, 2.3]
total = 0

for i in range(len(shopping)):
    print(shopping[i], prices[i])
    total = total + prices[i]

print("Total:", total)`,
    hints: ["How many rounds does the loop make, and how many products are there? Which values does i take?",
      "And the line that updates the total: is it inside or outside the loop? How many times does it run?"],
    check: (o) => o === "bread 1.5\nmilk 1.2\neggs 2.3\nTotal: 5.0",
    tests: (c) => [tcase(c.replace(/prices\s*=\s*\[[^\]]*\]/, "prices = [1, 2, 3]"), (o) => o.split("\n").pop() === "Total: 6", "with prices = [1, 2, 3] the total had to be 6")],
    expect: "bread 1.5\nmilk 1.2\neggs 2.3\nTotal: 5.0"
  }
}
];
