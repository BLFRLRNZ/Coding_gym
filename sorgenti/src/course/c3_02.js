
/* ---------- 02_decisioni: comparisons, if and blocks, else, elif, and/or/not, text, % with if ---------- */
const parity = (lang, n) => (lang === "it"
  ? `${n} è ${n % 2 === 0 ? "pari" : "dispari"}` + (n % 3 === 0 ? "\ned è un multiplo di 3" : "")
  : `${n} is ${n % 2 === 0 ? "even" : "odd"}` + (n % 3 === 0 ? "\nand it's a multiple of 3" : ""));

const C02 = [
{
  id: "bool", teaches: ["eq", "ne", "ltgt", "lege", "bool"],
  it: {
    title: "Vero o falso",
    theory: [
`<p>Un <b>confronto</b> dà come risultato <code>True</code> (vero) o <code>False</code> (falso). Questi due valori si chiamano <b>booleani</b>.</p>`,
{ code: `eta = 15
print(eta > 14)     # True
print(eta < 12)     # False
print(eta == 15)    # True: uguale
print(eta != 15)    # False: diverso
print(eta <= 15)    # True: minore o uguale` },
`<p>I confronti: <code>==</code> uguale, <code>!=</code> diverso, <code>&gt;</code> maggiore, <code>&lt;</code> minore, <code>&gt;=</code> maggiore o uguale, <code>&lt;=</code> minore o uguale. Attenzione: <code>=</code> mette un valore in una variabile, <code>==</code> confronta due valori.</p>`],
    task: `Sulla giostra si sale se si è alti <b>almeno</b> 140 cm. Stampa il risultato del confronto per <code>altezza</code>, poi quello che dice se il <code>biglietto</code> costa esattamente 5 euro. Con i valori dati deve uscire <code>False</code> e poi <code>True</code>. Proverò anche con altre altezze.`,
    starter: `altezza = 132\nbiglietto = 5\n\n`,
    solution: `altezza = 132
biglietto = 5

print(altezza >= 140)
print(biglietto == 5)`,
    hints: ["\"Almeno 140\" comprende anche 140? Quale confronto lo dice? E quale confronto controlla che due valori siano uguali?",
      "Due print: nel primo il confronto maggiore o uguale con 140, nel secondo il confronto di uguaglianza, con due segni di uguale, con 5."],
    check: (o, c) => o === "False\nTrue" && /altezza\s*>=\s*140/.test(c) && /biglietto\s*==\s*5/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /altezza\s*=\s*132/, "altezza = 140"), (o) => o.split("\n")[0] === "True", "con altezza = 140 il primo confronto doveva dare True")),
    expect: "False\nTrue"
  },
  en: {
    title: "True or false",
    theory: [
`<p>A <b>comparison</b> gives <code>True</code> or <code>False</code> as its result. These two values are called <b>booleans</b>.</p>`,
{ code: `age = 15
print(age > 14)     # True
print(age < 12)     # False
print(age == 15)    # True: equal
print(age != 15)    # False: different
print(age <= 15)    # True: less than or equal` },
`<p>The comparisons: <code>==</code> equal, <code>!=</code> different, <code>&gt;</code> greater, <code>&lt;</code> less, <code>&gt;=</code> greater or equal, <code>&lt;=</code> less or equal. Careful: <code>=</code> puts a value in a variable, <code>==</code> compares two values.</p>`],
    task: `You can get on the ride if you're <b>at least</b> 140 cm tall. Print the result of the comparison for <code>height</code>, then the one that says whether the <code>ticket</code> costs exactly 5 euros. With the given values the output must be <code>False</code> and then <code>True</code>. I'll also try other heights.`,
    starter: `height = 132\nticket = 5\n\n`,
    solution: `height = 132
ticket = 5

print(height >= 140)
print(ticket == 5)`,
    hints: ["Does \"at least 140\" include 140 itself? Which comparison says that? And which comparison checks that two values are equal?",
      "Two prints: in the first, the greater-or-equal comparison with 140; in the second, the equality comparison, with two equals signs, with 5."],
    check: (o, c) => o === "False\nTrue" && /height\s*>=\s*140/.test(c) && /ticket\s*==\s*5/.test(c),
    tests: (c) => tlist(tcase(swapRe(c, /height\s*=\s*132/, "height = 140"), (o) => o.split("\n")[0] === "True", "with height = 140 the first comparison had to give True")),
    expect: "False\nTrue"
  }
},
{
  id: "ifblock", kind: "order", indent: true, teaches: ["if"],
  it: {
    title: "Il primo if: blocchi e rientro",
    theory: [
`<p>Con <code>if</code> il programma decide se eseguire alcune righe. Dopo la condizione si mettono i <b>due punti</b> <code>:</code>, e le righe che dipendono dall'if si scrivono <b>rientrate di 4 spazi</b>: sono il <b>blocco</b> dell'if. Sono gli spazi all'inizio della riga di cui parlavano le regole di scrittura: per Python dicono quali righe vanno insieme.</p>`,
{ code: `temperatura = 32
if temperatura > 30:
    print("Fa caldo")
    print("Bevi tanta acqua")
print("Buona giornata")` },
`<p>Il blocco finisce quando torni a scrivere dall'inizio della riga: <code>Buona giornata</code> viene stampato sempre. Prova a cambiare 32 in 20 nell'esempio e premi <b>▶ Prova</b>: le due righe rientrate non partono più.</p>
<p>Nell'editor, se premi Invio dopo i due punti il rientro si aggiunge da solo; con Tab e Maiusc+Tab sposti le righe. Qui invece metti in ordine dei pezzi già scritti e scegli tu i rientri con le frecce.</p>`],
    task: `Metti in ordine le righe e sistema i rientri: se hai almeno 5 euro compri il gelato e i soldi scendono di 5; <code>Ciao!</code> va stampato sempre. Con <code>soldi = 8</code> deve uscire <code>Gelato comprato!</code>, <code>Ti restano 3 euro</code> e <code>Ciao!</code>. Lo proverò anche con meno soldi.`,
    lines: [`soldi = 8`, `if soldi >= 5:`, `    print("Gelato comprato!")`, `    soldi = soldi - 5`, `    print("Ti restano", soldi, "euro")`, `print("Ciao!")`],
    hints: ["Quali righe devono partire solo se hai almeno 5 euro, e quale sempre? Le prime vanno dentro il blocco.",
      "In cima la variabile, poi l'if con i due punti. Dentro, spostate a destra: la stampa del gelato, il conto dei soldi e poi la stampa di quanto resta. In fondo il saluto, senza rientro."],
    check: (o) => o === "Gelato comprato!\nTi restano 3 euro\nCiao!",
    tests: (c) => tlist(tcase(swapRe(c, /soldi\s*=\s*8/, "soldi = 3"), (o) => o === "Ciao!", "con soldi = 3 doveva stampare solo Ciao!")),
    expect: "Gelato comprato!\nTi restano 3 euro\nCiao!"
  },
  en: {
    title: "The first if: blocks and indentation",
    theory: [
`<p>With <code>if</code> the program decides whether to run some lines. After the condition comes a <b>colon</b> <code>:</code>, and the lines that depend on the if are <b>indented by 4 spaces</b>: they're the if's <b>block</b>. These are the spaces at the start of the line the writing rules talked about: for Python they say which lines go together.</p>`,
{ code: `temperature = 32
if temperature > 30:
    print("It's hot")
    print("Drink lots of water")
print("Have a nice day")` },
`<p>The block ends when you go back to writing from the start of the line: <code>Have a nice day</code> is always printed. Try changing 32 to 20 in the example and press <b>▶ Try it</b>: the two indented lines don't run any more.</p>
<p>In the editor, pressing Enter after a colon adds the indentation by itself; Tab and Shift+Tab move lines. Here instead you put pieces in order and choose the indentation yourself with the arrows.</p>`],
    task: `Put the lines in order and set the indentation: if you have at least 5 euros you buy the ice cream and your money goes down by 5; <code>Bye!</code> is always printed. With <code>money = 8</code> the output must be <code>Ice cream bought!</code>, <code>You have 3 euros left</code> and <code>Bye!</code>. I'll also try it with less money.`,
    lines: [`money = 8`, `if money >= 5:`, `    print("Ice cream bought!")`, `    money = money - 5`, `    print("You have", money, "euros left")`, `print("Bye!")`],
    hints: ["Which lines must run only if you have at least 5 euros, and which one always? The first ones go inside the block.",
      "At the top the variable, then the if with the colon. Inside, moved to the right: the ice cream message, the money sum and then the message with what's left. At the bottom the goodbye, not indented."],
    check: (o) => o === "Ice cream bought!\nYou have 3 euros left\nBye!",
    tests: (c) => tlist(tcase(swapRe(c, /money\s*=\s*8/, "money = 3"), (o) => o === "Bye!", "with money = 3 it had to print only Bye!")),
    expect: "Ice cream bought!\nYou have 3 euros left\nBye!"
  }
},
{
  id: "ifelse", teaches: ["else"],
  it: {
    title: "Altrimenti: else",
    theory: [
`<p>Con <code>else</code> dici cosa fare quando la condizione dell'if è falsa. Anche <code>else</code> ha i due punti e il suo blocco rientrato. Viene eseguito sempre <b>uno solo</b> dei due blocchi.</p>`,
{ code: `numero = 7
if numero > 0:
    print("Positivo")
else:
    print("Zero o negativo")
print("Controllo finito")` },
`<p>Dentro i blocchi puoi fare qualsiasi cosa, anche dare un valore a una variabile da usare dopo.</p>`],
    task: `Il biglietto del museo costa 5 euro per chi ha meno di 12 anni, altrimenti 9. Con un if/else metti il prezzo giusto nella variabile <code>prezzo</code>, poi, <b>dopo</b> l'if/else, stampa una sola volta <code>Il biglietto costa 9 euro</code> (con il prezzo giusto). Proverò anche con altre età.`,
    starter: `eta = 30\n\n`,
    solution: `eta = 30

if eta < 12:
    prezzo = 5
else:
    prezzo = 9
print(f"Il biglietto costa {prezzo} euro")`,
    hints: ["Cosa cambia tra i due casi: la frase intera o solo il numero? Dove conviene mettere allora il print?",
      "Nel blocco dell'if assegna 5 a prezzo, nel blocco dell'else assegna 9. Il print, senza rientro, sta sotto entrambi e usa la variabile."],
    check: (o, c) => o === "Il biglietto costa 9 euro" && /\belse\s*:/.test(c) && (c.match(/print\s*\(/g) || []).length === 1,
    why: (o, c) => ((c.match(/print\s*\(/g) || []).length > 1 ? "Usa un solo print, dopo l'if/else: nei blocchi metti solo il prezzo nella variabile." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /eta\s*=\s*30/, "eta = 8"), (o) => o === "Il biglietto costa 5 euro", "con eta = 8 doveva costare 5 euro"),
      tcase(swapRe(c, /eta\s*=\s*30/, "eta = 12"), (o) => o === "Il biglietto costa 9 euro", "con eta = 12 doveva costare 9 euro")),
    expect: "Il biglietto costa 9 euro"
  },
  en: {
    title: "Otherwise: else",
    theory: [
`<p>With <code>else</code> you say what to do when the if's condition is false. <code>else</code> has a colon and its own indented block too. <b>Only one</b> of the two blocks ever runs.</p>`,
{ code: `number = 7
if number > 0:
    print("Positive")
else:
    print("Zero or negative")
print("Check done")` },
`<p>Inside the blocks you can do anything, including giving a value to a variable you'll use later.</p>`],
    task: `The museum ticket costs 5 euros for anyone under 12, otherwise 9. With an if/else put the right price in the variable <code>price</code>, then, <b>after</b> the if/else, print just once <code>The ticket costs 9 euros</code> (with the right price). I'll also try other ages.`,
    starter: `age = 30\n\n`,
    solution: `age = 30

if age < 12:
    price = 5
else:
    price = 9
print(f"The ticket costs {price} euros")`,
    hints: ["What changes between the two cases: the whole sentence or just the number? So where's the best place for the print?",
      "In the if's block assign 5 to price, in the else's block assign 9. The print, not indented, goes below both and uses the variable."],
    check: (o, c) => o === "The ticket costs 9 euros" && /\belse\s*:/.test(c) && (c.match(/print\s*\(/g) || []).length === 1,
    why: (o, c) => ((c.match(/print\s*\(/g) || []).length > 1 ? "Use a single print, after the if/else: in the blocks just put the price in the variable." : null),
    tests: (c) => tlist(
      tcase(swapRe(c, /age\s*=\s*30/, "age = 8"), (o) => o === "The ticket costs 5 euros", "with age = 8 it had to cost 5 euros"),
      tcase(swapRe(c, /age\s*=\s*30/, "age = 12"), (o) => o === "The ticket costs 9 euros", "with age = 12 it had to cost 9 euros")),
    expect: "The ticket costs 9 euros"
  }
},
{
  id: "elifq", kind: "quiz", teaches: [],
  it: {
    title: "Prevedi: elif e l'ordine delle condizioni",
    theory: [
`<p>Ora che conosci <code>elif</code>, allena l'occhio. In una catena <code>if</code>, <code>elif</code>, <code>else</code> parte <b>un solo</b> blocco: quello della prima condizione vera. Due <code>if</code> separati invece sono indipendenti: Python li controlla tutti e due, e possono partire entrambi.</p>`,
{ code: `temperatura = 28
if temperatura > 20:
    print("Si sta bene")
if temperatura > 25:
    print("Metti la crema")` },
`<p>Qui le condizioni sono vere tutte e due e i due <code>if</code> sono separati: escono entrambe le frasi.</p>`],
    task: `Prevedi cosa stampa ogni programma.`,
    quiz: [
      { code: `voto = 8
if voto >= 6:
    print("Promosso")
elif voto >= 8:
    print("Bravissimo")
else:
    print("Bocciato")`, options: ["Promosso", "Bravissimo", "Promosso\nBravissimo", "Bocciato"], correct: 0,
        explain: "8 >= 6 è vero: Python esegue quel blocco e salta il resto, anche se pure 8 >= 8 sarebbe vero." },
      { code: `x = 5
if x > 3:
    print("A")
if x > 4:
    print("B")`, options: ["A\nB", "A", "B", "niente"], correct: 0, explain: "Sono due if separati: Python li controlla entrambi, e sono veri tutti e due." },
      { code: `x = 5
if x > 3:
    print("A")
elif x > 4:
    print("B")
else:
    print("C")`, options: ["A", "A\nB", "B", "C"], correct: 0, explain: "Con elif la seconda condizione viene guardata solo se la prima è falsa. Qui la prima è vera." },
      { code: `x = 2
if x > 3:
    print("A")
elif x > 1:
    print("B")
else:
    print("C")`, options: ["B", "A", "C", "B\nC"], correct: 0, explain: "2 > 3 è falso, 2 > 1 è vero: stampa B e salta l'else." }]
  },
  en: {
    title: "Predict: elif and the order of conditions",
    theory: [
`<p>Now that you know <code>elif</code>, train your eye. In an <code>if</code>, <code>elif</code>, <code>else</code> chain <b>only one</b> block runs: the one of the first true condition. Two separate <code>if</code>s, instead, are independent: Python checks both, and both can run.</p>`,
{ code: `temperature = 28
if temperature > 20:
    print("It's nice")
if temperature > 25:
    print("Wear sunscreen")` },
`<p>Here both conditions are true and the two <code>if</code>s are separate: both sentences come out.</p>`],
    task: `Predict what each program prints.`,
    quiz: [
      { code: `grade = 8
if grade >= 6:
    print("Pass")
elif grade >= 8:
    print("Excellent")
else:
    print("Fail")`, options: ["Pass", "Excellent", "Pass\nExcellent", "Fail"], correct: 0,
        explain: "8 >= 6 is true: Python runs that block and skips the rest, even though 8 >= 8 would be true as well." },
      { code: `x = 5
if x > 3:
    print("A")
if x > 4:
    print("B")`, options: ["A\nB", "A", "B", "nothing"], correct: 0, explain: "They're two separate ifs: Python checks both, and both are true." },
      { code: `x = 5
if x > 3:
    print("A")
elif x > 4:
    print("B")
else:
    print("C")`, options: ["A", "A\nB", "B", "C"], correct: 0, explain: "With elif the second condition is looked at only if the first is false. Here the first is true." },
      { code: `x = 2
if x > 3:
    print("A")
elif x > 1:
    print("B")
else:
    print("C")`, options: ["B", "A", "C", "B\nC"], correct: 0, explain: "2 > 3 is false, 2 > 1 is true: it prints B and skips the else." }]
  }
},
{
  id: "if", teaches: ["elif"],
  it: {
    title: "Decidere tra più casi",
    theory: [
`<p>Quando i casi sono più di due, tra <code>if</code> ed <code>else</code> metti uno o più <code>elif</code> ("altrimenti se"): ognuno ha la sua condizione, i due punti e il suo blocco rientrato.</p>`,
{ code: `velocita = 75
if velocita > 130:
    print("Multa salata")
elif velocita > 90:
    print("Multa")
else:
    print("Tutto regolare")` },
`<p>Python controlla le condizioni <b>dall'alto in basso</b> e si ferma alla <b>prima vera</b>: esegue quel blocco e salta tutti gli altri. Con 75 nessuna condizione è vera e parte l'<code>else</code>. Con 140 sarebbero vere tutte e due, ma parte solo la prima: <code>Multa salata</code>. Per questo conviene partire dal caso più alto.</p>`],
    task: `Dai un giudizio al punteggio di una partita: <code>Leggendario</code> da 90 in su, <code>Ottimo</code> da 70, <code>Buono</code> da 50, altrimenti <code>Riprova</code>. Verificherò anche con altri punteggi.`,
    starter: `punteggio = 72\n\n`,
    solution: `punteggio = 72

if punteggio >= 90:
    print("Leggendario")
elif punteggio >= 70:
    print("Ottimo")
elif punteggio >= 50:
    print("Buono")
else:
    print("Riprova")`,
    hints: ["Da quale caso conviene partire, visto che Python si ferma alla prima condizione vera? Quanti elif ti servono?",
      "Prima l'if con 90, poi due elif con 70 e 50 (maggiore o uguale), infine l'else. Ogni print rientrato di 4 spazi."],
    check: (o, c) => o === "Ottimo" && /\belif\b/.test(c) && /\belse\s*:/.test(c),
    tests: (c) => ([[95, "Leggendario"], [90, "Leggendario"], [70, "Ottimo"], [55, "Buono"], [49, "Riprova"]].map(([v, e]) =>
      tcase(c.replace(/punteggio\s*=\s*\d+/, "punteggio = " + v), (o) => o === e, `con punteggio = ${v} doveva stampare ${e}`))),
    expect: "Ottimo"
  },
  en: {
    title: "Choosing between many cases",
    theory: [
`<p>When there are more than two cases, put one or more <code>elif</code>s ("else if") between <code>if</code> and <code>else</code>: each one has its own condition, the colon and its indented block.</p>`,
{ code: `speed = 75
if speed > 130:
    print("Big fine")
elif speed > 90:
    print("Fine")
else:
    print("All good")` },
`<p>Python checks the conditions <b>from top to bottom</b> and stops at the <b>first true one</b>: it runs that block and skips all the others. With 75 no condition is true and the <code>else</code> runs. With 140 both would be true, but only the first one runs: <code>Big fine</code>. That's why it's best to start from the highest case.</p>`],
    task: `Rate a game score: <code>Legendary</code> from 90 up, <code>Great</code> from 70, <code>Good</code> from 50, otherwise <code>Try again</code>. I'll also check it with other scores.`,
    starter: `score = 72\n\n`,
    solution: `score = 72

if score >= 90:
    print("Legendary")
elif score >= 70:
    print("Great")
elif score >= 50:
    print("Good")
else:
    print("Try again")`,
    hints: ["Which case should you start from, since Python stops at the first true condition? How many elifs do you need?",
      "First the if with 90, then two elifs with 70 and 50 (greater or equal), finally the else. Every print indented by 4 spaces."],
    check: (o, c) => o === "Great" && /\belif\b/.test(c) && /\belse\s*:/.test(c),
    tests: (c) => ([[95, "Legendary"], [90, "Legendary"], [70, "Great"], [55, "Good"], [49, "Try again"]].map(([v, e]) =>
      tcase(c.replace(/score\s*=\s*\d+/, "score = " + v), (o) => o === e, `with score = ${v} it had to print ${e}`))),
    expect: "Great"
  }
},
{
  id: "logic", teaches: ["and", "or", "not"],
  it: {
    title: "E, o, non: and, or, not",
    theory: [
`<p>Per unire più condizioni: <code>and</code> è vero se sono vere <b>tutte e due</b>; <code>or</code> è vero se ne è vera <b>almeno una</b>; <code>not</code> ribalta vero e falso.</p>`,
{ code: `eta = 15
con_permesso = True
if eta >= 18 or con_permesso:
    print("Puoi entrare")
if eta > 12 and eta < 20:
    print("Sei un teenager")
if not con_permesso:
    print("Serve il permesso")` },
`<p>Quando mescoli <code>and</code> e <code>or</code>, usa le parentesi per dire cosa va insieme: <code>(a and b) or c</code>.</p>`],
    task: `Si va al mare se fanno almeno 25 gradi <b>e</b> non piove, <b>oppure</b> se è agosto (in quel caso si va comunque). Stampa <code>Andiamo al mare!</code> oppure <code>Restiamo a casa</code>. Verificherò con altri valori.`,
    starter: `temperatura = 22\npiove = False\nmese = "agosto"\n\n`,
    solution: `temperatura = 22
piove = False
mese = "agosto"

if (temperatura >= 25 and not piove) or mese == "agosto":
    print("Andiamo al mare!")
else:
    print("Restiamo a casa")`,
    hints: ["Quali sono le due strade per andare al mare? Una delle due ha due condizioni che devono essere vere insieme.",
      "Tra parentesi: la temperatura almeno 25 and not piove. Poi or e il confronto del mese con \"agosto\". Con l'else stampi l'altra frase."],
    check: (o, c) => o === "Andiamo al mare!" && /\bor\b/.test(c) && /\band\b/.test(c) && /\bnot\b/.test(c),
    tests: (c) => {
      if (!/temperatura\s*=\s*22/.test(c) || !/piove\s*=\s*False/.test(c) || !/mese\s*=\s*"agosto"/.test(c)) return [];
      const v = (t, p, m) => c.replace(/temperatura\s*=\s*22/, "temperatura = " + t).replace(/piove\s*=\s*False/, "piove = " + p).replace(/mese\s*=\s*"agosto"/, `mese = "${m}"`);
      return [
        tcase(v(28, "False", "luglio"), (o) => o === "Andiamo al mare!", "con 28 gradi, senza pioggia, a luglio si va al mare"),
        tcase(v(28, "True", "luglio"), (o) => o === "Restiamo a casa", "con 28 gradi ma con la pioggia, a luglio, si resta a casa"),
        tcase(v(20, "True", "agosto"), (o) => o === "Andiamo al mare!", "ad agosto si va comunque"),
        tcase(v(24, "False", "giugno"), (o) => o === "Restiamo a casa", "con 24 gradi a giugno si resta a casa")];
    },
    expect: "Andiamo al mare!"
  },
  en: {
    title: "And, or, not",
    theory: [
`<p>To join several conditions: <code>and</code> is true if <b>both</b> are true; <code>or</code> is true if <b>at least one</b> is true; <code>not</code> flips true and false.</p>`,
{ code: `age = 15
has_permission = True
if age >= 18 or has_permission:
    print("You can come in")
if age > 12 and age < 20:
    print("You're a teenager")
if not has_permission:
    print("You need permission")` },
`<p>When you mix <code>and</code> and <code>or</code>, use parentheses to say what goes together: <code>(a and b) or c</code>.</p>`],
    task: `We go to the beach if it's at least 25 degrees <b>and</b> it's not raining, <b>or</b> if it's August (then we go anyway). Print <code>Off to the beach!</code> or <code>We stay home</code>. I'll check with other values.`,
    starter: `temperature = 22\nraining = False\nmonth = "August"\n\n`,
    solution: `temperature = 22
raining = False
month = "August"

if (temperature >= 25 and not raining) or month == "August":
    print("Off to the beach!")
else:
    print("We stay home")`,
    hints: ["What are the two ways of going to the beach? One of them has two conditions that must be true together.",
      "In parentheses: temperature at least 25 and not raining. Then or and the comparison of the month with \"August\". With the else you print the other sentence."],
    check: (o, c) => o === "Off to the beach!" && /\bor\b/.test(c) && /\band\b/.test(c) && /\bnot\b/.test(c),
    tests: (c) => {
      if (!/temperature\s*=\s*22/.test(c) || !/raining\s*=\s*False/.test(c) || !/month\s*=\s*"August"/.test(c)) return [];
      const v = (t, p, m) => c.replace(/temperature\s*=\s*22/, "temperature = " + t).replace(/raining\s*=\s*False/, "raining = " + p).replace(/month\s*=\s*"August"/, `month = "${m}"`);
      return [
        tcase(v(28, "False", "July"), (o) => o === "Off to the beach!", "with 28 degrees, no rain, in July we go to the beach"),
        tcase(v(28, "True", "July"), (o) => o === "We stay home", "with 28 degrees but rain, in July, we stay home"),
        tcase(v(20, "True", "August"), (o) => o === "Off to the beach!", "in August we go anyway"),
        tcase(v(24, "False", "June"), (o) => o === "We stay home", "with 24 degrees in June we stay home")];
    },
    expect: "Off to the beach!"
  }
},
{
  id: "textcmp", teaches: ["streq"], sample: ["drago"],
  it: {
    title: "Confrontare il testo",
    theory: [
`<p>I confronti funzionano anche con il testo: <code>risposta == "si"</code> è vero solo se il testo è <b>identico</b>, maiuscole comprese. <code>"Si" == "si"</code> è falso.</p>`,
{ code: `risposta = input("Ti piace la pizza? (si/no) ")
if risposta == "si":
    print("Anche a me!")
elif risposta == "no":
    print("Peccato!")
else:
    print("Rispondi si o no")` },
`<p>Con <code>!=</code> controlli che un testo sia <b>diverso</b>: comodo quando c'è una sola risposta giusta e tutte le altre sono sbagliate.</p>`],
    task: `Chiedi la parola d'ordine all'utente. Se è diversa da <code>drago</code> (tutta minuscola) stampa <code>Accesso negato</code>, altrimenti <code>Benvenuto nel covo!</code>. Usa <code>!=</code>. Proverò anche con altre parole.`,
    starter: `# Chiedi la parola d'ordine\n\n`,
    solution: `parola = input("Parola d'ordine? ")
if parola != "drago":
    print("Accesso negato")
else:
    print("Benvenuto nel covo!")`,
    hints: ["Quante parole sono giuste, e quante sbagliate? Quale caso conviene allora controllare con !=?",
      "Salva la risposta di input() in una variabile; se è diversa da \"drago\" stampa il rifiuto, nell'else il benvenuto."],
    check: (o, c, x) => /!=/.test(c) && /input\s*\(/.test(c) && x.inputs.length === 1 && o === (x.inputs[0] === "drago" ? "Benvenuto nel covo!" : "Accesso negato"),
    expect: (x) => (x.inputs.length ? (x.inputs[0] === "drago" ? "Benvenuto nel covo!" : "Accesso negato") : null),
    tests: (c) => [["drago", "Benvenuto nel covo!"], ["Drago", "Accesso negato"], ["gatto", "Accesso negato"]].map(([w, e]) =>
      tcase(c, (o) => o === e, `con ${w} doveva stampare ${e}`, { inputs: [w] }))
  },
  en: {
    title: "Comparing text",
    sample: ["dragon"],
    theory: [
`<p>Comparisons work with text too: <code>answer == "yes"</code> is true only if the text is <b>identical</b>, capitals included. <code>"Yes" == "yes"</code> is false.</p>`,
{ code: `answer = input("Do you like pizza? (yes/no) ")
if answer == "yes":
    print("Me too!")
elif answer == "no":
    print("Too bad!")
else:
    print("Answer yes or no")` },
`<p>With <code>!=</code> you check that a text is <b>different</b>: handy when there's only one right answer and all the others are wrong.</p>`],
    task: `Ask the user for the password. If it's different from <code>dragon</code> (all lowercase) print <code>Access denied</code>, otherwise <code>Welcome to the den!</code>. Use <code>!=</code>. I'll also try other words.`,
    starter: `# Ask for the password\n\n`,
    solution: `word = input("Password? ")
if word != "dragon":
    print("Access denied")
else:
    print("Welcome to the den!")`,
    hints: ["How many words are right, and how many wrong? So which case is best checked with !=?",
      "Store input()'s answer in a variable; if it's different from \"dragon\" print the refusal, in the else the welcome."],
    check: (o, c, x) => /!=/.test(c) && /input\s*\(/.test(c) && x.inputs.length === 1 && o === (x.inputs[0] === "dragon" ? "Welcome to the den!" : "Access denied"),
    expect: (x) => (x.inputs.length ? (x.inputs[0] === "dragon" ? "Welcome to the den!" : "Access denied") : null),
    tests: (c) => [["dragon", "Welcome to the den!"], ["Dragon", "Access denied"], ["cat", "Access denied"]].map(([w, e]) =>
      tcase(c, (o) => o === e, `with ${w} it had to print ${e}`, { inputs: [w] }))
  }
},
{
  id: "parity", teaches: [], sample: ["9"],
  it: {
    title: "Pari, dispari e multipli",
    theory: [
`<p>Il resto <code>%</code> e l'<code>if</code> insieme sono una coppia fortissima. Un numero è pari se il resto della divisione per 2 è zero: <code>n % 2 == 0</code>. È un multiplo di 5 se <code>n % 5 == 0</code>.</p>`,
{ code: `n = 12
if n % 2 == 1:
    print("dispari")
else:
    print("pari")
if n % 4 == 0:
    print("multiplo di 4")` },
`<p>Per i dispari il resto della divisione per 2 è 1: puoi controllare l'uno o l'altro caso.</p>`],
    task: `Chiedi un numero all'utente. Stampa <code>8 è pari</code> oppure <code>7 è dispari</code> (con il suo numero). Poi, solo se è un multiplo di 3, stampa anche <code>ed è un multiplo di 3</code>. Proverò con tanti numeri.`,
    starter: `# Chiedi un numero e di' com'è\n\n`,
    solution: `n = int(input("Un numero: "))
if n % 2 == 0:
    print(f"{n} è pari")
else:
    print(f"{n} è dispari")
if n % 3 == 0:
    print("ed è un multiplo di 3")`,
    hints: ["Quanti controlli separati ti servono? Il secondo dipende dal primo o no?",
      "Converti la risposta con int(). Un if/else con il resto della divisione per 2, poi un secondo if, separato, con il resto della divisione per 3."],
    check: (o, c, x) => /%/.test(c) && isIntText(x.inputs[0]) && o === parity("it", toInt(x.inputs[0])),
    expect: (x) => (isIntText(x.inputs[0]) ? parity("it", toInt(x.inputs[0])) : null),
    tests: (c) => [8, 7, 15].map((n) => tcase(c, (o) => o === parity("it", n), `con ${n} doveva stampare ${parity("it", n).replace("\n", " ")}`, { inputs: [String(n)] }))
  },
  en: {
    title: "Even, odd and multiples",
    theory: [
`<p>The remainder <code>%</code> and <code>if</code> together make a great pair. A number is even if the remainder of dividing it by 2 is zero: <code>n % 2 == 0</code>. It's a multiple of 5 if <code>n % 5 == 0</code>.</p>`,
{ code: `n = 12
if n % 2 == 1:
    print("odd")
else:
    print("even")
if n % 4 == 0:
    print("multiple of 4")` },
`<p>For odd numbers the remainder of dividing by 2 is 1: you can check either case.</p>`],
    task: `Ask the user for a number. Print <code>8 is even</code> or <code>7 is odd</code> (with their number). Then, only if it's a multiple of 3, also print <code>and it's a multiple of 3</code>. I'll try lots of numbers.`,
    starter: `# Ask for a number and say what it's like\n\n`,
    solution: `n = int(input("A number: "))
if n % 2 == 0:
    print(f"{n} is even")
else:
    print(f"{n} is odd")
if n % 3 == 0:
    print("and it's a multiple of 3")`,
    hints: ["How many separate checks do you need? Does the second depend on the first or not?",
      "Convert the answer with int(). An if/else with the remainder of dividing by 2, then a second, separate if with the remainder of dividing by 3."],
    check: (o, c, x) => /%/.test(c) && isIntText(x.inputs[0]) && o === parity("en", toInt(x.inputs[0])),
    expect: (x) => (isIntText(x.inputs[0]) ? parity("en", toInt(x.inputs[0])) : null),
    tests: (c) => [8, 7, 15].map((n) => tcase(c, (o) => o === parity("en", n), `with ${n} it had to print ${parity("en", n).replace("\n", " ")}`, { inputs: [String(n)] }))
  }
},
{
  id: "ripasso2", kind: "quiz", review: true, teaches: [],
  it: {
    title: "Ripasso: decisioni",
    theory: [`<p>Domande che mescolano le decisioni con le basi. Segui il codice come farebbe Python: una riga alla volta, una condizione alla volta.</p>`],
    task: `Rispondi alle domande una alla volta.`,
    quiz: [
      { q: "Cosa stampa?", code: `n = 17
if n % 2 == 0:
    print("pari")
else:
    print("dispari")
print(n // 2)`, options: ["dispari\n8", "pari\n8", "dispari\n8.5", "dispari"], correct: 0, explain: "17 % 2 fa 1, quindi è dispari. 17 // 2 fa 8, senza virgola." },
      { q: "Tocca la riga con l'errore.", code: `eta = int(input("Età? "))
if eta >= 18
    print("Maggiorenne")`, spot: true, correct: 1, explain: "Dopo la condizione dell'if mancano i due punti." },
      { q: "Cosa stampa?", code: `a = 5
b = 10
print(a > 3 and b < 5, a > 3 or b < 5)`, options: ["False True", "True True", "False False", "True False"], correct: 0,
        explain: "a > 3 è vero, b < 5 è falso. Con and serve che siano vere tutte e due: False. Con or ne basta una: True." },
      { q: "Cosa stampa?", code: `parola = "Si"
if parola == "si":
    print("A")
else:
    print("B")`, options: ["B", "A", "A\nB", "niente"], correct: 0, explain: "Le maiuscole contano: \"Si\" e \"si\" sono testi diversi." },
      { q: "Cosa stampa?", code: `pronto = False
x = 10 % 4
if not pronto and x == 2:
    x += 5
print(x)`, options: ["7", "2", "5", "15"], correct: 0, explain: "10 % 4 fa 2; not False è True e x == 2 è vero, quindi x diventa 7." }]
  },
  en: {
    title: "Review: decisions",
    theory: [`<p>Questions that mix decisions with the basics. Follow the code as Python would: one line at a time, one condition at a time.</p>`],
    task: `Answer the questions one at a time.`,
    quiz: [
      { q: "What does it print?", code: `n = 17
if n % 2 == 0:
    print("even")
else:
    print("odd")
print(n // 2)`, options: ["odd\n8", "even\n8", "odd\n8.5", "odd"], correct: 0, explain: "17 % 2 is 1, so it's odd. 17 // 2 is 8, without decimals." },
      { q: "Tap the line with the error.", code: `age = int(input("Age? "))
if age >= 18
    print("Adult")`, spot: true, correct: 1, explain: "After the if's condition the colon is missing." },
      { q: "What does it print?", code: `a = 5
b = 10
print(a > 3 and b < 5, a > 3 or b < 5)`, options: ["False True", "True True", "False False", "True False"], correct: 0,
        explain: "a > 3 is true, b < 5 is false. With and both must be true: False. With or one is enough: True." },
      { q: "What does it print?", code: `word = "Yes"
if word == "yes":
    print("A")
else:
    print("B")`, options: ["B", "A", "A\nB", "nothing"], correct: 0, explain: "Capitals matter: \"Yes\" and \"yes\" are different texts." },
      { q: "What does it print?", code: `ready = False
x = 10 % 4
if not ready and x == 2:
    x += 5
print(x)`, options: ["7", "2", "5", "15"], correct: 0, explain: "10 % 4 is 2; not False is True and x == 2 is true, so x becomes 7." }]
  }
},
{
  id: "build2", build: true, part: 2, from: "build1", teaches: [], sample: ["Ada", "4"],
  it: {
    title: "Costruisci: indovina il numero, parte 2",
    theory: [
`<p>Parte 2: nell'editor c'è già il gioco della parte 1. Ora il programma impara a <b>giudicare</b> il numero: subito dopo la risposta stampa un verdetto.</p>
<ul><li><code>Fuori dal campo: scegli da 1 a 10!</code> se il numero è minore di 1 o maggiore di 10: in questo caso i punti sono 0;</li>
<li><code>Indovinato!</code> se è giusto;</li>
<li><code>Troppo basso!</code> o <code>Troppo alto!</code> negli altri casi.</li></ul>
<p>Tutto il resto resta com'era. Per ora c'è un solo tentativo, quindi il verdetto arriva insieme al segreto: dalla parte 3 avrai più tentativi e gli indizi ti serviranno davvero.</p>
<pre class="term-sample">Come ti chiami? Ada
Ciao Ada! Ho un numero segreto da 1 a 10.
Il tuo numero? 4
Troppo basso!
Hai scelto 4, il segreto era 7.
Distanza: 3, punti: 7</pre>`],
    task: `Fai crescere il gioco: dopo il numero stampa il verdetto giusto con <code>if</code>, <code>elif</code> ed <code>else</code>, e con un numero fuori dal campo dai 0 punti. Il resto non cambia. Proverò con tanti numeri.`,
    solution: `segreto = 7

nome = input("Come ti chiami? ")
print(f"Ciao {nome}! Ho un numero segreto da 1 a 10.")
tentativo = int(input("Il tuo numero? "))
distanza = abs(segreto - tentativo)
punti = 10 - distanza
if tentativo < 1 or tentativo > 10:
    print("Fuori dal campo: scegli da 1 a 10!")
    punti = 0
elif tentativo == segreto:
    print("Indovinato!")
elif tentativo < segreto:
    print("Troppo basso!")
else:
    print("Troppo alto!")
print(f"Hai scelto {tentativo}, il segreto era {segreto}.")
print(f"Distanza: {distanza}, punti: {punti}")`,
    hints: ["Quale controllo va fatto per primo, visto che un numero fuori dal campo non deve ricevere altri verdetti? E se in un caso i punti cambiano, dove conviene tenerli?",
      "Metti i punti in una variabile prima dell'if. Poi if per il fuori campo (due confronti uniti con or), dove stampi il messaggio e metti i punti a 0; elif per il numero giusto, elif per il troppo basso, else per il troppo alto. Nell'ultima riga stampa la variabile dei punti."],
    check: gameCheck("it", 2, [/\bsegreto\b/, /\belif\b/]), expect: (x) => gameExpect("it", 2, x.inputs),
    tests: gameTests("it", 2, [["Bob", "7"], ["Bob", "3"], ["Bob", "9"], ["Bob", "0"], ["Bob", "11"], ["Bob", "10"], ["Bob", "1"]])
  },
  en: {
    title: "Build: guess the number, part 2",
    theory: [
`<p>Part 2: the editor already holds the game of part 1. Now the program learns to <b>judge</b> the number: right after the answer it prints a verdict.</p>
<ul><li><code>Out of range: pick from 1 to 10!</code> if the number is lower than 1 or higher than 10: in that case the points are 0;</li>
<li><code>You got it!</code> if it's right;</li>
<li><code>Too low!</code> or <code>Too high!</code> in the other cases.</li></ul>
<p>Everything else stays as it was. For now there's a single guess, so the verdict comes together with the secret: from part 3 you'll have more attempts and the clues will really help.</p>
<pre class="term-sample">What's your name? Ada
Hi Ada! I have a secret number from 1 to 10.
Your number? 4
Too low!
You chose 4, the secret was 7.
Distance: 3, points: 7</pre>`],
    task: `Make the game grow: after the number print the right verdict with <code>if</code>, <code>elif</code> and <code>else</code>, and give 0 points to a number out of range. The rest doesn't change. I'll try lots of numbers.`,
    solution: `secret = 7

name = input("What's your name? ")
print(f"Hi {name}! I have a secret number from 1 to 10.")
guess = int(input("Your number? "))
distance = abs(secret - guess)
points = 10 - distance
if guess < 1 or guess > 10:
    print("Out of range: pick from 1 to 10!")
    points = 0
elif guess == secret:
    print("You got it!")
elif guess < secret:
    print("Too low!")
else:
    print("Too high!")
print(f"You chose {guess}, the secret was {secret}.")
print(f"Distance: {distance}, points: {points}")`,
    hints: ["Which check comes first, since a number out of range must not get any other verdict? And if the points change in one case, where should you keep them?",
      "Put the points in a variable before the if. Then if for out of range (two comparisons joined with or), where you print the message and set the points to 0; elif for the right number, elif for too low, else for too high. On the last line print the points variable."],
    check: gameCheck("en", 2, [/\bsecret\b/, /\belif\b/]), expect: (x) => gameExpect("en", 2, x.inputs),
    tests: gameTests("en", 2, [["Bob", "7"], ["Bob", "3"], ["Bob", "9"], ["Bob", "0"], ["Bob", "11"], ["Bob", "10"], ["Bob", "1"]])
  }
},
{
  id: "boss2", boss: true, teaches: [],
  it: {
    title: "Il termometro confuso",
    theory: [`<p>Tre bug: uno di scrittura, uno di rientro e uno di logica. L'ultimo è il più subdolo, perché il programma funziona ma dà la risposta sbagliata.</p>`],
    task: `Correggi il programma: con 35 gradi deve dire <code>Fa caldo</code>, con 20 <code>Si sta bene</code> e con 5 <code>Fa freddo</code>. Lo proverò con più temperature.`,
    starter: `temperatura = 35\n\nif temperatura > 15:\n    print("Si sta bene")\nelif temperatura > 30\n    print("Fa caldo")\nelse:\nprint("Fa freddo")\n`,
    solution: `temperatura = 35

if temperatura > 30:
    print("Fa caldo")
elif temperatura > 15:
    print("Si sta bene")
else:
    print("Fa freddo")`,
    hints: ["Dopo una condizione, cosa ci vuole sempre? E la riga sotto else, come deve stare?",
      "Quando non ci sono più errori: Python controlla le condizioni dall'alto e si ferma alla prima vera. Con 35 gradi, quale incontra per prima?"],
    check: (o) => o === "Fa caldo",
    tests: (c) => ([[20, "Si sta bene"], [5, "Fa freddo"], [31, "Fa caldo"], [15, "Fa freddo"]].map(([v, e]) =>
      tcase(c.replace(/temperatura\s*=\s*\d+/, "temperatura = " + v), (o) => o === e, `con temperatura = ${v} doveva stampare ${e}`))),
    expect: "Fa caldo"
  },
  en: {
    title: "The confused thermometer",
    theory: [`<p>Three bugs: one in the writing, one in the indentation and one in the logic. The last is the sneakiest, because the program runs but gives the wrong answer.</p>`],
    task: `Fix the program: with 35 degrees it must say <code>It's hot</code>, with 20 <code>It's nice</code> and with 5 <code>It's cold</code>. I'll try it with several temperatures.`,
    starter: `temperature = 35\n\nif temperature > 15:\n    print("It's nice")\nelif temperature > 30\n    print("It's hot")\nelse:\nprint("It's cold")\n`,
    solution: `temperature = 35

if temperature > 30:
    print("It's hot")
elif temperature > 15:
    print("It's nice")
else:
    print("It's cold")`,
    hints: ["What always comes after a condition? And how must the line under else sit?",
      "When there are no more errors: Python checks the conditions from the top and stops at the first true one. With 35 degrees, which one does it meet first?"],
    check: (o) => o === "It's hot",
    tests: (c) => ([[20, "It's nice"], [5, "It's cold"], [31, "It's hot"], [15, "It's cold"]].map(([v, e]) =>
      tcase(c.replace(/temperature\s*=\s*\d+/, "temperature = " + v), (o) => o === e, `with temperature = ${v} it had to print ${e}`))),
    expect: "It's hot"
  }
}
];
