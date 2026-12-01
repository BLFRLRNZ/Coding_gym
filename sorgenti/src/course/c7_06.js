
/* ---------- 06_file_e_oggetti: files (open, with, write, read, a line per record), classes and attributes, methods,
   state, lists of objects, the final game ---------- */
/* The record level: the file has to be read again, so a hidden test changes what the program writes in it (every
   write call: the first writes the text, the others nothing) */
const onlyWrite = (c, text) => { let k = 0; const x = c.replace(/\.write\s*\([^\n]*\)/g, () => (k++ ? '.write("")' : `.write(${JSON.stringify(text)})`)); return k ? x : null; };
const fileWhy = (c, lang) => {
  const it = lang === "it";
  if (!/\bwith\s+open\s*\(/.test(c)) return it ? "Il file va aperto con with open(...): così si chiude da solo alla fine del blocco." : "The file has to be opened with with open(...): that way it closes by itself at the end of the block.";
  if (!/\.write\s*\(/.test(c)) return it ? "Il record va scritto nel file con write." : "The record has to be written in the file with write.";
  if (!/\.read\s*\(/.test(c)) return it ? "Il record va riletto dal file con read, non preso dalle variabili." : "The record has to be read back from the file with read, not taken from the variables.";
  return null;
};
const C06 = [
{
  id: "files", needs: "full", teaches: ["open", "with", "m:write", "m:read"],
  it: {
    title: "Ricordare con un file",
    theory: [
`<p>Ricordi l'avviso dopo la parte 7? Quando un programma finisce, le sue variabili spariscono. Il modo più semplice per ricordare qualcosa è scriverlo in un <b>file</b>: il file resta anche dopo, e la volta dopo il programma lo può rileggere.</p>
<p><code>open(nome, modo)</code> apre un file, e il modo dice cosa vuoi farci: <code>"w"</code> per scrivere (il file si crea, e se c'era già si svuota), <code>"r"</code> per leggere. Si usa insieme a <code>with</code>: <code>as</code> dà un nome al file aperto, il blocco rientrato ci lavora, e alla fine del blocco il file si chiude da solo.</p>`,
{ code: `with open("saluto.txt", "w") as f:
    f.write("Ciao dal passato!")    # scrive il testo nel file

with open("saluto.txt", "r") as f:
    testo = f.read()                # legge tutto il file in una stringa
print(testo)` },
`<p><code>write</code> accetta solo stringhe: un numero va trasformato con <code>str()</code> o messo in una f-string. <code>read()</code> restituisce tutto quello che c'è nel file come una stringa sola, che puoi spezzare con <code>split()</code>.</p>
<p>Qui in Arcode i file di testo restano finché non ricarichi la pagina; sul tuo computer restano sul disco, come tutti i file. Un file va bene per poche cose da ricordare: per tanti dati, da cercare e da cambiare, serve un database, quello del mondo SQL.</p>`],
    task: `Salva il record nel file <code>record.txt</code>: scrivi nel file il nome e i punti, separati da uno spazio, così: <code>Ada 40</code>. Poi, in un secondo <code>with</code>, rileggi il file, spezza il testo nei suoi due pezzi e stampa <code>Record: Ada con 40 punti</code> usando i pezzi letti. Proverò anche con un altro giocatore, e cambierò quello che scrivi nel file per vedere se lo rileggi davvero.`,
    starter: `nome = "Ada"\npunti = 40\n\n`,
    solution: `nome = "Ada"
punti = 40

with open("record.txt", "w") as f:
    f.write(f"{nome} {punti}")

with open("record.txt", "r") as f:
    pezzi = f.read().split()
print(f"Record: {pezzi[0]} con {pezzi[1]} punti")`,
    hints: ["Quale modo di open serve per scrivere e quale per leggere? E write accetta i punti così come sono, visto che sono un numero?",
      "Un primo with apre record.txt in scrittura e ci scrive, con una f-string, il nome, uno spazio e i punti. Un secondo with lo apre in lettura: read legge tutto e split lo spezza in una lista di due pezzi. Fuori dal blocco stampa la frase con i due pezzi."],
    check: (o, c) => o === "Record: Ada con 40 punti" && !fileWhy(c, "it"),
    why: (o, c) => fileWhy(c, "it"),
    tests: (c) => tlist(
      tcase(swapEach(c, [/nome\s*=\s*"Ada"/, 'nome = "Eva"'], [/punti\s*=\s*40\b/, "punti = 99"]), (o) => o === "Record: Eva con 99 punti", 'con nome = "Eva" e punti = 99 doveva stampare Record: Eva con 99 punti'),
      tcase(onlyWrite(c, "Ugo 7"), (o) => o === "Record: Ugo con 7 punti", "se nel file c'è scritto Ugo 7, doveva stampare Record: Ugo con 7 punti: il record va riletto dal file")),
    expect: "Record: Ada con 40 punti"
  },
  en: {
    title: "Remembering with a file",
    theory: [
`<p>Remember the notice after part 7? When a program ends, its variables vanish. The simplest way to remember something is to write it in a <b>file</b>: the file stays afterwards, and next time the program can read it again.</p>
<p><code>open(name, mode)</code> opens a file, and the mode says what you want to do with it: <code>"w"</code> to write (the file is created, and if it was already there it's emptied), <code>"r"</code> to read. It's used in a <code>with</code> line: <code>as</code> gives the open file a name, the indented block works on it, and at the end of the block the file closes by itself.</p>`,
{ code: `with open("hello.txt", "w") as f:
    f.write("Hello from the past!")   # writes the text in the file

with open("hello.txt", "r") as f:
    text = f.read()                   # reads the whole file into a string
print(text)` },
`<p><code>write</code> only takes strings: a number has to be turned into one with <code>str()</code> or put in an f-string. <code>read()</code> gives back everything in the file as a single string, which you can split with <code>split()</code>.</p>
<p>Here in Arcode text files stay until you reload the page; on your computer they stay on the disk, like every file. A file is fine for a few things to remember: for lots of data, to search and to change, you need a database, the one of the SQL world.</p>`],
    task: `Save the record in the file <code>record.txt</code>: write the name and the points in the file, separated by a space, like this: <code>Ada 40</code>. Then, in a second <code>with</code>, read the file again, split the text into its two pieces and print <code>Record: Ada with 40 points</code> using the pieces you read. I'll also try another player, and I'll change what you write in the file to see whether you really read it back.`,
    starter: `name = "Ada"\npoints = 40\n\n`,
    solution: `name = "Ada"
points = 40

with open("record.txt", "w") as f:
    f.write(f"{name} {points}")

with open("record.txt", "r") as f:
    pieces = f.read().split()
print(f"Record: {pieces[0]} with {pieces[1]} points")`,
    hints: ["Which mode of open do you need to write and which to read? And does write take the points as they are, given that they're a number?",
      "A first with opens record.txt for writing and writes in it, with an f-string, the name, a space and the points. A second with opens it for reading: read reads it all and split splits it into a list of two pieces. Outside the block print the sentence with the two pieces."],
    check: (o, c) => o === "Record: Ada with 40 points" && !fileWhy(c, "en"),
    why: (o, c) => fileWhy(c, "en"),
    tests: (c) => tlist(
      tcase(swapEach(c, [/name\s*=\s*"Ada"/, 'name = "Eva"'], [/points\s*=\s*40\b/, "points = 99"]), (o) => o === "Record: Eva with 99 points", 'with name = "Eva" and points = 99 it had to print Record: Eva with 99 points'),
      tcase(onlyWrite(c, "Ugo 7"), (o) => o === "Record: Ugo with 7 points", "if the file says Ugo 7, it had to print Record: Ugo with 7 points: the record has to be read back from the file")),
    expect: "Record: Ada with 40 points"
  }
},
{
  id: "filelines", needs: "full", teaches: [],
  it: {
    title: "Una riga per ogni partita",
    theory: [
`<p>Di solito in un file si scrive una <b>riga</b> per ogni cosa da ricordare, con i pezzi separati da una virgola: è il formato dei file <code>.csv</code>, che si aprono anche con un foglio di calcolo. Per andare a capo si scrive <code>\\n</code>, perché <code>write</code> non lo fa da solo.</p>
<p>Il modo <code>"a"</code> (da <i>append</i>, aggiungere) scrive in fondo al file, senza cancellare quello che c'era. E per leggere, un <code>for</code> sul file aperto dà una riga alla volta, con il suo <code>\\n</code> alla fine: <code>strip()</code> lo toglie e <code>split(",")</code> separa i pezzi.</p>`,
{ code: `with open("spesa.csv", "w") as f:
    f.write("pane,2\\n")
with open("spesa.csv", "a") as f:     # "a": aggiunge in fondo
    f.write("latte,1\\n")

with open("spesa.csv", "r") as f:
    for riga in f:                     # una riga alla volta
        cosa, quanti = riga.strip().split(",")
        print(cosa, "x", quanti)` },
`<p>Con il modo <code>"a"</code> un file cresce una riga alla volta, per esempio partita dopo partita. Per sapere qualcosa, però, va riletto tutto dall'inizio, riga per riga: con dieci righe va benissimo, con un milione no. È per questo che i programmi veri, quando i dati sono tanti, usano un database.</p>`],
    task: `Il programma tiene le partite nel file <code>partite.csv</code>, una riga per partita: <code>nome,punti</code>. Le prime due righe le scrive già il programma. Aggiungi in fondo, con il modo <code>"a"</code>, la partita di Cleo con 55 punti. Poi rileggi il file riga per riga e stampa ogni partita così, <code>Ada: 30</code>, e alla fine il totale dei punti, <code>Totale: 125</code>. Proverò anche con altre partite nel file.`,
    starter: `with open("partite.csv", "w") as f:
    f.write("Ada,30\\n")
    f.write("Bob,40\\n")

`,
    solution: `with open("partite.csv", "w") as f:
    f.write("Ada,30\\n")
    f.write("Bob,40\\n")

with open("partite.csv", "a") as f:
    f.write("Cleo,55\\n")

totale = 0
with open("partite.csv", "r") as f:
    for partita in f:
        nome, punti = partita.strip().split(",")
        print(f"{nome}: {punti}")
        totale += int(punti)
print("Totale:", totale)`,
    hints: ["Con quale modo di open scrivi in fondo senza cancellare le righe che ci sono? E ogni riga che leggi, cosa si porta dietro alla fine?",
      "Un with in modo a scrive la riga di Cleo, con il suo a capo. Poi un totale a zero e un with in lettura con un for sulle righe: pulisci la riga con strip, spezzala sulla virgola in due variabili, stampa nome e punti e aggiungi al totale i punti trasformati in numero. Il totale si stampa alla fine."],
    check: (o, c) => o === "Ada: 30\nBob: 40\nCleo: 55\nTotale: 125" && /\bopen\s*\([^)\n]*["']a["']/.test(c),
    why: (o, c) => (/\bopen\s*\([^)\n]*["']a["']/.test(c) ? null : "La partita di Cleo va aggiunta con il modo \"a\", che scrive in fondo al file senza cancellare le righe che ci sono."),
    tests: (c) => tlist(
      tcase(swapRe(c, /"Cleo,55\\n"/, '"Zoe,5\\n"'), (o) => o === "Ada: 30\nBob: 40\nZoe: 5\nTotale: 75", "aggiungendo Zoe con 5 punti al posto di Cleo doveva stampare anche Zoe: 5, e Totale: 75"),
      tcase(swapRe(c, /"Bob,40\\n"/, '"Max,1\\n"'), (o) => o === "Ada: 30\nMax: 1\nCleo: 55\nTotale: 86", "se nel file c'è Max con 1 punto al posto di Bob, doveva leggerlo dal file: Max: 1 e Totale: 86")),
    expect: "Ada: 30\nBob: 40\nCleo: 55\nTotale: 125"
  },
  en: {
    title: "One line for every game",
    theory: [
`<p>Usually a file has one <b>line</b> for every thing to remember, with the pieces separated by a comma: it's the format of <code>.csv</code> files, which spreadsheets open too. To go to a new line you write <code>\\n</code>, because <code>write</code> doesn't do it by itself.</p>
<p>The mode <code>"a"</code> (for <i>append</i>) writes at the end of the file, without deleting what was there. And to read, a <code>for</code> over the open file gives one line at a time, with its <code>\\n</code> at the end: <code>strip()</code> takes it away and <code>split(",")</code> separates the pieces.</p>`,
{ code: `with open("shopping.csv", "w") as f:
    f.write("bread,2\\n")
with open("shopping.csv", "a") as f:   # "a": adds at the end
    f.write("milk,1\\n")

with open("shopping.csv", "r") as f:
    for line in f:                       # one line at a time
        item, how_many = line.strip().split(",")
        print(item, "x", how_many)` },
`<p>With the <code>"a"</code> mode a file grows one line at a time, game after game for example. To find something out, though, it has to be read again from the start, line by line: with ten lines that's fine, with a million it isn't. That's why real programs use a database when there's lots of data.</p>`],
    task: `The program keeps the games in the file <code>games.csv</code>, one line per game: <code>name,points</code>. The program already writes the first two lines. Add at the end, with the mode <code>"a"</code>, Cleo's game with 55 points. Then read the file again line by line and print every game like this, <code>Ada: 30</code>, and at the end the total of the points, <code>Total: 125</code>. I'll also try other games in the file.`,
    starter: `with open("games.csv", "w") as f:
    f.write("Ada,30\\n")
    f.write("Bob,40\\n")

`,
    solution: `with open("games.csv", "w") as f:
    f.write("Ada,30\\n")
    f.write("Bob,40\\n")

with open("games.csv", "a") as f:
    f.write("Cleo,55\\n")

total = 0
with open("games.csv", "r") as f:
    for game in f:
        name, points = game.strip().split(",")
        print(f"{name}: {points}")
        total += int(points)
print("Total:", total)`,
    hints: ["Which mode of open writes at the end without deleting the lines that are there? And every line you read, what does it carry at its end?",
      "A with in mode a writes Cleo's line, with its new line. Then a total at zero and a with for reading with a for over the lines: clean the line with strip, split it on the comma into two variables, print name and points and add the points, turned into a number, to the total. The total is printed at the end."],
    check: (o, c) => o === "Ada: 30\nBob: 40\nCleo: 55\nTotal: 125" && /\bopen\s*\([^)\n]*["']a["']/.test(c),
    why: (o, c) => (/\bopen\s*\([^)\n]*["']a["']/.test(c) ? null : "Cleo's game has to be added with the mode \"a\", which writes at the end of the file without deleting the lines that are there."),
    tests: (c) => tlist(
      tcase(swapRe(c, /"Cleo,55\\n"/, '"Zoe,5\\n"'), (o) => o === "Ada: 30\nBob: 40\nZoe: 5\nTotal: 75", "adding Zoe with 5 points instead of Cleo it had to print Zoe: 5 too, and Total: 75"),
      tcase(swapRe(c, /"Bob,40\\n"/, '"Max,1\\n"'), (o) => o === "Ada: 30\nMax: 1\nCleo: 55\nTotal: 86", "if the file has Max with 1 point instead of Bob, it had to read it from the file: Max: 1 and Total: 86")),
    expect: "Ada: 30\nBob: 40\nCleo: 55\nTotal: 125"
  }
},
{
  id: "class", teaches: ["class", "self", "__init__"],
  it: {
    title: "Classi: oggetti con i loro dati",
    theory: [
`<p>Una <b>classe</b> è uno stampo per creare <b>oggetti</b>. Si scrive con la parola <code>class</code>, il nome (di solito con l'iniziale maiuscola) e i due punti; dentro, rientrate, ci sono le sue funzioni, che si chiamano <b>metodi</b>. Ogni oggetto ha i suoi dati, chiamati <b>attributi</b>. Il metodo speciale <code>__init__</code> prepara l'oggetto quando lo crei, e <code>self</code> è l'oggetto stesso: <code>self.nome = nome</code> salva il nome dentro l'oggetto.</p>`,
{ code: `class Gatto:
    def __init__(self, nome, eta):
        self.nome = nome
        self.eta = eta

luna = Gatto("Luna", 3)
micio = Gatto("Max", 5)
print(luna.nome, luna.eta)    # Luna 3
print(micio.eta + luna.eta)   # 8` },
`<p>Per creare un oggetto chiami la classe come una funzione, con gli argomenti di <code>__init__</code> tranne <code>self</code>, che Python mette da solo. Ogni oggetto ha i suoi attributi, che leggi con il punto.</p>`],
    task: `Crea la classe <code>Libro</code> con gli attributi <code>titolo</code>, <code>autore</code> e <code>pagine</code>. Crea due libri: "Il barone rampante" di Calvino, 250 pagine, e "Pinocchio" di Collodi, 150 pagine. Stampa <code>Il barone rampante di Calvino, 250 pagine</code> per il primo, poi le pagine dei due libri insieme: <code>Pagine in tutto: 400</code>. Proverò anche la classe con altri dati.`,
    starter: `# La classe Libro\n\n`,
    solution: `class Libro:
    def __init__(self, titolo, autore, pagine):
        self.titolo = titolo
        self.autore = autore
        self.pagine = pagine

primo = Libro("Il barone rampante", "Calvino", 250)
secondo = Libro("Pinocchio", "Collodi", 150)
print(f"{primo.titolo} di {primo.autore}, {primo.pagine} pagine")
print(f"Pagine in tutto: {primo.pagine + secondo.pagine}")`,
    hints: ["Quanti parametri riceve __init__, contando anche self? E come leggi le pagine di un libro, fuori dalla classe?",
      "Nel __init__ salva ognuno dei tre valori in un attributo di self con lo stesso nome. Crea i due libri chiamando la classe con i loro dati, poi stampa le due frasi leggendo gli attributi con il punto."],
    check: (o, c) => o === "Il barone rampante di Calvino, 250 pagine\nPagine in tutto: 400" && /class\s+Libro/.test(c) && /self\.pagine/.test(c),
    tests: (c) => [tcase(c + '\nx = Libro("A", "B", 7)\nprint(x.titolo, x.autore, x.pagine)', (o) => o.split("\n").pop() === "A B 7", 'Libro("A", "B", 7) doveva avere titolo A, autore B e 7 pagine')],
    expect: "Il barone rampante di Calvino, 250 pagine\nPagine in tutto: 400"
  },
  en: {
    title: "Classes: objects with their data",
    theory: [
`<p>A <b>class</b> is a mould for making <b>objects</b>. Each object has its own data, called <b>attributes</b>. The special method <code>__init__</code> sets the object up when you create it, and <code>self</code> is the object itself: <code>self.name = name</code> stores the name inside the object.</p>`,
{ code: `class Cat:
    def __init__(self, name, age):
        self.name = name
        self.age = age

luna = Cat("Luna", 3)
kitty = Cat("Max", 5)
print(luna.name, luna.age)    # Luna 3
print(kitty.age + luna.age)   # 8` },
`<p>To create an object you call the class like a function, with <code>__init__</code>'s arguments except <code>self</code>, which Python fills in by itself. Each object has its own attributes, which you read with a dot.</p>`],
    task: `Create the class <code>Book</code> with the attributes <code>title</code>, <code>author</code> and <code>pages</code>. Create two books: "The Hobbit" by Tolkien, 310 pages, and "Matilda" by Dahl, 90 pages. Print <code>The Hobbit by Tolkien, 310 pages</code> for the first, then the pages of both books together: <code>Total pages: 400</code>. I'll also try the class with other data.`,
    starter: `# The Book class\n\n`,
    solution: `class Book:
    def __init__(self, title, author, pages):
        self.title = title
        self.author = author
        self.pages = pages

first = Book("The Hobbit", "Tolkien", 310)
second = Book("Matilda", "Dahl", 90)
print(f"{first.title} by {first.author}, {first.pages} pages")
print(f"Total pages: {first.pages + second.pages}")`,
    hints: ["How many parameters does __init__ take, counting self too? And how do you read a book's pages outside the class?",
      "In __init__ store each of the three values in an attribute of self with the same name. Create the two books by calling the class with their data, then print the two sentences reading the attributes with a dot."],
    check: (o, c) => o === "The Hobbit by Tolkien, 310 pages\nTotal pages: 400" && /class\s+Book/.test(c) && /self\.pages/.test(c),
    tests: (c) => [tcase(c + '\nx = Book("A", "B", 7)\nprint(x.title, x.author, x.pages)', (o) => o.split("\n").pop() === "A B 7", 'Book("A", "B", 7) had to have title A, author B and 7 pages')],
    expect: "The Hobbit by Tolkien, 310 pages\nTotal pages: 400"
  }
},
{
  id: "method", teaches: [],
  it: {
    title: "Metodi: le azioni degli oggetti",
    theory: [
`<p>Un <b>metodo</b> è una funzione che sta dentro la classe. Riceve sempre <code>self</code> come primo parametro, così può usare gli attributi dell'oggetto. Lo chiami con il punto: <code>oggetto.metodo()</code>.</p>`,
{ code: `class Gatto:
    def __init__(self, nome):
        self.nome = nome

    def presentati(self):
        return f"Sono {self.nome}, miao!"

luna = Gatto("Luna")
print(luna.presentati())` }],
    task: `Scrivi la classe <code>Rettangolo</code> con <code>base</code> e <code>altezza</code> e tre metodi: <code>area()</code>, <code>perimetro()</code> ed <code>e_quadrato()</code>, che restituisce <code>True</code> se base e altezza sono uguali. Crea un rettangolo 5 per 3 e stampa area, perimetro e se è un quadrato: <code>15</code>, <code>16</code>, <code>False</code>. Proverò anche con un altro rettangolo.`,
    starter: `# La classe Rettangolo\n\n`,
    solution: `class Rettangolo:
    def __init__(self, base, altezza):
        self.base = base
        self.altezza = altezza

    def area(self):
        return self.base * self.altezza

    def perimetro(self):
        return 2 * (self.base + self.altezza)

    def e_quadrato(self):
        return self.base == self.altezza

r = Rettangolo(5, 3)
print(r.area())
print(r.perimetro())
print(r.e_quadrato())`,
    hints: ["Cosa ricevono sempre i metodi come primo parametro? Come fa un metodo a leggere la base del suo rettangolo?",
      "Tre def dentro la classe, ognuno con self e un return: base per altezza, il doppio della somma, e il confronto di uguaglianza tra base e altezza. Poi crea l'oggetto e stampa le tre chiamate."],
    check: (o, c) => o === "15\n16\nFalse" && /class\s+Rettangolo/.test(c) && /def\s+e_quadrato\s*\(\s*self/.test(c),
    tests: (c) => [tcase(c + "\nq = Rettangolo(4, 4)\nprint(q.area(), q.perimetro(), q.e_quadrato())", (o) => o.split("\n").pop() === "16 16 True", "Rettangolo(4, 4) doveva dare area 16, perimetro 16 e True")],
    expect: "15\n16\nFalse"
  },
  en: {
    title: "Methods: what objects can do",
    theory: [
`<p>A <b>method</b> is a function that lives inside the class. It always receives <code>self</code> as its first parameter, so it can use the object's attributes. You call it with a dot: <code>object.method()</code>.</p>`,
{ code: `class Cat:
    def __init__(self, name):
        self.name = name

    def introduce(self):
        return f"I'm {self.name}, meow!"

luna = Cat("Luna")
print(luna.introduce())` }],
    task: `Write the class <code>Rectangle</code> with <code>width</code> and <code>height</code> and three methods: <code>area()</code>, <code>perimeter()</code> and <code>is_square()</code>, which gives back <code>True</code> if width and height are equal. Create a 5 by 3 rectangle and print area, perimeter and whether it's a square: <code>15</code>, <code>16</code>, <code>False</code>. I'll also try another rectangle.`,
    starter: `# The Rectangle class\n\n`,
    solution: `class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

    def is_square(self):
        return self.width == self.height

r = Rectangle(5, 3)
print(r.area())
print(r.perimeter())
print(r.is_square())`,
    hints: ["What do methods always receive as their first parameter? How does a method read its rectangle's width?",
      "Three defs inside the class, each with self and a return: width times height, twice the sum, and the equality comparison between width and height. Then create the object and print the three calls."],
    check: (o, c) => o === "15\n16\nFalse" && /class\s+Rectangle/.test(c) && /def\s+is_square\s*\(\s*self/.test(c),
    tests: (c) => [tcase(c + "\nq = Rectangle(4, 4)\nprint(q.area(), q.perimeter(), q.is_square())", (o) => o.split("\n").pop() === "16 16 True", "Rectangle(4, 4) had to give area 16, perimeter 16 and True")],
    expect: "15\n16\nFalse"
  }
},
{
  id: "classq", kind: "quiz", teaches: [],
  it: {
    title: "Prevedi: ogni oggetto ha i suoi dati",
    theory: [
`<p>Ogni oggetto creato dalla stessa classe ha i <b>suoi</b> attributi: cambiare quello di un oggetto non tocca gli altri. E un metodo può <b>cambiare</b> gli attributi del suo oggetto: è lo <b>stato</b> dell'oggetto, che resta salvato tra una chiamata e l'altra.</p>`,
{ code: `class Salvadanaio:
    def __init__(self):
        self.soldi = 0

    def metti(self, euro):
        self.soldi += euro

mio = Salvadanaio()
mio.metti(5)
mio.metti(3)
print(mio.soldi)   # 8` }],
    task: `Prevedi cosa stampa ogni programma.`,
    quiz: [
      { code: `class Cane:
    def __init__(self, nome):
        self.nome = nome

a = Cane("Fido")
b = Cane("Rex")
b.nome = "Max"
print(a.nome, b.nome)`, options: ["Fido Max", "Max Max", "Fido Rex", "Rex Max"], correct: 0, explain: "a e b sono due oggetti diversi: cambiare il nome di b non tocca a." },
      { code: `class Contatore:
    def __init__(self):
        self.n = 0

    def piu(self):
        self.n += 1

c = Contatore()
c.piu()
c.piu()
c.piu()
print(c.n)`, options: ["3", "1", "0", "None"], correct: 0, explain: "Ogni chiamata a piu() aumenta l'attributo n dello stesso oggetto: lo stato resta tra una chiamata e l'altra." },
      { code: `class Contatore:
    def __init__(self):
        self.n = 0

    def piu(self):
        self.n += 1

x = Contatore()
y = Contatore()
x.piu()
print(x.n, y.n)`, options: ["1 0", "1 1", "0 0", "2 0"], correct: 0, explain: "x e y hanno ognuno il proprio n: aumenta solo quello di x." },
      { code: `class Dado:
    def __init__(self, facce):
        self.facce = facce

    def descrivi(self):
        return f"dado da {self.facce}"

d = Dado(20)
print(d.descrivi().upper())`, options: ["DADO DA 20", "dado da 20", "DADO DA FACCE", "None"], correct: 0, explain: "descrivi() restituisce una stringa, e sulla stringa puoi chiamare subito upper()." }]
  },
  en: {
    title: "Predict: each object has its own data",
    theory: [
`<p>Each object made from the same class has <b>its own</b> attributes: changing one object's doesn't touch the others. And a method can <b>change</b> its object's attributes: that's the object's <b>state</b>, which stays saved from one call to the next.</p>`,
{ code: `class PiggyBank:
    def __init__(self):
        self.money = 0

    def put_in(self, euros):
        self.money += euros

mine = PiggyBank()
mine.put_in(5)
mine.put_in(3)
print(mine.money)   # 8` }],
    task: `Predict what each program prints.`,
    quiz: [
      { code: `class Dog:
    def __init__(self, name):
        self.name = name

a = Dog("Fido")
b = Dog("Rex")
b.name = "Max"
print(a.name, b.name)`, options: ["Fido Max", "Max Max", "Fido Rex", "Rex Max"], correct: 0, explain: "a and b are two different objects: changing b's name doesn't touch a." },
      { code: `class Counter:
    def __init__(self):
        self.n = 0

    def up(self):
        self.n += 1

c = Counter()
c.up()
c.up()
c.up()
print(c.n)`, options: ["3", "1", "0", "None"], correct: 0, explain: "Each call to up() increases the attribute n of the same object: the state stays from one call to the next." },
      { code: `class Counter:
    def __init__(self):
        self.n = 0

    def up(self):
        self.n += 1

x = Counter()
y = Counter()
x.up()
print(x.n, y.n)`, options: ["1 0", "1 1", "0 0", "2 0"], correct: 0, explain: "x and y each have their own n: only x's goes up." },
      { code: `class Die:
    def __init__(self, sides):
        self.sides = sides

    def describe(self):
        return f"{self.sides}-sided die"

d = Die(20)
print(d.describe().upper())`, options: ["20-SIDED DIE", "20-sided die", "SIDES-SIDED DIE", "None"], correct: 0, explain: "describe() gives back a string, and on that string you can call upper() straight away." }]
  }
},
{
  id: "state", teaches: [],
  it: {
    title: "Metodi che cambiano lo stato",
    theory: [
`<p>I metodi più interessanti <b>cambiano</b> gli attributi, controllando prima che l'operazione abbia senso. Un oggetto così è come un piccolo programma con la sua memoria.</p>`,
{ code: `class Lampadina:
    def __init__(self):
        self.accesa = False

    def premi(self):
        self.accesa = not self.accesa

l = Lampadina()
l.premi()
print(l.accesa)   # True
l.premi()
print(l.accesa)   # False` }],
    task: `Scrivi la classe <code>Conto</code>: parte con il <code>saldo</code> che le passi. <code>deposita(euro)</code> aggiunge al saldo; <code>preleva(euro)</code> toglie dal saldo solo se ci sono abbastanza soldi, altrimenti stampa <code>Fondi insufficienti</code> e il saldo non cambia. Crea un conto con 100 euro, deposita 50, preleva 200 e poi 30, e stampa <code>Saldo: 120</code>. Proverò anche con un altro conto.`,
    starter: `# La classe Conto\n\n`,
    solution: `class Conto:
    def __init__(self, saldo):
        self.saldo = saldo

    def deposita(self, euro):
        self.saldo += euro

    def preleva(self, euro):
        if euro > self.saldo:
            print("Fondi insufficienti")
        else:
            self.saldo -= euro

conto = Conto(100)
conto.deposita(50)
conto.preleva(200)
conto.preleva(30)
print(f"Saldo: {conto.saldo}")`,
    hints: ["Quali metodi cambiano il saldo, e quando preleva non deve farlo? Quale condizione lo controlla?",
      "deposita aggiunge gli euro al saldo dell'oggetto. preleva: se gli euro sono più del saldo stampa il messaggio, altrimenti li toglie. Poi crea il conto, fai le tre operazioni e stampa il saldo."],
    check: (o, c) => o === "Fondi insufficienti\nSaldo: 120" && /class\s+Conto/.test(c),
    tests: (c) => [tcase(c + "\nk = Conto(10)\nk.preleva(10)\nk.preleva(1)\nk.deposita(5)\nprint(k.saldo)", (o) => lastLines(o, 2) === "Fondi insufficienti\n5",
      "con un conto da 10: prelevando 10 e poi 1 doveva dire Fondi insufficienti, e dopo un deposito di 5 il saldo doveva essere 5")],
    expect: "Fondi insufficienti\nSaldo: 120"
  },
  en: {
    title: "Methods that change the state",
    theory: [
`<p>The most interesting methods <b>change</b> the attributes, first checking that the operation makes sense. An object like that is like a little program with its own memory.</p>`,
{ code: `class Bulb:
    def __init__(self):
        self.on = False

    def press(self):
        self.on = not self.on

b = Bulb()
b.press()
print(b.on)   # True
b.press()
print(b.on)   # False` }],
    task: `Write the class <code>Account</code>: it starts with the <code>balance</code> you pass it. <code>deposit(euros)</code> adds to the balance; <code>withdraw(euros)</code> takes from the balance only if there's enough money, otherwise it prints <code>Insufficient funds</code> and the balance doesn't change. Create an account with 100 euros, deposit 50, withdraw 200 and then 30, and print <code>Balance: 120</code>. I'll also try another account.`,
    starter: `# The Account class\n\n`,
    solution: `class Account:
    def __init__(self, balance):
        self.balance = balance

    def deposit(self, euros):
        self.balance += euros

    def withdraw(self, euros):
        if euros > self.balance:
            print("Insufficient funds")
        else:
            self.balance -= euros

account = Account(100)
account.deposit(50)
account.withdraw(200)
account.withdraw(30)
print(f"Balance: {account.balance}")`,
    hints: ["Which methods change the balance, and when must withdraw not do it? Which condition checks that?",
      "deposit adds the euros to the object's balance. withdraw: if the euros are more than the balance print the message, otherwise take them off. Then create the account, do the three operations and print the balance."],
    check: (o, c) => o === "Insufficient funds\nBalance: 120" && /class\s+Account/.test(c),
    tests: (c) => [tcase(c + "\nk = Account(10)\nk.withdraw(10)\nk.withdraw(1)\nk.deposit(5)\nprint(k.balance)", (o) => lastLines(o, 2) === "Insufficient funds\n5",
      "with an account of 10: withdrawing 10 and then 1 had to say Insufficient funds, and after depositing 5 the balance had to be 5")],
    expect: "Insufficient funds\nBalance: 120"
  }
},
{
  id: "build6a", build: true, part: 8, from: "build5", teaches: [], rig: "b // 2",
  it: {
    title: "Costruisci: indovina il numero, parte 8",
    sample: ["Ada", "facile", "3", "5"],
    theory: [
`<p>Parte 8: il giocatore diventa un <b>oggetto</b>, che si ricorda le sue partite e il suo punteggio migliore, il record.</p>
<ul><li><code>Giocatore(nome)</code> parte con 0 partite e record 0;</li>
<li>il metodo <code>registra(punti)</code> conta la partita e, se i punti superano il record, aggiorna il record e restituisce <code>True</code>; altrimenti restituisce <code>False</code>.</li></ul>
<p>Crea il giocatore con il nome scritto e salutalo con <code>giocatore.nome</code>. Dopo la partita metti i punti in una variabile (0 se ha perso) e passali a <code>registra</code>: se è un record, stampa <code>Nuovo record!</code>. Alla fine stampa il riepilogo. Per ora la partita è una sola: nella sfida finale diventeranno tante, e il record avrà davvero senso.</p>
<pre class="term-sample">Come ti chiami? Ada
Ciao Ada!
Livello (facile/medio/difficile)? facile
Ho un numero segreto da 1 a 10.
Il tuo numero? 3
Troppo basso!
Il tuo numero? 5
Indovinato!
Ce l'hai fatta! Tentativi: 2, punti: 40
Nuovo record!
Ada, partite giocate: 1. Record: 40 punti</pre>`],
    task: `Scrivi la classe <code>Giocatore</code> e usala nel gioco: il controllo del record dopo la partita e il riepilogo alla fine. Proverò la classe anche da sola, e qualche partita con i dadi truccati.`,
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
print(f"{giocatore.nome}, partite giocate: {giocatore.partite}. Record: {giocatore.record} punti")`,
    hints: ["Quali dati deve ricordare il giocatore, e quale metodo li cambia? Cosa deve restituire registra per farti sapere che è un record?",
      "Classe Giocatore: __init__ con nome, partite a 0 e record a 0; registra aumenta le partite e, se i punti superano il record, lo aggiorna e restituisce True, altrimenti False. Sotto: crea il giocatore con il nome e salutalo; dopo la partita i punti (0 se hai perso), il controllo del record con registra e il riepilogo."],
    check: gameCheck("it", 8, [/class\s+Giocatore/, /def\s+registra\s*\(\s*self/, /randint/]), expect: (x) => gameExpect("it", 8, x.inputs, x.out),
    tests: (c) => gameTests("it", 8, [["Bob", "medio", "25"], ["Cleo", "x", "1", "2", "3", "4", "6"], ["Dan", "difficile", "boh", "50"]])(c).concat([
      tcase(RIG("b // 2") + c + `\ng = Giocatore("Zoe")\nprint(g.registra(30), g.registra(20), g.registra(40))\nprint(g.record, g.partite)`,
        (o) => lastLines(o, 2) === "True False True\n40 3",
        "Giocatore(\"Zoe\") con registra(30), registra(20) e registra(40) doveva dare True, False, True, con record 40 e 3 partite", { inputs: ["X", "facile", "5"], rand: true })])
  },
  en: {
    title: "Build: guess the number, part 8",
    sample: ["Ada", "easy", "3", "5"],
    theory: [
`<p>Part 8: the player becomes an <b>object</b>, which remembers their games and their best score, the record.</p>
<ul><li><code>Player(name)</code> starts with 0 games and record 0;</li>
<li>the method <code>register(points)</code> counts the game and, if the points beat the record, updates the record and gives back <code>True</code>; otherwise it gives back <code>False</code>.</li></ul>
<p>Create the player with the name typed and greet them with <code>player.name</code>. After the game put the points in a variable (0 if they lost) and pass them to <code>register</code>: if it's a record, print <code>New record!</code>. At the end print the summary. For now there's a single game: in the final challenge there will be many, and the record will really mean something.</p>
<pre class="term-sample">What's your name? Ada
Hi Ada!
Level (easy/medium/hard)? easy
I have a secret number from 1 to 10.
Your number? 3
Too low!
Your number? 5
You got it!
You made it! Attempts: 2, points: 40
New record!
Ada, games played: 1. Record: 40 points</pre>`],
    task: `Write the class <code>Player</code> and use it in the game: the record check after the game and the summary at the end. I'll also try the class on its own, and a few games with loaded dice.`,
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
print(f"{player.name}, games played: {player.games}. Record: {player.record} points")`,
    hints: ["What data must the player remember, and which method changes it? What should register give back to let you know it's a record?",
      "Class Player: __init__ with name, games at 0 and record at 0; register adds one game and, if the points beat the record, updates it and gives back True, otherwise False. Below: create the player with the name and greet them; after the game the points (0 if you lost), the record check with register and the summary."],
    check: gameCheck("en", 8, [/class\s+Player/, /def\s+register\s*\(\s*self/, /randint/]), expect: (x) => gameExpect("en", 8, x.inputs, x.out),
    tests: (c) => gameTests("en", 8, [["Bob", "medium", "25"], ["Cleo", "x", "1", "2", "3", "4", "6"], ["Dan", "hard", "what", "50"]])(c).concat([
      tcase(RIG("b // 2") + c + `\ng = Player("Zoe")\nprint(g.register(30), g.register(20), g.register(40))\nprint(g.record, g.games)`,
        (o) => lastLines(o, 2) === "True False True\n40 3",
        "Player(\"Zoe\") with register(30), register(20) and register(40) had to give True, False, True, with record 40 and 3 games", { inputs: ["X", "easy", "5"], rand: true })])
  }
},
{
  id: "objlist", teaches: [],
  it: {
    title: "Una squadra di oggetti",
    theory: [
`<p>Gli oggetti si possono mettere in una lista e scorrere con un for, come qualsiasi altro valore. Così gestisci tanti giocatori, prodotti o personaggi con lo stesso codice.</p>
<p>Per trovare il migliore funziona lo schema del <b>migliore finora</b> che conosci dai cicli. Con gli oggetti c'è un vantaggio: la variabile può tenere tutto l'oggetto, non solo il numero, e alla fine hai insieme il nome e i punti.</p>`,
{ code: `class Pianeta:
    def __init__(self, nome, lune):
        self.nome = nome
        self.lune = lune

sistema = [Pianeta("Terra", 1), Pianeta("Marte", 2)]
for p in sistema:
    print(p.nome, "ha", p.lune, "lune")` }],
    task: `Con la classe <code>Giocatore</code> crea una lista di tre giocatori: Ada con 30 punti, Bob con 25 e Cleo con 40. Scorri la lista e stampa ogni giocatore come <code>Ada: 30</code>, poi trova chi ha più punti e stampa <code>Vince Cleo con 40 punti</code>. Proverò anche con altri punteggi.`,
    starter: `class Giocatore:\n    def __init__(self, nome, punti):\n        self.nome = nome\n        self.punti = punti\n\n`,
    solution: `class Giocatore:
    def __init__(self, nome, punti):
        self.nome = nome
        self.punti = punti

squadra = [Giocatore("Ada", 30), Giocatore("Bob", 25), Giocatore("Cleo", 40)]
migliore = squadra[0]
for g in squadra:
    print(f"{g.nome}: {g.punti}")
    if g.punti > migliore.punti:
        migliore = g
print(f"Vince {migliore.nome} con {migliore.punti} punti")`,
    hints: ["Come ti ricordi il giocatore migliore mentre scorri la lista? Da chi conviene partire?",
      "Crea la lista con tre giocatori. Parti con il migliore uguale al primo della lista; nel for stampa ogni giocatore e, se ha più punti del migliore, il migliore diventa lui. Alla fine stampa il vincitore."],
    check: (o, c) => o === "Ada: 30\nBob: 25\nCleo: 40\nVince Cleo con 40 punti" && /\bfor\b/.test(c),
    tests: (c) => tlist(
      tcase(swapRe(c, /Giocatore\(\s*"Cleo"\s*,\s*40\s*\)/, 'Giocatore("Cleo", 10)'), (o) => o === "Ada: 30\nBob: 25\nCleo: 10\nVince Ada con 30 punti", "con Cleo a 10 punti doveva vincere Ada con 30 punti"),
      tcase(swapRe(c, /Giocatore\(\s*"Bob"\s*,\s*25\s*\)/, 'Giocatore("Bob", 50)'), (o) => o === "Ada: 30\nBob: 50\nCleo: 40\nVince Bob con 50 punti", "con Bob a 50 punti doveva vincere Bob")),
    expect: "Ada: 30\nBob: 25\nCleo: 40\nVince Cleo con 40 punti"
  },
  en: {
    title: "A team of objects",
    theory: [
`<p>Objects can go in a list and be looped over with a for, like any other value. That way you handle lots of players, products or characters with the same code.</p>
<p>To find the best one, the <b>best so far</b> pattern you know from loops works. With objects there's a bonus: the variable can hold the whole object, not just the number, so at the end you have the name and the points together.</p>`,
{ code: `class Planet:
    def __init__(self, name, moons):
        self.name = name
        self.moons = moons

system = [Planet("Earth", 1), Planet("Mars", 2)]
for p in system:
    print(p.name, "has", p.moons, "moons")` }],
    task: `With the class <code>Player</code> create a list of three players: Ada with 30 points, Bob with 25 and Cleo with 40. Loop over the list and print each player as <code>Ada: 30</code>, then find who has most points and print <code>Cleo wins with 40 points</code>. I'll also try other scores.`,
    starter: `class Player:\n    def __init__(self, name, points):\n        self.name = name\n        self.points = points\n\n`,
    solution: `class Player:
    def __init__(self, name, points):
        self.name = name
        self.points = points

team = [Player("Ada", 30), Player("Bob", 25), Player("Cleo", 40)]
best = team[0]
for p in team:
    print(f"{p.name}: {p.points}")
    if p.points > best.points:
        best = p
print(f"{best.name} wins with {best.points} points")`,
    hints: ["How do you remember the best player while going through the list? Who is it best to start from?",
      "Create the list with three players. Start with the best equal to the first in the list; in the for print each player and, if they have more points than the best, they become the best. At the end print the winner."],
    check: (o, c) => o === "Ada: 30\nBob: 25\nCleo: 40\nCleo wins with 40 points" && /\bfor\b/.test(c),
    tests: (c) => tlist(
      tcase(swapRe(c, /Player\(\s*"Cleo"\s*,\s*40\s*\)/, 'Player("Cleo", 10)'), (o) => o === "Ada: 30\nBob: 25\nCleo: 10\nAda wins with 30 points", "with Cleo at 10 points Ada had to win with 30 points"),
      tcase(swapRe(c, /Player\(\s*"Bob"\s*,\s*25\s*\)/, 'Player("Bob", 50)'), (o) => o === "Ada: 30\nBob: 50\nCleo: 40\nBob wins with 50 points", "with Bob at 50 points Bob had to win")),
    expect: "Ada: 30\nBob: 25\nCleo: 40\nCleo wins with 40 points"
  }
},
{
  id: "ripasso6", kind: "quiz", review: true, teaches: [],
  it: {
    title: "Il grande ripasso",
    theory: [`<p>Una domanda per ogni cartella del percorso, dalle basi agli oggetti: sette in tutto, e sopra ognuna c'è la cartella da cui arriva. Se una ti blocca, sai quale cartella ripassare.</p>`],
    task: `Rispondi alle domande una alla volta.`,
    quiz: [
      { folder: 0, q: "Cosa stampa?", code: `print("3 + 4")  # print(7)
# print("ciao")
print(3 + 4)`, options: ["3 + 4\n7", "7\n7", "3 + 4\n7\nciao", "3 + 4\n7\n7"], correct: 0, explain: "Tra virgolette 3 + 4 è testo e resta com'è; senza virgolette è un calcolo e fa 7. Quello che sta dopo un # è un commento: Python non lo esegue." },
      { folder: 1, q: "Cosa stampa?", code: `x = 7
x = x // 2 + x % 2
print(x)`, options: ["4", "3", "3.5", "1"], correct: 0, explain: "7 // 2 fa 3, 7 % 2 fa 1: 3 + 1 fa 4." },
      { folder: 2, q: "Cosa stampa?", code: `risposta = "Si"
if risposta == "si" or risposta == "sì":
    print("ok")
else:
    print("no")`, options: ["no", "ok", "ok\nno", "Si"], correct: 0, explain: "Il confronto tra testi guarda anche le maiuscole: \"Si\" non è uguale né a \"si\" né a \"sì\", quindi tutte e due le condizioni sono false e parte l'else." },
      { folder: 3, q: "Cosa stampa?", code: `n = 0
for i in range(1, 6):
    if i % 2 == 1:
        n += i
print(n)`, options: ["9", "15", "6", "3"], correct: 0, explain: "Somma solo i dispari tra 1 e 5: 1 + 3 + 5 fa 9." },
      { folder: 4, q: "Il programma stampa 6 e 1, poi si ferma con un TypeError alla riga 4. Tocca la riga da correggere.", code: `def area(b, h):
    print(b * h)

totale = area(2, 3) + area(1, 1)`, spot: true, correct: 1,
        explain: "area stampa invece di restituire: le chiamate valgono None, e None + None non si può fare. La riga 2 deve essere un return." },
      { folder: 5, q: "Cosa stampa?", code: `voti = {"Ada": 8}
voti["Bob"] = voti.get("Bob", 6) + 1
for nome, v in voti.items():
    print(nome, v)`, options: ["Ada 8\nBob 7", "Ada 8\nBob 6", "Ada 8", "Bob 7"], correct: 0, explain: "Bob non c'è: get dà il predefinito 6, più 1 fa 7. Poi il for stampa le due coppie." },
      { folder: 6, q: "Cosa stampa?", code: `class Scatola:
    def __init__(self):
        self.cose = []

    def metti(self, x):
        self.cose.append(x)

s = Scatola()
s.metti("a")
s.metti("b")
print(len(s.cose), s.cose[-1])`, options: ["2 b", "2 a", "1 b", "0 None"], correct: 0, explain: "La lista dell'oggetto cresce a ogni chiamata: contiene a e b, e l'ultimo è b." }]
  },
  en: {
    title: "The big review",
    theory: [`<p>One question for each folder of the path, from the basics to objects: seven in all, and above each one there's the folder it comes from. If one stumps you, you know which folder to go back to.</p>`],
    task: `Answer the questions one at a time.`,
    quiz: [
      { folder: 0, q: "What does it print?", code: `print("3 + 4")  # print(7)
# print("hello")
print(3 + 4)`, options: ["3 + 4\n7", "7\n7", "3 + 4\n7\nhello", "3 + 4\n7\n7"], correct: 0, explain: "In quotes 3 + 4 is text and stays as it is; without quotes it's a sum and gives 7. Whatever comes after a # is a comment: Python doesn't run it." },
      { folder: 1, q: "What does it print?", code: `x = 7
x = x // 2 + x % 2
print(x)`, options: ["4", "3", "3.5", "1"], correct: 0, explain: "7 // 2 is 3, 7 % 2 is 1: 3 + 1 is 4." },
      { folder: 2, q: "What does it print?", code: `answer = "Yes"
if answer == "yes" or answer == "y":
    print("ok")
else:
    print("no")`, options: ["no", "ok", "ok\nno", "Yes"], correct: 0, explain: "Comparing text also looks at capitals: \"Yes\" is equal neither to \"yes\" nor to \"y\", so both conditions are false and the else runs." },
      { folder: 3, q: "What does it print?", code: `n = 0
for i in range(1, 6):
    if i % 2 == 1:
        n += i
print(n)`, options: ["9", "15", "6", "3"], correct: 0, explain: "It adds only the odd numbers from 1 to 5: 1 + 3 + 5 is 9." },
      { folder: 4, q: "The program prints 6 and 1, then stops with a TypeError on line 4. Tap the line to fix.", code: `def area(w, h):
    print(w * h)

total = area(2, 3) + area(1, 1)`, spot: true, correct: 1,
        explain: "area prints instead of giving back: the calls are worth None, and None + None can't be done. Line 2 must be a return." },
      { folder: 5, q: "What does it print?", code: `grades = {"Ada": 8}
grades["Bob"] = grades.get("Bob", 6) + 1
for name, g in grades.items():
    print(name, g)`, options: ["Ada 8\nBob 7", "Ada 8\nBob 6", "Ada 8", "Bob 7"], correct: 0, explain: "Bob isn't there: get gives the default 6, plus 1 is 7. Then the for prints both pairs." },
      { folder: 6, q: "What does it print?", code: `class Box:
    def __init__(self):
        self.things = []

    def put(self, x):
        self.things.append(x)

b = Box()
b.put("a")
b.put("b")
print(len(b.things), b.things[-1])`, options: ["2 b", "2 a", "1 b", "0 None"], correct: 0, explain: "The object's list grows with each call: it holds a and b, and the last is b." }]
  }
},
{
  id: "final", build: true, part: 9, from: "build6a", teaches: [], rig: "b // 2",
  it: {
    title: "Sfida finale: giochi ancora?",
    sample: ["Ada", "medio", "30", "12", "25", "si", "facile", "5", "no"],
    theory: [
`<p>Ultima parte del gioco, e prova finale del percorso: <b>più partite di fila</b>. Dopo il saluto, tutto quello che va dalla scelta del livello al controllo del record si ripete finché il giocatore risponde <code>si</code> a <code>Giochi ancora? (si/no)</code>. Il riepilogo arriva una volta sola, alla fine.</p>
<p>Qui si vede a cosa serve l'oggetto: il giocatore è sempre lo stesso, quindi conta tutte le partite e tiene il punteggio migliore. <code>Nuovo record!</code> compare solo quando i punti superano quelli delle partite prima.</p>
<pre class="term-sample">Come ti chiami? Ada
Ciao Ada!
Livello (facile/medio/difficile)? medio
Ho un numero segreto da 1 a 50.
Il tuo numero? 30
Troppo alto!
Il tuo numero? 12
Troppo basso!
Il tuo numero? 25
Indovinato!
Ce l'hai fatta! Tentativi: 3, punti: 30
Nuovo record!
Giochi ancora? (si/no) si
Livello (facile/medio/difficile)? facile
Ho un numero segreto da 1 a 10.
Il tuo numero? 5
Indovinato!
Ce l'hai fatta! Tentativi: 1, punti: 50
Nuovo record!
Giochi ancora? (si/no) no
Ada, partite giocate: 2. Record: 50 punti</pre>`],
    task: `Fai ripetere le partite finché il giocatore vuole, e stampa il riepilogo alla fine. Proverò la classe anche da sola, e una serie di partite con i dadi truccati.`,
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
    hints: ["Quali righe vanno ripetute per ogni partita, e quali una volta sola? Quale risposta fa continuare, e cosa succede con tutte le altre?",
      "Dopo il saluto un while True; dentro, rientrate, le righe dalla scelta del livello al controllo del record, e poi la domanda Giochi ancora? con break se la risposta non è si. Il riepilogo va dopo il ciclo, senza rientro."],
    check: gameCheck("it", 9, [/class\s+Giocatore/, /def\s+registra\s*\(\s*self/, /randint/]), expect: (x) => gameExpect("it", 9, x.inputs, x.out),
    tests: (c) => gameTests("it", 9, [["Ada", "medio", "30", "12", "25", "si", "facile", "5", "no"], ["Bob", "difficile", "1", "2", "3", "4", "5", "no"], ["Cleo", "facile", "5", "si", "facile", "1", "5", "si", "boh", "x", "5", "no"]])(c).concat([
      tcase(RIG("b // 2") + c + `\ng = Giocatore("Zoe")\nprint(g.registra(30), g.registra(20), g.registra(40))\nprint(g.record, g.partite)`,
        (o) => lastLines(o, 2) === "True False True\n40 3",
        "Giocatore(\"Zoe\") con registra(30), registra(20) e registra(40) doveva dare True, False, True, con record 40 e 3 partite", { inputs: ["X", "facile", "5", "no"], rand: true })])
  },
  en: {
    title: "Final challenge: play again?",
    sample: ["Ada", "medium", "30", "12", "25", "yes", "easy", "5", "no"],
    theory: [
`<p>The last part of the game, and the final test of the path: <b>several games in a row</b>. After the hello, everything from the level choice to the record check repeats as long as the player answers <code>yes</code> to <code>Play again? (yes/no)</code>. The summary comes only once, at the end.</p>
<p>Here you see what the object is for: the player is always the same one, so it counts all the games and keeps the best score. <code>New record!</code> shows up only when the points beat those of the games before.</p>
<pre class="term-sample">What's your name? Ada
Hi Ada!
Level (easy/medium/hard)? medium
I have a secret number from 1 to 50.
Your number? 30
Too high!
Your number? 12
Too low!
Your number? 25
You got it!
You made it! Attempts: 3, points: 30
New record!
Play again? (yes/no) yes
Level (easy/medium/hard)? easy
I have a secret number from 1 to 10.
Your number? 5
You got it!
You made it! Attempts: 1, points: 50
New record!
Play again? (yes/no) no
Ada, games played: 2. Record: 50 points</pre>`],
    task: `Make the games repeat as long as the player wants, and print the summary at the end. I'll also try the class on its own, and a series of games with loaded dice.`,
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
    hints: ["Which lines must repeat for every game, and which only once? Which answer makes it go on, and what happens with all the others?",
      "After the hello a while True; inside, indented, the lines from the level choice to the record check, and then the question Play again? with break if the answer isn't yes. The summary goes after the loop, without indentation."],
    check: gameCheck("en", 9, [/class\s+Player/, /def\s+register\s*\(\s*self/, /randint/]), expect: (x) => gameExpect("en", 9, x.inputs, x.out),
    tests: (c) => gameTests("en", 9, [["Ada", "medium", "30", "12", "25", "yes", "easy", "5", "no"], ["Bob", "hard", "1", "2", "3", "4", "5", "no"], ["Cleo", "easy", "5", "yes", "easy", "1", "5", "yes", "what", "x", "5", "no"]])(c).concat([
      tcase(RIG("b // 2") + c + `\ng = Player("Zoe")\nprint(g.register(30), g.register(20), g.register(40))\nprint(g.record, g.games)`,
        (o) => lastLines(o, 2) === "True False True\n40 3",
        "Player(\"Zoe\") with register(30), register(20) and register(40) had to give True, False, True, with record 40 and 3 games", { inputs: ["X", "easy", "5", "no"], rand: true })])
  }
},
{
  id: "boss6", boss: true, teaches: [],
  it: {
    title: "Il contatore rotto",
    theory: [`<p>L'ultimo boss. Una classe con tre bug: uno nella definizione del metodo, uno nel nome dell'attributo e uno nascosto in una chiamata che non chiama niente.</p>`],
    task: `Correggi il programma: il contatore parte da 0, aumenta tre volte e deve stampare <code>3</code>. Proverò anche a chiamare il metodo un'altra volta.`,
    starter: `class Contatore:\n    def __init__(self):\n        self.valore = 0\n\n    def aumenta():\n        self.valore += 1\n\nc = Contatore()\nc.aumenta()\nc.aumenta\nc.aumenta()\nprint(c.Valore)\n`,
    solution: `class Contatore:
    def __init__(self):
        self.valore = 0

    def aumenta(self):
        self.valore += 1

c = Contatore()
c.aumenta()
c.aumenta()
c.aumenta()
print(c.valore)`,
    hints: ["Cosa ricevono sempre i metodi come primo parametro? E l'attributo si chiama Valore o valore?",
      "Quando non ci sono più errori: quante volte viene davvero chiamato aumenta? Cosa serve dopo il nome di un metodo per chiamarlo?"],
    check: (o) => o === "3",
    tests: (c) => [tcase(c + "\nc.aumenta()\nprint(c.valore)", (o) => o.split("\n").pop() === "4", "dopo un altro aumenta() il valore doveva essere 4")],
    expect: "3"
  },
  en: {
    title: "The broken counter",
    theory: [`<p>The last boss. A class with three bugs: one in the method's definition, one in the attribute's name and one hidden in a call that doesn't call anything.</p>`],
    task: `Fix the program: the counter starts at 0, goes up three times and must print <code>3</code>. I'll also try calling the method once more.`,
    starter: `class Counter:\n    def __init__(self):\n        self.value = 0\n\n    def increase():\n        self.value += 1\n\nc = Counter()\nc.increase()\nc.increase\nc.increase()\nprint(c.Value)\n`,
    solution: `class Counter:
    def __init__(self):
        self.value = 0

    def increase(self):
        self.value += 1

c = Counter()
c.increase()
c.increase()
c.increase()
print(c.value)`,
    hints: ["What do methods always receive as their first parameter? And is the attribute called Value or value?",
      "When there are no more errors: how many times is increase really called? What does a method's name need after it to be called?"],
    check: (o) => o === "3",
    tests: (c) => [tcase(c + "\nc.increase()\nprint(c.value)", (o) => o.split("\n").pop() === "4", "after another increase() the value had to be 4")],
    expect: "3"
  }
}
];
