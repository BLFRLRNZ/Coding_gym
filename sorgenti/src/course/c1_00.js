
/* ---------- 00_inizio: how Python reads, print, the writing rules, comments, errors ---------- */
const C00 = [
{
  id: "print", teaches: ["print", "plus"],
  it: {
    title: "Il tuo primo programma",
    theory: [
`<p>Benvenuto! Un programma è una lista di istruzioni: Python le esegue <b>dall'alto in basso</b>, una riga alla volta, e fa <b>esattamente</b> quello che c'è scritto. Il programma si scrive nell'<b>editor</b>, il riquadro con i numeri di riga, e si avvia con <b>▶ Esegui</b>: quello che stampa compare nel <b>terminale</b>, la striscia scura in basso.</p>
<p>La prima istruzione è <code>print()</code>: mostra nel terminale quello che metti tra le parentesi. Il testo va tra virgolette e in Python si chiama <b>stringa</b>. I numeri e i calcoli si scrivono senza virgolette: Python fa il conto e stampa il risultato.</p>`,
{ code: `print("Buongiorno")
print(3 + 4)` },
`<p>Ogni <code>print</code> stampa una riga: qui escono <code>Buongiorno</code> e poi <code>7</code>. Premi <b>▶ Prova</b> sotto l'esempio per vederlo girare nel terminale. Puoi anche cambiarlo: tocca il codice, modificalo e premi di nuovo <b>▶ Prova</b>; con <b>↺ Originale</b> torni all'esempio di partenza.</p>
<p>Nel terminale puoi anche provare un'istruzione alla volta dopo <code>&gt;&gt;&gt;</code>; per superare il livello, però, conta il codice dell'editor.</p>`],
    task: `Stampa due righe: prima <code>Ciao, mondo!</code>, poi il risultato di <code>100 + 23</code> calcolato da Python, senza scrivere 123 a mano.`,
    starter: ``,
    solution: `print("Ciao, mondo!")
print(100 + 23)`,
    hints: ["Quante righe deve stampare il programma? Quanti print ti servono, allora?",
      "Nel primo print il testo va tra virgolette. Nel secondo scrivi il calcolo senza virgolette: così è Python a farlo."],
    check: (o, c) => o === "Ciao, mondo!\n123" && /100\s*\+\s*23/.test(c),
    expect: "Ciao, mondo!\n123"
  },
  en: {
    title: "Your first program",
    theory: [
`<p>Welcome! A program is a list of instructions: Python runs them <b>from top to bottom</b>, one line at a time, and does <b>exactly</b> what's written. You write the program in the <b>editor</b>, the box with the line numbers, and start it with <b>▶ Run</b>: what it prints shows up in the <b>terminal</b>, the dark strip at the bottom.</p>
<p>The first instruction is <code>print()</code>: it shows in the terminal whatever you put between the parentheses. Text goes between quotes and in Python it's called a <b>string</b>. Numbers and calculations are written without quotes: Python does the math and prints the result.</p>`,
{ code: `print("Good morning")
print(3 + 4)` },
`<p>Each <code>print</code> prints one line: here you get <code>Good morning</code> and then <code>7</code>. Press <b>▶ Try it</b> under the example to run it in the terminal. You can also change it: tap the code, edit it and press <b>▶ Try it</b> again; <b>↺ Original</b> brings back the starting example.</p>
<p>In the terminal you can also try one instruction at a time after <code>&gt;&gt;&gt;</code>; to pass the level, though, what counts is the code in the editor.</p>`],
    task: `Print two lines: first <code>Hello, world!</code>, then the result of <code>100 + 23</code> worked out by Python, without typing 123 yourself.`,
    starter: ``,
    solution: `print("Hello, world!")
print(100 + 23)`,
    hints: ["How many lines must the program print? So how many prints do you need?",
      "In the first print the text goes between quotes. In the second, write the calculation without quotes: that way Python does it."],
    check: (o, c) => o === "Hello, world!\n123" && /100\s*\+\s*23/.test(c),
    expect: "Hello, world!\n123"
  }
},
{
  id: "how", kind: "quiz", teaches: [],
  it: {
    title: "Prevedi: come ragiona Python",
    theory: [
`<p>Prima di eseguire un programma, prova a immaginare cosa farà: è l'allenamento più utile che ci sia, e lo ritroverai in ogni cartella con i livelli <b>Prevedi</b>.</p>
<p>Per prevedere, ragiona come Python: legge le righe <b>dall'alto in basso</b> e per ogni <code>print</code> stampa una riga. Quello che sta tra virgolette esce così com'è; un calcolo senza virgolette esce già fatto.</p>`,
{ code: `print("Prima riga")
print("Seconda riga")
print(10 + 5)` },
`<p>Qui escono <code>Prima riga</code>, <code>Seconda riga</code> e <code>15</code>, in quest'ordine.</p>`],
    task: `Leggi il codice e scegli cosa stampa. Dopo la risposta giusta potrai eseguirlo per vederlo.`,
    quiz: [{ code: `print("Buongiorno")
print(2 + 3)
print("2 + 3")`,
      options: ["Buongiorno\n5\n2 + 3", "Buongiorno\n5\n5", "Buongiorno\n2 + 3\n2 + 3", "2 + 3\n5\nBuongiorno"], correct: 0,
      explain: "Python esegue le righe in ordine. 2 + 3 senza virgolette è un calcolo e dà 5; tra virgolette è testo e viene stampato così com'è." }]
  },
  en: {
    title: "Predict: how Python thinks",
    theory: [
`<p>Before running a program, try to picture what it will do: it's the most useful training there is, and you'll find it in every folder in the <b>Predict</b> levels.</p>
<p>To predict, think like Python: it reads the lines <b>from top to bottom</b> and prints one line for each <code>print</code>. What's between quotes comes out as it is; a calculation without quotes comes out already worked out.</p>`,
{ code: `print("First line")
print("Second line")
print(10 + 5)` },
`<p>Here you get <code>First line</code>, <code>Second line</code> and <code>15</code>, in this order.</p>`],
    task: `Read the code and choose what it prints. After the right answer you can run it to see it.`,
    quiz: [{ code: `print("Good morning")
print(2 + 3)
print("2 + 3")`,
      options: ["Good morning\n5\n2 + 3", "Good morning\n5\n5", "Good morning\n2 + 3\n2 + 3", "2 + 3\n5\nGood morning"], correct: 0,
      explain: "Python runs the lines in order. 2 + 3 without quotes is a calculation and gives 5; in quotes it's text and is printed as it is." }]
  }
},
{
  id: "rules", teaches: [],
  it: {
    title: "Le regole di scrittura",
    theory: [
`<p>Python è precisissimo. Quattro regole da ricordare sempre:</p>
<ul><li><b>Maiuscole e minuscole contano</b>: <code>print</code> funziona, <code>Print</code> no.</li>
<li><b>Le parentesi vanno in coppia</b>: ogni <code>(</code> ha la sua <code>)</code>.</li>
<li><b>Il testo va tra virgolette dritte</b>, <code>"ciao"</code> oppure <code>'ciao'</code>, aperte e chiuse con lo stesso tipo. Le virgolette curve “ ”, che mettono alcune tastiere, Python non le capisce: se ne trova, Arcode le cambia da solo e te lo dice.</li>
<li><b>Gli spazi dentro le virgolette contano</b>; quelli fuori, tra un pezzo e l'altro della riga, no: <code>print( "ciao" )</code> funziona come <code>print("ciao")</code>.</li></ul>`,
{ code: `print("Ciao")
print( "Ciao" )
print('C i a o')` },
`<p>Se sbagli una delle prime tre, Python si ferma con un errore: ora sai leggerlo, e la riga indicata ti dice dove guardare. Uno spazio di troppo dentro le virgolette invece non dà errori: cambia solo quello che viene stampato.</p>
<p>Attenzione agli spazi <b>all'inizio della riga</b>: quelli contano eccome. Per ora ogni riga comincia dal margine, altrimenti Python si ferma con un <code>IndentationError</code>; più avanti scoprirai a cosa servono, perché sono i <b>rientri</b>.</p>`],
    task: `Questo programma ha quattro errori, uno contro ogni regola. Tre fermano Python: esegui, leggi l'errore, correggi la riga ed esegui di nuovo. L'ultimo non dà errori, ma l'output non è quello giusto: confrontalo con le frasi da stampare, <code>Ciao, sono Robo!</code>, <code>Ho tre ruote</code>, <code>Mi piace la musica</code>, <code>E ballo benissimo</code> e <code>Ciao ciao!</code>.`,
    starter: `print("Ciao, sono Robo!")\nPrint("Ho tre ruote")\nprint('Mi piace la musica")\nprint( "E ballo benissimo" ))\nprint("Ciao ciao !")\n`,
    solution: `print("Ciao, sono Robo!")
print("Ho tre ruote")
print("Mi piace la musica")
print( "E ballo benissimo" )
print("Ciao ciao!")`,
    hints: ["A ogni Esegui, su quale riga si ferma Python, e quale delle quattro regole non rispetta quella riga? Quando gli errori sono finiti, confronta l'output con le frasi del compito, carattere per carattere.",
      "Riga 2: una maiuscola di troppo. Riga 3: le virgolette si aprono con un tipo e si chiudono con l'altro. Riga 4: una parentesi chiusa in più (gli spazi fuori dalle virgolette invece vanno bene). Riga 5: uno spazio di troppo dentro le virgolette."],
    check: (o) => o === "Ciao, sono Robo!\nHo tre ruote\nMi piace la musica\nE ballo benissimo\nCiao ciao!",
    expect: "Ciao, sono Robo!\nHo tre ruote\nMi piace la musica\nE ballo benissimo\nCiao ciao!"
  },
  en: {
    title: "The writing rules",
    theory: [
`<p>Python is extremely precise. Four rules to always remember:</p>
<ul><li><b>Uppercase and lowercase matter</b>: <code>print</code> works, <code>Print</code> doesn't.</li>
<li><b>Parentheses come in pairs</b>: every <code>(</code> has its <code>)</code>.</li>
<li><b>Text goes between straight quotes</b>, <code>"hi"</code> or <code>'hi'</code>, opened and closed with the same kind. Curly quotes “ ”, which some keyboards put in, Python doesn't understand: if it finds any, Arcode swaps them by itself and tells you.</li>
<li><b>Spaces inside quotes matter</b>; outside them, between one piece of the line and the next, they don't: <code>print( "hi" )</code> works like <code>print("hi")</code>.</li></ul>`,
{ code: `print("Hello")
print( "Hello" )
print('H e l l o')` },
`<p>If you break one of the first three, Python stops with an error: now you know how to read it, and the line it points to tells you where to look. One space too many inside the quotes gives no error, though: it only changes what gets printed.</p>
<p>Careful with spaces <b>at the start of the line</b>: those do matter. For now every line starts at the margin, otherwise Python stops with an <code>IndentationError</code>; later you'll find out what they're for, because they're the <b>indentation</b>.</p>`],
    task: `This program has four mistakes, one against each rule. Three of them stop Python: run, read the error, fix the line and run again. The last one gives no error, but the output isn't the right one: compare it with the sentences to print, <code>Hi, I'm Robo!</code>, <code>I have three wheels</code>, <code>I love music</code>, <code>And I dance really well</code> and <code>Bye bye!</code>.`,
    starter: `print("Hi, I'm Robo!")\nPrint("I have three wheels")\nprint('I love music")\nprint( "And I dance really well" ))\nprint("Bye bye !")\n`,
    solution: `print("Hi, I'm Robo!")
print("I have three wheels")
print("I love music")
print( "And I dance really well" )
print("Bye bye!")`,
    hints: ["Each time you run it, which line does Python stop at, and which of the four rules does that line break? When the errors are over, compare the output with the sentences in the task, character by character.",
      "Line 2: one capital letter too many. Line 3: the quotes open with one kind and close with the other. Line 4: one closing parenthesis too many (the spaces outside the quotes are fine, though). Line 5: one space too many inside the quotes."],
    check: (o) => o === "Hi, I'm Robo!\nI have three wheels\nI love music\nAnd I dance really well\nBye bye!",
    expect: "Hi, I'm Robo!\nI have three wheels\nI love music\nAnd I dance really well\nBye bye!"
  }
},
{
  id: "comments", teaches: ["comment"],
  it: {
    title: "I commenti",
    theory: [
`<p>Tutto quello che sta dopo un <code>#</code> è un <b>commento</b>: Python lo ignora. Nell'editor i commenti sono in grigio.</p>
<p>Servono a due cose: lasciare note per chi leggerà il codice (anche per te, tra un mese) e <b>spegnere</b> una riga senza cancellarla.</p>`,
{ code: `# Questo programma saluta
print("Ciao!")  # anche qui, dopo il #, è un commento
# print("Questa riga non parte")` }],
    task: `Spegni la seconda riga trasformandola in un commento, così il programma stampa solo la prima e la terza frase. Poi aggiungi in cima un commento tuo che spiega cosa fa il programma.`,
    starter: `print("Questa riga resta")\nprint("Questa riga va spenta")\nprint("Anche questa resta")\n`,
    solution: `# Stampa due frasi su tre
print("Questa riga resta")
# print("Questa riga va spenta")
print("Anche questa resta")`,
    hints: ["Come fa Python a ignorare una riga senza che tu la cancelli? E dove si scrive una nota per chi legge?",
      "Metti un # all'inizio della seconda riga. Poi aggiungi una riga nuova in cima, che comincia con # e contiene la tua spiegazione."],
    check: (o, c) => { const first = c.trim().split("\n")[0]; return o === "Questa riga resta\nAnche questa resta" && /#\s*print\(\s*"Questa riga va spenta"\s*\)/.test(c) && /^#\s*\S/.test(first) && !/^#\s*print\s*\(/.test(first); },
    why: (o, c) => {
      const first = c.trim().split("\n")[0];
      if (o !== "Questa riga resta\nAnche questa resta") return null;
      if (!/^#/.test(first)) return "L'output è giusto: manca il commento in cima che spiega il programma.";
      if (/^#\s*print\s*\(/.test(first)) return "L'output è giusto, ma in cima c'è una riga di codice spenta: il commento in cima deve spiegare a parole cosa fa il programma.";
      if (!/^#\s*\S/.test(first)) return "Il commento in cima è vuoto: dopo il # scrivi cosa fa il programma.";
      if (!/#\s*print\(\s*"Questa riga va spenta"\s*\)/.test(c)) return "L'output è giusto, ma la seconda riga va spenta mettendole un # davanti, non cancellata.";
      return null;
    },
    expect: "Questa riga resta\nAnche questa resta"
  },
  en: {
    title: "Comments",
    theory: [
`<p>Everything after a <code>#</code> is a <b>comment</b>: Python ignores it. In the editor, comments are grey.</p>
<p>They're useful for two things: leaving notes for whoever reads the code (including you, a month from now) and <b>switching off</b> a line without deleting it.</p>`,
{ code: `# This program says hello
print("Hello!")  # here too, after the #, it's a comment
# print("This line doesn't run")` }],
    task: `Switch off the second line by turning it into a comment, so the program prints only the first and third sentences. Then add a comment of your own at the top that explains what the program does.`,
    starter: `print("This line stays")\nprint("This line must go")\nprint("This one stays too")\n`,
    solution: `# Prints two sentences out of three
print("This line stays")
# print("This line must go")
print("This one stays too")`,
    hints: ["How can Python ignore a line without you deleting it? And where do you write a note for the reader?",
      "Put a # at the start of the second line. Then add a new line at the top that starts with # and holds your explanation."],
    check: (o, c) => { const first = c.trim().split("\n")[0]; return o === "This line stays\nThis one stays too" && /#\s*print\(\s*"This line must go"\s*\)/.test(c) && /^#\s*\S/.test(first) && !/^#\s*print\s*\(/.test(first); },
    why: (o, c) => {
      const first = c.trim().split("\n")[0];
      if (o !== "This line stays\nThis one stays too") return null;
      if (!/^#/.test(first)) return "The output is right: the comment at the top that explains the program is missing.";
      if (/^#\s*print\s*\(/.test(first)) return "The output is right, but at the top there's a switched-off line of code: the comment at the top must explain in words what the program does.";
      if (!/^#\s*\S/.test(first)) return "The comment at the top is empty: after the # write what the program does.";
      if (!/#\s*print\(\s*"This line must go"\s*\)/.test(c)) return "The output is right, but the second line must be switched off with a # in front, not deleted.";
      return null;
    },
    expect: "This line stays\nThis one stays too"
  }
},
{
  id: "errors", teaches: [],
  it: {
    title: "Leggere un errore",
    theory: [
`<p>Quando Python trova un problema si ferma e mostra un <b>errore</b>. Non è una bocciatura: è Python che ti dice dove guardare. Leggilo dal basso: l'ultima riga dice <b>che tipo</b> di errore è, la riga con <code>line</code> dice <b>dove</b>.</p>
<p>Può fermarsi in due momenti:</p>
<ul><li><b>Prima di partire</b>, se il codice è scritto male: è un <code>SyntaxError</code>, e non viene eseguita nessuna riga.</li>
<li><b>Mentre esegue</b>, quando arriva a una riga che non capisce, per esempio un nome sbagliato: è un <code>NameError</code>, e le righe prima sono già state eseguite.</li></ul>`,
{ code: `print("Uno")
prnt("Due")
print("Tre")`, error: true },
`<p>Qui il terminale mostra <code>Uno</code> e poi <code>NameError: name 'prnt' is not defined</code>: Python ha eseguito la riga 1 e si è fermato alla 2, perché non conosce il nome <code>prnt</code>. Spesso suggerisce anche il nome giusto: <code>Did you mean: 'print'?</code></p>`],
    task: `Questo programma ha due errori di tipo diverso. Eseguilo, leggi l'errore, correggi ed esegui di nuovo. Deve stampare <code>Pronti</code>, <code>Partenza</code> e <code>Via!</code>.`,
    starter: `print("Pronti")\npritn("Partenza")\nprint("Via!)\n`,
    solution: `print("Pronti")
print("Partenza")
print("Via!")`,
    hints: ["Al primo Esegui non compare nemmeno Pronti: che tipo di errore impedisce a Python di partire?",
      "Prima chiudi le virgolette dell'ultima riga. Poi rileggi l'errore che compare dopo Pronti: il nome dell'istruzione della riga 2 è scritto male."],
    check: (o) => o === "Pronti\nPartenza\nVia!",
    expect: "Pronti\nPartenza\nVia!"
  },
  en: {
    title: "Reading an error",
    theory: [
`<p>When Python finds a problem it stops and shows an <b>error</b>. It's not a fail: it's Python telling you where to look. Read it from the bottom: the last line says <b>what kind</b> of error it is, the line with <code>line</code> says <b>where</b>.</p>
<p>It can stop at two moments:</p>
<ul><li><b>Before starting</b>, if the code is badly written: that's a <code>SyntaxError</code>, and no line runs at all.</li>
<li><b>While running</b>, when it reaches a line it doesn't understand, for example a misspelled name: that's a <code>NameError</code>, and the lines before it have already run.</li></ul>`,
{ code: `print("One")
prnt("Two")
print("Three")`, error: true },
`<p>Here the terminal shows <code>One</code> and then <code>NameError: name 'prnt' is not defined</code>: Python ran line 1 and stopped at line 2, because it doesn't know the name <code>prnt</code>. It often suggests the right name too: <code>Did you mean: 'print'?</code></p>`],
    task: `This program has two errors of different kinds. Run it, read the error, fix it and run again. It must print <code>Ready</code>, <code>Steady</code> and <code>Go!</code>.`,
    starter: `print("Ready")\npritn("Steady")\nprint("Go!)\n`,
    solution: `print("Ready")
print("Steady")
print("Go!")`,
    hints: ["On the first Run not even Ready appears: what kind of error stops Python from starting?",
      "First close the quotes on the last line. Then read the error that shows up after Ready: the instruction on line 2 is misspelled."],
    check: (o) => o === "Ready\nSteady\nGo!",
    expect: "Ready\nSteady\nGo!"
  }
},
{
  id: "ripasso0", kind: "quiz", review: true, teaches: [],
  it: {
    title: "Ripasso: le regole del gioco",
    theory: [`<p>Quattro domande veloci su questa cartella. Rispondi senza eseguire il codice: leggere un programma e prevedere cosa fa è l'allenamento più utile che ci sia.</p>`],
    task: `Rispondi alle domande una alla volta.`,
    quiz: [
      { q: "Cosa stampa?", code: `print("4 + 4")
print(4 + 4)`, options: ["4 + 4\n8", "8\n8", "4 + 4\n4 + 4", "8\n4 + 4"], correct: 0,
        explain: "Tra virgolette è testo e resta com'è; senza virgolette è un calcolo." },
      { q: "Tocca la riga che ferma Python.", code: `print("Ciao")
Print("a tutti")
print("!")`, spot: true, correct: 1,
        explain: "Print con la P maiuscola non esiste: maiuscole e minuscole contano. Python stampa Ciao e si ferma alla riga 2." },
      { q: "Cosa compare nel terminale?", code: `print("A")
prnt("B")
print("C")`, options: ["A, poi un NameError", "A\nB\nC", "Solo un NameError", "A\nC"], correct: 0, err: true, out: "A",
        explain: "Le righe prima dell'errore vengono eseguite: Python stampa A, poi alla riga 2 non conosce prnt e si ferma. La riga 3 non parte." },
      { q: "Cosa stampa?", code: `# print("uno")
print("due")  # print("tre")`, options: ["due", "uno\ndue\ntre", "due\ntre", "uno\ndue"], correct: 0,
        explain: "Tutto quello che sta dopo # è un commento: resta solo print(\"due\")." }]
  },
  en: {
    title: "Review: the rules of the game",
    theory: [`<p>Four quick questions on this folder. Answer without running the code: reading a program and predicting what it does is the most useful training there is.</p>`],
    task: `Answer the questions one at a time.`,
    quiz: [
      { q: "What does it print?", code: `print("4 + 4")
print(4 + 4)`, options: ["4 + 4\n8", "8\n8", "4 + 4\n4 + 4", "8\n4 + 4"], correct: 0,
        explain: "In quotes it's text and stays as it is; without quotes it's a calculation." },
      { q: "Tap the line that stops Python.", code: `print("Hello")
Print("everyone")
print("!")`, spot: true, correct: 1,
        explain: "Print with a capital P doesn't exist: uppercase and lowercase matter. Python prints Hello and stops at line 2." },
      { q: "What shows up in the terminal?", code: `print("A")
prnt("B")
print("C")`, options: ["A, then a NameError", "A\nB\nC", "Only a NameError", "A\nC"], correct: 0, err: true, out: "A",
        explain: "The lines before the error do run: Python prints A, then on line 2 it doesn't know prnt and stops. Line 3 never runs." },
      { q: "What does it print?", code: `# print("one")
print("two")  # print("three")`, options: ["two", "one\ntwo\nthree", "two\nthree", "one\ntwo"], correct: 0,
        explain: "Everything after # is a comment: only print(\"two\") is left." }]
  }
},
{
  id: "build0", build: true, part: 0, teaches: [],
  it: {
    title: "Costruisci: la copertina del gioco",
    theory: [
`<p>Da qui comincia il tuo progetto: lo farai crescere un pezzo alla volta, in tutte le cartelle, con quello che impari. Il primo pezzo è la <b>copertina</b>, quello che il giocatore vede appena parte il gioco: una cornice sopra e sotto, in mezzo il titolo, le regole e un numero calcolato da Python. Per esempio:</p>
<pre class="term-sample">******************************
INDOVINA IL NUMERO
Penso un numero da 1 a 100:
prova a indovinarlo!
Tentativi a disposizione:
5
******************************</pre>
<p>Cornice, regole e calcolo sceglili tu: il titolo però è quello del gioco.</p>`],
    task: `Scrivi la copertina del gioco, di almeno 4 righe: la prima e l'ultima fatte solo di simboli (come <code>*</code> o <code>=</code>), in mezzo il titolo <code>Indovina il numero</code>, almeno una regola e un numero calcolato da Python (per esempio <code>2 + 3</code>). In cima metti un commento con il nome del gioco e il tuo.`,
    starter: ``,
    solution: `# Indovina il numero, di Ada
print("******************************")
print("INDOVINA IL NUMERO")
print("Penso un numero da 1 a 100:")
print("prova a indovinarlo!")
print("Tentativi a disposizione:")
print(2 + 3)
print("******************************")`,
    hints: ["Quanti print ti servono per la cornice sopra, il titolo, le regole, il numero e la cornice sotto?",
      "Prima riga: un commento con #. Poi un print di simboli, un print con il titolo, uno o due print con le regole, un print con un calcolo senza virgolette e di nuovo il print di simboli."],
    check: (o, c) => !coverWhy(o, c, "it"),
    why: (o, c) => coverWhy(o, c, "it")
  },
  en: {
    title: "Build: the game's cover",
    theory: [
`<p>Your project starts here: you'll grow it a piece at a time, in every folder, with what you learn. The first piece is the <b>cover</b>, what the player sees as soon as the game starts: a frame above and below, and in between the title, the rules and a number worked out by Python. For example:</p>
<pre class="term-sample">******************************
GUESS THE NUMBER
I'm thinking of a number from 1 to 100:
try to guess it!
Attempts you have:
5
******************************</pre>
<p>You choose the frame, the rules and the calculation; the title, though, is the game's.</p>`],
    task: `Write the game's cover, at least 4 lines long: the first and the last made only of symbols (like <code>*</code> or <code>=</code>), and in between the title <code>Guess the number</code>, at least one rule and a number worked out by Python (for example <code>2 + 3</code>). At the top, put a comment with the game's name and yours.`,
    starter: ``,
    solution: `# Guess the number, by Ada
print("******************************")
print("GUESS THE NUMBER")
print("I'm thinking of a number from 1 to 100:")
print("try to guess it!")
print("Attempts you have:")
print(2 + 3)
print("******************************")`,
    hints: ["How many prints do you need for the frame above, the title, the rules, the number and the frame below?",
      "First line: a comment with #. Then a print of symbols, a print with the title, one or two prints with the rules, a print with a calculation without quotes, and the print of symbols again."],
    check: (o, c) => !coverWhy(o, c, "en"),
    why: (o, c) => coverWhy(o, c, "en")
  }
},
{
  id: "boss0", boss: true, teaches: [],
  it: {
    title: "Il bug del benvenuto",
    theory: [`<p>Quattro bug, uno per ogni cosa imparata in questa cartella: maiuscole, virgolette, parentesi e commenti. Python ti mostra un errore alla volta: correggilo, esegui di nuovo e passa al successivo. L'ultimo bug non dà errori: guarda bene cosa manca nell'output.</p>`],
    task: `Fai in modo che il programma stampi <code>Benvenuto in Arcode!</code>, <code>Qui si impara giocando</code>, <code>34</code> e <code>Pronto!</code>.`,
    starter: `# Programma di benvenuto\nPrint("Benvenuto in Arcode!")\nprint("Qui si impara giocando')\nprint(30 + 4\n# print("Pronto!")\n`,
    solution: `# Programma di benvenuto
print("Benvenuto in Arcode!")
print("Qui si impara giocando")
print(30 + 4)
print("Pronto!")`,
    hints: ["Su quale riga si ferma Python? Che cosa le manca, rispetto alle regole di scrittura?",
      "Quando non ci sono più errori, confronta l'output con quello richiesto: quale riga non parte, e perché nell'editor è grigia?"],
    check: (o) => o === "Benvenuto in Arcode!\nQui si impara giocando\n34\nPronto!",
    expect: "Benvenuto in Arcode!\nQui si impara giocando\n34\nPronto!"
  },
  en: {
    title: "The welcome bug",
    theory: [`<p>Four bugs, one for each thing you learned in this folder: capitals, quotes, parentheses and comments. Python shows you one error at a time: fix it, run again and move on to the next. The last bug gives no error: look closely at what's missing from the output.</p>`],
    task: `Make the program print <code>Welcome to Arcode!</code>, <code>Here you learn by playing</code>, <code>34</code> and <code>Ready!</code>.`,
    starter: `# Welcome program\nPrint("Welcome to Arcode!")\nprint("Here you learn by playing')\nprint(30 + 4\n# print("Ready!")\n`,
    solution: `# Welcome program
print("Welcome to Arcode!")
print("Here you learn by playing")
print(30 + 4)
print("Ready!")`,
    hints: ["Which line does Python stop at? What is it missing, compared to the writing rules?",
      "When there are no more errors, compare the output with the one required: which line doesn't run, and why is it grey in the editor?"],
    check: (o) => o === "Welcome to Arcode!\nHere you learn by playing\n34\nReady!",
    expect: "Welcome to Arcode!\nHere you learn by playing\n34\nReady!"
  }
}
];

/* The game's cover: free content, fixed shape (a frame, the title, a rule, a number worked out by Python).
   Returns what is still missing, or null. */
function coverWhy(o, c, lang) {
  const it = lang === "it", r = o.split("\n").filter((l) => l.trim());
  const frame = (s) => s.trim().length >= 3 && /^[^A-Za-z0-9À-ÿ\s]+$/.test(s.trim());
  const firstCode = (c.trim().split("\n")[0] || "").trim();
  if (r.length < 4) return it ? "La copertina deve avere almeno 4 righe." : "The cover needs at least 4 lines.";
  if (!frame(r[0]) || !frame(r[r.length - 1])) return it ? "La prima e l'ultima riga devono essere fatte solo di simboli, almeno 3." : "The first and last lines must be made only of symbols, at least 3.";
  const mid = r.slice(1, -1);
  if (!mid.some((l) => (it ? /indovina\s+il\s+numero/i : /guess\s+the\s+number/i).test(l))) return it ? "In mezzo ci vuole il titolo del gioco: Indovina il numero." : "The game's title has to be in the middle: Guess the number.";
  if (mid.filter((l) => /[A-Za-zÀ-ÿ]/.test(l)).length < 2) return it ? "Oltre al titolo scrivi almeno una regola del gioco." : "Besides the title, write at least one rule of the game.";
  if (!/print\s*\(\s*[\d.]+\s*(\*\*|\/\/|[-+*/%])\s*[\d.]+/.test(c)) return it ? "Manca un numero calcolato da Python, come print(2 + 3)." : "A number worked out by Python is missing, like print(2 + 3).";
  if (!/^#/.test(firstCode)) return it ? "Il programma deve cominciare con un commento con il nome del gioco e il tuo." : "The program must start with a comment with the game's name and yours.";
  return null;
}
