
/* ---------- 01_basi: variables, math, changing values, // and %, f-strings, types, input ---------- */

const C01 = [
{
  id: "var", teaches: ["var"],
  it: {
    title: "Variabili",
    theory: [
`<p>Una <b>variabile</b> è un nome che contiene un valore. La crei con <code>=</code> e poi la usi al posto del valore, senza virgolette.</p>`,
{ code: `nome = "Anna"
print("Mi chiamo", nome)

eta = 25
print(eta)` },
`<p>Con la virgola dentro <code>print</code> stampi più cose sulla stessa riga: Python mette uno spazio tra una e l'altra.</p>
<p>I nomi delle variabili: lettere minuscole, niente spazi (usa <code>_</code>), niente accenti, e non possono iniziare con un numero. <code>mio_nome</code> va bene, <code>mio nome</code> e <code>2nome</code> no.</p>`],
    task: `Crea due variabili, <code>nome</code> e <code>citta</code>, con il tuo nome e la tua città. Poi stampa in una sola riga <code>Mi chiamo</code>, il nome, <code>e abito a</code> e la città, usando le variabili. Per esempio: <code>Mi chiamo Ada e abito a Torino</code>.`,
    starter: `# Crea le variabili nome e citta, poi stampale\n\n`,
    solution: `nome = "Ada"
citta = "Torino"
print("Mi chiamo", nome, "e abito a", citta)`,
    hints: ["Una riga crea nome, una crea citta. Quante cose deve mettere in fila il print, separate da virgole?",
      "Nel print alterna il testo tra virgolette e le variabili senza virgolette: testo, nome, testo, città."],
    check: (o, c) => /\bnome\s*=/.test(c) && /\bcitta\s*=/.test(c) && /print\s*\([^)]*\bnome\b[^)]*\bcitta\b/.test(c) && /^Mi chiamo \S.* e abito a \S/.test(o) && !o.includes("\n"),
    expect: (x) => {
      const n = (x.src.match(/\bnome\s*=\s*["']([^"']*)["']/) || [])[1], ci = (x.src.match(/\bcitta\s*=\s*["']([^"']*)["']/) || [])[1];
      return n && ci ? `Mi chiamo ${n} e abito a ${ci}` : null;
    }
  },
  en: {
    title: "Variables",
    theory: [
`<p>A <b>variable</b> is a name that holds a value. You create it with <code>=</code> and then use it instead of the value, without quotes.</p>`,
{ code: `name = "Anna"
print("My name is", name)

age = 25
print(age)` },
`<p>With commas inside <code>print</code> you print several things on the same line: Python puts a space between them.</p>
<p>Variable names: lowercase letters, no spaces (use <code>_</code>), and they can't start with a number. <code>my_name</code> is fine, <code>my name</code> and <code>2name</code> aren't.</p>`],
    task: `Create two variables, <code>name</code> and <code>city</code>, with your name and your city. Then print on a single line <code>My name is</code>, the name, <code>and I live in</code> and the city, using the variables. For example: <code>My name is Ada and I live in Turin</code>.`,
    starter: `# Create the variables name and city, then print them\n\n`,
    solution: `name = "Ada"
city = "Turin"
print("My name is", name, "and I live in", city)`,
    hints: ["One line creates name, one creates city. How many things must the print put in a row, separated by commas?",
      "In the print, alternate text in quotes and variables without quotes: text, name, text, city."],
    check: (o, c) => /\bname\s*=/.test(c) && /\bcity\s*=/.test(c) && /print\s*\([^)]*\bname\b[^)]*\bcity\b/.test(c) && /^My name is \S.* and I live in \S/.test(o) && !o.includes("\n"),
    expect: (x) => {
      const n = (x.src.match(/\bname\s*=\s*["']([^"']*)["']/) || [])[1], ci = (x.src.match(/\bcity\s*=\s*["']([^"']*)["']/) || [])[1];
      return n && ci ? `My name is ${n} and I live in ${ci}` : null;
    }
  }
},
{
  id: "num", teaches: ["minus", "mul", "div", "pow", "float"],
  it: {
    title: "Numeri e operazioni",
    theory: [
`<p>Python fa i conti come una calcolatrice: <code>+</code> somma, <code>-</code> sottrae, <code>*</code> moltiplica, <code>/</code> divide, <code>**</code> fa la potenza.</p>`,
{ code: `print(10 - 3)    # 7
print(10 * 3)    # 30
print(10 / 4)    # 2.5
print(2 ** 3)    # 8: 2 alla terza
print(2 + 3 * 4) # 14: prima la moltiplicazione
print(1.5 * 2)   # 3.0` },
`<p>Come in matematica, <code>*</code> e <code>/</code> vengono prima di <code>+</code> e <code>-</code>; con le parentesi decidi tu l'ordine: <code>(2 + 3) * 4</code> fa 20. I numeri con la virgola si scrivono con il <b>punto</b>, e la divisione <code>/</code> dà sempre un numero con la virgola: <code>10 / 2</code> fa <code>5.0</code>.</p>
<p>Puoi fare i conti anche con le variabili.</p>`],
    task: `Un rettangolo è largo <code>base</code> e alto <code>altezza</code>. Usando le variabili, stampa su quattro righe: l'area (base per altezza), il perimetro (la somma dei quattro lati: base più altezza, il tutto moltiplicato per 2), metà dell'area e il quadrato della base. Con i valori dati deve uscire <code>42</code>, <code>26</code>, <code>21.0</code> e <code>49</code>. Proverò anche con altre misure.`,
    starter: `base = 7\naltezza = 6\n\n`,
    solution: `base = 7
altezza = 6

print(base * altezza)
print(2 * (base + altezza))
print(base * altezza / 2)
print(base ** 2)`,
    hints: ["Quale operazione ti serve per ognuna delle quattro righe? Nel perimetro, cosa deve succedere prima: la somma o la moltiplicazione?",
      "Area: base per altezza. Perimetro: prima la somma di base e altezza, tra parentesi, poi per 2. Metà dell'area: l'area divisa per 2. Quadrato: base elevato alla 2."],
    check: (o, c) => o === "42\n26\n21.0\n49" && /\bbase\b[^\n]*\*/.test(c) && /\baltezza\b/.test(c) && !/print\s*\(\s*(42|26|21\.0|49)\s*\)/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /base\s*=\s*7/, "base = 5") && c.replace(/base\s*=\s*7/, "base = 5").replace(/altezza\s*=\s*6/, "altezza = 2"),
      (o) => o === "10\n14\n5.0\n25", "con base = 5 e altezza = 2 doveva stampare 10, 14, 5.0 e 25")),
    expect: "42\n26\n21.0\n49"
  },
  en: {
    title: "Numbers and math",
    theory: [
`<p>Python does math like a calculator: <code>+</code> adds, <code>-</code> subtracts, <code>*</code> multiplies, <code>/</code> divides, <code>**</code> raises to a power.</p>`,
{ code: `print(10 - 3)    # 7
print(10 * 3)    # 30
print(10 / 4)    # 2.5
print(2 ** 3)    # 8: 2 to the power of 3
print(2 + 3 * 4) # 14: multiplication first
print(1.5 * 2)   # 3.0` },
`<p>As in math, <code>*</code> and <code>/</code> come before <code>+</code> and <code>-</code>; with parentheses you choose the order: <code>(2 + 3) * 4</code> is 20. Decimal numbers use a <b>dot</b>, and division <code>/</code> always gives a decimal number: <code>10 / 2</code> is <code>5.0</code>.</p>
<p>You can do math with variables too.</p>`],
    task: `A rectangle is <code>width</code> wide and <code>height</code> tall. Using the variables, print on four lines: the area (width times height), the perimeter (the sum of the four sides: width plus height, all times 2), half the area and the square of the width. With the given values the output must be <code>42</code>, <code>26</code>, <code>21.0</code> and <code>49</code>. I'll also try other sizes.`,
    starter: `width = 7\nheight = 6\n\n`,
    solution: `width = 7
height = 6

print(width * height)
print(2 * (width + height))
print(width * height / 2)
print(width ** 2)`,
    hints: ["Which operation do you need for each of the four lines? For the perimeter, what must happen first: the sum or the multiplication?",
      "Area: width times height. Perimeter: first the sum of width and height, in parentheses, then times 2. Half the area: the area divided by 2. Square: width to the power of 2."],
    check: (o, c) => o === "42\n26\n21.0\n49" && /\bwidth\b[^\n]*\*/.test(c) && /\bheight\b/.test(c) && !/print\s*\(\s*(42|26|21\.0|49)\s*\)/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /width\s*=\s*7/, "width = 5") && c.replace(/width\s*=\s*7/, "width = 5").replace(/height\s*=\s*6/, "height = 2"),
      (o) => o === "10\n14\n5.0\n25", "with width = 5 and height = 2 it had to print 10, 14, 5.0 and 25")),
    expect: "42\n26\n21.0\n49"
  }
},
{
  id: "update", teaches: ["augassign", "copyvar"],
  it: {
    title: "Le variabili cambiano",
    theory: [
`<p>Una variabile può cambiare valore: basta assegnarle un valore nuovo. A destra dell'<code>=</code> puoi usare anche il valore vecchio: <code>punti = punti + 5</code> vuol dire "calcola punti + 5 e rimetti il risultato in punti".</p>`,
{ code: `punti = 10
punti = punti + 5
print(punti)   # 15

punti += 5     # come punti = punti + 5
punti -= 2     # come punti = punti - 2
print(punti)   # 18` },
`<p><code>+=</code> e <code>-=</code> sono scorciatoie: aggiungono o tolgono un valore alla variabile. C'è anche <code>*=</code>, che la moltiplica. Python esegue le righe in ordine, quindi ogni riga parte dal valore lasciato da quella prima.</p>
<p>Una variabile può anche prendere il valore di un'altra: <code>b = a</code> copia in <code>b</code> il valore che <code>a</code> ha <b>in quel momento</b>. Da lì le due variabili vanno ognuna per conto suo: se poi <code>a</code> cambia, <code>b</code> tiene il valore copiato.</p>`,
{ code: `punti = 18
record = punti         # record vale 18, come punti adesso
punti -= 10
print(punti, record)   # 8 18` }],
    task: `Hai 10 monete. Prima di partire copia il numero di monete in <code>partenza</code>, così te lo ricordi. Poi ne raccogli 5, ne spendi 8 al negozio e un forziere le raddoppia: aggiorna <code>monete</code> a ogni passo, usando <code>+=</code> e <code>-=</code>. Alla fine stampa <code>Monete: 14</code> e, sotto, <code>Partenza: 10</code>. Lo proverò anche partendo da un altro numero di monete.`,
    starter: `monete = 10\n\n`,
    solution: `monete = 10
partenza = monete

monete += 5
monete -= 8
monete *= 2
print("Monete:", monete)
print("Partenza:", partenza)`,
    hints: ["Quante volte cambia il numero di monete? E partenza va copiata prima o dopo i cambiamenti, se deve ricordare il 10?",
      "Subito sotto la prima riga copia monete in partenza. Poi tre righe che aggiornano monete: += 5, -= 8 e una che la raddoppia (con *= 2 oppure moltiplicando per 2). Alla fine due print con la virgola."],
    check: (o, c) => o === "Monete: 14\nPartenza: 10" && /monete\s*\+=/.test(c) && /monete\s*-=/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /monete\s*=\s*10\b/, "monete = 20"), (o) => o === "Monete: 34\nPartenza: 20", "partendo da 20 monete doveva stampare Monete: 34 e Partenza: 20")),
    expect: "Monete: 14\nPartenza: 10"
  },
  en: {
    title: "Variables change",
    theory: [
`<p>A variable can change its value: just assign it a new one. On the right of the <code>=</code> you can also use the old value: <code>points = points + 5</code> means "work out points + 5 and put the result back in points".</p>`,
{ code: `points = 10
points = points + 5
print(points)   # 15

points += 5     # same as points = points + 5
points -= 2     # same as points = points - 2
print(points)   # 18` },
`<p><code>+=</code> and <code>-=</code> are shortcuts: they add a value to the variable or take it away. There's also <code>*=</code>, which multiplies it. Python runs the lines in order, so each line starts from the value the one before left.</p>
<p>A variable can also take the value of another one: <code>b = a</code> copies into <code>b</code> the value <code>a</code> has <b>at that moment</b>. From then on the two variables go their own way: if <code>a</code> changes later, <code>b</code> keeps the copied value.</p>`,
{ code: `points = 18
record = points         # record is 18, like points right now
points -= 10
print(points, record)   # 8 18` }],
    task: `You have 10 coins. Before you set off, copy the number of coins into <code>start</code>, so you remember it. Then you collect 5, spend 8 at the shop and a chest doubles them: update <code>coins</code> at each step, using <code>+=</code> and <code>-=</code>. At the end print <code>Coins: 14</code> and, below it, <code>Start: 10</code>. I'll also try it starting from a different number of coins.`,
    starter: `coins = 10\n\n`,
    solution: `coins = 10
start = coins

coins += 5
coins -= 8
coins *= 2
print("Coins:", coins)
print("Start:", start)`,
    hints: ["How many times does the number of coins change? And should start be copied before or after the changes, if it has to remember the 10?",
      "Right below the first line copy coins into start. Then three lines that update coins: += 5, -= 8 and one that doubles it (with *= 2 or by multiplying by 2). At the end two prints with the comma."],
    check: (o, c) => o === "Coins: 14\nStart: 10" && /coins\s*\+=/.test(c) && /coins\s*-=/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /coins\s*=\s*10\b/, "coins = 20"), (o) => o === "Coins: 34\nStart: 20", "starting from 20 coins it had to print Coins: 34 and Start: 20")),
    expect: "Coins: 14\nStart: 10"
  }
},
{
  id: "cambia", kind: "quiz", teaches: [],
  it: {
    title: "Prevedi: le variabili cambiano",
    theory: [
`<p>Ora che sai aggiornare una variabile, segui un programma come fa Python: una riga alla volta, tenendo il conto del valore di ogni variabile. Se ti aiuta, scrivilo su un foglio, riga dopo riga.</p>`],
    task: `Segui il codice riga per riga e prevedi cosa stampa.`,
    quiz: [
      { code: `vite = 3
vite = vite - 1
vite = vite * 2
print(vite)`, options: ["4", "3", "6", "2"], correct: 0, explain: "3 - 1 fa 2, poi 2 * 2 fa 4: ogni riga parte dal valore lasciato da quella prima." },
      { code: `a = 3
b = a
a = 7
print(a, b)`, options: ["7 3", "7 7", "3 3", "3 7"], correct: 0, explain: "b = a copia il valore che a ha in quel momento, cioè 3. Quando poi a diventa 7, b resta 3." },
      { code: `soldi = 20
soldi -= 5
soldi += 10
print("Ho", soldi, "euro")`, options: ["Ho 25 euro", "Ho 15 euro", "Ho 20 euro", "Ho soldi euro"], correct: 0, explain: "20 - 5 fa 15, poi 15 + 10 fa 25. E soldi senza virgolette è la variabile, non la parola." }]
  },
  en: {
    title: "Predict: variables change",
    theory: [
`<p>Now that you can update a variable, follow a program the way Python does: one line at a time, keeping track of each variable's value. If it helps, write it down on paper, line after line.</p>`],
    task: `Follow the code line by line and predict what it prints.`,
    quiz: [
      { code: `lives = 3
lives = lives - 1
lives = lives * 2
print(lives)`, options: ["4", "3", "6", "2"], correct: 0, explain: "3 - 1 is 2, then 2 * 2 is 4: each line starts from the value left by the line before." },
      { code: `a = 3
b = a
a = 7
print(a, b)`, options: ["7 3", "7 7", "3 3", "3 7"], correct: 0, explain: "b = a copies the value a has at that moment, which is 3. When a later becomes 7, b stays 3." },
      { code: `money = 20
money -= 5
money += 10
print("I have", money, "euros")`, options: ["I have 25 euros", "I have 15 euros", "I have 20 euros", "I have money euros"], correct: 0, explain: "20 - 5 is 15, then 15 + 10 is 25. And money without quotes is the variable, not the word." }]
  }
},
{
  id: "divmod", teaches: ["floordiv", "mod"],
  it: {
    title: "Divisione intera e resto",
    theory: [
`<p>Due operazioni speciali per i numeri interi: <code>//</code> dà il risultato della divisione senza virgola, <code>%</code> dà il <b>resto</b>.</p>`,
{ code: `fette = 17
amici = 5
print(fette // amici)   # 3 fette a testa
print(fette % amici)    # ne avanzano 2` },
`<p>Il resto è utilissimo: <code>numero % 2</code> fa 0 se il numero è pari e 1 se è dispari; <code>numero % 10</code> ti dà l'ultima cifra.</p>`],
    task: `Completa il programma al posto dei <code>___</code>: deve trasformare i minuti in ore e minuti. Con 135 minuti deve stampare <code>2 ore e 15 minuti</code>. Proverò anche con un altro numero di minuti.`,
    starter: `minuti_totali = 135\n\nore = minuti_totali ___ 60\nminuti = minuti_totali ___ 60\nprint(ore, "ore e", minuti, "minuti")\n`,
    solution: `minuti_totali = 135

ore = minuti_totali // 60
minuti = minuti_totali % 60
print(ore, "ore e", minuti, "minuti")`,
    hints: ["Un'ora ha 60 minuti. Quante ore intere ci stanno in 135 minuti, e quanti minuti avanzano?",
      "Le ore intere sono la divisione senza virgola, i minuti che avanzano sono il resto: le due operazioni dell'esempio."],
    check: (o, c) => o === "2 ore e 15 minuti" && /\/\//.test(c) && /%/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /minuti_totali\s*=\s*135/, "minuti_totali = 200"), (o) => o === "3 ore e 20 minuti", "con 200 minuti doveva stampare 3 ore e 20 minuti")),
    expect: "2 ore e 15 minuti"
  },
  en: {
    title: "Whole division and remainder",
    theory: [
`<p>Two special operations for whole numbers: <code>//</code> gives the result of the division without decimals, <code>%</code> gives the <b>remainder</b>.</p>`,
{ code: `slices = 17
friends = 5
print(slices // friends)   # 3 slices each
print(slices % friends)    # 2 left over` },
`<p>The remainder is really useful: <code>number % 2</code> is 0 if the number is even and 1 if it's odd; <code>number % 10</code> gives you the last digit.</p>`],
    task: `Fill in the <code>___</code>: the program must turn minutes into hours and minutes. With 135 minutes it must print <code>2 hours and 15 minutes</code>. I'll also try another number of minutes.`,
    starter: `total_minutes = 135\n\nhours = total_minutes ___ 60\nminutes = total_minutes ___ 60\nprint(hours, "hours and", minutes, "minutes")\n`,
    solution: `total_minutes = 135

hours = total_minutes // 60
minutes = total_minutes % 60
print(hours, "hours and", minutes, "minutes")`,
    hints: ["An hour has 60 minutes. How many whole hours fit in 135 minutes, and how many minutes are left over?",
      "Whole hours are the division without decimals, the minutes left over are the remainder: the two operations from the example."],
    check: (o, c) => o === "2 hours and 15 minutes" && /\/\//.test(c) && /%/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /total_minutes\s*=\s*135/, "total_minutes = 200"), (o) => o === "3 hours and 20 minutes", "with 200 minutes it had to print 3 hours and 20 minutes")),
    expect: "2 hours and 15 minutes"
  }
},
{
  id: "fstr", teaches: ["fstring"],
  it: {
    title: "Testo e numeri insieme",
    theory: [
`<p>Due stringhe si uniscono con <code>+</code>: <code>"Ciao " + nome</code>. Per mettere variabili e calcoli dentro una frase è più comodo usare le <b>f-string</b>: una <code>f</code> prima delle virgolette e, tra graffe <code>{}</code>, quello che Python deve calcolare.</p>`,
{ code: `nome = "Giulia"
print("Ciao " + nome)

pezzi = 3
print(f"{nome} ha mangiato {pezzi} pezzi di pizza")
print(f"Il doppio di {pezzi} è {pezzi * 2}")` },
`<p>Attenzione: <code>"Ho " + 3</code> dà errore, perché non si possono sommare testo e numero. Con le f-string il problema non c'è.</p>`],
    task: `Con una f-string stampa <code>Luca quest'anno compie 18 anni</code>, facendo calcolare l'età a Python dalle variabili <code>anno</code> e <code>nato</code>. Proverò anche con un altro anno di nascita.`,
    starter: `nome = "Luca"\nnato = 2008\nanno = 2026\n\n`,
    solution: `nome = "Luca"
nato = 2008
anno = 2026

print(f"{nome} quest'anno compie {anno - nato} anni")`,
    hints: ["Come si calcola l'età sapendo l'anno di nascita e l'anno di oggi? E dove si scrive un calcolo dentro una f-string?",
      "Scrivi un print con una f-string: dentro la frase metti il nome tra graffe e, sempre tra graffe, la sottrazione tra i due anni."],
    check: (o, c) => o === "Luca quest'anno compie 18 anni" && /\bf["']/.test(c) && /anno\s*-\s*nato/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /nato\s*=\s*2008/, "nato = 2000"), (o) => o === "Luca quest'anno compie 26 anni", "con nato = 2000 doveva dire 26 anni")),
    expect: "Luca quest'anno compie 18 anni"
  },
  en: {
    title: "Text and numbers together",
    theory: [
`<p>Two strings are joined with <code>+</code>: <code>"Hi " + name</code>. To put variables and calculations inside a sentence it's easier to use <b>f-strings</b>: an <code>f</code> before the quotes and, between braces <code>{}</code>, whatever Python has to work out.</p>`,
{ code: `name = "Giulia"
print("Hi " + name)

slices = 3
print(f"{name} ate {slices} slices of pizza")
print(f"Double {slices} is {slices * 2}")` },
`<p>Careful: <code>"I am " + 3</code> gives an error, because you can't add text and a number. With f-strings that problem doesn't exist.</p>`],
    task: `With an f-string print <code>This year Luca turns 18</code>, letting Python work out the age from the variables <code>year</code> and <code>born</code>. I'll also try another year of birth.`,
    starter: `name = "Luca"\nborn = 2008\nyear = 2026\n\n`,
    solution: `name = "Luca"
born = 2008
year = 2026

print(f"This year {name} turns {year - born}")`,
    hints: ["How do you work out an age from the birth year and this year? And where do you write a calculation inside an f-string?",
      "Write a print with an f-string: inside the sentence put the name in braces and, also in braces, the subtraction between the two years."],
    check: (o, c) => o === "This year Luca turns 18" && /\bf["']/.test(c) && /year\s*-\s*born/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /born\s*=\s*2008/, "born = 2000"), (o) => o === "This year Luca turns 26", "with born = 2000 it had to say 26")),
    expect: "This year Luca turns 18"
  }
},
{
  id: "typeof", teaches: ["type()"],
  it: {
    title: "Che tipo è?",
    theory: [
`<p>Ogni valore ha un <b>tipo</b>, che dice a Python che cosa può farci: <code>int</code> per i numeri interi, <code>float</code> per quelli con la virgola, <code>str</code> per il testo. Con <code>type()</code> chiedi a Python il tipo di un valore.</p>`,
{ code: `print(type(7))        # <class 'int'>
print(type(2.5))      # <class 'float'>
print(type("ciao"))   # <class 'str'>
print(type("7"))      # <class 'str'>: tra virgolette è testo!` },
`<p>Il tipo spiega tanti comportamenti: <code>7 + 7</code> fa 14, ma <code>"7" + "7"</code> fa <code>"77"</code>, perché due testi uniti con <code>+</code> si mettono uno dopo l'altro. E la divisione con <code>/</code> dà sempre un <code>float</code>, anche quando il risultato è tondo.</p>`],
    task: `Stampa il tipo di <code>a</code>, <code>b</code>, <code>c</code> e <code>d</code>, uno per riga, e alla fine il valore di <code>d</code>. Deve uscire <code>&lt;class 'int'&gt;</code>, <code>&lt;class 'str'&gt;</code>, <code>&lt;class 'float'&gt;</code>, <code>&lt;class 'str'&gt;</code> e <code>77</code>: prima di eseguire, guarda le quattro righe e cerca di capire il perché di ognuno. Proverò anche con altri valori.`,
    starter: `a = 7\nb = "7"\nc = a / 7\nd = b + b\n\n`,
    solution: `a = 7
b = "7"
c = a / 7
d = b + b

print(type(a))
print(type(b))
print(type(c))
print(type(d))
print(d)`,
    hints: ["Quali valori sono tra virgolette? E che tipo dà sempre la divisione con /?",
      "Cinque print: quattro con type() delle quattro variabili, nell'ordine, e l'ultimo con d."],
    check: (o, c) => o === "<class 'int'>\n<class 'str'>\n<class 'float'>\n<class 'str'>\n77" && (c.match(/type\s*\(/g) || []).length >= 4,
    tests: (c) => tlist(tcase(swapRe(c, /b\s*=\s*"7"/, "b = 7"), (o) => o === "<class 'int'>\n<class 'int'>\n<class 'float'>\n<class 'int'>\n14", "con b = 7, senza virgolette, doveva stampare int, int, float, int e 14")),
    expect: "<class 'int'>\n<class 'str'>\n<class 'float'>\n<class 'str'>\n77"
  },
  en: {
    title: "What type is it?",
    theory: [
`<p>Every value has a <b>type</b>, which tells Python what it can do with it: <code>int</code> for whole numbers, <code>float</code> for decimal ones, <code>str</code> for text. With <code>type()</code> you ask Python the type of a value.</p>`,
{ code: `print(type(7))        # <class 'int'>
print(type(2.5))      # <class 'float'>
print(type("hello"))  # <class 'str'>
print(type("7"))      # <class 'str'>: in quotes it's text!` },
`<p>The type explains lots of behaviours: <code>7 + 7</code> is 14, but <code>"7" + "7"</code> is <code>"77"</code>, because two pieces of text joined with <code>+</code> go one after the other. And division with <code>/</code> always gives a <code>float</code>, even when the result is a whole number.</p>`],
    task: `Print the type of <code>a</code>, <code>b</code>, <code>c</code> and <code>d</code>, one per line, and at the end the value of <code>d</code>. The output must be <code>&lt;class 'int'&gt;</code>, <code>&lt;class 'str'&gt;</code>, <code>&lt;class 'float'&gt;</code>, <code>&lt;class 'str'&gt;</code> and <code>77</code>: before running, look at the four lines and work out the reason for each one. I'll also try other values.`,
    starter: `a = 7\nb = "7"\nc = a / 7\nd = b + b\n\n`,
    solution: `a = 7
b = "7"
c = a / 7
d = b + b

print(type(a))
print(type(b))
print(type(c))
print(type(d))
print(d)`,
    hints: ["Which values are in quotes? And which type does division with / always give?",
      "Five prints: four with type() of the four variables, in order, and the last one with d."],
    check: (o, c) => o === "<class 'int'>\n<class 'str'>\n<class 'float'>\n<class 'str'>\n77" && (c.match(/type\s*\(/g) || []).length >= 4,
    tests: (c) => tlist(tcase(swapRe(c, /b\s*=\s*"7"/, "b = 7"), (o) => o === "<class 'int'>\n<class 'int'>\n<class 'float'>\n<class 'int'>\n14", "with b = 7, without quotes, it had to print int, int, float, int and 14")),
    expect: "<class 'int'>\n<class 'str'>\n<class 'float'>\n<class 'str'>\n77"
  }
},
{
  id: "types", teaches: ["int()", "float()", "str()"],
  it: {
    title: "Cambiare tipo: le conversioni",
    theory: [
`<p>Spesso un numero arriva scritto come testo, per esempio <code>"12"</code>: così com'è non ci puoi fare i conti. Per passare da un tipo all'altro ci sono tre funzioni, con il nome del tipo che vuoi ottenere:</p>
<ul><li><code>int("12")</code> dà il numero intero 12;</li>
<li><code>float("2.5")</code> dà il numero con la virgola 2.5;</li>
<li><code>str(3)</code> dà il testo <code>"3"</code>, che puoi unire a una frase con <code>+</code>.</li></ul>
<p>Attenzione: <code>int("2.5")</code> dà errore, perché un testo con la virgola si converte con <code>float</code>.</p>`,
{ code: `eta = "17"
print(int(eta) + 1)
print("Hai " + str(18) + " anni")` }],
    task: `<code>prezzo</code> e <code>quantita</code> sono scritti come testo. Calcola il totale (prezzo per quantità) convertendoli in numeri e salvalo in <code>totale</code>. Poi stampa <code>Totale: 13.5</code> unendo testo e numero con <code>+</code>, e sulla riga dopo il tipo di <code>totale</code>. Proverò anche con un'altra quantità.`,
    starter: `prezzo = "4.5"\nquantita = "3"\n\n`,
    solution: `prezzo = "4.5"
quantita = "3"

totale = float(prezzo) * int(quantita)
print("Totale: " + str(totale))
print(type(totale))`,
    hints: ["Si possono moltiplicare due testi? Quale conversione serve per 4.5, che ha la virgola, e quale per 3?",
      "Converti prezzo con float() e quantita con int(), moltiplica e metti il risultato in totale. Per unirlo al testo con + ritrasformalo in testo con str(); per il tipo usa type()."],
    check: (o, c) => o === "Totale: 13.5\n<class 'float'>" && /float\s*\(/.test(c) && /str\s*\(/.test(c) && /type\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /quantita\s*=\s*"3"/, 'quantita = "2"'), (o) => o === "Totale: 9.0\n<class 'float'>", 'con quantita = "2" doveva stampare Totale: 9.0')),
    expect: "Totale: 13.5\n<class 'float'>"
  },
  en: {
    title: "Changing type: conversions",
    theory: [
`<p>A number often arrives written as text, for example <code>"12"</code>: as it is, you can't do math with it. To go from one type to another there are three functions, named after the type you want to get:</p>
<ul><li><code>int("12")</code> gives the whole number 12;</li>
<li><code>float("2.5")</code> gives the decimal number 2.5;</li>
<li><code>str(3)</code> gives the text <code>"3"</code>, which you can join to a sentence with <code>+</code>.</li></ul>
<p>Careful: <code>int("2.5")</code> gives an error, because text with a decimal point is converted with <code>float</code>.</p>`,
{ code: `age = "17"
print(int(age) + 1)
print("You are " + str(18))` }],
    task: `<code>price</code> and <code>quantity</code> are written as text. Work out the total (price times quantity) by converting them to numbers, and store it in <code>total</code>. Then print <code>Total: 13.5</code> joining text and number with <code>+</code>, and on the next line the type of <code>total</code>. I'll also try another quantity.`,
    starter: `price = "4.5"\nquantity = "3"\n\n`,
    solution: `price = "4.5"
quantity = "3"

total = float(price) * int(quantity)
print("Total: " + str(total))
print(type(total))`,
    hints: ["Can you multiply two pieces of text? Which conversion does 4.5 need, being a decimal, and which does 3 need?",
      "Convert price with float() and quantity with int(), multiply and put the result in total. To join it to text with + turn it back into text with str(); for the type use type()."],
    check: (o, c) => o === "Total: 13.5\n<class 'float'>" && /float\s*\(/.test(c) && /str\s*\(/.test(c) && /type\s*\(/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /quantity\s*=\s*"3"/, 'quantity = "2"'), (o) => o === "Total: 9.0\n<class 'float'>", 'with quantity = "2" it had to print Total: 9.0')),
    expect: "Total: 13.5\n<class 'float'>"
  }
},
{
  id: "input", teaches: ["input"], sample: ["20"],
  it: {
    title: "Chiedere qualcosa all'utente",
    theory: [
`<p><code>input()</code> ferma il programma e aspetta che qualcuno scriva nel terminale e prema Invio. Tra le parentesi metti la domanda; quello che viene scritto finisce in una variabile.</p>`,
{ code: `colore = input("Colore preferito? ")
print(f"Anche a me piace il {colore}")` },
`<p><code>input()</code> restituisce sempre <b>testo</b>, anche se scrivi un numero. Per fare i conti dovrai convertirlo, come nella lezione sui tipi.</p>`],
    task: `Chiedi all'utente quanti anni ha e stampa quanti ne avrà tra 10 anni, così: <code>Tra 10 anni avrai 30 anni</code> (se ha scritto 20). Quando esegui, rispondi nel terminale. Proverò anche con altre età.`,
    starter: `# Chiedi l'età, poi fai il conto\n\n`,
    solution: `eta = int(input("Quanti anni hai? "))
print(f"Tra 10 anni avrai {eta + 10} anni")`,
    hints: ["input() ti dà testo: puoi sommarci 10? Cosa devi fare prima?",
      "Salva la risposta già convertita in numero con int(), poi stampa la frase con una f-string che contiene il calcolo."],
    check: (o, c, x) => /input\s*\(/.test(c) && isIntText(x.inputs[0]) && o === `Tra 10 anni avrai ${toInt(x.inputs[0]) + 10} anni`,
    expect: (x) => (isIntText(x.inputs[0]) ? `Tra 10 anni avrai ${toInt(x.inputs[0]) + 10} anni` : null),
    tests: (c) => [tcase(c, (o) => o === "Tra 10 anni avrai 17 anni", "rispondendo 7 doveva stampare Tra 10 anni avrai 17 anni", { inputs: ["7"] })]
  },
  en: {
    title: "Asking the user",
    theory: [
`<p><code>input()</code> stops the program and waits for someone to type in the terminal and press Enter. Between the parentheses you put the question; whatever gets typed ends up in a variable.</p>`,
{ code: `colour = input("Favourite colour? ")
print(f"I like {colour} too")` },
`<p><code>input()</code> always returns <b>text</b>, even if you type a number. To do math you'll have to convert it, as in the lesson on types.</p>`],
    task: `Ask the user how old they are and print how old they'll be in 10 years, like this: <code>In 10 years you will be 30</code> (if they typed 20). When you run it, answer in the terminal. I'll also try other ages.`,
    starter: `# Ask the age, then do the math\n\n`,
    solution: `age = int(input("How old are you? "))
print(f"In 10 years you will be {age + 10}")`,
    hints: ["input() gives you text: can you add 10 to it? What do you need to do first?",
      "Store the answer already converted to a number with int(), then print the sentence with an f-string that holds the calculation."],
    check: (o, c, x) => /input\s*\(/.test(c) && isIntText(x.inputs[0]) && o === `In 10 years you will be ${toInt(x.inputs[0]) + 10}`,
    expect: (x) => (isIntText(x.inputs[0]) ? `In 10 years you will be ${toInt(x.inputs[0]) + 10}` : null),
    tests: (c) => [tcase(c, (o) => o === "In 10 years you will be 17", "answering 7 it had to print In 10 years you will be 17", { inputs: ["7"] })]
  }
},
{
  id: "ripasso1", kind: "quiz", review: true, teaches: [],
  it: {
    title: "Ripasso: le basi",
    theory: [`<p>Domande che mescolano questa cartella con la precedente. Prima di rispondere, segui il codice riga per riga.</p>`],
    task: `Rispondi alle domande una alla volta.`,
    quiz: [
      { q: "Cosa stampa?", code: `x = 17
print(x // 5, x % 5)`, options: ["3 2", "3.4 2", "3 0", "2 3"], correct: 0, explain: "17 diviso 5 fa 3 con il resto di 2: // dà il 3, % dà il 2." },
      { q: "Python si ferma alla riga 2 con un errore. Quale riga va corretta perché tutto il programma funzioni con una modifica sola?", code: `eta = input("Quanti anni hai? ")
print("Tra 5 anni:", eta + 5)
print("Tra 10 anni:", eta + 10)`, spot: true, correct: 0,
        explain: "L'errore compare alla riga 2, ma la causa è alla riga 1: input() dà testo, e testo più numero non si può fare. Con int(input(...)) alla riga 1 funzionano tutte e due le righe dopo; correggendo solo la riga 2, Python si fermerebbe alla 3." },
      { q: "Quale nome di variabile è valido?", options: ["nome utente", "2giocatori", "nome-utente", "nome_utente"], correct: 3,
        explain: "Niente spazi, niente trattini (sono un meno!) e niente numero all'inizio: il trattino basso va benissimo." },
      { q: "Cosa stampa?", code: `prezzo = 3
prezzo = prezzo * 2
prezzo += 1
print(f"Costa {prezzo} euro")`, options: ["Costa 7 euro", "Costa 6 euro", "Costa {prezzo} euro", "Costa 4 euro"], correct: 0,
        explain: "3 per 2 fa 6, più 1 fa 7. Con la f davanti, le graffe vengono sostituite dal valore." },
      { q: "Cosa stampa?", code: `print(type(7 / 2))
print(7 / 2 + 0.5)`, options: ["<class 'float'>\n4.0", "<class 'int'>\n4", "<class 'float'>\n4", "<class 'int'>\n3.5"], correct: 0,
        explain: "La divisione con / dà sempre un float: 3.5. Più 0.5 fa 4.0, sempre con la virgola." }]
  },
  en: {
    title: "Review: the basics",
    theory: [`<p>Questions that mix this folder with the previous one. Before answering, follow the code line by line.</p>`],
    task: `Answer the questions one at a time.`,
    quiz: [
      { q: "What does it print?", code: `x = 17
print(x // 5, x % 5)`, options: ["3 2", "3.4 2", "3 0", "2 3"], correct: 0, explain: "17 divided by 5 is 3 with a remainder of 2: // gives the 3, % gives the 2." },
      { q: "Python stops on line 2 with an error. Which line needs fixing so that the whole program works with a single change?", code: `age = input("How old are you? ")
print("In 5 years:", age + 5)
print("In 10 years:", age + 10)`, spot: true, correct: 0,
        explain: "The error shows up on line 2, but the cause is on line 1: input() gives text, and text plus a number can't be done. With int(input(...)) on line 1 both lines after it work; fixing only line 2, Python would stop at line 3." },
      { q: "Which variable name is valid?", options: ["user name", "2players", "user-name", "user_name"], correct: 3,
        explain: "No spaces, no hyphens (they're a minus!) and no number at the start: the underscore is perfectly fine." },
      { q: "What does it print?", code: `price = 3
price = price * 2
price += 1
print(f"It costs {price} euros")`, options: ["It costs 7 euros", "It costs 6 euros", "It costs {price} euros", "It costs 4 euros"], correct: 0,
        explain: "3 times 2 is 6, plus 1 is 7. With the f in front, the braces are replaced by the value." },
      { q: "What does it print?", code: `print(type(7 / 2))
print(7 / 2 + 0.5)`, options: ["<class 'float'>\n4.0", "<class 'int'>\n4", "<class 'float'>\n4", "<class 'int'>\n3.5"], correct: 0,
        explain: "Division with / always gives a float: 3.5. Plus 0.5 is 4.0, still with a decimal point." }]
  }
},
{
  id: "build1", build: true, part: 1, teaches: ["abs"], sample: ["Ada", "5"],
  it: {
    title: "Costruisci: indovina il numero, parte 1",
    theory: [
`<p>Nella cartella 00 hai fatto la copertina: adesso il tuo progetto, <b>Indovina il numero</b>, diventa un gioco vero, un pezzo per cartella. Da qui ogni parte riparte dal tuo codice della parte prima e lo fa crescere: alla fine il gioco avrà indizi, tentativi, livelli, numeri casuali, il record e i colori.</p>
<p>Parte 1: il computer ha un numero segreto (per ora sempre 7) e il giocatore fa un tentativo. Il programma dice quanto ci è andato vicino e assegna dei punti: 10 meno la distanza. Per la distanza ti serve <code>abs()</code>, che toglie il segno meno: <code>abs(3 - 8)</code> fa 5.</p>
<p>Una partita deve andare esattamente così (il giocatore risponde <i>Ada</i> e <i>5</i>):</p>
<pre class="term-sample">Come ti chiami? Ada
Ciao Ada! Ho un numero segreto da 1 a 10.
Il tuo numero? 5
Hai scelto 5, il segreto era 7.
Distanza: 2, punti: 8</pre>`],
    task: `Scrivi il programma della partita: chiedi il nome, saluta, chiedi un numero, poi stampa il numero scelto con il segreto, e la distanza con i punti. Il segreto è nella variabile <code>segreto</code>. Proverò anche con altre risposte.`,
    starter: `segreto = 7\n\n`,
    solution: `segreto = 7

nome = input("Come ti chiami? ")
print(f"Ciao {nome}! Ho un numero segreto da 1 a 10.")
tentativo = int(input("Il tuo numero? "))
distanza = abs(segreto - tentativo)
print(f"Hai scelto {tentativo}, il segreto era {segreto}.")
print(f"Distanza: {distanza}, punti: {10 - distanza}")`,
    hints: ["Quante volte devi chiedere qualcosa? Quale delle due risposte deve diventare un numero?",
      "Due input, il secondo convertito con int(). Poi calcola la distanza con abs() della differenza e stampa le tre frasi con le f-string; per i punti fai 10 meno la distanza."],
    check: gameCheck("it", 1, [/\bsegreto\b/]), expect: (x) => gameExpect("it", 1, x.inputs),
    tests: gameTests("it", 1, [["Bob", "10"], ["Cleo", "7"]])
  },
  en: {
    title: "Build: guess the number, part 1",
    theory: [
`<p>In folder 00 you made the cover: now your project, <b>Guess the number</b>, becomes a real game, one piece per folder. From here each part starts from your code of the part before and makes it grow: in the end the game will have clues, attempts, levels, random numbers, the record and colours.</p>
<p>Part 1: the computer has a secret number (always 7 for now) and the player makes a guess. The program says how close it was and gives points: 10 minus the distance. For the distance you need <code>abs()</code>, which drops the minus sign: <code>abs(3 - 8)</code> is 5.</p>
<p>A game must go exactly like this (the player answers <i>Ada</i> and <i>5</i>):</p>
<pre class="term-sample">What's your name? Ada
Hi Ada! I have a secret number from 1 to 10.
Your number? 5
You chose 5, the secret was 7.
Distance: 2, points: 8</pre>`],
    task: `Write the program for the game: ask the name, say hello, ask a number, then print the chosen number with the secret, and the distance with the points. The secret is in the variable <code>secret</code>. I'll also try other answers.`,
    starter: `secret = 7\n\n`,
    solution: `secret = 7

name = input("What's your name? ")
print(f"Hi {name}! I have a secret number from 1 to 10.")
guess = int(input("Your number? "))
distance = abs(secret - guess)
print(f"You chose {guess}, the secret was {secret}.")
print(f"Distance: {distance}, points: {10 - distance}")`,
    hints: ["How many times do you need to ask something? Which of the two answers has to become a number?",
      "Two inputs, the second converted with int(). Then work out the distance with abs() of the difference and print the three sentences with f-strings; for the points do 10 minus the distance."],
    check: gameCheck("en", 1, [/\bsecret\b/]), expect: (x) => gameExpect("en", 1, x.inputs),
    tests: gameTests("en", 1, [["Bob", "10"], ["Cleo", "7"]])
  }
},
{
  id: "boss1", boss: true, teaches: [], sample: ["Ada", "20"],
  it: {
    title: "Il calcolo che non torna",
    theory: [`<p>Due bug. Il primo non dà errori, ma la frase esce strana; il secondo compare appena sistemi il primo, e blocca Python quando prova a sommare testo e numero. Esegui, rispondi alle domande e guarda cosa succede.</p>`],
    task: `Correggi il programma: deve salutare per nome e dire quanti anni avrai tra 5 anni, per esempio <code>Ciao Ada</code> e <code>Tra 5 anni avrai 25 anni</code>. Proverò anche con altre risposte.`,
    starter: `nome = input("Come ti chiami? ")\nanni = input("Quanti anni hai? ")\nprint("Ciao " + nome)\nprint("Tra 5 anni avrai {anni + 5} anni")\n`,
    solution: `nome = input("Come ti chiami? ")
anni = int(input("Quanti anni hai? "))
print("Ciao " + nome)
print(f"Tra 5 anni avrai {anni + 5} anni")`,
    hints: ["Perché nella frase compaiono le graffe invece del numero? Cosa distingue una f-string da una stringa normale?",
      "Quando le graffe funzionano Python si ferma: che tipo di valore ti dà input(), e come lo trasformi in numero?"],
    check: (o, c, x) => isIntText(x.inputs[1]) && o === `Ciao ${x.inputs[0]}\nTra 5 anni avrai ${toInt(x.inputs[1]) + 5} anni`,
    expect: (x) => (isIntText(x.inputs[1]) ? `Ciao ${x.inputs[0]}\nTra 5 anni avrai ${toInt(x.inputs[1]) + 5} anni` : null),
    tests: (c) => [tcase(c, (o) => o === "Ciao Bob\nTra 5 anni avrai 14 anni", "con Bob e 9 doveva dire Tra 5 anni avrai 14 anni", { inputs: ["Bob", "9"] })]
  },
  en: {
    title: "The math that doesn't add up",
    theory: [`<p>Two bugs. The first gives no error, but the sentence comes out odd; the second shows up as soon as you fix the first, and stops Python when it tries to add text and a number. Run it, answer the questions and see what happens.</p>`],
    task: `Fix the program: it must greet by name and say how old you'll be in 5 years, for example <code>Hi Ada</code> and <code>In 5 years you will be 25</code>. I'll also try other answers.`,
    starter: `name = input("What's your name? ")\nage = input("How old are you? ")\nprint("Hi " + name)\nprint("In 5 years you will be {age + 5}")\n`,
    solution: `name = input("What's your name? ")
age = int(input("How old are you? "))
print("Hi " + name)
print(f"In 5 years you will be {age + 5}")`,
    hints: ["Why do the braces show up instead of the number? What makes an f-string different from a normal string?",
      "Once the braces work, Python stops: what kind of value does input() give you, and how do you turn it into a number?"],
    check: (o, c, x) => isIntText(x.inputs[1]) && o === `Hi ${x.inputs[0]}\nIn 5 years you will be ${toInt(x.inputs[1]) + 5}`,
    expect: (x) => (isIntText(x.inputs[1]) ? `Hi ${x.inputs[0]}\nIn 5 years you will be ${toInt(x.inputs[1]) + 5}` : null),
    tests: (c) => [tcase(c, (o) => o === "Hi Bob\nIn 5 years you will be 14", "with Bob and 9 it had to say In 5 years you will be 14", { inputs: ["Bob", "9"] })]
  }
}
];
