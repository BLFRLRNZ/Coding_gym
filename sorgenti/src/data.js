
/* ================= Content (no DOM access in this block) ================= */

/* Guided tour that runs inside the terminal. check(r, lang) returns true (passed), false (show hint) or null (keep waiting). */
const TUTORIAL = [
  { check: (r) => r.status === "ok" && r.out === "5",
    it: { say: "Python sa fare i conti. Scrivi 2 + 3 e premi Invio.", ok: "Il terminale ti risponde subito con il risultato.", hint: "Scrivi esattamente 2 + 3 dopo >>> e premi Invio." },
    en: { say: "Python can do math. Type 2 + 3 and press Enter.", ok: "The terminal answers right away with the result.", hint: "Type exactly 2 + 3 after >>> and press Enter." } },
  { check: (r) => r.status === "ok" && r.out === "42",
    it: { say: "Ora una moltiplicazione: in Python il \"per\" è l'asterisco. Scrivi 7 * 6.", ok: "Esatto: 42.", hint: "Scrivi 7 * 6 e premi Invio." },
    en: { say: "Now a multiplication: in Python \"times\" is the asterisk. Type 7 * 6.", ok: "Right: 42.", hint: "Type 7 * 6 and press Enter." } },
  { check: (r, l) => r.status === "ok" && new RegExp("^\\s*" + (l === "it" ? "nome" : "name") + "\\s*=").test(r.src),
    it: { say: "Crea una variabile con il tuo nome, tra virgolette: nome = \"Mario\"", ok: "Variabile creata. Non stampa niente: Python l'ha solo ricordata.", hint: "Scrivi nome = \"...\" mettendo il tuo nome tra virgolette." },
    en: { say: "Create a variable with your name, in quotes: name = \"Mario\"", ok: "Variable created. It prints nothing: Python just remembered it.", hint: "Type name = \"...\" with your name between quotes." } },
  { check: (r, l) => r.status === "ok" && r.src.trim() === (l === "it" ? "nome" : "name"),
    it: { say: "Scrivi solo nome e premi Invio: il terminale ti mostra cosa contiene.", ok: "Le virgolette ti dicono che è testo, cioè una stringa.", hint: "Scrivi solo la parola nome, senza virgolette. Se dice NameError, rifai il passo prima." },
    en: { say: "Type just name and press Enter: the terminal shows what it holds.", ok: "The quotes tell you it's text, a string.", hint: "Type only the word name, without quotes. If it says NameError, redo the previous step." } },
  { check: (r) => r.status === "ok" && /print\s*\(/.test(r.src) && /^(Ciao|Hello)\b/.test(r.out),
    it: { say: "Ora usa print: print(\"Ciao\", nome)", ok: "print mostra il testo senza virgolette: è quello che userai nei programmi.", hint: "Scrivi print(\"Ciao\", nome) e premi Invio." },
    en: { say: "Now use print: print(\"Hello\", name)", ok: "print shows text without quotes: that's what you'll use in programs.", hint: "Type print(\"Hello\", name) and press Enter." } },
  { check: (r) => r.status === "error" && r.name === "NameError",
    it: { say: "Gli errori non sono un problema: ti dicono cosa non va. Provane uno apposta: scrivi ciao senza virgolette.", ok: "Ecco un NameError: Python non conosce la parola ciao. Leggi sempre l'ultima riga dell'errore, è quella che spiega il problema.", hint: "Scrivi solo ciao, senza virgolette, e premi Invio." },
    en: { say: "Errors aren't a problem: they tell you what's wrong. Make one on purpose: type hello without quotes.", ok: "That's a NameError: Python doesn't know the word hello. Always read the last line of an error, it's the one that explains the problem.", hint: "Type just hello, without quotes, and press Enter." } },
  { check: (r, l) => r.status === "ok" && new RegExp("^\\s*" + (l === "it" ? "numeri" : "numbers") + "\\s*=\\s*\\[").test(r.src),
    it: { say: "Le liste tengono più valori insieme: numeri = [5, 2, 8]", ok: "Lista creata.", hint: "Scrivi numeri = [5, 2, 8] con le parentesi quadre." },
    en: { say: "Lists hold several values together: numbers = [5, 2, 8]", ok: "List created.", hint: "Type numbers = [5, 2, 8] with square brackets." } },
  { check: (r) => r.status === "ok" && /sorted\s*\(/.test(r.src) && /^\[.*\]$/.test(r.out),
    it: { say: "Ordinala con sorted(numeri)", ok: "sorted restituisce una nuova lista in ordine.", hint: "Scrivi sorted(numeri). Se dice NameError, crea prima la lista con numeri = [5, 2, 8]." },
    en: { say: "Sort it with sorted(numbers)", ok: "sorted gives back a new list in order.", hint: "Type sorted(numbers). If it says NameError, first create the list with numbers = [5, 2, 8]." } },
  { check: (r) => r.status === "ok" && /\bfor\b/.test(r.src) && r.out.split("\n").length >= 2,
    it: { say: "Ora un comando su più righe. Scrivi for n in numeri: e premi Invio. Il terminale mostra ... e aggiunge il rientro: scrivi print(n * 2), premi Invio, poi Invio ancora sulla riga vuota per eseguire.", ok: "Hai scritto il tuo primo ciclo nel terminale.", hint: "Prima riga: for n in numeri:  (con i due punti). Seconda riga: print(n * 2). Poi Invio su una riga vuota." },
    en: { say: "Now a multi-line command. Type for n in numbers: and press Enter. The terminal shows ... and adds the indentation: type print(n * 2), press Enter, then Enter again on the empty line to run it.", ok: "You wrote your first loop in the terminal.", hint: "First line: for n in numbers:  (with the colon). Second line: print(n * 2). Then Enter on an empty line." } },
  { check: (r) => r.status === "ok" && /\blen\s*\(/.test(r.src) && /^\d+$/.test(r.out),
    it: { say: "Con la freccia ↑ richiami i comandi precedenti, utile per correggerli. Ora chiedi quanti elementi ha la lista: len(numeri)", ok: "len conta gli elementi.", hint: "Scrivi len(numeri) e premi Invio." },
    en: { say: "The ↑ arrow brings back earlier commands, handy for fixing them. Now ask how many items the list has: len(numbers)", ok: "len counts the items.", hint: "Type len(numbers) and press Enter." } },
  { check: (r) => (r.status === "ok" && /^\s*import\s+math\s*$/.test(r.src)) ? null : (r.status === "ok" && /sqrt/.test(r.src) && r.out === "4.0"),
    it: { say: "Ultimo passo: i moduli aggiungono funzioni. Scrivi import math, premi Invio, poi math.sqrt(16) per la radice quadrata.", ok: "Radice di 16: 4.0.", hint: "Prima import math, poi math.sqrt(16)." },
    en: { say: "Last step: modules add new functions. Type import math, press Enter, then math.sqrt(16) for the square root.", ok: "Square root of 16: 4.0.", hint: "First import math, then math.sqrt(16)." } }
];

const EXAMPLES = [
{
  it: { title: "Indovina il numero", desc: "cicli, condizioni, input", file: "indovina.py", code: `# Indovina il numero: eseguilo, poi prova a modificarlo!
import random

segreto = random.randint(1, 20)
tentativi = 0

print("Ho pensato un numero tra 1 e 20.")
while True:
    risposta = int(input("Il tuo tentativo: "))
    tentativi += 1
    if risposta < segreto:
        print("Più alto!")
    elif risposta > segreto:
        print("Più basso!")
    else:
        print(f"Indovinato in {tentativi} tentativi!")
        break
` },
  en: { title: "Guess the number", desc: "loops, conditions, input", file: "guess.py", code: `# Guess the number: run it, then try changing it!
import random

secret = random.randint(1, 20)
attempts = 0

print("I'm thinking of a number between 1 and 20.")
while True:
    guess = int(input("Your guess: "))
    attempts += 1
    if guess < secret:
        print("Higher!")
    elif guess > secret:
        print("Lower!")
    else:
        print(f"You got it in {attempts} attempts!")
        break
` }
},
{
  it: { title: "Tabelline", desc: "for e range", file: "tabelline.py", code: `# Stampa la tabellina che vuoi
n = int(input("Quale tabellina vuoi? "))

for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
` },
  en: { title: "Times tables", desc: "for and range", file: "times_tables.py", code: `# Prints the times table you choose
n = int(input("Which times table? "))

for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
` }
},
{
  it: { title: "Calcolatrice", desc: "input, float, if/elif", file: "calcolatrice.py", code: `# Una piccola calcolatrice
a = float(input("Primo numero: "))
op = input("Operazione (+ - * /): ")
b = float(input("Secondo numero: "))

if op == "+":
    print("Risultato:", a + b)
elif op == "-":
    print("Risultato:", a - b)
elif op == "*":
    print("Risultato:", a * b)
elif op == "/":
    if b == 0:
        print("Non si divide per zero!")
    else:
        print("Risultato:", a / b)
else:
    print("Operazione sconosciuta")
` },
  en: { title: "Calculator", desc: "input, float, if/elif", file: "calculator.py", code: `# A tiny calculator
a = float(input("First number: "))
op = input("Operation (+ - * /): ")
b = float(input("Second number: "))

if op == "+":
    print("Result:", a + b)
elif op == "-":
    print("Result:", a - b)
elif op == "*":
    print("Result:", a * b)
elif op == "/":
    if b == 0:
        print("You can't divide by zero!")
    else:
        print("Result:", a / b)
else:
    print("Unknown operation")
` }
},
{
  it: { title: "Sasso, carta, forbici", desc: "random, dizionari, while", file: "morra.py", code: `# Sasso, carta, forbici contro il computer
import random

mosse = ["sasso", "carta", "forbici"]
vince_su = {"sasso": "forbici", "carta": "sasso", "forbici": "carta"}
punti_tu = 0
punti_pc = 0

while True:
    tu = input("sasso, carta o forbici? (oppure fine) ").strip().lower()
    if tu == "fine":
        break
    if tu not in mosse:
        print("Mossa non valida")
        continue
    pc = random.choice(mosse)
    print("Il computer sceglie", pc)
    if tu == pc:
        print("Pareggio!")
    elif vince_su[tu] == pc:
        print("Hai vinto!")
        punti_tu += 1
    else:
        print("Ha vinto il computer")
        punti_pc += 1

print(f"Punteggio finale: tu {punti_tu}, computer {punti_pc}")
` },
  en: { title: "Rock, paper, scissors", desc: "random, dictionaries, while", file: "rps.py", code: `# Rock, paper, scissors against the computer
import random

moves = ["rock", "paper", "scissors"]
beats = {"rock": "scissors", "paper": "rock", "scissors": "paper"}
you_score = 0
pc_score = 0

while True:
    you = input("rock, paper or scissors? (or quit) ").strip().lower()
    if you == "quit":
        break
    if you not in moves:
        print("Invalid move")
        continue
    pc = random.choice(moves)
    print("The computer picks", pc)
    if you == pc:
        print("Draw!")
    elif beats[you] == pc:
        print("You win!")
        you_score += 1
    else:
        print("The computer wins")
        pc_score += 1

print(f"Final score: you {you_score}, computer {pc_score}")
` }
}
];

const CHEAT = [
  [`print("ciao")`, "stampa qualcosa", "prints something"],
  [`x = 5`, "crea una variabile", "creates a variable"],
  [`input("? ")`, "chiede un testo", "asks for text"],
  [`int("42")`, "testo → numero intero", "text → whole number"],
  [`float("2.5")`, "testo → numero decimale", "text → decimal number"],
  [`str(42)`, "numero → testo", "number → text"],
  [`f"{x}!"`, "variabili dentro un testo", "variables inside text"],
  [`if x > 3:`, "condizione", "condition"],
  [`for i in range(5):`, "ripete 5 volte", "repeats 5 times"],
  [`while x > 0:`, "ripete finché è vero", "repeats while true"],
  [`lista = [1, 2, 3]`, "lista", "list"],
  [`lista.append(4)`, "aggiunge in fondo", "adds at the end"],
  [`lista.pop()`, "toglie l'ultimo e lo restituisce", "takes out the last one and gives it back"],
  [`lista.sort()`, "mette in ordine la lista stessa", "puts the list itself in order"],
  [`len(lista)`, "quanti elementi", "how many items"],
  [`for i, x in enumerate(lista):`, "posizione ed elemento insieme", "position and item together"],
  [`for a, b in zip(l1, l2):`, "due liste nello stesso giro", "two lists in the same round"],
  [`break  /  continue`, "esce dal ciclo / salta al giro dopo", "leaves the loop / skips to the next round"],
  [`testo.split(",")`, "testo → lista di pezzi", "text → list of pieces"],
  [`", ".join(lista)`, "lista di testi → un testo solo", "list of texts → a single text"],
  [`f"{x:.2f}"`, "un numero con due cifre dopo la virgola", "a number with two digits after the point"],
  [`x, y = (3, 5)`, "spacchetta una tupla", "unpacks a tuple"],
  [`griglia[r][c]`, "casella di una lista di liste", "a square of a list of lists"],
  [`d = {"a": 1}`, "dizionario", "dictionary"],
  [`d.keys()  /  d.values()`, "le chiavi / i valori", "the keys / the values"],
  [`set(lista)`, "insieme: niente doppioni", "set: no duplicates"],
  [`sorted(l, key=lambda t: t[1])`, "ordina secondo il secondo valore", "sorts by the second value"],
  [`def f(n):`, "crea una funzione", "defines a function"],
  [`return n * 2`, "restituisce un valore", "gives back a value"],
  [`try:  /  except:`, "gestisce gli errori", "handles errors"],
  [`raise ValueError("…")`, "fa nascere un errore", "raises an error"],
  [`with open("f.txt", "w") as f:`, "apre un file: \"w\" scrive, \"r\" legge, \"a\" aggiunge", "opens a file: \"w\" writes, \"r\" reads, \"a\" appends"],
  [`import random`, "carica un modulo", "loads a module"],
  [`def draw():`, "Pygame Zero: disegna la finestra", "Pygame Zero: draws the window"],
  [`def update():`, "Pygame Zero: 60 volte al secondo", "Pygame Zero: 60 times a second"],
  [`global x`, "una funzione cambia la x di fuori", "a function changes the x outside"],
  [`for e in pygame.event.get():`, "pygame: gli eventi arrivati (tasti, clic, la X)", "pygame: the events that came in (keys, clicks, the X)"],
  [`clock.tick(60)`, "pygame: 60 giri al secondo; dà i millisecondi passati", "pygame: 60 times round a second; gives the milliseconds passed"],
  [`pygame.display.flip()`, "pygame: mostra quello che hai disegnato", "pygame: shows what you drew"],
  [`from rich import print`, "print con i colori: [red]…[/red]", "print with colours: [red]…[/red]"]
];

const UI = {
  it: {
    title: "Arcode",
    brand: "AR<span>CODE</span><i class=\"cur\" aria-hidden=\"true\"></i>",
    tabLessons: "Lezioni", tabFree: "Libero",
    py_loading: "Python 3 · caricamento…", py_ready: "Python 3 · pronto", py_fail: "Python 3 · non disponibile",
    kbd: (mac) => `${mac ? "⌘" : "Ctrl"} + Invio per eseguire`,
    run: "▶ Esegui", running: "In esecuzione…", reset: "Ripristina", copy: "Copia", copied: "Copiato ✓",
    stop: "■ Ferma", clear: "Pulisci", restart: "Riavvia",
    termTitle: "terminale", termHint: " · scrivi Python dopo >>>",
    loading: "Caricamento di Python…",
    ready: "Python è pronto. Scrivi nell'editor e premi Esegui, oppure scrivi codice qui sotto dopo >>> e premi Invio.\nDopo aver eseguito un programma, le sue variabili restano disponibili qui.",
    loadFail: "Non riesco a caricare l'interprete Python. Controlla la connessione e ricarica la pagina.",
    interrupted: "Esecuzione interrotta.",
    done: (s) => `── fine · ${s} s`,
    replReset: "La sessione è stata reimpostata: le variabili create prima non ci sono più.",
    restarted: "=== RIAVVIO: variabili azzerate ===",
    testing: "Verifico la soluzione con altri valori…",
    testingGame: "Ora gioco io al tuo gioco, senza schermo: premo i tasti e guardo cosa succede…",
    pass: (last, world) => last ? (world ? `✓ Livello superato! Era l'ultimo del mondo ${world}.` : "✓ Livello superato! Era l'ultimo del percorso.") : "✓ Livello superato!",
    notYet: "✗ Il programma funziona, ma non fa ancora quello che chiede l'esercizio. Rileggi la consegna o apri il suggerimento.",
    mismatch: "✗ Quasi! Il programma funziona, ma quello che stampa non è ancora uguale a quello richiesto.",
    expLabel: "Richiesto", gotLabel: "Stampato",
    lineOf: (n) => `(riga ${n} dell'output)`,
    nothing: "Il programma non ha stampato niente. Per far comparire qualcosa nel terminale serve print().",
    inComment: "La riga con print è dentro un commento (dopo il #), quindi Python la ignora: è quella in grigio. Scrivila su una riga nuova, senza # davanti.",
    caseHint: "Cambia solo qualche maiuscola o minuscola, ma per Python sono lettere diverse.",
    spaceHint: "La differenza è negli spazi: controlla quelli prima e dopo la virgola e alla fine.",
    specialHint: (c) => `Nel punto segnato c'è un carattere speciale che sembra normale ma non lo è (${c}). Di solito lo inserisce la tastiera da sola: cancellalo e riscrivilo.`,
    fewerLines: "Il programma ha stampato meno righe di quelle richieste.",
    moreLines: "Il programma ha stampato più righe di quelle richieste.",
    outputOkCode: "Quello che stampa è giusto, ma l'esercizio chiede di usare un'istruzione precisa: rileggi la consegna.",
    smartFixed: "Ho sostituito le virgolette tipografiche (“ ” ‘ ’) con quelle dritte (\" '): sono le uniche che Python accetta.",
    smartErr: "Queste sono virgolette tipografiche (“ ” ‘ ’), che alcune tastiere inseriscono da sole. Python accetta solo quelle dritte: \" e '.",
    invisibleErr: "Nella riga indicata c'è uno spazio speciale invisibile. Cancella gli spazi di quella riga e riscrivili.",
    testFail: (d) => `✗ Quasi! Con i dati dell'esercizio funziona, ma ho provato un altro caso: ${d}.`,
    testFailGame: (d) => `✗ Quasi! Il gioco parte, ma quando ci ho giocato io questo non è successo: ${d}.`,
    lessonOf: (i, n, d) => `Lezione ${i} di ${n} · ${d} completate`,
    lessonAria: (k, title, done) => `Lezione ${k}: ${title}${done ? ", completata" : ""}`,
    exercise: "Esercizio",
    statusDone: "✓ Completata",
    statusTodo: "Scrivi il codice nell'editor e premi Esegui: la correzione è automatica.",
    hint: "Suggerimento", hideHint: "Nascondi suggerimento", sol: "Mostra soluzione", hideSol: "Nascondi soluzione",
    solTitle: "Una soluzione possibile", useSol: "Copia nell'editor",
    prev: "← Indietro", next: "Avanti →", tryIt: "▶ Prova", exReset: "↺ Originale", exAria: "Esempio: puoi modificarlo e provarlo",
    resetProgress: "Azzera progressi",
    confirmReset: (n) => `Vuoi azzerare i progressi? Perderai ${n} lezioni completate e il codice scritto nelle lezioni. I programmi della modalità Libero restano.`,
    yesReset: "Sì, azzera", cancel: "Annulla",
    allDone: "Hai completato tutte le lezioni! Ora metti alla prova quello che sai nella modalità Libero.",
    goFree: "Vai a Libero →",
    freeEyebrow: "Modalità libera", freeTitle: "Il tuo spazio per sperimentare",
    freeText: "<p>Qui non ci sono esercizi: scrivi qualsiasi programma Python e guardalo girare. Puoi avere più programmi, e restano salvati in questo browser.</p>",
    myPrograms: "I tuoi programmi", newProgram: "+ Nuovo", rename: "Rinomina", del: "Elimina", save: "Salva",
    confirmDel: (n) => `Eliminare ${n}? Non si può annullare.`, yesDel: "Sì, elimina",
    examples: "Esempi da aprire", open: "Apri", cheat: "Promemoria",
    newName: (k) => `programma${k}.py`,
    fileLesson: "lezione.py", fileExample: "esempio.py",
    note: "Il codice Python viene tradotto in JavaScript ed eseguito qui nel browser, senza installare nulla. Le basi del linguaggio ci sono tutte; librerie esterne come numpy o pandas no.",
    theme_auto: "Tema: automatico", theme_light: "Tema: chiaro", theme_dark: "Tema: scuro",
    fontDown: "Testo del codice più piccolo", fontUp: "Testo del codice più grande", langLabel: "Lingua",
    editorAria: "Editor del codice Python", termAria: "Terminale", inputAria: "Risposta per il programma",
    replAria: "Comando Python", symAria: "Simboli rapidi",
    tabTerm: "Terminale", expand: "⤢ Schermo intero", expandAria: "Apri il terminale a tutta pagina", tutorialBtn: "▶ Tutorial",
    py_full: (v) => `Python ${v} · completo`, py_basic: "Python 3 · base",
    loadingFull: "Caricamento di Python… La prima volta scarica circa 10 MB, poi resta in memoria e parte più in fretta.",
    fallback: "Il Python completo non si può caricare qui, quindi uso la versione base, senza librerie esterne. La versione completa è su blfrlrnz.github.io/Coding_gym",
    readyFull: (v) => `Python ${v} è pronto e gira sul tuo dispositivo. Scrivi nell'editor e premi Esegui, oppure scrivi codice qui sotto dopo >>> e premi Invio.\nnumpy, pandas e matplotlib si scaricano da sole quando le importi; per altre librerie scrivi pip install nome.\nScrivi tutorial per una guida veloce al terminale.`,
    readyBasic: "Python è pronto. Scrivi nell'editor e premi Esegui, oppure scrivi codice qui sotto dopo >>> e premi Invio.\nDopo aver eseguito un programma, le sue variabili restano disponibili qui. Scrivi tutorial per una guida veloce al terminale.",
    readyFullRead: (v) => `Python ${v} è pronto e gira sul tuo dispositivo. In questo livello non si scrive codice: leggi, rispondi e poi potrai eseguirlo qui.\nQui sotto, dopo >>>, puoi anche provare un'istruzione alla volta. Scrivi tutorial per una guida veloce al terminale.`,
    readyBasicRead: "Python è pronto. In questo livello non si scrive codice: leggi, rispondi e poi potrai eseguirlo qui.\nQui sotto, dopo >>>, puoi anche provare un'istruzione alla volta. Scrivi tutorial per una guida veloce al terminale.",
    restarting: "Riavvio di Python…", restartedStop: "Python riavviato: le variabili sono state azzerate.",
    pipInstalling: (p) => `Installazione di ${p}…`, pipDone: (p) => `Installato: ${p}. Ora puoi importarlo.`,
    pipFail: "Non sono riuscito a installarlo. Funziona con le librerie scritte solo in Python o già preparate per il browser; controlla anche che il nome sia giusto.",
    pipBasic: "pip install funziona solo nella versione completa: blfrlrnz.github.io/Coding_gym",
    pipHint: (m) => `Questa libreria non è installata: nel terminale qui sotto scrivi pip install ${m}, poi esegui di nuovo.`,
    pipAgain: (p) => `Python è ripartito: reinstallo ${p}, che avevi installato con pip…`,
    termEyebrow: "Terminale", termHeading: "Python interattivo",
    termIntro: "<p>Scrivi un comando dopo <code>&gt;&gt;&gt;</code> e premi Invio: Python lo esegue subito. Se un comando finisce con i due punti, il terminale aspetta le righe successive; premi Invio su una riga vuota per eseguire.</p>",
    tutTitle: "Tutorial guidato", tutDesc: (n) => `${n} passi, circa 5 minuti: impari a usare il terminale scrivendo i tuoi primi comandi.`,
    tutStart: "▶ Avvia tutorial", tutRestart: "↻ Rifai il tutorial", tutDoneBadge: "✓ Completato",
    tutStep: (i, n) => `Passo ${i} di ${n}`, tutSkip: "Salta passo", tutExit: "Esci dal tutorial",
    tutIntro: "Tutorial del terminale. Scrivi i comandi dopo >>> e premi Invio. Puoi scrivere salta per passare oltre, o esci per uscire.",
    tutSkipped: "Passo saltato.", tutExited: "Tutorial chiuso. Scrivi tutorial per ricominciare.",
    tutFinished: "🎉 Tutorial completato! Ora sai usare il terminale. Prova le lezioni, oppure continua a scrivere qui quello che vuoi.",
    cmdTitle: "Comandi utili",
    cmds: [["↑  ↓", "richiama i comandi precedenti"], ["Ctrl + C", "ferma il programma"], ["Ctrl + L", "pulisce lo schermo"], ["tutorial", "avvia la guida"], ["pip install nome", "installa una libreria"], ["Riavvia", "azzera le variabili"]],
    libTitle: "Librerie",
    libFull: "<p>Stai usando la versione completa: <code>numpy</code>, <code>pandas</code> e <code>matplotlib</code> si scaricano da sole quando le importi. Per le altre scrivi <code>pip install nome</code> nel terminale.</p><p>Pygame Zero (<code>pgzrun</code>) e <code>pygame</code> sono già qui: un gioco scritto con l'una o con l'altra apre la sua finestra nell'app. Sul computer si installano con <code>pip install pgzero</code>, che porta con sé anche pygame.</p>",
    libBasic: `<p>Questa è la versione base: le librerie esterne non sono disponibili. Apri la versione completa su <a href="https://blfrlrnz.github.io/Coding_gym/" target="_blank" rel="noopener">blfrlrnz.github.io/Coding_gym</a>.</p>`,
    needsFull: `Questa lezione usa una libreria esterna e funziona solo nella versione completa: <a href="https://blfrlrnz.github.io/Coding_gym/" target="_blank" rel="noopener">blfrlrnz.github.io/Coding_gym</a>.`,
    noteFull: "Python vero (Pyodide) che gira sul tuo dispositivo, senza installare nulla. I progressi restano salvati in questo browser.",
    imgAlt: "Grafico creato dal programma",
    gameClose: "Chiudi il gioco", gameFocus: "Clicca sul gioco per usare i tasti",
    sCloseCheck: "Chiudi e verifica", sCheckShort: "Verifica", gameCloseCheck: "Chiudi il gioco: poi la verifica ci gioca da sola",
    gameAria: (n) => `Schermo del gioco «${n}»: clicca qui per usare i tasti`, stageAria: (n) => `Gioco «${n}»`,
    sPause: "Pausa", sResume: "Riprendi", sRestart: "Ricomincia", sFull: "Schermo intero", sWindow: "Riduci", sClose: "Chiudi",
    sPaused: "In pausa", sError: "Errore", sErrLine: (n) => `Errore alla riga ${n}`, sGoLine: (n) => `Vai alla riga ${n}`,
    gameRestart: "↻ Si ricomincia da capo",
    padToggle: "Comandi", padToggleAria: "Mostra o nascondi i comandi sullo schermo", padArrows: "Frecce",
    padSpace: "Spazio", padEnter: "Invio", padDel: "Canc", padType: "Scrivi qui", padSend: "Invia",
    projEyebrow: "Il tuo progetto", projTitle: "Cosa vuoi costruire?",
    wlEyebrow: "Mondo 1 · Python", wlTitle: "Benvenuto nel mondo Python!",
    wlLead: "Qui non impari soltanto a programmare: lungo il percorso <b>costruisci davvero qualcosa</b>. Un progetto tutto tuo, che cresce cartella dopo cartella con quello che hai appena imparato. Alla fine non avrai solo superato dei livelli: avrai scritto un programma vero, che funziona anche sul tuo computer.",
    wlSay: "Ti accompagniamo noi, una cartella alla volta!",
    wlSteps: [["Impari", "Lezioni brevi, esempi da provare e Python vero. Ogni idea nuova la usi subito, con gli aiuti quando servono."],
      ["Costruisci", "In ogni cartella il tuo progetto cresce di un pezzo, dalla copertina fino al programma completo."],
      ["Cresci", "Ogni livello superato vale byte, e con i byte sali di grado, fino all'ultimo."]],
    wlLadder: (a, b) => `Da ${a} a ${b}`,
    wlLadderSub: (n) => `${n} gradi: il primo arriva a metà della prima cartella, gli altri ogni volta che sconfiggi il boss di una cartella.`,
    wlHere: "si parte da qui", wlTop: "il traguardo",
    wlFoot: "Prima di cominciare, scegli cosa costruire: ti accompagnerà per tutto il percorso.",
    wlGo: "Scegli il tuo progetto →", pjBack: "← Indietro",
    projSub: "Lungo tutto il percorso costruisci un progetto tuo: ogni cartella gli aggiunge un pezzo, con quello che hai appena imparato, finché non è completo. Puoi cambiarlo quando vuoi.",
    projLearn: "Cosa impari", projTerm: "Solo terminale", projWin: "Terminale, poi finestra", projReady: "▶ Disponibile", projYours: "★ Il tuo progetto",
    projStart: (n) => `Inizia con ${n}`, projKeep: (n) => `Continua con ${n}`, projSwitch: (n) => `Passa a ${n}`,
    projSoonMsg: (n, g) => `${n} è in costruzione e arriverà presto. Intanto puoi iniziare con ${g}: quando ${n} sarà pronto potrai passarci, e le parti dei livelli che avrai già superato arriveranno pronte.`,
    projPickMsg: (n) => `${n}: lo costruirai pezzo per pezzo nei livelli Costruisci di ogni cartella.`,
    projSwitchMsg: (n, o) => `Passi a ${n}, e ${o} resta salvato. Nei prossimi livelli Costruisci ${n} riparte dalla parte giusta, con le parti precedenti già pronte.`,
    projApps: "Più avanti potrai scegliere anche un programma utile, non solo un gioco.",
    projLabel: "Progetto", projChange: "Cambia", projAria: (n) => `Progetto: ${n}. Tocca per cambiarlo`,
    projHint: "Tocca un gioco per vedere come lo costruirai, cartella per cartella.",
    projPath: (n) => `${n}, parte per parte`, projPartSoon: "presto", projRule4Term: "Funzioni (sempre nel terminale)",
    projPathSub: "Una o due parti per cartella: ognuna riparte dal tuo codice e aggiunge una cosa sola, con quello che la cartella ha appena spiegato.",
    gameBasic: "I giochi con Pygame Zero e con pygame funzionano solo nella versione completa: blfrlrnz.github.io/Coding_gym",
    gameNoGo: "La finestra del gioco non si è aperta: scrivi pgzrun.go() nell'ultima riga del programma.",
    gameNoImport: "Per aprire la finestra del gioco scrivi import pgzrun nella prima riga e pgzrun.go() nell'ultima.",
    gameNoLoop: "La finestra si è aperta e richiusa subito: con pygame serve il ciclo del gioco, un while con dentro pygame.event.get(), il disegno e pygame.display.flip().",
    gameStuck: "Il gioco non rispondeva più: forse dentro update() o draw() c'è un ciclo che non finisce. Ogni chiamata deve finire in fretta: a ripetere update() 60 volte al secondo ci pensa già Pygame Zero.",
    gameColor: "Colore non valido: usa un nome inglese come \"red\" o \"blue\", un codice come \"#ff8800\" oppure tre numeri da 0 a 255, come (255, 136, 0).",
    gameInput: "In un gioco input() non può aspettare la risposta: per leggere i tasti usa on_key_down(key).",
    gameRect: "screen.draw.rect() e filled_rect() vogliono un Rect: per esempio Rect((x, y), (larghezza, altezza)).",
    gameHook: "Le funzioni del gioco hanno parametri dai nomi fissi: update(dt), on_key_down(key), on_mouse_down(pos, button)… Usa quei nomi, oppure nessun parametro.",
    gamePos: "Una posizione si scrive come coppia di numeri tra parentesi: (x, y).",
    gameSize: "WIDTH e HEIGHT sono la larghezza e l'altezza della finestra: due numeri da 1 a 2000.",
    gameMissing: "Immagini, suoni e Actor in Arcode non ci sono ancora: disegna con screen.draw (rect, circle, line, text).",
    gameClock: "All'orologio va dato il nome della funzione, senza parentesi: clock.schedule_interval(conta, 1). Con le parentesi la chiami subito, e all'orologio arriva solo il suo risultato.",
    gameKeyboard: "keyboard conosce i tasti con il loro nome inglese: keyboard.left, keyboard.right, keyboard.space, keyboard.a..."
  },
  en: {
    title: "Arcode",
    brand: "AR<span>CODE</span><i class=\"cur\" aria-hidden=\"true\"></i>",
    tabLessons: "Lessons", tabFree: "Playground",
    py_loading: "Python 3 · loading…", py_ready: "Python 3 · ready", py_fail: "Python 3 · unavailable",
    kbd: (mac) => `${mac ? "⌘" : "Ctrl"} + Enter to run`,
    run: "▶ Run", running: "Running…", reset: "Reset", copy: "Copy", copied: "Copied ✓",
    stop: "■ Stop", clear: "Clear", restart: "Restart",
    termTitle: "terminal", termHint: " · type Python after >>>",
    loading: "Loading Python…",
    ready: "Python is ready. Write in the editor and press Run, or type code below after >>> and press Enter.\nAfter you run a program, its variables stay available here.",
    loadFail: "I can't load the Python interpreter. Check your connection and reload the page.",
    interrupted: "Run stopped.",
    done: (s) => `── done · ${s} s`,
    replReset: "The session was reset: variables created earlier are gone.",
    restarted: "=== RESTART: variables cleared ===",
    testing: "Checking your solution with other values…",
    testingGame: "Now I play your game myself, without a screen: I press the keys and watch what happens…",
    pass: (last, world) => last ? (world ? `✓ Level passed! It was the last one in the ${world} world.` : "✓ Level passed! It was the last one on the path.") : "✓ Level passed!",
    notYet: "✗ The program runs, but it doesn't do what the exercise asks yet. Reread the task or open the hint.",
    mismatch: "✗ Almost! The program runs, but what it prints doesn't match what's required yet.",
    expLabel: "Required", gotLabel: "Printed",
    lineOf: (n) => `(line ${n} of the output)`,
    nothing: "The program didn't print anything. To show something in the terminal you need print().",
    inComment: "The line with print is inside a comment (after the #), so Python ignores it: it's the grey one. Write it on a new line, without # in front.",
    caseHint: "Only some uppercase or lowercase letters differ, but to Python they are different letters.",
    spaceHint: "The difference is in the spaces: check the ones around the comma and at the end.",
    specialHint: (c) => `At the marked spot there's a special character that looks normal but isn't (${c}). The keyboard usually adds it by itself: delete it and type it again.`,
    fewerLines: "The program printed fewer lines than required.",
    moreLines: "The program printed more lines than required.",
    outputOkCode: "What it prints is right, but the exercise asks you to use a specific instruction: reread the task.",
    smartFixed: "I replaced the curly quotes (“ ” ‘ ’) with straight ones (\" '): they are the only ones Python accepts.",
    smartErr: "These are curly quotes (“ ” ‘ ’), which some keyboards insert by themselves. Python only accepts straight ones: \" and '.",
    invisibleErr: "There's an invisible special space in that line. Delete the spaces on that line and type them again.",
    testFail: (d) => `✗ Almost! It works with the exercise's data, but I tried another case: ${d}.`,
    testFailGame: (d) => `✗ Almost! The game starts, but when I played it this didn't happen: ${d}.`,
    lessonOf: (i, n, d) => `Lesson ${i} of ${n} · ${d} completed`,
    lessonAria: (k, title, done) => `Lesson ${k}: ${title}${done ? ", completed" : ""}`,
    exercise: "Exercise",
    statusDone: "✓ Completed",
    statusTodo: "Write your code in the editor and press Run: it's checked automatically.",
    hint: "Hint", hideHint: "Hide hint", sol: "Show solution", hideSol: "Hide solution",
    solTitle: "One possible solution", useSol: "Copy to editor",
    prev: "← Back", next: "Next →", tryIt: "▶ Try it", exReset: "↺ Original", exAria: "Example: you can edit it and try it",
    resetProgress: "Reset progress",
    confirmReset: (n) => `Reset your progress? You'll lose ${n} completed lessons and the code written in lessons. Playground programs are kept.`,
    yesReset: "Yes, reset", cancel: "Cancel",
    allDone: "You completed every lesson! Now put what you know to the test in the Playground.",
    goFree: "Go to Playground →",
    freeEyebrow: "Playground", freeTitle: "Your space to experiment",
    freeText: "<p>No exercises here: write any Python program and watch it run. You can keep several programs, and they stay saved in this browser.</p>",
    myPrograms: "Your programs", newProgram: "+ New", rename: "Rename", del: "Delete", save: "Save",
    confirmDel: (n) => `Delete ${n}? This can't be undone.`, yesDel: "Yes, delete",
    examples: "Examples to open", open: "Open", cheat: "Cheat sheet",
    newName: (k) => `program${k}.py`,
    fileLesson: "lesson.py", fileExample: "example.py",
    note: "Your Python code is translated to JavaScript and runs right here in the browser, with nothing to install. All the language basics are there; external libraries like numpy or pandas are not.",
    theme_auto: "Theme: automatic", theme_light: "Theme: light", theme_dark: "Theme: dark",
    fontDown: "Smaller code text", fontUp: "Bigger code text", langLabel: "Language",
    editorAria: "Python code editor", termAria: "Terminal", inputAria: "Answer for the program",
    replAria: "Python command", symAria: "Quick symbols",
    tabTerm: "Terminal", expand: "⤢ Full screen", expandAria: "Open the terminal full page", tutorialBtn: "▶ Tutorial",
    py_full: (v) => `Python ${v} · full`, py_basic: "Python 3 · basic",
    loadingFull: "Loading Python… The first time it downloads about 10 MB, then it stays cached and starts faster.",
    fallback: "Full Python can't load here, so I'm using the basic version, without external libraries. The full version is at blfrlrnz.github.io/Coding_gym",
    readyFull: (v) => `Python ${v} is ready and runs on your device. Write in the editor and press Run, or type code below after >>> and press Enter.\nnumpy, pandas and matplotlib download by themselves when you import them; for other libraries type pip install name.\nType tutorial for a quick tour of the terminal.`,
    readyBasic: "Python is ready. Write in the editor and press Run, or type code below after >>> and press Enter.\nAfter you run a program, its variables stay available here. Type tutorial for a quick tour of the terminal.",
    readyFullRead: (v) => `Python ${v} is ready and runs on your device. In this level you don't write code: read, answer and then you can run it here.\nDown here, after >>>, you can also try one instruction at a time. Type tutorial for a quick tour of the terminal.`,
    readyBasicRead: "Python is ready. In this level you don't write code: read, answer and then you can run it here.\nDown here, after >>>, you can also try one instruction at a time. Type tutorial for a quick tour of the terminal.",
    restarting: "Restarting Python…", restartedStop: "Python restarted: variables were cleared.",
    pipInstalling: (p) => `Installing ${p}…`, pipDone: (p) => `Installed: ${p}. You can import it now.`,
    pipFail: "I couldn't install it. It works with libraries written only in Python or already built for the browser; also check that the name is right.",
    pipBasic: "pip install only works in the full version: blfrlrnz.github.io/Coding_gym",
    pipHint: (m) => `This library isn't installed: in the terminal below type pip install ${m}, then run again.`,
    pipAgain: (p) => `Python restarted: installing ${p} again, which you had installed with pip…`,
    termEyebrow: "Terminal", termHeading: "Interactive Python",
    termIntro: "<p>Type a command after <code>&gt;&gt;&gt;</code> and press Enter: Python runs it right away. If a command ends with a colon, the terminal waits for the next lines; press Enter on an empty line to run it.</p>",
    tutTitle: "Guided tutorial", tutDesc: (n) => `${n} steps, about 5 minutes: learn the terminal by typing your first commands.`,
    tutStart: "▶ Start tutorial", tutRestart: "↻ Redo the tutorial", tutDoneBadge: "✓ Completed",
    tutStep: (i, n) => `Step ${i} of ${n}`, tutSkip: "Skip step", tutExit: "Leave tutorial",
    tutIntro: "Terminal tutorial. Type commands after >>> and press Enter. You can type skip to move on, or exit to leave.",
    tutSkipped: "Step skipped.", tutExited: "Tutorial closed. Type tutorial to start again.",
    tutFinished: "🎉 Tutorial complete! Now you know how to use the terminal. Try the lessons, or keep typing whatever you like here.",
    cmdTitle: "Useful commands",
    cmds: [["↑  ↓", "bring back earlier commands"], ["Ctrl + C", "stops the program"], ["Ctrl + L", "clears the screen"], ["tutorial", "starts the tour"], ["pip install name", "installs a library"], ["Restart", "clears the variables"]],
    libTitle: "Libraries",
    libFull: "<p>You're on the full version: <code>numpy</code>, <code>pandas</code> and <code>matplotlib</code> download by themselves when you import them. For others type <code>pip install name</code> in the terminal.</p><p>Pygame Zero (<code>pgzrun</code>) and <code>pygame</code> are already here: a game written with either opens its window in the app. On a computer they're installed with <code>pip install pgzero</code>, which brings pygame along too.</p>",
    libBasic: `<p>This is the basic version: external libraries aren't available. Open the full version at <a href="https://blfrlrnz.github.io/Coding_gym/" target="_blank" rel="noopener">blfrlrnz.github.io/Coding_gym</a>.</p>`,
    needsFull: `This lesson uses an external library and only works in the full version: <a href="https://blfrlrnz.github.io/Coding_gym/" target="_blank" rel="noopener">blfrlrnz.github.io/Coding_gym</a>.`,
    noteFull: "Real Python (Pyodide) running on your device, with nothing to install. Your progress stays saved in this browser.",
    imgAlt: "Chart created by the program",
    gameClose: "Close the game", gameFocus: "Click the game to use the keys",
    sCloseCheck: "Close and check", sCheckShort: "Check", gameCloseCheck: "Close the game: then the check plays it by itself",
    gameAria: (n) => `Game screen "${n}": click here to use the keys`, stageAria: (n) => `Game "${n}"`,
    sPause: "Pause", sResume: "Resume", sRestart: "Restart", sFull: "Full screen", sWindow: "Exit full screen", sClose: "Close",
    sPaused: "Paused", sError: "Error", sErrLine: (n) => `Error on line ${n}`, sGoLine: (n) => `Go to line ${n}`,
    gameRestart: "↻ Starting over",
    padToggle: "Controls", padToggleAria: "Show or hide the on-screen controls", padArrows: "Arrows",
    padSpace: "Space", padEnter: "Enter", padDel: "Del", padType: "Type here", padSend: "Send",
    projEyebrow: "Your project", projTitle: "What do you want to build?",
    wlEyebrow: "World 1 · Python", wlTitle: "Welcome to the Python world!",
    wlLead: "Here you don't just learn to code: along the way you <b>actually build something</b>. A project of your own that grows folder after folder, with what you've just learned. In the end you won't just have passed levels: you'll have written a real program, one that runs on your own computer too.",
    wlSay: "We'll be with you, one folder at a time!",
    wlSteps: [["Learn", "Short lessons, examples to try and real Python. Every new idea goes straight into use, with help when you need it."],
      ["Build", "In every folder your project grows by one piece, from the cover all the way to the finished program."],
      ["Grow", "Every level you pass is worth bytes, and bytes raise your rank, all the way to the top."]],
    wlLadder: (a, b) => `From ${a} to ${b}`,
    wlLadderSub: (n) => `${n} ranks: the first comes halfway through the first folder, the others each time you beat a folder's boss.`,
    wlHere: "you start here", wlTop: "the finish line",
    wlFoot: "Before you start, choose what to build: it will stay with you along the whole path.",
    wlGo: "Choose your project →", pjBack: "← Back",
    projSub: "All along the path you build a project of your own: every folder adds a piece to it, with what you have just learnt, until it's complete. You can change it whenever you like.",
    projLearn: "What you learn", projTerm: "Terminal only", projWin: "Terminal, then window", projReady: "▶ Available", projYours: "★ Your project",
    projStart: (n) => `Start with ${n}`, projKeep: (n) => `Carry on with ${n}`, projSwitch: (n) => `Switch to ${n}`,
    projSoonMsg: (n, g) => `${n} is being built and is coming soon. Meanwhile you can start with ${g}: when ${n} is ready you can switch to it, and the parts of the levels you have already passed will come ready-made.`,
    projPickMsg: (n) => `${n}: you'll build it piece by piece in the Build levels of every folder.`,
    projSwitchMsg: (n, o) => `You switch to ${n}, and ${o} stays saved. In the next Build levels ${n} starts from the right part, with the earlier parts ready-made.`,
    projApps: "Later on you'll also be able to choose a useful program, not just a game.",
    projLabel: "Project", projChange: "Change", projAria: (n) => `Project: ${n}. Tap to change it`,
    projHint: "Tap a game to see how you'll build it, folder by folder.",
    projPath: (n) => `${n}, part by part`, projPartSoon: "soon", projRule4Term: "Functions (still in the terminal)",
    projPathSub: "One or two parts per folder: each starts from your code and adds a single thing, with what the folder has just explained.",
    gameBasic: "Games with Pygame Zero and with pygame only work in the full version: blfrlrnz.github.io/Coding_gym",
    gameNoGo: "The game window didn't open: write pgzrun.go() on the last line of the program.",
    gameNoImport: "To open the game window, write import pgzrun on the first line and pgzrun.go() on the last.",
    gameNoLoop: "The window opened and closed straight away: with pygame the game needs its loop, a while with pygame.event.get(), the drawing and pygame.display.flip() inside.",
    gameStuck: "The game stopped responding: maybe update() or draw() has a loop that never ends. Each call must finish quickly: Pygame Zero already repeats update() 60 times a second.",
    gameColor: "Invalid colour: use an English name like \"red\" or \"blue\", a code like \"#ff8800\" or three numbers from 0 to 255, like (255, 136, 0).",
    gameInput: "In a game input() can't wait for an answer: to read the keys use on_key_down(key).",
    gameRect: "screen.draw.rect() and filled_rect() want a Rect: for example Rect((x, y), (width, height)).",
    gameHook: "The game's functions have parameters with fixed names: update(dt), on_key_down(key), on_mouse_down(pos, button)… Use those names, or no parameters.",
    gamePos: "A position is written as a pair of numbers in brackets: (x, y).",
    gameSize: "WIDTH and HEIGHT are the window's width and height: two numbers from 1 to 2000.",
    gameMissing: "Images, sounds and Actor aren't in Arcode yet: draw with screen.draw (rect, circle, line, text).",
    gameClock: "The clock must be given the function's name, without brackets: clock.schedule_interval(count, 1). With brackets you call it straight away, and the clock only gets its result.",
    gameKeyboard: "keyboard knows the keys by their English name: keyboard.left, keyboard.right, keyboard.space, keyboard.a..."
  }
};

const ERR_HINTS = {
  it: {
    NameError: "Python non conosce questo nome. Controlla di averlo scritto uguale a quando l'hai creato, o che il testo sia tra virgolette.",
    SyntaxError: "C'è un errore di scrittura. Controlla che parentesi e virgolette siano chiuse, e che le righe con if, for, while e def finiscano con i due punti.",
    IndentationError: "Il rientro non torna. Dopo i due punti, le righe del blocco vanno spostate di 4 spazi, tutte allo stesso modo.",
    TypeError: "Stai mescolando tipi diversi, per esempio testo e numeri. Usa str() per trasformare in testo o int() per trasformare in numero.",
    ValueError: "Il valore non va bene per questa operazione: per esempio int() su un testo che non è un numero.",
    ZeroDivisionError: "Non si può dividere per zero.",
    IndexError: "Stai chiedendo una posizione che non esiste nella lista. Ricorda che si conta da 0.",
    KeyError: "Questa chiave non c'è nel dizionario. Controlla come l'hai scritta.",
    AttributeError: "Questo tipo di valore non ha il metodo che stai usando. Controlla il nome dopo il punto.",
    TimeoutError: "Il programma girava da troppo tempo. Forse c'è un ciclo infinito: controlla che la condizione del while prima o poi diventi falsa.",
    RecursionError: "Una funzione continua a chiamare se stessa senza mai fermarsi.",
    UnboundLocalError: "Dentro una funzione stai usando una variabile prima di averle dato un valore. Se è una variabile di fuori che la funzione deve cambiare, scrivi global e il suo nome nella prima riga della funzione.",
    ImportError: "Questo modulo non è disponibile qui.",
    ModuleNotFoundError: "Questo modulo qui non c'è: controlla come l'hai scritto."
  },
  en: {
    NameError: "Python doesn't know this name. Check that it's spelled exactly as when you created it, or that text is inside quotes.",
    SyntaxError: "Something is written wrong. Check that parentheses and quotes are closed, and that lines with if, for, while and def end with a colon.",
    IndentationError: "The indentation is off. After a colon, the lines of the block must be indented by 4 spaces, all the same way.",
    TypeError: "You're mixing different types, for example text and numbers. Use str() to turn something into text, or int() to turn it into a number.",
    ValueError: "This value doesn't work for this operation, for example int() on text that isn't a number.",
    ZeroDivisionError: "You can't divide by zero.",
    IndexError: "You're asking for a position that doesn't exist in the list. Remember that counting starts at 0.",
    KeyError: "This key isn't in the dictionary. Check how you spelled it.",
    AttributeError: "This kind of value doesn't have the method you're using. Check the name after the dot.",
    TimeoutError: "The program ran for too long. Maybe there's an infinite loop: check that the while condition eventually becomes false.",
    RecursionError: "A function keeps calling itself and never stops.",
    UnboundLocalError: "Inside a function you're using a variable before giving it a value. If it's a variable outside that the function must change, write global and its name on the function's first line.",
    ImportError: "This module isn't available here.",
    ModuleNotFoundError: "This module isn't here: check how you spelled it."
  }
};

/* Exact output each exercise expects, used to show where the learner's output differs */
/* Keyboards (iPhone, iPad, Mac) can turn " and ' into curly quotes and insert invisible spaces */
const TYPED_FIX = /[“”„‟‘’‚‛  -‍  ⁠　﻿]/;
const ODD_SPACE = /[  -   　]/;
const ZERO_WIDTH = /[​-‍⁠﻿]/;
const SMART_D = "“”„‟", SMART_S = "‘’‚‛";
function cleanTyped(s) {
  return String(s).replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'")
    .replace(/[  -   　]/g, " ").replace(/[​-‍⁠﻿]/g, "");
}
/* Fixes curly quotes and odd spaces in code, leaving the text inside normal strings and comments untouched */
function fixSmartQuotes(src) {
  let out = "", i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === "#") { let e = src.indexOf("\n", i); if (e < 0) e = n; out += src.slice(i, e); i = e; continue; }
    let q = null, smart = false;
    if (c === '"' || c === "'") q = c;
    else if (SMART_D.includes(c)) { q = '"'; smart = true; }
    else if (SMART_S.includes(c)) { q = "'"; smart = true; }
    if (q) {
      if (!smart && src.startsWith(q + q + q, i)) {
        const j = src.indexOf(q + q + q, i + 3), e = j < 0 ? n : j + 3;
        out += src.slice(i, e); i = e; continue;
      }
      const same = q === '"' ? SMART_D : SMART_S;
      out += q; i++;
      let closed = false, lastSmart = -1;
      while (i < n) {
        const d = src[i];
        if (d === "\\" && i + 1 < n && src[i + 1] !== "\n") { out += d + src[i + 1]; i += 2; continue; }
        if (d === "\n") break;
        if (d === q || (smart && same.includes(d))) { out += q; i++; closed = true; break; }
        if (same.includes(d)) lastSmart = out.length;
        out += d; i++;
      }
      if (!closed && lastSmart >= 0) out = out.slice(0, lastSmart) + q + out.slice(lastSmart + 1);
      continue;
    }
    if (ODD_SPACE.test(c)) out += " ";
    else if (!ZERO_WIDTH.test(c)) out += c;
    i++;
  }
  return out;
}
/* Compares required and printed output; returns what to show in the terminal */
function describeMismatch(exp, got, src) {
  const r = { kind: "", line: 0, a: "", b: "", col: 0, hints: [] };
  if (!got) {
    r.kind = "nothing";
    if (/#[^\n]*\bprint\s*\(/.test(src)) r.hints.push("inComment");
    return r;
  }
  const el = exp.split("\n"), gl = got.split("\n");
  let k = 0;
  while (k < el.length && k < gl.length && el[k] === gl[k]) k++;
  if (k === el.length && k < gl.length) { r.kind = "moreLines"; r.line = k + 1; r.b = gl[k]; return r; }
  if (k === gl.length && k < el.length) { r.kind = "fewerLines"; r.line = k + 1; r.a = el[k]; return r; }
  const a = el[k], b = gl[k];
  let col = 0;
  while (col < a.length && col < b.length && a[col] === b[col]) col++;
  Object.assign(r, { kind: "diff", line: k + 1, a, b, col, multi: el.length > 1 || gl.length > 1 });
  const ch = b[col];
  if (ch && (TYPED_FIX.test(ch) || "«»–—…′″".includes(ch))) r.special = "U+" + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0");
  else if (a.toLowerCase() === b.toLowerCase()) r.hints.push("caseHint");
  else if (a.replace(/\s/g, "") === b.replace(/\s/g, "")) r.hints.push("spaceHint");
  return r;
}

/* Python syntax highlighting */
const PY_KW = new Set("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const PY_CONST = new Set(["True", "False", "None", "self"]);
const PY_BI = new Set("print input len range int str float list dict set tuple bool type abs min max sum sorted reversed enumerate zip round isinstance map filter any all chr ord help super object open repr".split(" "));
function escHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function highlight(src) {
  const re = /(#[^\n]*)|((?:\b[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|(?![\s\S]))|'''[\s\S]*?(?:'''|(?![\s\S]))|"(?:\\.|[^"\\\n])*(?:"|(?=\n)|(?![\s\S]))|'(?:\\.|[^'\\\n])*(?:'|(?=\n)|(?![\s\S]))))|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)/g;
  let out = "", last = 0, prev = "", m;
  while ((m = re.exec(src))) {
    out += escHtml(src.slice(last, m.index));
    const s = escHtml(m[0]);
    if (m[1]) out += `<span class="t-c">${s}</span>`;
    else if (m[2]) out += sqlInPy(m[0]) || `<span class="t-s">${s}</span>`;
    else if (m[3]) out += `<span class="t-n">${s}</span>`;
    else {
      const w = m[4];
      if (/^_{3,}$/.test(w)) out += `<span class="t-blank">${s}</span>`;
      else if (prev === "def" || prev === "class") out += `<span class="t-f">${s}</span>`;
      else if (PY_KW.has(w)) out += `<span class="t-k">${s}</span>`;
      else if (PY_CONST.has(w)) out += `<span class="t-v">${s}</span>`;
      else if (PY_BI.has(w)) out += `<span class="t-b">${s}</span>`;
      else out += s;
    }
    prev = m[4] || "";
    last = re.lastIndex;
  }
  return out + escHtml(src.slice(last));
}
function norm(s) {
  return String(s).replace(/\r/g, "").replace(/\x1b\[[0-9;]*m/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").trim();
}
/* Builds the code that silently replays earlier terminal input before the new code runs */
const SENT = "__PALESTRA_MARK__";
function seedBlock(seed) {
  return `try:\n    import random as __pp_rnd\n    __pp_rnd.seed(${seed})\n    del __pp_rnd\nexcept Exception:\n    pass\n`;
}
function buildPrefix(seed, entries) {
  return seedBlock(seed) + entries.map((e) => e.code.replace(/\s+$/, "") + "\n").join("") + `print("${SENT}", end="")\n`;
}
function wrapExpr(src) {
  return `__pp_v = (\n${src}\n)\nif __pp_v is not None:\n    print(repr(__pp_v))\n`;
}
function lineCount(s) { return (s.match(/\n/g) || []).length; }
function bracketDepth(src) {
  const triples = ((src.match(/"""/g) || []).length % 2) + ((src.match(/'''/g) || []).length % 2);
  const clean = src.replace(/("""|''')[\s\S]*?\1|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*/g, "");
  let d = 0;
  for (const ch of clean) { if ("([{".includes(ch)) d++; else if (")]}".includes(ch)) d--; }
  return d + triples;
}

/* ================= Game: worlds, mascots, ranks (no DOM access) ================= */


/* A world's first opening can have a short scene told by its mascot, seen once (app.js plays it) */
const SCENES = { sql: { mascot: "nocciola" } };
/* Arcode worlds: one programming language each, from the easiest to the hardest */
const LANGS = [
  { id: "python", badge: "PY", color: "#3a6fc4", diff: 1, ready: true, mascot: "pip",
    it: { name: "Python", tag: "Leggibile e potente: il primo linguaggio ideale." }, en: { name: "Python", tag: "Readable and powerful: the ideal first language." } },
  { id: "sql", badge: "SQL", color: "#2f8f8f", diff: 2, ready: true, mascot: "nocciola", opens: "build5",
    it: { name: "SQL", tag: "La memoria dei programmi: tabelle, domande ai dati, e Python che le usa." }, en: { name: "SQL", tag: "The memory of programs: tables, questions to the data, and Python using them." } },
  { id: "web", badge: "</>", color: "#e3613c", diff: 1,
    it: { name: "HTML e CSS", tag: "Struttura e stile delle pagine web. Vedi subito quello che costruisci." }, en: { name: "HTML and CSS", tag: "Structure and style of web pages. You see what you build right away." } },
  { id: "js", badge: "JS", color: "#c9a10e", diff: 2,
    it: { name: "JavaScript", tag: "Il linguaggio del browser: rende vive le pagine." }, en: { name: "JavaScript", tag: "The language of the browser: it brings pages to life." } },
  { id: "ts", badge: "TS", color: "#4d6fd8", diff: 3,
    it: { name: "TypeScript", tag: "JavaScript con i tipi: meno errori nei progetti grandi." }, en: { name: "TypeScript", tag: "JavaScript with types: fewer bugs in big projects." } },
  { id: "go", badge: "GO", color: "#1f9fc2", diff: 3,
    it: { name: "Go", tag: "Semplice e veloce, nato per i server." }, en: { name: "Go", tag: "Simple and fast, born for servers." } },
  { id: "java", badge: "JAVA", color: "#b8513a", diff: 3,
    it: { name: "Java", tag: "Classi ovunque: app Android, aziende, università." }, en: { name: "Java", tag: "Classes everywhere: Android apps, companies, universities." } },
  { id: "c", badge: "C", color: "#5f7396", diff: 4,
    it: { name: "C", tag: "Vicino alla macchina: memoria, puntatori, velocità." }, en: { name: "C", tag: "Close to the machine: memory, pointers, speed." } },
  { id: "cpp", badge: "C++", color: "#7a6ee0", diff: 5,
    it: { name: "C++", tag: "La potenza del C con le classi: videogiochi e motori grafici." }, en: { name: "C++", tag: "The power of C with classes: games and graphics engines." } },
  { id: "rust", badge: "RS", color: "#9a5a2e", diff: 5,
    it: { name: "Rust", tag: "Sicuro e velocissimo, ma severo: il compilatore non perdona." }, en: { name: "Rust", tag: "Safe and blazing fast, but strict: the compiler doesn't forgive." } }
];
const DIFF = { it: ["", "facile", "accessibile", "media", "impegnativa", "difficile"], en: ["", "easy", "approachable", "medium", "challenging", "hard"] };
/* difficulty of a project, from 1 to 3 */
const PDIFF = { it: ["", "facile", "media", "difficile"], en: ["", "easy", "medium", "hard"] };
const fileName = (id, lang) => FILES[id][lang === "en" ? 1 : 0];
const dirName = (w, lang) => w.dir[lang] || w.dir.it;
const LESSON_BY_ID = {};
for (const l of LESSONS) LESSON_BY_ID[l.id] = l;
/* Every world has its folders and its levels. WORLDS and LEVELS are those of the world being played: useWorld fills
   them again (the same arrays, so whoever holds them sees the change) */
const COURSE = { python: PY_WORLDS, sql: SQL_WORLDS };
const levelsOfWorld = (ws) => ws.flatMap((w, wi) => w.levels.map((id, n) => ({ id, w: wi, n, boss: !!LESSON_BY_ID[id].boss })));
const PY_LEVELS = levelsOfWorld(PY_WORLDS);
const SQL_LEVELS = levelsOfWorld(SQL_WORLDS);
const ALL_LEVELS = PY_LEVELS.concat(SQL_LEVELS);
const WORLDS = [];
const LEVELS = [];
let WORLD_NOW = "python";
function useWorld(id) {
  const now = COURSE[id] ? id : "python";
  WORLDS.length = 0; WORLDS.push(...COURSE[now]);
  LEVELS.length = 0; LEVELS.push(...(now === "sql" ? SQL_LEVELS : PY_LEVELS));
  WORLD_NOW = now;
  return now;
}
useWorld("python");
const worldOf = (id) => (SQL_LEVELS.some((l) => l.id === id) ? "sql" : "python");
/* A world opens when its "opens" level has stars (SQL: Python's part 7), or when it already has stars of its own */
/* UNLOCK comes from the Lab's special commands (sblocca mondi, sblocca livelli), kept in the account: every world
   that's ready opens, every level can be opened, and the stars stay the real ones */
const UNLOCK = { worlds: false, levels: false };
function worldOpen(id, stars) {
  const L = LANGS.find((x) => x.id === id);
  if (!L || !L.ready) return false;
  if (!L.opens || stars[L.opens] || UNLOCK.worlds) return true;
  return (COURSE[id] ? levelsOfWorld(COURSE[id]) : []).some((l) => stars[l.id]);
}
/* The project being built decides what's in the build levels: that project's lessons go in the slots (same ids, so
   the path, the stars and the unlocking don't move; titles, tasks, checks and file names change). A project
   without its own lesson for a slot keeps "Indovina il numero"'s. Gives back the project now in the slots. */
for (const id of SLOT_LEVELS) LESSON_BY_ID[id].project = "guess";
let PROJECT_NOW = "guess";
function useProject(id) {
  const now = PROJECT_BUILDS[id] ? id : "guess";
  for (const slot of SLOT_LEVELS) {
    const l = PROJECT_BUILDS[now][slot] || PROJECT_BUILDS.guess[slot];
    l.project = PROJECT_BUILDS[now][slot] ? now : "guess";
    LESSON_BY_ID[slot] = l;
    const at = LESSONS.findIndex((x) => x.id === slot);
    if (at >= 0) LESSONS[at] = l;
  }
  nameFiles(LESSON_BY_ID);
  PROJECT_NOW = now;
  return now;
}
/* Where a level's draft and passed code are kept: per project for the build levels, since each project has its own */
const codeKey = (id, lang) => lang + ":" + (LESSON_BY_ID[id] && LESSON_BY_ID[id].project ? LESSON_BY_ID[id].project + ":" : "") + id;
/* The drafts of a saved state from an older version of the course, brought up to this one (in place): the levels
   whose task changed lose them and their attempts ("build3" for every project, "snake:build3" for one), and from
   version 7 every project keeps its own drafts of the build levels (the ones before were "Indovina il numero"'s).
   Before version 2 every task changed, so nothing is kept. */
function upgradeDrafts(st) {
  for (const k of ["code", "codeAt", "won", "attempt"]) if (!st[k] || typeof st[k] !== "object" || Array.isArray(st[k])) st[k] = {};
  const old = st.courseVer;
  if (!(old >= 2)) { st.code = {}; st.codeAt = {}; st.won = {}; st.attempt = {}; return st; }
  const drop = (entry) => {
    const [proj, id] = entry.includes(":") ? entry.split(":") : [null, entry];
    for (const lang of ["it", "en"]) {
      const keys = PROJECTS.filter((p) => !proj || p.id === proj).map((p) => lang + ":" + p.id + ":" + id);
      if (!proj) keys.push(lang + ":" + id);
      for (const k of keys) { delete st.code[k]; delete st.codeAt[k]; delete st.won[k]; }
    }
    delete st.attempt[id];
  };
  const move = (from, to) => {
    for (const box of [st.code, st.codeAt, st.won]) if (from in box) { if (!(to in box)) box[to] = box[from]; delete box[from]; }
  };
  for (let v = old + 1; v <= COURSE_VER; v++) for (const entry of COURSE_CHANGED[v] || []) drop(entry);
  if (old < 7) for (const id of SLOT_LEVELS) for (const lang of ["it", "en"]) move(lang + ":" + id, lang + ":guess:" + id);
  return st;
}

/* Bytes: the XP of the gym */
const STAR_BYTES = 32, FIRST_BYTES = 64, BOSS_BYTES = 128;
function bytesFor(level, newStars, oldStars) {
  const extra = Math.max(0, newStars - oldStars) * STAR_BYTES;
  return extra + (oldStars ? 0 : (level.boss ? BOSS_BYTES : FIRST_BYTES));
}
/* Ranks follow the path, so adding a level never shifts them: one in the middle of the first folder, then one for
   every folder, which arrives when you beat its boss after two stars on the other levels (three stars come sooner) */
const twoStarBytes = (n, lv = PY_LEVELS) => lv.slice(0, n).reduce((a, l) => a + bytesFor(l, 2, 0), 0);
function rankAt(wid, half) {
  const wi = PY_WORLDS.findIndex((w) => w.id === wid);
  let n = 0;
  for (let i = 0; i < wi; i++) n += PY_WORLDS[i].levels.length;
  if (half) return twoStarBytes(n + Math.round(PY_WORLDS[wi].levels.length / 2)) - 64;
  n += PY_WORLDS[wi].levels.length;
  return twoStarBytes(n - 1) + 64;
}
/* SQL's ranks come after Python's path (up to its last boss, as Python's own ranks): its bytes, then SQL's up to the
   folder's boss */
function sqlRankAt(wi) {
  let n = 0;
  for (let i = 0; i <= wi; i++) n += SQL_WORLDS[i].levels.length;
  const py = PY_LEVELS.filter((l) => PY_WORLDS[l.w].id !== "bonus").length;
  return twoStarBytes(py) + twoStarBytes(n - 1, SQL_LEVELS) + 64;
}
/* w: the folder that brings the rank (halfway through it, or at its boss) */
const RANKS = [
  { at: 0, w: -1, it: "Principiante", en: "Beginner" },
  { at: rankAt("w0", true), w: 0, half: true, it: "Apprendista", en: "Apprentice" },
  { at: rankAt("w0"), w: 0, it: "Scripter", en: "Scripter" },
  { at: rankAt("w1"), w: 1, it: "Debugger", en: "Debugger" },
  { at: rankAt("w2"), w: 2, it: "Costruttore", en: "Builder" },
  { at: rankAt("w3"), w: 3, it: "Sviluppatore", en: "Developer" },
  { at: rankAt("w4"), w: 4, it: "Architetto", en: "Architect" },
  { at: rankAt("w5"), w: 5, it: "Pythonista", en: "Pythonista" },
  { at: rankAt("w6"), w: 6, it: "Maestro del codice", en: "Code master" }
].concat([[3, "Archivista", "Archivist"], [6, "Maestro dei dati", "Data master"]].filter(([w]) => SQL_WORLDS[w])
  .map(([w, it, en]) => ({ at: sqlRankAt(w), world: "sql", w, it, en })));
function rankOf(bytes) { let r = 0; RANKS.forEach((x, i) => { if (bytes >= x.at) r = i; }); return r; }
function fmtBytes(b) { return b >= 1024 ? (b / 1024).toFixed(1).replace(/\.0$/, "") + " KB" : b + " B"; }
/* Quizzes: no mistakes ★★★, a few ★★ (one for a single question, up to half the questions in a review), more ★.
   Code and "order" levels: no help ★★★, hints ★★, solution ★ */
const quizSlack = (n) => Math.max(1, Math.floor((n || 1) / 2));
function starsFor(kind, att, n) {
  if (kind === "quiz") { const w = att.wrong || 0; return w === 0 ? 3 : w <= quizSlack(n) ? 2 : 1; }
  return att.sol ? 1 : att.hint ? 2 : 3;
}

/* Pixel mascots: shapes are filled, then outlined and shaded automatically */
const PX_W = 38, PX_H = 34, PX_K = "#1b2433", PX_PINK = "#f19c9c", PX_WHITE = "#ffffff";
const pxHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const pxMix = (h, t, a) => { const c = pxHex(h), d = pxHex(t); return "#" + c.map((v, i) => Math.round(v + (d[i] - v) * a).toString(16).padStart(2, "0")).join(""); };
const pxNew = () => new Array(PX_W * PX_H).fill(null);
function pxPut(l, x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < PX_W && y < PX_H) l[y * PX_W + x] = c; }
function pxAt(l, x, y) { return x < 0 || y < 0 || x >= PX_W || y >= PX_H ? null : l[y * PX_W + x]; }
function pxRect(l, x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) pxPut(l, i, j, c); }
function pxEll(l, cx, cy, rx, ry, c) { for (let y = 0; y < PX_H; y++) for (let x = 0; x < PX_W; x++) { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; if (a * a + b * b <= 1) pxPut(l, x, y, c); } }
function pxRR(l, x, y, w, h, r, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0); if (dx * dx + dy * dy <= r * r) pxPut(l, i, j, c); } }
function pxLine(l, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; pxRect(l, Math.round(x - 1), Math.round(y - 1), 2, 2, c); } }
const MASCOTS = {
  cursy: { name: "Cursy", color: "#3f9e68", blinkBody: true,
    body: (l) => { const G = "#5cc98a"; pxRR(l, 10, 4, 14, 20, 3, G); pxRR(l, 5, 13, 6, 3, 1, G); pxRR(l, 23, 13, 6, 3, 1, G); pxRect(l, 12, 23, 4, 5, G); pxRect(l, 18, 23, 4, 5, G); },
    det: (l) => { pxRect(l, 12, 6, 2, 5, "#a4e8c0"); pxRect(l, 13, 21, 8, 1, "#3f9e68"); },
    eyes: [13, 19], ey: 9, m: [16, 15], sw: [27, 4], bub: [28, 8] },
  bit: { name: "Bit", color: "#2f8f8f",
    body: (l) => { const S = "#b8c2d3"; pxRR(l, 3, 4, 27, 20, 3, S); pxRect(l, 13, 24, 7, 3, S); pxRR(l, 8, 27, 17, 3, 1, S); },
    det: (l) => { pxRR(l, 6, 7, 21, 14, 1, "#15203a"); for (let y = 8; y < 20; y += 2) pxRect(l, 7, y, 19, 1, "#1b2846"); pxPut(l, 26, 22, "#6fd39a"); pxPut(l, 24, 22, "#8592ad"); },
    fc: "#6fd39a", pupil: "#15203a", hl: false, ck: false, eyes: [11, 20], ey: 11, m: [15, 16], sw: [32, 6], bub: null,
    extra: (F, e) => { if (e === "t") { pxPut(F, 21, 17, "#6fd39a"); pxPut(F, 23, 17, "#6fd39a"); pxPut(F, 25, 17, "#6fd39a"); } } },
  graffa: { name: "Graffa", color: "#7a6ee0",
    body: (l) => { const V = "#8a7fe0"; const br = (s) => { const X = (x) => s ? 35 - x : x; pxLine(l, X(10), 5, X(8), 6, V); pxLine(l, X(8), 6, X(8), 14, V); pxLine(l, X(8), 14, X(5), 17, V); pxLine(l, X(5), 17, X(8), 20, V); pxLine(l, X(8), 20, X(8), 28, V); pxLine(l, X(8), 28, X(10), 29, V); }; br(0); br(1); pxEll(l, 17.5, 17, 8.2, 8.2, "#fff4e0"); },
    eyes: [13, 20], ey: 15, m: [16, 20], sw: [31, 9], bub: [30, 10] },
  pip: { name: "Pip", color: "#c98a12",
    body: (l) => { const B = "#3a6fc4", Y = "#f2c14e"; pxEll(l, 16, 27, 12, 5, B); pxEll(l, 28.5, 22.5, 2.6, 2.6, B); pxRect(l, 12, 15, 8, 11, B); pxEll(l, 16, 11, 9.5, 8.5, B); pxEll(l, 16, 27.5, 8.5, 1.8, Y); pxRect(l, 14, 18, 4, 8, Y); },
    det: (l) => { const D = "#2c58a3"; pxRect(l, 9, 7, 2, 2, D); pxRect(l, 21, 5, 2, 2, D); pxPut(l, 23, 9, D); },
    eyes: [12, 19], ey: 9, m: [15, 15], sw: [28, 5], bub: [27, 8],
    extra: (F, e) => { if (e === "h") { const r = "#e5534b"; pxRect(F, 15, 18, 2, 2, r); pxPut(F, 14, 20, r); pxPut(F, 17, 20, r); } } },
  floppy: { name: "Floppy", color: "#3b5a9a",
    body: (l) => { const D = "#3b5a9a"; pxRR(l, 5, 3, 24, 26, 2, D); pxPut(l, 28, 3, null); pxPut(l, 27, 3, null); pxPut(l, 28, 4, null); pxRect(l, 9, 29, 4, 2, D); pxRect(l, 21, 29, 4, 2, D); },
    det: (l) => { pxRect(l, 11, 3, 12, 9, "#c7cfdb"); pxRect(l, 19, 5, 2, 5, "#7d879a"); pxRR(l, 8, 15, 18, 12, 1, "#ffffff"); pxRect(l, 10, 25, 14, 1, "#e3e8f1"); },
    eyes: [12, 20], ey: 18, m: [16, 22], sw: [31, 6], bub: [30, 9] },
  papera: { name: "Papera", color: "#d9573b",
    body: (l) => { const Y = "#f5c542"; pxEll(l, 15, 24.5, 12, 6.5, Y); pxEll(l, 26, 19, 3.6, 3.4, Y); pxEll(l, 13, 12, 7.5, 7.2, Y); pxEll(l, 22, 14.5, 4.6, 2.3, "#f08a3c"); },
    det: (l) => { pxEll(l, 16, 24, 6.5, 3, "#e0aa2e"); pxRect(l, 18, 14, 7, 1, "#d2702a"); },
    eyes: [9, 15], ey: 9, m: null, ckp: [[7, 13], [14, 14]], sw: [22, 3], bub: [22, 6],
    extra: (F, e) => { if (e === "h") pxRect(F, 19, 15, 6, 1, PX_K); if (e === "o") { pxRect(F, 19, 14, 6, 2, PX_K); pxRect(F, 20, 15, 4, 1, "#e5534b"); } } },
  /* the SQL world's squirrel: she never forgets, because she keeps everything in tables (and a hazelnut in her paws) */
  nocciola: { name: "Nocciola", color: "#b8622a",
    body: (l) => { const O = "#c8743a", T = "#b5602a"; pxEll(l, 6.5, 18, 6, 11, T); pxEll(l, 9, 6.5, 4.5, 3.6, T); pxEll(l, 19.5, 24, 9, 8, O); pxEll(l, 19.5, 12, 8.5, 7.5, O);
      pxEll(l, 13.5, 4.8, 2.4, 3.2, O); pxEll(l, 25.5, 4.8, 2.4, 3.2, O); pxRect(l, 13, 30, 5, 2, O); pxRect(l, 21, 30, 5, 2, O); },
    det: (l) => { const C = "#f0c896"; pxEll(l, 19.5, 25.5, 5.5, 5, C); pxEll(l, 19.5, 14.8, 4, 2.4, C); pxLine(l, 4, 12, 6, 26, "#e09a5a"); pxRect(l, 13, 4, 1, 2, C); pxRect(l, 25, 4, 1, 2, C);
      pxEll(l, 19.5, 23, 2.6, 2.6, "#8b5a2b"); pxRect(l, 17, 20, 6, 2, "#5e3b1c"); pxPut(l, 19, 19, "#5e3b1c"); },
    eyes: [15, 22], ey: 9, m: [18, 15], sw: [31, 5], bub: [30, 9] }
};
/* Filled shapes get their shading (lighter on top and left, darker at the bottom) and a dark outline */
function pxShade(B) {
  const F = pxNew();
  for (let y = 0; y < PX_H; y++) for (let x = 0; x < PX_W; x++) {
    const c = pxAt(B, x, y);
    if (c) {
      let v = c;
      if (!pxAt(B, x, y + 1)) v = pxMix(c, "#000000", 0.25);
      else if (!pxAt(B, x, y + 2)) v = pxMix(c, "#000000", 0.12);
      else if (!pxAt(B, x, y - 1) || !pxAt(B, x - 1, y)) v = pxMix(c, "#ffffff", 0.25);
      pxPut(F, x, y, v);
    } else if (pxAt(B, x - 1, y) || pxAt(B, x + 1, y) || pxAt(B, x, y - 1) || pxAt(B, x, y + 1)) pxPut(F, x, y, PX_K);
  }
  return F;
}
/* A thing drawn like the mascots, without a face (the scenes' props) */
function pxProp(body, det) { const B = pxNew(); body(B); const F = pxShade(B); if (det) det(F); return F; }
/* e: "i" idle, "h" happy, "t" thinking, "o" oops, "s" sad; blink closes the eyes */
function pxCompose(m, e, blink) {
  const B = pxNew(); m.body(B);
  const F = pxShade(B);
  if (m.det) m.det(F);
  const fc = m.fc || PX_K, [a, b] = m.eyes, ey = m.ey;
  for (const x of [a, b]) {
    if (e === "h") { pxPut(F, x - 1, ey + 2, fc); pxPut(F, x, ey + 1, fc); pxPut(F, x + 1, ey + 1, fc); pxPut(F, x + 2, ey + 2, fc); }
    else if (blink) pxRect(F, x, ey + 2, 2, 1, fc);
    else if (e === "t") pxRect(F, x + 1, ey, 2, 2, fc);
    else if (e === "o") { pxRect(F, x, ey, 3, 3, fc); pxPut(F, x + 1, ey + 1, m.pupil || PX_WHITE); }
    else if (e === "s") pxRect(F, x, ey + 1, 2, 2, fc);
    else { pxRect(F, x, ey, 2, 3, fc); if (m.hl !== false) pxPut(F, x + 1, ey, PX_WHITE); }
  }
  if (m.ck !== false && (e === "h" || e === "i")) (m.ckp || [[a - 2, ey + 4], [b + 2, ey + 4]]).forEach(([x, y]) => pxRect(F, x, y, 2, 1, PX_PINK));
  if (m.m) {
    const [mx, my] = m.m;
    if (e === "h") { pxRect(F, mx - 2, my, 6, 1, fc); pxPut(F, mx - 1, my + 1, fc); pxRect(F, mx, my + 1, 2, 1, PX_PINK); pxPut(F, mx + 2, my + 1, fc); pxRect(F, mx, my + 2, 2, 1, fc); }
    else if (e === "t") pxRect(F, mx + 1, my + 1, 3, 1, fc);
    else if (e === "o") [[-2, 1], [-1, 0], [0, 1], [1, 0], [2, 1], [3, 0]].forEach(([dx, dy]) => pxPut(F, mx + dx, my + dy, fc));
    else if (e === "s") { pxPut(F, mx - 1, my + 1, fc); pxRect(F, mx, my, 2, 1, fc); pxPut(F, mx + 2, my + 1, fc); }
    else { pxPut(F, mx - 1, my, fc); pxRect(F, mx, my + 1, 2, 1, fc); pxPut(F, mx + 2, my, fc); }
  }
  if (m.extra) m.extra(F, e);
  if (e === "h") { const s = "#f2c14e"; pxPut(F, 33, 3, s); pxPut(F, 32, 3, s); pxPut(F, 34, 3, s); pxPut(F, 33, 2, s); pxPut(F, 33, 4, s); pxPut(F, 35, 7, s); }
  if (e === "t" && m.bub) { const s = "#9aa5b8", [x, y] = m.bub; pxPut(F, x, y, s); pxRect(F, x + 2, y - 3, 2, 2, s); pxRect(F, x + 4, y - 6, 3, 2, s); }
  if (e === "o") { const s = "#6fb8ef", [x, y] = m.sw; pxPut(F, x, y, s); pxRect(F, x - 1, y + 1, 3, 1, s); pxPut(F, x, y + 2, s); }
  /* sad: a tear under the first eye */
  if (e === "s") { const s = "#6fb8ef"; pxPut(F, a, ey + 4, s); pxRect(F, a, ey + 5, 1, 2, s); }
  return F;
}

/* What each mascot says. Papera speaks on every boss. */
const MASCOT_LINES = {
  cursy: {
    it: { hello: ["Lampeggio da un pezzo. Scriviamo qualcosa?", "Ogni programma comincia da un cursore che lampeggia. Cioè da me.", "Pronto? Io sono sempre pronto: è il mio lavoro."],
      read: ["Oggi niente tastiera: si legge e si indovina.", "Seguo le righe dall'alto in basso. Fallo anche tu."],
      qpass: ["Esatto! Hai ragionato come Python.", "Giusto. Lampeggio di gioia."],
      qfail: ["Non è questa. Rileggi riga per riga, dall'alto in basso.", "Quasi! Cosa stampa la prima riga? E la seconda?"],
      run: ["Vediamo cosa succede…", "Esecuzione in corso…"],
      pass: ["Visto? Bastava scriverlo giusto.", "Perfetto. Lampeggio di gioia.", "Avanti il prossimo!"],
      fail: ["Quasi! Guarda dove punta il segno ^ nel terminale.", "Ci siamo quasi. Un carattere alla volta."],
      error: ["Un errore! Leggi l'ultima riga: è lì che Python spiega.", "Niente panico: gli errori sono indicazioni, non bocciature."] },
    en: { hello: ["I've been blinking for ages. Shall we write something?", "Every program starts from a blinking cursor. That's me.", "Ready? I'm always ready: it's my job."],
      read: ["No keyboard today: we read and guess.", "I follow the lines from top to bottom. You do it too."],
      qpass: ["Exactly! You reasoned like Python.", "Right. I'm blinking with joy."],
      qfail: ["Not this one. Reread line by line, top to bottom.", "Almost! What does the first line print? And the second?"],
      run: ["Let's see what happens…", "Running…"],
      pass: ["See? You just had to write it right.", "Perfect. I'm blinking with joy.", "On to the next one!"],
      fail: ["Almost! Look where the ^ points in the terminal.", "Nearly there. One character at a time."],
      error: ["An error! Read the last line: that's where Python explains.", "Don't panic: errors are directions, not fails."] } },
  bit: {
    it: { hello: ["> sistema pronto. In attesa del tuo codice.", "Il mio schermo è tutto per te. Stampiamo qualcosa?", "Benvenuto nel terminale: qui si parla Python."],
      read: ["> modalità lettura. Calcola tu l'output.", "Prima di stampare, immagina cosa uscirà sul mio schermo."],
      qpass: ["> previsione corretta. Bip bip!", "Proprio quello che sarebbe uscito sul mio schermo."],
      qfail: ["> previsione diversa. Segui il valore di ogni variabile.", "Annota le variabili riga per riga: il conto torna."],
      run: ["> esecuzione…", "Elaboro…"],
      pass: ["> test superato. Bip bip!", "Output perfetto. Lo incornicio.", "Che bello quando le righe tornano."],
      fail: ["> output diverso dal previsto. Guarda il confronto.", "Ci manca poco: controlla riga per riga."],
      error: ["> errore rilevato. Leggiamo insieme l'ultima riga.", "Il mio schermo dice errore, ma tu sai già dove guardare."] },
    en: { hello: ["> system ready. Waiting for your code.", "My screen is all yours. Shall we print something?", "Welcome to the terminal: we speak Python here."],
      read: ["> read mode. You work out the output.", "Before printing, picture what will come up on my screen."],
      qpass: ["> prediction correct. Beep beep!", "Exactly what would have come up on my screen."],
      qfail: ["> prediction differs. Follow the value of each variable.", "Note the variables line by line: it adds up."],
      run: ["> running…", "Processing…"],
      pass: ["> test passed. Beep beep!", "Perfect output. I'm framing it.", "I love it when the lines add up."],
      fail: ["> output differs from expected. Check the comparison.", "Almost there: check line by line."],
      error: ["> error detected. Let's read the last line together.", "My screen says error, but you already know where to look."] } },
  graffa: {
    it: { hello: ["Due punti, quattro spazi. Mettiamo ordine.", "Ogni blocco al suo posto, ogni condizione al suo turno.", "Oggi si decide. Con metodo."],
      read: ["Leggiamo con metodo: un blocco alla volta.", "Prima di rispondere, segui ogni condizione fino in fondo."],
      qpass: ["Impeccabile. Ogni condizione al suo posto.", "Ragionamento in ordine. Mi piace."],
      qfail: ["Quasi. Quale condizione è vera, e quale blocco parte?", "Rileggi i rientri: dicono cosa sta dentro e cosa fuori."],
      run: ["Controllo che tutto sia in ordine…", "Vediamo…"],
      pass: ["Impeccabile. Tutto in ordine.", "Che pulizia! Mi piace.", "Ecco come si fa: preciso."],
      fail: ["Quasi. Controlla l'ordine delle cose.", "Qualcosa è fuori posto. Lo trovi?"],
      error: ["Un rientro storto? Lo sento da qui.", "Errore! Controlla due punti e spazi."] },
    en: { hello: ["Colon, four spaces. Let's tidy up.", "Every block in its place, every condition in its turn.", "Today we decide. With method."],
      read: ["Let's read with method: one block at a time.", "Before answering, follow each condition to the end."],
      qpass: ["Flawless. Every condition in its place.", "Tidy reasoning. I like it."],
      qfail: ["Almost. Which condition is true, and which block runs?", "Reread the indentation: it says what's inside and what's outside."],
      run: ["Checking everything is in order…", "Let's see…"],
      pass: ["Flawless. Everything in order.", "So tidy! I like it.", "That's how it's done: precisely."],
      fail: ["Almost. Check the order of things.", "Something's out of place. Can you find it?"],
      error: ["Crooked indentation? I can feel it from here.", "Error! Check colons and spaces."] } },
  pip: {
    it: { hello: ["Sssalve. Oggi si gira in tondo, come piace a me.", "Un passo alla volta… e poi di nuovo.", "Calma. Ogni ciclo ha la sua fine."],
      read: ["Sss… segui i giri uno per uno, senza fretta.", "Conta i giri con me: è così che si legge un ciclo."],
      qpass: ["Sssplendido. Hai contato bene i giri.", "Esatto, giovane pitone."],
      qfail: ["Quasi. Scrivi il valore delle variabili a ogni giro.", "Ssseguimi: dove si ferma il ciclo?"],
      run: ["Sss… vediamo.", "Giro dopo giro…"],
      pass: ["Sssplendido.", "Un altro giro completato.", "Ottimo lavoro, giovane pitone."],
      fail: ["Quasi. Conta bene i giri.", "Ssseguimi: guarda dove si ferma il ciclo."],
      error: ["Sss… un errore. Respira e leggi l'ultima riga.", "Anche i pitoni sbagliano strada. Torniamo indietro."] },
    en: { hello: ["Hisss there. Today we go round in circles, just how I like it.", "One step at a time… and then again.", "Easy. Every loop has an end."],
      read: ["Sss… follow the rounds one by one, no rush.", "Count the rounds with me: that's how you read a loop."],
      qpass: ["Sssplendid. You counted the rounds right.", "Exactly, young python."],
      qfail: ["Almost. Write down the variables at every round.", "Follow me: where does the loop stop?"],
      run: ["Sss… let's see.", "Round after round…"],
      pass: ["Sssplendid.", "Another lap completed.", "Great work, young python."],
      fail: ["Almost. Count the laps carefully.", "Follow me: see where the loop stops."],
      error: ["Sss… an error. Breathe and read the last line.", "Even pythons take wrong turns. Let's go back."] } },
  floppy: {
    it: { hello: ["Benvenuto nell'archivio. Qui ogni cosa ha la sua etichetta.", "Ho tutto in memoria, anche i tuoi progressi.", "Strumenti pronti. Cosa archiviamo oggi?"],
      read: ["Leggi tutto con calma: io intanto archivio.", "Ogni valore ha la sua etichetta. Seguili riga per riga."],
      qpass: ["Esatto! Lo metto in memoria.", "Archiviato: risposta giusta."],
      qfail: ["Quasi: segui chiavi e valori riga per riga.", "Ci siamo quasi. Controlla le etichette."],
      run: ["Lettura in corso…", "Cerco nell'archivio…"],
      pass: ["Salvato! Questo te lo ricordo io.", "Archiviato con cura.", "Ottimo, lo metto in memoria."],
      fail: ["Quasi: confronta con quello richiesto.", "Ci siamo quasi. Controlla le etichette."],
      error: ["Errore di lettura! Vediamo l'ultima riga.", "Un settore difettoso. Niente che non si possa sistemare."] },
    en: { hello: ["Welcome to the archive. Everything here has a label.", "I keep everything in memory, your progress too.", "Tools ready. What are we filing today?"],
      read: ["Read it all calmly: meanwhile I'll do the filing.", "Every value has its label. Follow them line by line."],
      qpass: ["Exactly! Putting it in memory.", "Filed: right answer."],
      qfail: ["Almost: follow the keys and the values line by line.", "Nearly there. Check the labels."],
      run: ["Reading…", "Searching the archive…"],
      pass: ["Saved! I'll remember this one.", "Filed with care.", "Great, putting it in memory."],
      fail: ["Almost: compare it with what's required.", "Nearly there. Check the labels."],
      error: ["Read error! Let's see the last line.", "A bad sector. Nothing we can't fix."] } },
  papera: {
    it: { hello: ["Qua! C'è un bug da queste parti. Lo cerchiamo insieme?", "Spiegami il codice riga per riga: di solito il bug salta fuori da solo.", "Non ti dirò dov'è. Ma ti farò le domande giuste."],
      read: ["Leggimi il codice ad alta voce: dove ti fermeresti?"],
      qpass: ["Qua qua! Esatto!"],
      qfail: ["Hmm. Spiegami riga per riga cosa succede."],
      run: ["Qua… vediamo.", "Occhi aperti…"],
      pass: ["Qua qua! Bug schiacciato!", "Visto? Spiegandolo l'hai trovato.", "Un bug in meno nel mondo."],
      fail: ["Funziona, ma non fa quello che deve. Cosa ti aspettavi che stampasse?", "Hmm. Quale riga produce la differenza?"],
      error: ["Ecco un indizio! Su che riga si è fermato Python?", "Leggi l'ultima riga dell'errore ad alta voce. Cosa dice?"] },
    en: { hello: ["Quack! There's a bug around here. Shall we hunt it together?", "Explain the code to me line by line: the bug usually jumps out by itself.", "I won't tell you where it is. But I'll ask the right questions."],
      read: ["Read me the code out loud: where would you stop?"],
      qpass: ["Quack quack! Exactly!"],
      qfail: ["Hmm. Explain to me line by line what happens."],
      run: ["Quack… let's see.", "Eyes open…"],
      pass: ["Quack quack! Bug squashed!", "See? Explaining it, you found it.", "One less bug in the world."],
      fail: ["It runs, but doesn't do what it should. What did you expect it to print?", "Hmm. Which line makes the difference?"],
      error: ["A clue! Which line did Python stop at?", "Read the last line of the error out loud. What does it say?"] } },
  nocciola: {
    it: { hello: ["Io non dimentico niente: tengo tutto in tabelle, come le nocciole nella tana.", "Una riga per ogni ricordo, una colonna per ogni dettaglio. Cominciamo?", "Chiedimi qualcosa: SELECT, e te lo trovo."],
      read: ["Prima di rispondere guarda le tabelle: la risposta è lì dentro.", "Leggi la domanda e conta le righe a mente."],
      qpass: ["Esatto! Hai letto la tabella come me.", "Giusto: righe e colonne al loro posto."],
      qfail: ["Non è questa. Riguarda le righe nel riquadro Database.", "Quasi! Quali righe passano, una per una?"],
      run: ["Cerco nella tana…", "Frugo tra le tabelle…"],
      pass: ["Trovato! Proprio quello che serviva.", "Perfetto: lo metto via con le altre nocciole.", "Che memoria, eh?"],
      fail: ["Il risultato non è quello giusto: guarda cosa manca.", "Quasi: controlla le righe una per una."],
      error: ["SQLite si è fermato: l'ultima riga rossa dice perché.", "Un nome scritto male? Controlla nel riquadro Database."] },
    en: { hello: ["I never forget anything: I keep it all in tables, like hazelnuts in my den.", "One row for every memory, one column for every detail. Shall we start?", "Ask me something: SELECT, and I'll find it."],
      read: ["Before answering, look at the tables: the answer is in there.", "Read the question and count the rows in your head."],
      qpass: ["Exactly! You read the table like I do.", "Right: rows and columns in their place."],
      qfail: ["Not this one. Look again at the rows in the Database box.", "Almost! Which rows get through, one by one?"],
      run: ["Searching the den…", "Rummaging through the tables…"],
      pass: ["Found it! Just what was needed.", "Perfect: I'll store it with the other hazelnuts.", "What a memory, eh?"],
      fail: ["That's not the right result: see what's missing.", "Almost: check the rows one by one."],
      error: ["SQLite stopped: the last red line says why.", "A misspelled name? Check it in the Database box."] } }
};

/* Saved progress travels as a file or as a text code */
const SAVE_TAG = "PP3:";
function encodeSave(obj) {
  const json = JSON.stringify({ app: "arcode", v: 3, date: new Date().toISOString(), state: obj });
  const bytes = new TextEncoder().encode(json);
  let bin = ""; bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return SAVE_TAG + btoa(bin);
}
function decodeSave(text) {
  let s = String(text || "").trim();
  let json;
  if (s.startsWith(SAVE_TAG)) {
    const bin = atob(s.slice(SAVE_TAG.length).replace(/\s+/g, ""));
    json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } else json = s;
  const o = JSON.parse(json);
  if (!o || !["arcode", "palestra-python"].includes(o.app) || !o.state || typeof o.state !== "object") throw new Error("bad save");
  return o;
}

Object.assign(UI.it, {
  tabLessons: "Mondi",
  splitAria: "Trascina per cambiare l'altezza del terminale", secGuide: "Guida",
  guideWhich: "<p><b>Editor</b>, il riquadro con i numeri di riga: per scrivere programmi interi. Vengono salvati come file e partono tutti insieme con ▶ Esegui. Nei livelli la correzione guarda il codice dell'editor.</p><p><b>Terminale</b>, il riquadro scuro in basso: per provare un'istruzione alla volta dopo <code>&gt;&gt;&gt;</code>. Non salva niente, ma vede le variabili dell'ultimo programma eseguito. Trascina la maniglia tra i due per cambiare le altezze.</p><p><b>Finestra dei giochi</b>: un programma con Pygame Zero (<code>import pgzrun</code> e in fondo <code>pgzrun.go()</code>) o con pygame (<code>import pygame</code> e il suo ciclo <code>while</code>) parte con ▶ Esegui e apre la sua finestra al posto del terminale, a tutto schermo sul telefono. Sopra ci sono Pausa, Ricomincia, Schermo intero e Chiudi; sul telefono compaiono anche i comandi, solo con i tasti che il gioco usa. Chiudi ferma sempre il gioco: in un livello diventa Chiudi e verifica, e la verifica ci gioca da sola.</p><p><b>File .sql</b>: quando il mondo SQL è aperto, nel Lab puoi creare file <code>.sql</code> accanto ai <code>.py</code>. Contengono domande in SQL sul database della sala, <code>sala_giochi.db</code>, che resta salvato: il risultato esce come una tabella, e dopo <code>sqlite&gt;</code> nel terminale provi una domanda alla volta. Un programma Python lo apre con <code>sqlite3</code>.</p>",
  updateReady: "È disponibile una nuova versione di Arcode.", updateNow: "Aggiorna ora",
  setUpdates: "Aggiornamenti", verInfo: (d) => `Versione del ${d}`, verDev: "Versione di prova",
  updCheck: "Cerca aggiornamenti", updChecking: "Controllo…", updWorking: "Aggiorno Arcode…",
  updLatest: (h) => `Hai già l'ultima versione (controllato alle ${h}).`,
  updNew: (d) => `C'è una versione nuova, del ${d}. I progressi e i tuoi file restano.`,
  updOffline: "Sei offline: collegati a internet e riprova.", updFail: "Non sono riuscito a controllare. Riprova tra poco.",
  updAuto: "Controlla anche da sola, ogni volta che apri l'app.",
  updPreviewInfo: "Anteprima su Claude: si aggiorna ricaricando la pagina.",
  updPreview: "Da qui non riesco a controllare: ricarica la pagina per avere l'ultima versione.",
  updPreviewNew: "C'è una versione più nuova: ricarica la pagina per usarla.", updReload: "Ricarica",
  updDone: (d) => `Arcode è aggiornato ✓ Versione del ${d}.`,
  updStuck: "L'aggiornamento non è arrivato: chiudi del tutto l'app e riaprila.",
  tabLab: "Lab", labIntro: "Il tuo spazio libero: scrivi programmi nell'editor, oppure comandi nel terminale dopo >>>.",
  secFiles: "I tuoi file", secExamples: "Esempi", secTerm: "Terminale", secCheat: "Promemoria", secLibs: "Librerie",
  labTermIntro: "Scrivi un comando dopo >>> e premi Invio: Python lo esegue subito. Dopo i due punti il terminale aspetta altre righe; premi Invio su una riga vuota per eseguire.",
  focusTerm: "⤢ Solo terminale", focusBoth: "⤡ Editor e terminale",
  tabWorlds: "Mondi", selectWorld: "SELEZIONA MONDO", worldsTitle: "Scegli il tuo linguaggio",
  worldsSub: "Ogni mondo è un linguaggio di programmazione, con le sue cartelle di livelli. Sono in ordine di difficoltà, dal più facile al più difficile.",
  worldNum: (n) => `MONDO ${String(n).padStart(2, "0")}`, diffLabel: (d) => `Difficoltà: ${d}`, soon: "IN ARRIVO", pressStart: "▶ PREMI START",
  worldsReady: (r, n) => `${r} ${r === 1 ? "mondo pronto" : "mondi pronti"} su ${n}`, soonMsg: (n) => `Il mondo ${n} è in costruzione: lo riempiremo presto.`,
  backWorlds: "← Mondi",
  explorer: "Esplora", treeRoot: "palestra", backExplorer: "← Esplora", filesDone: (d, n) => `${d} di ${n} file completati`,
  openFile: (f) => `▶ Apri ${f}`, replayFolder: "Cartella completata. Puoi riaprire un file per migliorare le stelle.",
  questTag: "# QUEST", inProgress: "in corso", folderLocked: (d) => `Si sblocca finendo ~/${d}.`,

  mapTitle: "Il tuo percorso", mapStars: (s, t) => `★ ${s} su ${t}`, continueBtn: "▶ Continua",
  levelLocked: "Si sblocca superando il livello precedente.", worldLocked: "Si sblocca finendo la cartella precedente.",
  levelOf: (n, N) => `livello ${n} di ${N}`, bossTag: "boss", backMap: "← Mappa",
  starRule: "Senza aiuti ★★★ · con suggerimenti ★★ · con soluzione ★",
  quizStar: (n) => n > 1 ? `Nessun errore ★★★ · fino a ${quizSlack(n)} ★★ · di più ★` : "Al primo colpo ★★★ · al secondo ★★ · poi ★",
  bossHint: "Chiedi a Papera", quizQ: "Cosa stampa?", quizRight: "Esatto!", quizWrong: "Non è questa. Rileggi il codice riga per riga e riprova.",
  quizRun: "▶ Esegui il codice", quizFile: "quiz.py",
  hintN: (i, n) => `Suggerimento ${i} di ${n}`, bossHintN: (i, n) => `Papera, aiuto ${i} di ${n}`,
  hintMore: "Un altro aiuto", bossHintMore: "Chiedi ancora a Papera", hideHints: "Nascondi gli aiuti",
  solLocked: "La soluzione si sblocca dopo i suggerimenti.",
  statusFill: "Nell'editor sostituisci i ___ con il codice giusto, poi premi Esegui.",
  statusFromOwn: (n) => `Nell'editor c'è il tuo gioco della parte ${n}: fallo crescere, poi premi Esegui.`,
  statusFromRef: (n) => `Nell'editor c'è il gioco della parte ${n}: fallo crescere, poi premi Esegui.`,
  fillBlanks: "Prima sostituisci tutti i ___ con il codice giusto: la riga è segnata in rosso.",
  quizStep: (i, n) => `Domanda ${i} di ${n}`, quizFolder: (d) => `dalla cartella ${d}`, quizNext: "Prossima domanda →", quizEnd: "Completa il livello ✓",
  spotQ: "Tocca la riga sbagliata.", spotWrong: "Non è questa riga. Rileggila con calma e riprova.",
  tagPredict: "# PREVEDI", tagReview: "# RIPASSO", tagOrder: "# RIORDINA", tagBuild: "# COSTRUISCI", tagBoss: "# BOSS",
  statusOrder: "Tocca le righe nell'ordine giusto, sistema i rientri e premi Esegui.",
  orderProg: "Il tuo programma", orderPool: "Righe da usare", orderEmpty: "Tocca qui sotto la prima riga del programma.",
  orderPoolDone: "Hai usato tutte le righe.", orderTip: "Tocca una riga del programma per spostarla o cambiarne il rientro.",
  orderLeft: (n) => (n === 1 ? "Usa tutte le righe: ne manca ancora una." : `Usa tutte le righe: ne mancano ancora ${n}.`),
  ordIn: "Rientro a destra", ordOut: "Rientro a sinistra", ordUp: "Sposta su", ordDown: "Sposta giù", ordDel: "Togli",
  ordLine: (n, s) => `Riga ${n}: ${s}`, ordLineInd: (n, k, s) => `Riga ${n}, rientro ${k}: ${s}`, useSolOrder: "Usa questa soluzione",
  testMoreInput: "In quel caso il programma ha chiesto più risposte del previsto.",
  testError: (e) => `In quel caso il programma si è fermato con un errore: ${e}`,
  testErrorGame: (e) => `Mentre ci giocavo, il gioco si è fermato con un errore: ${e}`,
  testTimeoutGame: "Mentre ci giocavo, il gioco si è bloccato: forse un ciclo dentro update() o draw() non finisce.",
  testTimeout: "In quel caso il programma non finiva più: controlla i cicli.",
  celeLevel: "Livello superato!", celeBoss: "Boss sconfitto!", celeWorld: (n) => `Cartella completata: ${n}!`,
  celeNext: "Prossimo livello →", celeMap: "Esplora", celeRank: (r) => `Nuovo grado: ${r}`, celeEnd: "Hai completato tutto il percorso!",
  celeReplay: "Puoi rigiocarlo quando vuoi per prendere tutte le stelle.",
  celeBackup: "Floppy dice: è il momento giusto per salvare i progressi.", celeBackupBtn: "Salva progressi",
  rankNext: (b) => `${b} al prossimo grado`, rankMax: "grado massimo",
  settings: "Impostazioni", soundOn: "Suoni attivi", soundOff: "Suoni spenti",
  setLang: "Lingua", setTheme: "Tema", themeAuto: "Automatico", themeLight: "Chiaro", themeDark: "Scuro",
  setFont: "Testo del codice", setSound: "Suoni", on: "Attivi", off: "Spenti",
  setSave: "Salvataggio",
  saveInfo: "I progressi restano su questo dispositivo. Ogni tanto salvali in un file o copia il codice: ti serviranno per ripristinarli se cancelli i dati del browser, o per passarli a un altro dispositivo.",
  saveFile: "Salva su file", loadFile: "Carica da file", showCode: "Mostra codice di salvataggio", hideCode: "Nascondi codice",
  copyCode: "Copia codice", pasteCode: "Incolla qui un codice di salvataggio", restore: "Ripristina",
  lastBackup: (d) => `Ultimo salvataggio: ${d}`, neverBackup: "Non hai ancora salvato i progressi.",
  restored: "Progressi ripristinati.", restoreFail: "Questo file o codice non è valido. Controlla di averlo copiato per intero.",
  fileSaved: "File creato: lo trovi nei download.",
  ranksTitle: "I gradi del percorso", ranksOpen: "Tocca per vedere tutti i gradi del percorso",
    ranksNext: (r, b) => `Al prossimo grado, ${r}, mancano ${b}.`, ranksMax: "Hai raggiunto il grado più alto. Complimenti!",
    ranksHow: "Ogni livello superato vale 64 B (un boss 128 B), più 32 B per ogni stella. C'è un grado a metà della prima cartella, poi uno per ogni cartella: arriva quando ne batti il boss, o anche prima se prendi tre stelle.",
    rankStart: "il punto di partenza", rankHalf: (d) => `a metà di ${d}`, rankBoss: (d) => `al boss di ${d}`,
    rankLevels: (n, m) => `${n} di ${m} livelli fatti`, rankYou: "sei qui",
    resetAll: "Ricomincia da zero", confirmResetAll: "Vuoi cancellare tutti i progressi, le stelle e i byte? I programmi della modalità Libero restano.", yesResetAll: "Sì, cancella tutto", close: "Chiudi",
  bossLabel: (n) => `Boss · ${n}`, mascotSays: (n) => `${n} dice`
});
Object.assign(UI.en, {
  tabLessons: "Worlds",
  splitAria: "Drag to resize the terminal", secGuide: "Guide",
  guideWhich: "<p><b>Editor</b>, the box with the line numbers: for writing whole programs. They're saved as files and run all at once with ▶ Run. In levels, checking looks at the editor's code.</p><p><b>Terminal</b>, the dark strip at the bottom: for trying one instruction at a time after <code>&gt;&gt;&gt;</code>. It saves nothing, but it sees the variables of the last program you ran. Drag the handle between them to change their heights.</p><p><b>Game window</b>: a program with Pygame Zero (<code>import pgzrun</code> and <code>pgzrun.go()</code> at the end) or with pygame (<code>import pygame</code> and its <code>while</code> loop) starts with ▶ Run and opens its window in place of the terminal, full screen on a phone. Above it are Pause, Restart, Full screen and Close; on a phone the controls show up too, with just the keys the game uses. Close always stops the game: on a level it becomes Close and check, and the check plays the game by itself.</p><p><b>.sql files</b>: once the SQL world is open, in the Lab you can create <code>.sql</code> files next to the <code>.py</code> ones. They hold SQL questions on the arcade's database, <code>arcade.db</code>, which stays saved: the result comes out as a table, and after <code>sqlite&gt;</code> in the terminal you try one question at a time. A Python program opens it with <code>sqlite3</code>.</p>",
  updateReady: "A new version of Arcode is available.", updateNow: "Update now",
  setUpdates: "Updates", verInfo: (d) => `Version of ${d}`, verDev: "Test version",
  updCheck: "Check for updates", updChecking: "Checking…", updWorking: "Updating Arcode…",
  updLatest: (h) => `You already have the latest version (checked at ${h}).`,
  updNew: (d) => `There's a new version, from ${d}. Your progress and files stay.`,
  updOffline: "You're offline: connect to the internet and try again.", updFail: "I couldn't check. Try again in a moment.",
  updAuto: "It also checks by itself, every time you open the app.",
  updPreviewInfo: "Preview on Claude: it updates when you reload the page.",
  updPreview: "I can't check from here: reload the page to get the latest version.",
  updPreviewNew: "There's a newer version: reload the page to use it.", updReload: "Reload",
  updDone: (d) => `Arcode is up to date ✓ Version of ${d}.`,
  updStuck: "The update didn't come through: close the app completely and open it again.",
  tabLab: "Lab", labIntro: "Your free space: write programs in the editor, or commands in the terminal after >>>.",
  secFiles: "Your files", secExamples: "Examples", secTerm: "Terminal", secCheat: "Cheat sheet", secLibs: "Libraries",
  labTermIntro: "Type a command after >>> and press Enter: Python runs it right away. After a colon the terminal waits for more lines; press Enter on an empty line to run.",
  focusTerm: "⤢ Terminal only", focusBoth: "⤡ Editor and terminal",
  tabWorlds: "Worlds", selectWorld: "SELECT WORLD", worldsTitle: "Choose your language",
  worldsSub: "Every world is a programming language, with its own folders of levels. They're sorted by difficulty, from the easiest to the hardest.",
  worldNum: (n) => `WORLD ${String(n).padStart(2, "0")}`, diffLabel: (d) => `Difficulty: ${d}`, soon: "COMING SOON", pressStart: "▶ PRESS START",
  worldsReady: (r, n) => `${r} of ${n} ${n === 1 ? "world" : "worlds"} ready`, soonMsg: (n) => `The ${n} world is under construction: we'll fill it soon.`,
  backWorlds: "← Worlds",
  explorer: "Explorer", treeRoot: "gym", backExplorer: "← Explorer", filesDone: (d, n) => `${d} of ${n} files completed`,
  openFile: (f) => `▶ Open ${f}`, replayFolder: "Folder completed. Reopen a file to improve your stars.",
  questTag: "# QUEST", inProgress: "in progress", folderLocked: (d) => `Unlocks when you finish ~/${d}.`,

  mapTitle: "Your path", mapStars: (s, t) => `★ ${s} of ${t}`, continueBtn: "▶ Continue",
  levelLocked: "Unlocks when you pass the previous level.", worldLocked: "Unlocks when you finish the previous folder.",
  levelOf: (n, N) => `level ${n} of ${N}`, bossTag: "boss", backMap: "← Map",
  starRule: "No help ★★★ · with hints ★★ · with solution ★",
  quizStar: (n) => n > 1 ? `No mistakes ★★★ · up to ${quizSlack(n)} ★★ · more ★` : "First try ★★★ · second ★★ · then ★",
  bossHint: "Ask Papera", quizQ: "What does it print?", quizRight: "Right!", quizWrong: "Not this one. Reread the code line by line and try again.",
  quizRun: "▶ Run the code", quizFile: "quiz.py",
  hintN: (i, n) => `Hint ${i} of ${n}`, bossHintN: (i, n) => `Papera, help ${i} of ${n}`,
  hintMore: "Another hint", bossHintMore: "Ask Papera again", hideHints: "Hide the help",
  solLocked: "The solution unlocks after the hints.",
  statusFill: "In the editor, replace the ___ with the right code, then press Run.",
  statusFromOwn: (n) => `The editor holds your game from part ${n}: make it grow, then press Run.`,
  statusFromRef: (n) => `The editor holds the game from part ${n}: make it grow, then press Run.`,
  fillBlanks: "First replace every ___ with the right code: the line is marked in red.",
  quizStep: (i, n) => `Question ${i} of ${n}`, quizFolder: (d) => `from the folder ${d}`, quizNext: "Next question →", quizEnd: "Complete the level ✓",
  spotQ: "Tap the wrong line.", spotWrong: "Not this line. Read it carefully and try again.",
  tagPredict: "# PREDICT", tagReview: "# REVIEW", tagOrder: "# REORDER", tagBuild: "# BUILD", tagBoss: "# BOSS",
  statusOrder: "Tap the lines in the right order, set the indentation and press Run.",
  orderProg: "Your program", orderPool: "Lines to use", orderEmpty: "Tap the first line of the program below.",
  orderPoolDone: "You used all the lines.", orderTip: "Tap a line of the program to move it or change its indentation.",
  orderLeft: (n) => (n === 1 ? "Use all the lines: one is still missing." : `Use all the lines: ${n} are still missing.`),
  ordIn: "Indent right", ordOut: "Indent left", ordUp: "Move up", ordDown: "Move down", ordDel: "Remove",
  ordLine: (n, s) => `Line ${n}: ${s}`, ordLineInd: (n, k, s) => `Line ${n}, indent ${k}: ${s}`, useSolOrder: "Use this solution",
  testMoreInput: "In that case the program asked for more answers than expected.",
  testError: (e) => `In that case the program stopped with an error: ${e}`,
  testErrorGame: (e) => `While I was playing, the game stopped with an error: ${e}`,
  testTimeoutGame: "While I was playing, the game got stuck: maybe a loop inside update() or draw() never ends.",
  testTimeout: "In that case the program never finished: check your loops.",
  celeLevel: "Level passed!", celeBoss: "Boss defeated!", celeWorld: (n) => `Folder completed: ${n}!`,
  celeNext: "Next level →", celeMap: "Explorer", celeRank: (r) => `New rank: ${r}`, celeEnd: "You completed the whole path!",
  celeReplay: "You can replay it anytime to get all the stars.",
  celeBackup: "Floppy says: it's a good moment to save your progress.", celeBackupBtn: "Save progress",
  rankNext: (b) => `${b} to the next rank`, rankMax: "top rank",
  settings: "Settings", soundOn: "Sounds on", soundOff: "Sounds off",
  setLang: "Language", setTheme: "Theme", themeAuto: "Automatic", themeLight: "Light", themeDark: "Dark",
  setFont: "Code text", setSound: "Sounds", on: "On", off: "Off",
  setSave: "Saving",
  saveInfo: "Your progress stays on this device. Now and then save it to a file or copy the code: you'll need it to restore your progress if you clear the browser's data, or to move it to another device.",
  saveFile: "Save to file", loadFile: "Load from file", showCode: "Show save code", hideCode: "Hide code",
  copyCode: "Copy code", pasteCode: "Paste a save code here", restore: "Restore",
  lastBackup: (d) => `Last saved: ${d}`, neverBackup: "You haven't saved your progress yet.",
  restored: "Progress restored.", restoreFail: "This file or code isn't valid. Check that you copied all of it.",
  fileSaved: "File created: you'll find it in your downloads.",
  ranksTitle: "The ranks of the path", ranksOpen: "Tap to see all the ranks of the path",
    ranksNext: (r, b) => `To the next rank, ${r}, you need ${b} more.`, ranksMax: "You've reached the highest rank. Well done!",
    ranksHow: "Every level you pass is worth 64 B (a boss 128 B), plus 32 B for each star. There's a rank halfway through the first folder, then one for each folder: it comes when you beat its boss, or even sooner if you take three stars.",
    rankStart: "where everyone starts", rankHalf: (d) => `halfway through ${d}`, rankBoss: (d) => `at the boss of ${d}`,
    rankLevels: (n, m) => `${n} of ${m} levels done`, rankYou: "you're here",
    resetAll: "Start over", confirmResetAll: "Delete all progress, stars and bytes? Playground programs are kept.", yesResetAll: "Yes, delete everything", close: "Close",
  bossLabel: (n) => `Boss · ${n}`, mascotSays: (n) => `${n} says`
});

/* ================= Accounts (stored on the device; ready for an online sync later) ================= */
const ACCOUNTS_KEY = "arcode-accounts", GUEST_KEY = "palestra-python-v3";
const stateKeyFor = (user) => user ? "arcode-state:" + user : GUEST_KEY;
const normUser = (u) => String(u || "").trim().toLowerCase();
const validUser = (u) => /^[a-z0-9_]{3,20}$/.test(u);
const b64 = (bytes) => { let s = ""; new Uint8Array(bytes).forEach((b) => { s += String.fromCharCode(b); }); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function randB64(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return b64(a); }
/* Passwords are never stored: only a slow salted hash (PBKDF2-SHA256) */
async function hashSecret(secret, saltB64, iter = 150000) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(secret)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unb64(saltB64), iterations: iter }, key, 256);
  return b64(bits);
}
/* Constant-time comparison of two hashes */
function sameHash(a, b) { if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const RC_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeRecoveryCode() {
  const a = new Uint8Array(12); crypto.getRandomValues(a);
  const s = Array.from(a, (x) => RC_ALPHA[x % RC_ALPHA.length]).join("");
  return s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8, 12);
}
const normCode = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function makeAccount(user, password) {
  const salt = randB64(16), rsalt = randB64(16), recovery = makeRecoveryCode();
  return {
    record: { salt, hash: await hashSecret(password, salt), rsalt, rhash: await hashSecret(normCode(recovery), rsalt), created: new Date().toISOString(), remote: null },
    recovery
  };
}
async function checkPassword(rec, password) { return !!rec && sameHash(await hashSecret(password, rec.salt), rec.hash); }
async function checkRecovery(rec, code) { return !!rec && sameHash(await hashSecret(normCode(code), rec.rsalt), rec.rhash); }
async function newRecovery(rec) { const code = makeRecoveryCode(); rec.rsalt = randB64(16); rec.rhash = await hashSecret(normCode(code), rec.rsalt); return code; }

/* Joins two copies of the progress without losing anything: best stars win, files are kept, newer code wins.
   Used when importing a save code today, and by the online sync tomorrow. */
function totalBytes(stars) {
  let b = 0;
  for (const lv of ALL_LEVELS) if (stars[lv.id]) b += bytesFor(lv, stars[lv.id], 0);
  return b;
}
function mergeStates(local, incoming) {
  const out = JSON.parse(JSON.stringify(local || {}));
  const inc = incoming || {};
  out.stars = Object.assign({}, out.stars || {});
  for (const id in inc.stars || {}) if (LESSON_BY_ID[id]) out.stars[id] = Math.max(out.stars[id] || 0, Math.min(3, inc.stars[id] || 0));
  out.bytes = Math.max(totalBytes(out.stars), 0);
  out.code = Object.assign({}, out.code || {});
  out.codeAt = Object.assign({}, out.codeAt || {});
  /* drafts from an older version of the course come up to this one first (those of changed tasks go); a newer
     version's are left alone */
  const up = inc.courseVer <= COURSE_VER ? upgradeDrafts(JSON.parse(JSON.stringify({ courseVer: inc.courseVer, code: inc.code, codeAt: inc.codeAt, won: inc.won }))) : null;
  const incCode = up ? up.code : {};
  for (const k in incCode) {
    const mine = out.codeAt[k] || 0, theirs = up.codeAt[k] || 0;
    if (out.code[k] === undefined || theirs > mine) { out.code[k] = incCode[k]; out.codeAt[k] = theirs; }
  }
  /* the code that passed each level: what's already there stays, the rest comes in */
  out.won = Object.assign({}, up ? up.won : {}, out.won || {});
  const progs = new Map((out.programs || []).map((p) => [p.id, p]));
  for (const p of inc.programs || []) {
    if (!p || typeof p.code !== "string") continue;
    const mine = progs.get(p.id);
    if (!mine || (p.mtime || 0) > (mine.mtime || 0)) progs.set(p.id, Object.assign({}, p));
  }
  out.programs = [...progs.values()];
  out.tutorialDone = !!(out.tutorialDone || inc.tutorialDone);
  /* a scene seen on one device is seen everywhere */
  out.scenes = Object.assign({}, inc.scenes || {}, out.scenes || {});
  for (const k in out.scenes) if (out.scenes[k] !== true) delete out.scenes[k];
  /* the project: the one already chosen here stays, otherwise the other copy's */
  out.project = out.project || inc.project || null;
  /* the databases of the Lab: the copy changed last */
  if ((inc.dbAt || 0) > (out.dbAt || 0) && inc.dbfiles && typeof inc.dbfiles === "object") { out.dbfiles = Object.assign({}, inc.dbfiles); out.dbAt = inc.dbAt; }
  out.lastBackup = [out.lastBackup, inc.lastBackup].filter(Boolean).sort().pop() || null;
  out.updatedAt = Math.max(out.updatedAt || 0, inc.updatedAt || 0);
  return out;
}

Object.assign(UI.it, {
  guest: "Ospite", account: "Account", acctAria: (n) => `Account: ${n}`,
  acctGuestText: "Stai usando Arcode come ospite: i progressi restano su questo dispositivo. Con un account ognuno ha i suoi progressi, anche se usate lo stesso dispositivo. Presto potrai anche ritrovarli su altri dispositivi.",
  createAccount: "Crea account", login: "Accedi", logout: "Esci", loginAs: (u) => `Accedi come ${u}`, onThisDevice: "Account su questo dispositivo",
  username: "Nome utente", password: "Password", password2: "Ripeti la password", newPassword: "Nuova password", oldPassword: "Password attuale",
  userRule: "Da 3 a 20 caratteri: lettere, numeri e _", passRule: "Almeno 8 caratteri.",
  carry: "Sposta nell'account i progressi di questo dispositivo",
  errUser: "Il nome utente deve avere da 3 a 20 caratteri tra lettere, numeri e _.", errTaken: "Su questo dispositivo esiste già un account con questo nome.",
  errPass: "La password deve avere almeno 8 caratteri.", errMatch: "Le due password non coincidono.",
  errLogin: "Nome utente o password non corretti.", errRecovery: "Codice di recupero non corretto.", errNoAccount: "Non c'è un account con questo nome su questo dispositivo.",
  errCrypto: "Questo browser non permette di proteggere le password. Apri Arcode dal link https.",
  created: "Account creato!", recoveryTitle: "Il tuo codice di recupero",
  recoveryText: "Ti serve se dimentichi la password: senza, non c'è modo di rientrare. Copialo o scrivilo in un posto sicuro: per sicurezza non lo mostreremo più. Se lo perdi, dal tuo account puoi crearne uno nuovo.",
  copy2: "Copia", copied2: "Copiato", continue: "Continua", forgot: "Password dimenticata?", recoveryCode: "Codice di recupero",
  resetPass: "Imposta la nuova password", passChanged: "Password cambiata.", changePass: "Cambia password",
  newRecoveryBtn: "Nuovo codice di recupero", newRecoveryInfo: "Il vecchio codice smetterà di funzionare.",
  since: (d) => `Su questo dispositivo dal ${d}`, acctStats: (s, b) => `★ ${s} · ${b}`,
  deleteAcct: "Elimina account da questo dispositivo", deleteWarn: "Verranno cancellati da questo dispositivo l'account e tutti i suoi progressi. Se non li hai salvati con il codice di salvataggio, non potrai recuperarli.",
  deleteYes: "Elimina definitivamente", back: "← Indietro",
  syncTitle: "Sincronizzazione online", syncSoon: "In arrivo: accedendo con questo account da un altro dispositivo ritroverai i tuoi progressi. Per ora puoi spostarli con il codice di salvataggio, nelle impostazioni.",
  loggedIn: (u) => `Ciao, ${u}!`, loggedOut: "Sei uscito: ora stai usando Arcode come ospite.", welcomeBack: (u) => `Bentornato, ${u}!`,
  merged: "Progressi uniti a quelli che avevi già."
});
Object.assign(UI.en, {
  guest: "Guest", account: "Account", acctAria: (n) => `Account: ${n}`,
  acctGuestText: "You're using Arcode as a guest: progress stays on this device. With an account everyone keeps their own progress, even on a shared device. Soon you'll also find it on your other devices.",
  createAccount: "Create account", login: "Log in", logout: "Log out", loginAs: (u) => `Log in as ${u}`, onThisDevice: "Accounts on this device",
  username: "Username", password: "Password", password2: "Repeat the password", newPassword: "New password", oldPassword: "Current password",
  userRule: "3 to 20 characters: letters, numbers and _", passRule: "At least 8 characters.",
  carry: "Move this device's progress into the account",
  errUser: "The username must have 3 to 20 characters among letters, numbers and _.", errTaken: "There's already an account with this name on this device.",
  errPass: "The password must have at least 8 characters.", errMatch: "The two passwords don't match.",
  errLogin: "Wrong username or password.", errRecovery: "Wrong recovery code.", errNoAccount: "There's no account with this name on this device.",
  errCrypto: "This browser can't protect passwords. Open Arcode from its https link.",
  created: "Account created!", recoveryTitle: "Your recovery code",
  recoveryText: "You'll need it if you forget your password: without it there's no way back in. Copy it or write it somewhere safe: for safety we won't show it again. If you lose it, you can create a new one from your account.",
  copy2: "Copy", copied2: "Copied", continue: "Continue", forgot: "Forgot your password?", recoveryCode: "Recovery code",
  resetPass: "Set the new password", passChanged: "Password changed.", changePass: "Change password",
  newRecoveryBtn: "New recovery code", newRecoveryInfo: "The old code will stop working.",
  since: (d) => `On this device since ${d}`, acctStats: (s, b) => `★ ${s} · ${b}`,
  deleteAcct: "Delete account from this device", deleteWarn: "The account and all its progress will be deleted from this device. If you haven't saved them with the save code, you won't be able to get them back.",
  deleteYes: "Delete for good", back: "← Back",
  syncTitle: "Online sync", syncSoon: "Coming soon: logging in with this account on another device, you'll find your progress there. For now you can move it with the save code, in Settings.",
  loggedIn: (u) => `Hi, ${u}!`, loggedOut: "You logged out: you're now using Arcode as a guest.", welcomeBack: (u) => `Welcome back, ${u}!`,
  merged: "Progress merged with what you already had."
});

/* ================= Opening scene ================= */
/* The bug the mascots chase: drawn like a mascot, so it gets the same outline and shading */
const BUG_M = { name: "Bug", color: "#e5534b",
  body: (l) => { pxEll(l, 17, 26, 7.5, 5, "#e5534b"); pxEll(l, 25.5, 25.5, 4, 3.6, "#4a4f68"); },
  det: (l) => { const K = PX_K; pxRect(l, 12, 23, 2, 2, K); pxRect(l, 16, 22, 2, 2, K); pxRect(l, 14, 27, 2, 2, K); pxRect(l, 19, 26, 2, 2, K); pxRect(l, 11, 25, 9, 1, "#f08a80"); },
  fc: "#ffffff", hl: false, ck: false, pupil: PX_K, eyes: [24, 27], ey: 23, m: null, sw: [31, 18], bub: null,
  extra: (F, e) => { const K = PX_K; if (e !== "o") { pxPut(F, 25, 24, K); pxPut(F, 28, 24, K); } pxPut(F, 25, 20, K); pxPut(F, 24, 19, K); pxPut(F, 28, 20, K); pxPut(F, 29, 19, K); } };
/* Tiny pixel glyphs that fly out of the fight */
const GLYPHS = {
  star: ["..#..", "..#..", "##.##", "..#..", "..#.."],
  "{": [".##", ".#.", "#..", ".#.", ".##"],
  "}": ["##.", ".#.", "..#", ".#.", "##."],
  "!": ["##", "##", "##", "..", "##"],
  "#": [".#.#.", "#####", ".#.#.", "#####", ".#.#."],
  "<": ["..#", ".#.", "#..", ".#.", "..#"],
  ">": ["#..", ".#.", "..#", ".#.", "#.."],
  check: ["........#", ".......##", "#.....##.", "##...##..", ".##.##...", "..###....", "...#....."]
};
/* The scenes' pixel font: digits and the few letters they write, 5 pixels high */
const FONT5 = {
  "0": ["###", "#.#", "#.#", "#.#", "###"], "1": [".#.", "##.", ".#.", ".#.", "###"], "2": ["###", "..#", "###", "#..", "###"],
  "3": ["###", "..#", ".##", "..#", "###"], "4": ["#.#", "#.#", "###", "..#", "..#"], "5": ["###", "#..", "###", "..#", "###"],
  "6": ["###", "#..", "###", "#.#", "###"], "7": ["###", "..#", ".#.", ".#.", ".#."], "8": ["###", "#.#", "###", "#.#", "###"],
  "9": ["###", "#.#", "###", "..#", "###"], A: [".#.", "#.#", "###", "#.#", "#.#"], E: ["###", "#..", "##.", "#..", "###"],
  G: [".##", "#..", "#.#", "#.#", ".##"], M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"], O: [".#.", "#.#", "#.#", "#.#", ".#."],
  R: ["##.", "#.#", "##.", "#.#", "#.#"], V: ["#.#", "#.#", "#.#", "#.#", ".#."], "?": ["##.", "..#", ".#.", "...", ".#."], " ": ["..", "..", "..", "..", ".."]
};
/* Who runs in first, where they land after the fight, and the order of the line-up */
const CAST = ["cursy", "bit", "pip", "graffa", "floppy", "papera"];
const CHASE = ["pip", "bit", "cursy", "graffa", "floppy", "papera"];
const SCATTER = [-34, 34, -60, 60, -86, 86];
/* Timeline of the opening, in seconds */
const TL = { bug0: 0.3, bug1: 1.5, turn: 1.6, enter: 0.5, gap: 0.2, hit: 1.95, poof: 3.1, land: 3.45, fix: 3.75, jump: 4.05, lined: 4.75, logo: 4.55, card: 5.05 };

Object.assign(UI.it, {
  introTag: "Impara a programmare, un livello alla volta.", introSkip: "Salta ›",
  introBug: "! un bug è scappato", introFixed: "✓ bug risolto", introReady: "✓ pronto",
  introAria: "Le mascotte di Arcode inseguono un bug e lo risolvono",
  or: "oppure", asGuest: "Entra come ospite", setIntro: "Animazione d'apertura", introOn: "Attiva", introOff: "Spenta"
});
Object.assign(UI.en, {
  introTag: "Learn to code, one level at a time.", introSkip: "Skip ›",
  introBug: "! a bug escaped", introFixed: "✓ bug fixed", introReady: "✓ ready",
  introAria: "The Arcode mascots chase a bug and fix it",
  or: "or", asGuest: "Continue as guest", setIntro: "Opening animation", introOn: "On", introOff: "Off"
});

/* ================= The Lab's special commands, for trying the course ================= */
Object.assign(UI.it, {
  celeWorldEnd: (w, o) => `Hai finito il mondo ${w}! Nel mondo ${o} ti aspetta ancora un pezzo di strada.`,
  celeGoWorld: (o) => `Continua in ${o} →`,
  cmdWorldsOn: (w) => `Tutti i mondi pronti sono aperti: ${w}.`,
  cmdWorldsOff: "I mondi tornano ad aprirsi con i progressi.",
  cmdLevelsOn: "Tutti i livelli sono aperti, in ogni mondo: li apri dalla mappa senza finire quelli prima. Le stelle restano quelle vere.",
  cmdLevelsOff: "I livelli tornano ad aprirsi uno dopo l'altro.",
  cmdList: "Comandi speciali (da soli nell'editor, poi Esegui): sblocca mondi · sblocca livelli · sblocca tutto · blocca mondi · blocca livelli · blocca tutto · scena sql",
  cmdScene: "Ecco di nuovo la scena di Nocciola.",
  /* the scene of the SQL world's first opening */
  sceneSay: "Io non dimentico niente. Cominciamo?", sceneGo: "Sì, cominciamo!",
  sceneAria: "Pip gioca e fa 120 punti, ma a fine partita le cifre cadono e si spengono. Nocciola le raccoglie nel suo borsone e, alla partita dopo, gliele restituisce."
});
Object.assign(UI.en, {
  celeWorldEnd: (w, o) => `You finished the ${w} world! In the ${o} world there's still some road waiting for you.`,
  celeGoWorld: (o) => `Continue in ${o} →`,
  cmdWorldsOn: (w) => `Every world that's ready is open: ${w}.`,
  cmdWorldsOff: "Worlds go back to opening with progress.",
  cmdLevelsOn: "Every level is open, in every world: you open them from the map without finishing the ones before. The stars stay the real ones.",
  cmdLevelsOff: "Levels go back to opening one after the other.",
  cmdList: "Special commands (alone in the editor, then Run): unlock worlds · unlock levels · unlock all · lock worlds · lock levels · lock all · scene sql",
  cmdScene: "Here's Nocciola's scene again.",
  sceneSay: "I never forget anything. Shall we start?", sceneGo: "Yes, let's start!",
  sceneAria: "Pip plays and scores 120 points, but when the game ends the digits fall and fade. Nocciola catches them in her bag and, at the next game, gives them back."
});

/* ================= The SQL world: words, colours, explanations ================= */
Object.assign(UI.it, {
  opensAfter: "Si apre in Python, alla parte 7 del progetto",
  lockedMsg: (n) => `${n} si apre quando finisci la parte 7 del tuo progetto in Python: lì scopri perché serve.`,
  newBadge: "NUOVO",
  sqlNoticeTitle: "Python da solo non ha memoria",
  sqlNotice: "Hai visto? La partita finisce e i tuoi punti spariscono: quando un programma finisce, le sue variabili si cancellano, e la volta dopo il gioco non si ricorda di te. Per ricordare serve un database, e con un database si parla in SQL. Si è aperto un mondo nuovo: ti aspetto lì!",
  sqlNoticeGo: "Vai al mondo SQL", sqlNoticeLater: "Continua con Python",
  fileExampleSql: "esempio.sql", newNameSql: (k) => `query${k}.sql`,
  sqlBasic: "SQL ha bisogno del Python completo, che qui non si è caricato.",
  sqlCmd: (db, f) => `$ sqlite3 ${db} < ${f}`,
  sqlRows: (n) => (n === 1 ? "1 riga" : `${n} righe`), sqlMore: (k) => `ne mostro le prime ${k}`,
  sqlInfo: (v, n, name) => {
    const k = n === 1 ? 0 : 1;
    if (v === "INSERT") return `✓ ${n} ${["riga inserita", "righe inserite"][k]}`;
    if (v === "UPDATE") return `✓ ${n} ${["riga modificata", "righe modificate"][k]}`;
    if (v === "DELETE") return `✓ ${n} ${["riga cancellata", "righe cancellate"][k]}`;
    if (v === "CREATE") return `✓ creata: ${name}`;
    if (v === "DROP") return `✓ eliminata: ${name}`;
    if (v === "ALTER") return `✓ modificata: ${name}`;
    if (v === "BEGIN") return "✓ transazione aperta: le modifiche restano in sospeso fino a COMMIT";
    if (v === "COMMIT" || v === "END") return "✓ transazione salvata";
    if (v === "ROLLBACK") return "✓ transazione annullata: tutto torna com'era al BEGIN";
    if (v === "OPEN") return "⚠ Il file è finito con una transazione aperta, senza COMMIT: SQLite l'ha annullata.";
    if (v === "PRAGMA") return "✓ PRAGMA: un'impostazione di SQLite è cambiata";
    return `✓ ${v}`;
  },
  sqlErr: "Errore SQL", sqlErrLine: (n) => `riga ${n}:`,
  sqlTesting: "Confronto il risultato con quello giusto, anche su altri dati…",
  sqlNotYet: "✗ La domanda funziona, ma il risultato non è ancora quello che chiede l'esercizio.",
  sqlCheckBroken: "Non sono riuscito a fare la verifica: riprova.",
  sqlHidden: "Con i dati della lezione va bene, ma la verifica nascosta ha provato le tue domande su un'altra copia del database, con altri dati, e lì il risultato non torna.",
  sqlHiddenTip: "Le domande devono funzionare con qualsiasi dato: niente valori scritti a mano al posto della condizione.",
  sqlWhyError: (m) => `lì SQLite dà un errore: ${m}`,
  sqlWhyResults: (e, g) => `servono ${e} ${e === 1 ? "tabella" : "tabelle"} di risultato (una per ogni SELECT), le tue domande ne danno ${g}.`,
  sqlWhyNoResult: "manca la SELECT che mostra il risultato.",
  sqlWhyCols: (n, names, m, got) => `il risultato deve avere ${n} ${n === 1 ? "colonna" : "colonne"} (${names}), il tuo ne ha ${m} (${got}).`,
  sqlWhyNames: (e, g) => `le colonne devono essere ${e}, in quest'ordine; le tue sono ${g}.`,
  sqlWhyRows: (e, g) => `servono ${e} ${e === 1 ? "riga" : "righe"}, il tuo risultato ne ha ${g}.`,
  sqlWhyValues: "le righe sono tante quante servono, ma non sono quelle giuste.",
  sqlWhyOrder: (k, e, g) => `le righe sono quelle giuste ma in un altro ordine: alla riga ${k} serve ${e}, c'è ${g}.`,
  sqlWhyNoTable: (n) => `la tabella ${n} non c'è.`,
  sqlWhyStateCols: (n, e, g) => `la tabella ${n} deve avere le colonne ${e}, ha ${g}.`,
  sqlWhyState: (n, e, g) => `dopo le tue istruzioni la tabella ${n} non è come dovrebbe${e !== g ? `: ha ${g} righe invece di ${e}` : ""}.`,
  sqlWhySchema: (n, c, rule, e) => `nella tabella ${n} la colonna ${c} non è fatta come chiede la consegna: ${{ type: `dovrebbe essere di tipo ${e}`, pk: e ? "dovrebbe essere la chiave (PRIMARY KEY)" : "non dovrebbe essere la chiave", notnull: e ? "dovrebbe essere obbligatoria (NOT NULL)" : "non dovrebbe essere obbligatoria", default: e === null ? "non dovrebbe avere un DEFAULT" : `dovrebbe avere DEFAULT ${e}`, unique: e ? "non dovrebbe ammettere doppioni (UNIQUE)" : "non dovrebbe avere UNIQUE" }[rule]}.`,
  sqlMissing: (r) => `manca per esempio la riga: ${r}`, sqlExtra: (r) => `c'è una riga che non dovrebbe esserci: ${r}`,
  sqlWhichTable: (k) => `(è la tabella n. ${k} del risultato)`,
  dbTitle: "Database", dbTables: (n) => `${n} tabelle`, dbRowsN: (n) => (n === 1 ? "1 riga" : `${n} righe`),
  dbTap: "Tocca una tabella per vederne le colonne e le righe.", dbShowing: (t) => `La tabella ${t}:`,
  secDb: "Database", dbLabIntro: (f) => `I file .sql del Lab lavorano su <code>${f}</code>, che resta salvato anche quando chiudi l'app. Anche un programma Python può aprirlo: <code>sqlite3.connect("${f}")</code>.`,
  dbLabTables: "Le sue tabelle adesso:", dbLabEmpty: "Il database non ha ancora tabelle.", dbLabWait: "Leggo il database…",
  dbReset: "↺ Ricomincia il database", dbResetQ: "Il database torna com'era all'inizio: quello che hai aggiunto o cambiato si perde.",
  dbResetYes: "Sì, ricomincia", dbResetDone: "Il database è tornato com'era all'inizio.",
  sqlPs: "sqlite> ", sqlPsCont: "   ...> ",
  sqlTermHint: " · scrivi SQL dopo sqlite>, con ; alla fine",
  sqlNew: "+ .sql", pyNew: "+ .py",
  sqlLevelReady: "SQLite è pronto: scrivi la domanda nell'editor e premi Esegui, oppure provane una qui sotto dopo sqlite> (finisce con ;).",
  sqlDotHelp: "Comandi: .tables (le tabelle), .schema nome (com'è fatta una tabella). Le domande SQL finiscono con ;"
});
Object.assign(UI.en, {
  opensAfter: "Opens in Python, at part 7 of the project",
  lockedMsg: (n) => `${n} opens when you finish part 7 of your project in Python: that's where you find out why it's needed.`,
  newBadge: "NEW",
  sqlNoticeTitle: "Python alone has no memory",
  sqlNotice: "Did you see? The game ends and your points vanish: when a program ends, its variables are wiped, and next time the game doesn't remember you. To remember you need a database, and you talk to a database in SQL. A new world has opened: I'll wait for you there!",
  sqlNoticeGo: "Go to the SQL world", sqlNoticeLater: "Carry on with Python",
  fileExampleSql: "example.sql", newNameSql: (k) => `query${k}.sql`,
  sqlBasic: "SQL needs the full Python, which didn't load here.",
  sqlCmd: (db, f) => `$ sqlite3 ${db} < ${f}`,
  sqlRows: (n) => (n === 1 ? "1 row" : `${n} rows`), sqlMore: (k) => `showing the first ${k}`,
  sqlInfo: (v, n, name) => {
    const s = n === 1 ? "row" : "rows";
    if (v === "INSERT") return `✓ ${n} ${s} inserted`;
    if (v === "UPDATE") return `✓ ${n} ${s} updated`;
    if (v === "DELETE") return `✓ ${n} ${s} deleted`;
    if (v === "CREATE") return `✓ created: ${name}`;
    if (v === "DROP") return `✓ dropped: ${name}`;
    if (v === "ALTER") return `✓ altered: ${name}`;
    if (v === "BEGIN") return "✓ transaction open: the changes stay pending until COMMIT";
    if (v === "COMMIT" || v === "END") return "✓ transaction saved";
    if (v === "ROLLBACK") return "✓ transaction undone: everything is back as it was at BEGIN";
    if (v === "OPEN") return "⚠ The file ended with a transaction still open, without COMMIT: SQLite undid it.";
    if (v === "PRAGMA") return "✓ PRAGMA: a setting of SQLite changed";
    return `✓ ${v}`;
  },
  sqlErr: "SQL error", sqlErrLine: (n) => `line ${n}:`,
  sqlTesting: "Comparing the result with the right one, on other data too…",
  sqlNotYet: "✗ The question runs, but the result isn't yet what the exercise asks for.",
  sqlCheckBroken: "I couldn't run the check: try again.",
  sqlHidden: "It works on the lesson's data, but the hidden check tried your statements on another copy of the database, with other data, and there the result is wrong.",
  sqlHiddenTip: "The statements must work with any data: no values written by hand instead of the condition.",
  sqlWhyError: (m) => `there SQLite gives an error: ${m}`,
  sqlWhyResults: (e, g) => `${e} result ${e === 1 ? "table is" : "tables are"} needed (one for each SELECT), your statements give ${g}.`,
  sqlWhyNoResult: "the SELECT that shows the result is missing.",
  sqlWhyCols: (n, names, m, got) => `the result must have ${n} ${n === 1 ? "column" : "columns"} (${names}), yours has ${m} (${got}).`,
  sqlWhyNames: (e, g) => `the columns must be ${e}, in this order; yours are ${g}.`,
  sqlWhyRows: (e, g) => `${e} ${e === 1 ? "row is" : "rows are"} needed, your result has ${g}.`,
  sqlWhyValues: "there are as many rows as needed, but they aren't the right ones.",
  sqlWhyOrder: (k, e, g) => `the rows are the right ones but in another order: row ${k} should be ${e}, it's ${g}.`,
  sqlWhyNoTable: (n) => `the table ${n} isn't there.`,
  sqlWhyStateCols: (n, e, g) => `the table ${n} must have the columns ${e}, it has ${g}.`,
  sqlWhyState: (n, e, g) => `after your statements the table ${n} isn't as it should be${e !== g ? `: it has ${g} rows instead of ${e}` : ""}.`,
  sqlWhySchema: (n, c, rule, e) => `in the table ${n} the column ${c} isn't made as the task asks: ${{ type: `it should be of type ${e}`, pk: e ? "it should be the key (PRIMARY KEY)" : "it shouldn't be the key", notnull: e ? "it should be required (NOT NULL)" : "it shouldn't be required", default: e === null ? "it shouldn't have a DEFAULT" : `it should have DEFAULT ${e}`, unique: e ? "it shouldn't allow duplicates (UNIQUE)" : "it shouldn't have UNIQUE" }[rule]}.`,
  sqlMissing: (r) => `missing, for example, the row: ${r}`, sqlExtra: (r) => `there's a row that shouldn't be there: ${r}`,
  sqlWhichTable: (k) => `(it's result table no. ${k})`,
  dbTitle: "Database", dbTables: (n) => `${n} tables`, dbRowsN: (n) => (n === 1 ? "1 row" : `${n} rows`),
  dbTap: "Tap a table to see its columns and rows.", dbShowing: (t) => `The ${t} table:`,
  secDb: "Database", dbLabIntro: (f) => `The Lab's .sql files work on <code>${f}</code>, which stays saved even when you close the app. A Python program can open it too: <code>sqlite3.connect("${f}")</code>.`,
  dbLabTables: "Its tables now:", dbLabEmpty: "The database has no tables yet.", dbLabWait: "Reading the database…",
  dbReset: "↺ Start the database again", dbResetQ: "The database goes back to how it was at the start: what you added or changed is lost.",
  dbResetYes: "Yes, start again", dbResetDone: "The database is back to how it was at the start.",
  sqlPs: "sqlite> ", sqlPsCont: "   ...> ",
  sqlTermHint: " · type SQL after sqlite>, ending with ;",
  sqlNew: "+ .sql", pyNew: "+ .py",
  sqlLevelReady: "SQLite is ready: write the question in the editor and press Run, or try one below after sqlite> (it ends with ;).",
  sqlDotHelp: "Commands: .tables (the tables), .schema name (how a table is made). SQL questions end with ;"
});

/* Colours for SQL, as for Python: keywords, functions, text, numbers, comments, blanks to fill */
function highlightSql(src) {
  const re = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*(?:'|$))|("(?:[^"]|"")*(?:"|$))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)/g;
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    out += escHtml(src.slice(last, m.index));
    const s = escHtml(m[0]);
    if (m[1]) out += `<span class="t-c">${s}</span>`;
    else if (m[2]) out += `<span class="t-s">${s}</span>`;
    else if (m[3]) out += s;
    else if (m[4]) out += `<span class="t-n">${s}</span>`;
    else {
      const w = m[5], W = w.toUpperCase();
      if (/^_{3,}$/.test(w)) out += `<span class="t-blank">${s}</span>`;
      else if (SQL_CONST.has(W)) out += `<span class="t-v">${s}</span>`;
      else if (SQL_KW.has(W)) out += `<span class="t-k">${s}</span>`;
      else if (SQL_FN.has(W) && /^\s*\(/.test(src.slice(re.lastIndex))) out += `<span class="t-b">${s}</span>`;
      else out += s;
    }
    last = re.lastIndex;
  }
  return out + escHtml(src.slice(last));
}
/* A Python string that holds SQL gets SQL's colours: two languages in one program */
function sqlInPy(tok) {
  const m = /^([rRbBfFuU]{0,2})("""|'''|"|')([\s\S]*?)(\2)?$/.exec(tok);
  if (!m || !/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|WITH|PRAGMA)\b/i.test(m[3])) return null;
  return `<span class="t-s">${escHtml(m[1] + m[2])}</span><span class="t-sql">${highlightSql(m[3])}</span>${m[4] ? `<span class="t-s">${escHtml(m[4])}</span>` : ""}`;
}

/* A result table as text, the same way for the predictions and their checks: columns padded, one row per line */
function sqlTextTable(cols, rows) {
  const cell = (v) => (v === null || v === undefined ? "NULL" : String(v));
  const all = [cols].concat(rows).map((r) => r.map(cell));
  const w = cols.map((_, k) => Math.max(...all.map((r) => r[k].length)));
  return all.map((r) => r.map((c, k) => (k < r.length - 1 ? c.padEnd(w[k]) : c)).join(" | ")).join("\n");
}

/* What an SQLite message means, in plain words. line: the text of the line it points at (to spot a misspelled keyword) */
const SQL_SPELL = ["SELECT", "FROM", "WHERE", "ORDER", "GROUP", "HAVING", "LIMIT", "DISTINCT", "INSERT", "INTO", "VALUES", "UPDATE", "DELETE",
  "CREATE", "TABLE", "JOIN", "BETWEEN", "LIKE", "NULL", "AND", "NOT", "DESC"];
function editDist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i].concat(new Array(b.length).fill(0)));
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : Infinity);
  return d[a.length][b.length];
}
function sqlMisspelt(line) {
  for (const w of String(line || "").replace(/'(?:[^']|'')*'?/g, " ").match(/[A-Za-z]{3,}/g) || []) {
    const W = w.toUpperCase();
    if (SQL_KW.has(W) || SQL_FN.has(W)) continue;
    const k = SQL_SPELL.find((x) => editDist(W, x) <= (x.length > 4 ? 2 : 1));
    if (k) return [w, k];
  }
  return null;
}
const SQL_HINTS = {
  it: [
    [/no such table: (\S+)/, (m) => `Non c'è una tabella che si chiama ${m[1]}: controlla il nome nel riquadro Database, lettera per lettera.`],
    [/no such column: (\S+)/, (m) => `Non c'è una colonna che si chiama ${m[1]} nelle tabelle di questa domanda: controlla il nome nel riquadro Database, e che la tabella dopo FROM sia quella giusta. Un testo invece va tra apici: '${m[1]}'.`],
    [/incomplete input/, () => "La domanda è finita a metà: manca qualcosa alla fine, per esempio la condizione dopo WHERE, una parentesi o l'apice che chiude un testo."],
    [/unrecognized token: "'/, () => "Un testo è aperto con l'apice ' ma non è chiuso: ogni testo va tra due apici, come 'Roma'."],
    [/ambiguous column name: (\S+)/, (m) => `La colonna ${m[1]} c'è in più di una tabella: scrivi da quale delle due, con il nome della tabella (o la sua sigla) e il punto davanti.`],
    [/no such function: (\S+)/, (m) => `${m[1]} non è una funzione di SQLite: controlla come si scrive.`],
    [/misuse of aggregate/, () => "COUNT, SUM, AVG, MIN e MAX non si possono usare dentro WHERE, che guarda una riga alla volta: per scegliere i gruppi si usa HAVING."],
    [/(\d+) values for (\d+) columns|has (\d+) columns but (\d+) values/, () => "Il numero dei valori non è quello delle colonne: ne serve esattamente uno per ogni colonna."],
    [/UNIQUE constraint failed: (\S+)/, (m) => `In ${m[1]} c'è già una riga con questo valore, e la regola della tabella non vuole doppioni.`],
    [/NOT NULL constraint failed: (\S+)/, (m) => `${m[1]} non può restare vuota: la regola NOT NULL vuole un valore.`],
    [/CHECK constraint failed/, () => "Il valore non rispetta la regola CHECK della tabella."],
    [/FOREIGN KEY constraint failed/, () => "Il numero scritto non corrisponde a nessuna riga della tabella collegata."],
    [/table (\S+) already exists/, (m) => `La tabella ${m[1]} c'è già: per rifarla da capo serve prima DROP TABLE ${m[1]};`],
    [/has no column named (\S+)/, (m) => `La tabella non ha una colonna ${m[1]}: controlla i nomi tra parentesi dopo INSERT INTO.`],
    [/datatype mismatch/, () => "Il valore non è del tipo giusto per questa colonna: per esempio un testo dove serve un numero intero."],
    [/near "(.*?)": syntax error/, (m) => `SQLite si è perso vicino a «${m[1]}»: controlla le parole chiave, le virgole tra le colonne e gli apici dei testi.`]
  ],
  en: [
    [/no such table: (\S+)/, (m) => `There's no table called ${m[1]}: check the name in the Database box, letter by letter.`],
    [/no such column: (\S+)/, (m) => `There's no column called ${m[1]} in this question's tables: check the name in the Database box, and that the table after FROM is the right one. A piece of text, instead, goes between quotes: '${m[1]}'.`],
    [/incomplete input/, () => "The question stops halfway: something's missing at the end, for example the condition after WHERE, a bracket or the quote that closes a text."],
    [/unrecognized token: "'/, () => "A text is opened with the quote ' but never closed: every text goes between two quotes, like 'Rome'."],
    [/ambiguous column name: (\S+)/, (m) => `The column ${m[1]} is in more than one table: say which one, with the table's name (or its short name) and a dot in front.`],
    [/no such function: (\S+)/, (m) => `${m[1]} isn't an SQLite function: check how it's spelt.`],
    [/misuse of aggregate/, () => "COUNT, SUM, AVG, MIN and MAX can't go inside WHERE, which looks at one row at a time: to choose groups, use HAVING."],
    [/(\d+) values for (\d+) columns|has (\d+) columns but (\d+) values/, () => "The number of values isn't the number of columns: you need exactly one for each column."],
    [/UNIQUE constraint failed: (\S+)/, (m) => `${m[1]} already has a row with this value, and the table's rule wants no duplicates.`],
    [/NOT NULL constraint failed: (\S+)/, (m) => `${m[1]} can't stay empty: the NOT NULL rule wants a value.`],
    [/CHECK constraint failed/, () => "The value doesn't respect the table's CHECK rule."],
    [/FOREIGN KEY constraint failed/, () => "The number written doesn't match any row of the linked table."],
    [/table (\S+) already exists/, (m) => `The table ${m[1]} is already there: to make it again from scratch you first need DROP TABLE ${m[1]};`],
    [/has no column named (\S+)/, (m) => `The table has no column ${m[1]}: check the names in brackets after INSERT INTO.`],
    [/datatype mismatch/, () => "The value isn't the right type for this column: for example a text where a whole number is needed."],
    [/near "(.*?)": syntax error/, (m) => `SQLite got lost near "${m[1]}": check the keywords, the commas between the columns and the quotes around texts.`]
  ]
};
function sqlHint(msg, lang, line) {
  const typo = /syntax error|no such column/.test(msg) ? sqlMisspelt(line) : null;
  if (typo) return lang === "en" ? `"${typo[0]}" looks like ${typo[1]} misspelt.` : `«${typo[0]}» sembra ${typo[1]} scritto male.`;
  for (const [re, f] of SQL_HINTS[lang === "en" ? "en" : "it"]) { const m = re.exec(msg); if (m) return f(m); }
  return "";
}

/* The Lab's cheat sheet in the SQL world: SQL's lines, and Python's to reach the database */
const CHEAT_SQL = [
  ["SELECT * FROM giocatori;", "SELECT * FROM players;", "tutte le colonne e tutte le righe", "every column and every row"],
  ["SELECT nome, citta FROM giocatori;", "SELECT name, city FROM players;", "solo alcune colonne", "only some columns"],
  ["WHERE citta = 'Roma' AND monete > 50", "WHERE city = 'Rome' AND coins > 50", "solo le righe che rispettano la condizione", "only the rows that meet the condition"],
  ["ORDER BY punti DESC LIMIT 5", "ORDER BY score DESC LIMIT 5", "in ordine dal più alto, solo le prime 5", "highest first, only the first 5"],
  ["SELECT COUNT(*), AVG(punti) FROM partite;", "SELECT COUNT(*), AVG(score) FROM matches;", "contare e fare la media", "count and average"],
  ["GROUP BY gioco HAVING COUNT(*) > 2", "GROUP BY game HAVING COUNT(*) > 2", "un risultato per gruppo, solo i gruppi grandi", "one result per group, only the big groups"],
  ["JOIN giochi g ON g.id = p.gioco", "JOIN games g ON g.id = m.game", "unire due tabelle con la chiave", "join two tables on the key"],
  ["INSERT INTO giochi (titolo) VALUES ('Pong');", "INSERT INTO games (title) VALUES ('Pong');", "aggiungere una riga", "add a row"],
  ["UPDATE giocatori SET monete = 10 WHERE id = 3;", "UPDATE players SET coins = 10 WHERE id = 3;", "cambiare righe (senza WHERE: tutte!)", "change rows (without WHERE: all of them!)"],
  ["DELETE FROM partite WHERE punti = 0;", "DELETE FROM matches WHERE score = 0;", "cancellare righe", "delete rows"],
  ["CREATE TABLE tornei (id INTEGER PRIMARY KEY, nome TEXT UNIQUE);", "CREATE TABLE tournaments (id INTEGER PRIMARY KEY, name TEXT UNIQUE);", "una tabella nuova, con la sua chiave", "a new table, with its key"],
  ["WHERE punti = (SELECT MAX(punti) FROM partite)", "WHERE score = (SELECT MAX(score) FROM matches)", "una domanda dentro la domanda", "a question inside the question"],
  ["CASE WHEN monete >= 100 THEN 'ricco' ELSE 'no' END", "CASE WHEN coins >= 100 THEN 'rich' ELSE 'no' END", "decidere il valore di una colonna", "decide a column's value"],
  ["CREATE VIEW ricchi AS SELECT nome FROM giocatori WHERE monete > 100;", "CREATE VIEW rich AS SELECT name FROM players WHERE coins > 100;", "una domanda salvata con un nome", "a question saved with a name"],
  ["RANK() OVER (PARTITION BY gioco ORDER BY punti DESC)", "RANK() OVER (PARTITION BY game ORDER BY score DESC)", "la posizione in classifica, gruppo per gruppo", "the leaderboard position, group by group"],
  ["con = sqlite3.connect(\"sala_giochi.db\")", "con = sqlite3.connect(\"arcade.db\")", "Python: aprire il database", "Python: open the database", true],
  ["righe = con.execute(\"SELECT nome FROM giocatori\").fetchall()", "rows = con.execute(\"SELECT name FROM players\").fetchall()", "Python: tutte le righe, una tupla per riga", "Python: all the rows, a tuple per row", true],
  ["n = con.execute(\"SELECT COUNT(*) FROM partite\").fetchone()[0]", "n = con.execute(\"SELECT COUNT(*) FROM matches\").fetchone()[0]", "Python: una riga sola (None se non c'è)", "Python: a single row (None if there's none)", true],
  ["con.execute(\"SELECT nome FROM giocatori WHERE id = ?\", [3])", "con.execute(\"SELECT name FROM players WHERE id = ?\", [3])", "Python: un valore da fuori, con il punto di domanda", "Python: a value from outside, with the question mark", true],
  ["con.commit()", "con.commit()", "Python: salvare davvero le modifiche nel file", "Python: really save the changes in the file", true]
];

/* The Lab's examples for the SQL world: a question on the Lab's database, and Python using the same database */
EXAMPLES.push(
  { sql: true,
    it: { title: "Classifica", desc: "SELECT, JOIN, ORDER BY", file: "classifica.sql", code: `-- I dieci punteggi più alti della sala, con il giocatore e il gioco
SELECT g.nome, gi.titolo, p.punti
FROM partite p
JOIN giocatori g ON g.id = p.giocatore
JOIN giochi gi ON gi.id = p.gioco
ORDER BY p.punti DESC
LIMIT 10;
` },
    en: { title: "Leaderboard", desc: "SELECT, JOIN, ORDER BY", file: "leaderboard.sql", code: `-- The ten highest scores of the arcade, with the player and the game
SELECT p.name, g.title, m.score
FROM matches m
JOIN players p ON p.id = m.player
JOIN games g ON g.id = m.game
ORDER BY m.score DESC
LIMIT 10;
` } },
  { sql: true,
    it: { title: "Il record che resta", desc: "Python e sqlite3", file: "record.py", code: `# Python salva una partita nel database del Lab: eseguilo due volte, il record resta
import sqlite3

con = sqlite3.connect("sala_giochi.db")
punti = int(input("Quanti punti hai fatto a Snake? "))
con.execute("INSERT INTO partite (giocatore, gioco, punti, giorno) VALUES (1, 4, ?, date('now'))", [punti])
con.commit()
record = con.execute("SELECT MAX(punti) FROM partite WHERE gioco = 4").fetchone()[0]
print("Il record di Snake è", record)
con.close()
` },
    en: { title: "The score that stays", desc: "Python and sqlite3", file: "record.py", code: `# Python saves a match in the Lab's database: run it twice, the high score stays
import sqlite3

con = sqlite3.connect("arcade.db")
score = int(input("How many points did you make at Snake? "))
con.execute("INSERT INTO matches (player, game, score, day) VALUES (1, 4, ?, date('now'))", [score])
con.commit()
best = con.execute("SELECT MAX(score) FROM matches WHERE game = 4").fetchone()[0]
print("The Snake high score is", best)
con.close()
` } }
);
