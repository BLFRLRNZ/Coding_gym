/* ---------- SQL 07_python: Python opens the arcade's database with sqlite3 (engine "py": these are Python lessons) ----------
   The programs open the learner's own file (the Lab's): each run is compared with the solution on the same data,
   and the hidden tests (sqlPyTwin) run both on new copies of the arcade with other answers */
const SQLPY_OPEN = { re: /sqlite3\.connect\(\s*["'](sala_giochi|arcade)\.db["']\s*\)/,
  it: "Apri il database della sala con sqlite3.connect(\"sala_giochi.db\").", en: "Open the arcade's database with sqlite3.connect(\"arcade.db\")." };
const SQLPY_COMMIT = { re: /\.commit\s*\(\s*\)/,
  it: "Dopo la modifica serve commit(): se no, quando il programma finisce, si perde.", en: "After the change you need commit(): otherwise it's lost when the program ends." };
/* a copy where some nicknames are taken already (for the lesson on IntegrityError) */
const sqlPyNicks = (lang) => lang === "it"
  ? `import sqlite3 as _pp_q\n_pp_c = _pp_q.connect("sala_giochi.db")\n_pp_c.execute("CREATE TABLE soprannomi (nome TEXT UNIQUE NOT NULL, giocatore INTEGER)")\n_pp_c.executemany("INSERT INTO soprannomi (nome, giocatore) VALUES (?, ?)", [["Razzo", 2], ["Lampo", 5]])\n_pp_c.commit()\n_pp_c.close()\n`
  : `import sqlite3 as _pp_q\n_pp_c = _pp_q.connect("arcade.db")\n_pp_c.execute("CREATE TABLE nicknames (name TEXT UNIQUE NOT NULL, player INTEGER)")\n_pp_c.executemany("INSERT INTO nicknames (name, player) VALUES (?, ?)", [["Rocket", 2], ["Spark", 5]])\n_pp_c.commit()\n_pp_c.close()\n`;
/* lines that look into the database once a program has finished, on a new connection: they see only what was saved */
const sqlPyLook = (lang, sql, label) => `import sqlite3 as _pp_q\n_pp_c = _pp_q.connect(${pyStr(sqlDbFile("sala", lang))})\nprint(${pyStr(label)}, _pp_c.execute(${pyStr(sql)}).fetchone())\n_pp_c.close()\n`;

const SQL_C07 = [
{
  id: "s_py", engine: "py", teaches: [], must: [SQLPY_OPEN,
    { re: /\.fetchall\s*\(\s*\)/, it: "Prendi tutte le righe del risultato con fetchall().", en: "Take all the result's rows with fetchall()." }],
  it: {
    title: "Python apre il database",
    theory: [
`<p>Il caso è chiuso: Vera ha confessato. Aveva giocato con la tessera di Ugo e poi aveva cambiato la riga a mano, per far squalificare Zeno. Il gestore ha rimesso a posto il record e ha deciso: da oggi nessuno scrive più nel database a mano, i punteggi li registra un programma. Lo scriverai tu, in Python, e così il tuo gioco avrà finalmente una memoria.</p>
<p>Python ha già il modulo <code>sqlite3</code>: <code>sqlite3.connect</code> apre il file del database, lo stesso <code>sala_giochi.db</code> del Lab, e dà una <b>connessione</b>. Il suo metodo <code>execute</code> fa una domanda in SQL, scritta come stringa, e <code>fetchall()</code> prende tutte le righe del risultato. Alla fine <code>close()</code> chiude il file.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
righe = con.execute("SELECT titolo, gettoni FROM giochi WHERE gettoni = 2").fetchall()
print(righe)
print(len(righe), "giochi costano 2 gettoni")
con.close()` },
`<p>Il risultato è una lista, con una <b>tupla</b> per ogni riga: una tupla è come una lista, ma si scrive tra parentesi tonde e non si può cambiare. <code>righe[0]</code> è la prima riga, <code>('Snake', 2)</code>, e <code>righe[0][0]</code> il suo primo valore, <code>'Snake'</code>.</p>`],
    task: `Apri il database della sala e stampa la lista delle righe con nome e monete dei 3 giocatori con più monete, dal più ricco. Poi stampa solo il nome del primo, prendendolo dalla lista. Proverò il programma anche su un'altra sala, con altri giocatori.`,
    starter: `import sqlite3\n\n`,
    solution: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
righe = con.execute("SELECT nome, monete FROM giocatori ORDER BY monete DESC LIMIT 3").fetchall()
print(righe)
print(righe[0][0])
con.close()`,
    hints: ["Tre passi: aprire il file, fare la domanda in SQL (con quale ordine e quante righe?), prendere tutte le righe. Poi: dove sta il nome del primo, dentro la lista?",
      "Apri sala_giochi.db con sqlite3.connect, poi execute della SELECT di nome e monete in ordine di monete DESC con LIMIT 3, e fetchall(). Stampa la lista, poi righe[0][0]."],
    tests: (c) => tlist(
      sqlPyTwin("it", 1, SQL_C07_SOL.s_py.it, c, [], "un'altra sala giochi, con altri giocatori e altre monete"),
      sqlPyTwin("it", 2, SQL_C07_SOL.s_py.it, c, [], "un'altra sala ancora"))
  },
  en: {
    title: "Python opens the database",
    theory: [
`<p>The case is closed: Vera confessed. She had played with Ugo's card and then changed the row by hand, to get Zeno disqualified. The manager put the record right and decided: from today nobody writes in the database by hand, the scores are recorded by a program. You'll write it, in Python, and so your game will finally have a memory.</p>
<p>Python already has the <code>sqlite3</code> module: <code>sqlite3.connect</code> opens the database file, the same <code>arcade.db</code> as the Lab's, and gives a <b>connection</b>. Its <code>execute</code> method asks a question in SQL, written as a string, and <code>fetchall()</code> takes all the result's rows. At the end <code>close()</code> closes the file.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("arcade.db")
rows = con.execute("SELECT title, tokens FROM games WHERE tokens = 2").fetchall()
print(rows)
print(len(rows), "games cost 2 tokens")
con.close()` },
`<p>The result is a list, with a <b>tuple</b> for each row: a tuple is like a list, but it's written between round brackets and can't be changed. <code>rows[0]</code> is the first row, <code>('Snake', 2)</code>, and <code>rows[0][0]</code> its first value, <code>'Snake'</code>.</p>`],
    task: `Open the arcade's database and print the list of rows with name and coins of the 3 players with the most coins, from the richest. Then print only the first one's name, taking it from the list. I'll also try the program on another arcade, with other players.`,
    starter: `import sqlite3\n\n`,
    solution: `import sqlite3

con = sqlite3.connect("arcade.db")
rows = con.execute("SELECT name, coins FROM players ORDER BY coins DESC LIMIT 3").fetchall()
print(rows)
print(rows[0][0])
con.close()`,
    hints: ["Three steps: open the file, ask the question in SQL (in what order, and how many rows?), take all the rows. Then: where is the first one's name, inside the list?",
      "Open arcade.db with sqlite3.connect, then execute the SELECT of name and coins in order of coins DESC with LIMIT 3, and fetchall(). Print the list, then rows[0][0]."],
    tests: (c) => tlist(
      sqlPyTwin("en", 1, SQL_C07_SOL.s_py.en, c, [], "another arcade, with other players and other coins"),
      sqlPyTwin("en", 2, SQL_C07_SOL.s_py.en, c, [], "yet another arcade"))
  }
},
{
  id: "s_pyloop", engine: "py", teaches: [], must: [SQLPY_OPEN,
    { re: /\bfor\s+\w+\s*,\s*\w+\s+in\b/, it: "Scorri le righe con un for che prende i due valori con due nomi, come for nome, punti in …", en: "Go through the rows with a for that takes the two values with two names, like for name, score in …" },
    { re: /\.fetchone\s*\(\s*\)/, it: "Il numero delle partite è una riga sola: prendila con fetchone().", en: "The number of matches is a single row: take it with fetchone()." }],
  it: {
    title: "Una riga alla volta",
    theory: [
`<p>Una lista di tuple, stampata così, si legge male. Meglio scorrere le righe con un <code>for</code>: siccome ogni riga ha due valori, il <code>for</code> li prende con due nomi, come facevi con <code>items()</code> dei dizionari. E il <code>for</code> può scorrere direttamente quello che dà <code>execute</code>, anche senza <code>fetchall()</code>.</p>
<p>Quando la risposta è una riga sola, come un conteggio, c'è <code>fetchone()</code>: dà la prima riga, una tupla, e con <code>[0]</code> prendi il valore. Se di righe non ce n'è nessuna, <code>fetchone()</code> dà <code>None</code>, il valore di Python che vuol dire «niente»; per controllarlo si scrive <code>if riga is None:</code>.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
for titolo, gettoni in con.execute("SELECT titolo, gettoni FROM giochi WHERE tipo = 'logica'"):
    print(f"{titolo}: {gettoni} gettoni")
n = con.execute("SELECT COUNT(*) FROM partite").fetchone()[0]
print("Partite giocate:", n)
riga = con.execute("SELECT nome FROM giocatori WHERE monete > 1000").fetchone()
if riga is None:
    print("Nessuno ha più di 1000 monete")
con.close()` }],
    task: `Stampa la classifica di Tetris (il gioco 9): per le 5 partite con più punti una riga con la posizione, il nome del giocatore e i punti, così: <code>1. Olga 39270</code> (unisci partite e giocatori). Poi il numero delle partite di Tetris: <code>Partite di Tetris: 10</code>.`,
    starter: `import sqlite3\n\ncon = sqlite3.connect("sala_giochi.db")\n\ncon.close()\n`,
    solution: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
domanda = "SELECT g.nome, p.punti FROM partite p JOIN giocatori g ON g.id = p.giocatore WHERE p.gioco = 9 ORDER BY p.punti DESC LIMIT 5"
posto = 1
for nome, punti in con.execute(domanda):
    print(f"{posto}. {nome} {punti}")
    posto += 1
n = con.execute("SELECT COUNT(*) FROM partite WHERE gioco = 9").fetchone()[0]
print(f"Partite di Tetris: {n}")
con.close()`,
    hints: ["Per la posizione serve un contatore che parte da 1 e cresce a ogni giro. E il numero delle partite è una riga sola: quale metodo la prende?",
      "Un for con due nomi sulla JOIN di partite e giocatori (gioco 9, punti DESC, LIMIT 5); dentro stampa posto, nome e punti, poi aumenta posto di 1. Alla fine COUNT(*) delle partite del gioco 9 con fetchone()[0]."],
    tests: (c) => tlist(
      sqlPyTwin("it", 1, SQL_C07_SOL.s_pyloop.it, c, [], "un'altra sala giochi, con altre partite di Tetris"),
      sqlPyTwin("it", 2, SQL_C07_SOL.s_pyloop.it, c, [], "un'altra sala, dove a Tetris si è giocato solo 5 volte"))
  },
  en: {
    title: "One row at a time",
    theory: [
`<p>A list of tuples, printed like that, is hard to read. Better to go through the rows with a <code>for</code>: since every row has two values, the <code>for</code> takes them with two names, as you did with dictionaries' <code>items()</code>. And the <code>for</code> can go straight through what <code>execute</code> gives, even without <code>fetchall()</code>.</p>
<p>When the answer is a single row, like a count, there's <code>fetchone()</code>: it gives the first row, a tuple, and with <code>[0]</code> you take the value. If there are no rows at all, <code>fetchone()</code> gives <code>None</code>, Python's value that means "nothing"; to check it you write <code>if row is None:</code>.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("arcade.db")
for title, tokens in con.execute("SELECT title, tokens FROM games WHERE kind = 'logic'"):
    print(f"{title}: {tokens} tokens")
n = con.execute("SELECT COUNT(*) FROM matches").fetchone()[0]
print("Matches played:", n)
row = con.execute("SELECT name FROM players WHERE coins > 1000").fetchone()
if row is None:
    print("Nobody has more than 1000 coins")
con.close()` }],
    task: `Print the Tetris leaderboard (game 9): for the 5 matches with the most points a line with the position, the player's name and the score, like this: <code>1. Olga 39270</code> (join matches and players). Then the number of Tetris matches: <code>Tetris matches: 10</code>.`,
    starter: `import sqlite3\n\ncon = sqlite3.connect("arcade.db")\n\ncon.close()\n`,
    solution: `import sqlite3

con = sqlite3.connect("arcade.db")
question = "SELECT p.name, m.score FROM matches m JOIN players p ON p.id = m.player WHERE m.game = 9 ORDER BY m.score DESC LIMIT 5"
place = 1
for name, score in con.execute(question):
    print(f"{place}. {name} {score}")
    place += 1
n = con.execute("SELECT COUNT(*) FROM matches WHERE game = 9").fetchone()[0]
print(f"Tetris matches: {n}")
con.close()`,
    hints: ["For the position you need a counter that starts at 1 and grows at every round. And the number of matches is a single row: which method takes it?",
      "A for with two names over the JOIN of matches and players (game 9, score DESC, LIMIT 5); inside print place, name and score, then add 1 to place. At the end COUNT(*) of game 9's matches with fetchone()[0]."],
    tests: (c) => tlist(
      sqlPyTwin("en", 1, SQL_C07_SOL.s_pyloop.en, c, [], "another arcade, with other Tetris matches"),
      sqlPyTwin("en", 2, SQL_C07_SOL.s_pyloop.en, c, [], "another arcade, where Tetris was played only 5 times"))
  }
},
{
  id: "s_pyparams", engine: "py", teaches: [], sample: ["Bologna"], must: [SQLPY_OPEN,
    { re: /=\s*\?/, it: "Nella domanda la città va come punto di domanda: WHERE citta = ?, con il valore a parte in una lista.", en: "In the question the city goes as a question mark: WHERE city = ?, with the value apart in a list." }],
  it: {
    title: "I punti di domanda",
    theory: [
`<p>Il gestore ha un'altra regola: nella domanda in SQL non si incolla mai un valore che arriva da fuori, come una risposta a <code>input</code>. Con una f-string un apostrofo, come in <code>L'Aquila</code>, chiuderebbe il testo a metà, e qualcuno furbo come Vera potrebbe scrivere un pezzo di SQL al posto del nome.</p>
<p>Al posto del valore si mette un <b>punto di domanda</b>, <code>?</code>, e i valori si passano a parte a <code>execute</code>, in una lista: SQLite li mette al loro posto, sempre e solo come valori. Con più punti di domanda la lista ha più valori, nello stesso ordine.</p>`,
{ code: `import sqlite3

tipo = input("Che tipo di gioco? ")
con = sqlite3.connect("sala_giochi.db")
for titolo, gettoni in con.execute("SELECT titolo, gettoni FROM giochi WHERE tipo = ? AND gettoni <= ?", [tipo, 2]):
    print(titolo, gettoni)
con.close()`, inputs: ["logica"] }],
    task: `Il programma chiede una città e stampa i giocatori di quella città, in ordine di nome, così: <code>Irene: 95 monete</code>. Se non ce n'è nessuno stampa <code>Nessun giocatore a Bari</code>. La città va nella domanda con un punto di domanda. Lo proverò anche con altre città, e con una che ha l'apostrofo.`,
    starter: `import sqlite3\n\ncitta = input("Città? ")\n`,
    solution: `import sqlite3

citta = input("Città? ")
con = sqlite3.connect("sala_giochi.db")
righe = con.execute("SELECT nome, monete FROM giocatori WHERE citta = ? ORDER BY nome", [citta]).fetchall()
if len(righe) == 0:
    print(f"Nessun giocatore a {citta}")
for nome, monete in righe:
    print(f"{nome}: {monete} monete")
con.close()`,
    hints: ["Dove va la città nella domanda, e come ci arriva? E per sapere se non c'è nessuno ti serve la lista delle righe: quanto è lunga?",
      "execute con WHERE citta = ? e la lista [citta], poi fetchall(); se la lista è lunga 0 stampa il messaggio, se no un for con nome e monete."],
    tests: (c) => tlist(
      sqlPyTwin("it", 1, SQL_C07_SOL.s_pyparams.it, c, ["Milano"], "un'altra sala giochi, chiedendo Milano"),
      sqlPyTwin("it", 2, SQL_C07_SOL.s_pyparams.it, c, ["Torino"], "un'altra sala ancora, chiedendo Torino"),
      sqlPyTwin("it", 0, SQL_C07_SOL.s_pyparams.it, c, ["L'Aquila"], "una città con l'apostrofo, L'Aquila: con il punto di domanda non dà problemi"))
  },
  en: {
    title: "Question marks",
    theory: [
`<p>The manager has another rule: you never paste a value that comes from outside, like an answer to <code>input</code>, into the SQL question. With an f-string an apostrophe, as in <code>L'Aquila</code>, would close the text halfway, and somebody sly like Vera could write a piece of SQL instead of the name.</p>
<p>In place of the value you put a <b>question mark</b>, <code>?</code>, and the values are passed apart to <code>execute</code>, in a list: SQLite puts them in their place, always and only as values. With more question marks the list has more values, in the same order.</p>`,
{ code: `import sqlite3

kind = input("What kind of game? ")
con = sqlite3.connect("arcade.db")
for title, tokens in con.execute("SELECT title, tokens FROM games WHERE kind = ? AND tokens <= ?", [kind, 2]):
    print(title, tokens)
con.close()`, inputs: ["logic"] }],
    task: `The program asks for a city and prints the players of that city, in order of name, like this: <code>Irene: 95 coins</code>. If there's nobody it prints <code>No players in Bari</code>. The city goes into the question with a question mark. I'll also try it with other cities, and with one that has an apostrophe.`,
    starter: `import sqlite3\n\ncity = input("City? ")\n`,
    solution: `import sqlite3

city = input("City? ")
con = sqlite3.connect("arcade.db")
rows = con.execute("SELECT name, coins FROM players WHERE city = ? ORDER BY name", [city]).fetchall()
if len(rows) == 0:
    print(f"No players in {city}")
for name, coins in rows:
    print(f"{name}: {coins} coins")
con.close()`,
    hints: ["Where does the city go in the question, and how does it get there? And to know if there's nobody you need the list of rows: how long is it?",
      "execute with WHERE city = ? and the list [city], then fetchall(); if the list's length is 0 print the message, otherwise a for with name and coins."],
    tests: (c) => tlist(
      sqlPyTwin("en", 1, SQL_C07_SOL.s_pyparams.en, c, ["Milan"], "another arcade, asking for Milan"),
      sqlPyTwin("en", 2, SQL_C07_SOL.s_pyparams.en, c, ["Turin"], "yet another arcade, asking for Turin"),
      sqlPyTwin("en", 0, SQL_C07_SOL.s_pyparams.en, c, ["L'Aquila"], "a city with an apostrophe, L'Aquila: with the question mark it's no problem"))
  }
},
{
  id: "s_pysave", engine: "py", teaches: [], sample: ["Zoe", "Lecce", "2001"], must: [SQLPY_OPEN,
    { re: /INSERT\s+INTO[^\n]*\?/i, it: "L'INSERT prende i valori dai punti di domanda, con la lista a parte.", en: "The INSERT takes the values from question marks, with the list apart." },
    SQLPY_COMMIT],
  it: {
    title: "Salvare davvero: commit",
    theory: [
`<p>Con <code>execute</code> si fanno anche <code>INSERT</code>, <code>UPDATE</code> e <code>DELETE</code>, con i punti di domanda per i valori. Ma una modifica fatta da Python resta in sospeso finché non chiami <code>commit()</code> sulla connessione: è il momento in cui finisce davvero nel file. Se il programma si chiude prima, la modifica si perde.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
con.execute("UPDATE giocatori SET monete = monete + 10 WHERE nome = ?", ["Ada"])
con.commit()
monete = con.execute("SELECT monete FROM giocatori WHERE nome = ?", ["Ada"]).fetchone()[0]
print("Ada ha", monete, "monete")
con.close()` },
`<p>Eseguilo due volte: la seconda volta Ada ha 10 monete in più. Il programma è finito e le sue variabili si sono cancellate, ma il database si ricorda: è la memoria che mancava al tuo gioco.</p>`],
    task: `Iscrivi un nuovo giocatore: il programma chiede il nome, la città e l'anno di nascita, e lo aggiunge ai giocatori con 50 monete di benvenuto, usando i punti di domanda. Salva con <code>commit()</code>, poi stampa quanti giocatori ci sono adesso: <code>Giocatori iscritti: 17</code>. Eseguilo due volte: il numero cresce. Dopo il programma riaprirò il database per vedere se il giocatore c'è ancora.`,
    starter: `import sqlite3\n\nnome = input("Nome? ")\ncitta = input("Città? ")\nnascita = int(input("Anno di nascita? "))\n`,
    solution: `import sqlite3

nome = input("Nome? ")
citta = input("Città? ")
nascita = int(input("Anno di nascita? "))
con = sqlite3.connect("sala_giochi.db")
con.execute("INSERT INTO giocatori (nome, citta, nascita, monete) VALUES (?, ?, ?, 50)", [nome, citta, nascita])
con.commit()
n = con.execute("SELECT COUNT(*) FROM giocatori").fetchone()[0]
print(f"Giocatori iscritti: {n}")
con.close()`,
    hints: ["Dopo le domande servono tre cose: l'INSERT con quattro valori (tre dalle risposte, uno fisso), il commit e il conteggio. In che ordine?",
      "execute con INSERT INTO giocatori, le quattro colonne e VALUES con tre punti di domanda e 50, più la lista [nome, citta, nascita]; poi con.commit(); infine COUNT(*) con fetchone()[0]."],
    tests: (c) => tlist(
      sqlPyTwin("it", 1, SQL_C07_SOL.s_pysave.it, c, ["Ugo", "Bari", "1998"], "un'altra sala giochi, iscrivendo Ugo di Bari, del 1998; dopo il programma ho riaperto il database per cercarlo (serve commit())",
        sqlPyLook("it", "SELECT nome, citta, nascita, monete FROM giocatori ORDER BY id DESC LIMIT 1", "Nel database:")),
      sqlPyTwin("it", 2, SQL_C07_SOL.s_pysave.it, c, ["Lia", "Torino", "2010"], "un'altra sala ancora, iscrivendo Lia di Torino, del 2010",
        sqlPyLook("it", "SELECT nome, citta, nascita, monete FROM giocatori ORDER BY id DESC LIMIT 1", "Nel database:")))
  },
  en: {
    title: "Saving for real: commit",
    theory: [
`<p>With <code>execute</code> you can also do <code>INSERT</code>, <code>UPDATE</code> and <code>DELETE</code>, with question marks for the values. But a change made by Python stays pending until you call <code>commit()</code> on the connection: that's the moment it really goes into the file. If the program closes before, the change is lost.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("arcade.db")
con.execute("UPDATE players SET coins = coins + 10 WHERE name = ?", ["Ada"])
con.commit()
coins = con.execute("SELECT coins FROM players WHERE name = ?", ["Ada"]).fetchone()[0]
print("Ada has", coins, "coins")
con.close()` },
`<p>Run it twice: the second time Ada has 10 more coins. The program ended and its variables were wiped, but the database remembers: it's the memory your game was missing.</p>`],
    task: `Sign up a new player: the program asks for the name, the city and the year of birth, and adds them to the players with 50 welcome coins, using question marks. Save with <code>commit()</code>, then print how many players there are now: <code>Players signed up: 17</code>. Run it twice: the number grows. After the program I'll open the database again to see whether the player is still there.`,
    starter: `import sqlite3\n\nname = input("Name? ")\ncity = input("City? ")\nborn = int(input("Year of birth? "))\n`,
    solution: `import sqlite3

name = input("Name? ")
city = input("City? ")
born = int(input("Year of birth? "))
con = sqlite3.connect("arcade.db")
con.execute("INSERT INTO players (name, city, born, coins) VALUES (?, ?, ?, 50)", [name, city, born])
con.commit()
n = con.execute("SELECT COUNT(*) FROM players").fetchone()[0]
print(f"Players signed up: {n}")
con.close()`,
    hints: ["After the questions you need three things: the INSERT with four values (three from the answers, one fixed), the commit and the count. In what order?",
      "execute with INSERT INTO players, the four columns and VALUES with three question marks and 50, plus the list [name, city, born]; then con.commit(); finally COUNT(*) with fetchone()[0]."],
    tests: (c) => tlist(
      sqlPyTwin("en", 1, SQL_C07_SOL.s_pysave.en, c, ["Ugo", "Bari", "1998"], "another arcade, signing up Ugo from Bari, born in 1998; after the program I opened the database again to look for him (you need commit())",
        sqlPyLook("en", "SELECT name, city, born, coins FROM players ORDER BY id DESC LIMIT 1", "In the database:")),
      sqlPyTwin("en", 2, SQL_C07_SOL.s_pysave.en, c, ["Lia", "Turin", "2010"], "yet another arcade, signing up Lia from Turin, born in 2010",
        sqlPyLook("en", "SELECT name, city, born, coins FROM players ORDER BY id DESC LIMIT 1", "In the database:")))
  }
},
{
  id: "s_prev7", kind: "quiz", engine: "py", teaches: [],
  it: {
    title: "Prevedi: Python e il database",
    theory: [
`<p>Per prevedere un programma che parla con il database, segui i due mondi: che cosa risponde SQLite alla domanda, e che cosa ne fa Python. <code>fetchall()</code> dà sempre una lista, <code>fetchone()</code> una tupla oppure <code>None</code>, e senza <code>commit()</code> le modifiche non arrivano nel file.</p>`],
    task: `Leggi ogni programma e scegli che cosa stampa. Dopo la risposta giusta potrai eseguirlo per vederlo.`,
    quiz: [
      { code: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
riga = con.execute("SELECT titolo, gettoni FROM giochi WHERE id = 9").fetchone()
print(riga[0], riga[1] * 2)`, q: "Che cosa stampa?",
        options: ["Tetris 6", "('Tetris', 3)", "Tetris 3", "9 6"], correct: 0,
        explain: "fetchone() dà la riga del gioco 9, la tupla ('Tetris', 3): riga[0] è il titolo e riga[1] i gettoni, 3, che per due fa 6." },
      { code: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
righe = con.execute("SELECT nome FROM giocatori WHERE citta = ?", ["Bari"]).fetchall()
riga = con.execute("SELECT nome FROM giocatori WHERE citta = ?", ["Bari"]).fetchone()
print(righe, riga)`, q: "Nella sala nessuno è di Bari. Che cosa stampa?",
        options: ["[] None", "None None", "[] []", "si ferma con un errore"], correct: 0,
        explain: "Senza righe, fetchall() dà una lista vuota e fetchone() dà None: nessuno dei due si ferma con un errore." },
      { code: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
con.execute("DELETE FROM partite")
con.close()
con = sqlite3.connect("sala_giochi.db")
print(con.execute("SELECT COUNT(*) FROM partite").fetchone()[0])`, q: "Le partite sono 60. Che cosa stampa?",
        options: ["60", "0", "None", "si ferma con un errore"], correct: 0,
        explain: "Senza commit() la cancellazione non arriva nel file: close() la butta via. Riaprendo il database le partite sono ancora 60." },
      { q: "Un INSERT rompe una regola UNIQUE, e non c'è nessun try. Che cosa succede?",
        options: ["il programma si ferma con sqlite3.IntegrityError", "la riga viene salvata lo stesso", "SQLite cambia il valore da solo", "l'INSERT viene saltato senza dire niente"], correct: 0,
        explain: "La regola vale anche da Python: execute si ferma con IntegrityError e, senza try, il programma finisce lì." }]
  },
  en: {
    title: "Predict: Python and the database",
    theory: [
`<p>To predict a program that talks to the database, follow both worlds: what SQLite answers to the question, and what Python does with it. <code>fetchall()</code> always gives a list, <code>fetchone()</code> a tuple or <code>None</code>, and without <code>commit()</code> changes don't reach the file.</p>`],
    task: `Read each program and choose what it prints. After the right answer you can run it to see.`,
    quiz: [
      { code: `import sqlite3

con = sqlite3.connect("arcade.db")
row = con.execute("SELECT title, tokens FROM games WHERE id = 9").fetchone()
print(row[0], row[1] * 2)`, q: "What does it print?",
        options: ["Tetris 6", "('Tetris', 3)", "Tetris 3", "9 6"], correct: 0,
        explain: "fetchone() gives game 9's row, the tuple ('Tetris', 3): row[0] is the title and row[1] the tokens, 3, which times two makes 6." },
      { code: `import sqlite3

con = sqlite3.connect("arcade.db")
rows = con.execute("SELECT name FROM players WHERE city = ?", ["Bari"]).fetchall()
row = con.execute("SELECT name FROM players WHERE city = ?", ["Bari"]).fetchone()
print(rows, row)`, q: "Nobody in the arcade is from Bari. What does it print?",
        options: ["[] None", "None None", "[] []", "it stops with an error"], correct: 0,
        explain: "With no rows, fetchall() gives an empty list and fetchone() gives None: neither of them stops with an error." },
      { code: `import sqlite3

con = sqlite3.connect("arcade.db")
con.execute("DELETE FROM matches")
con.close()
con = sqlite3.connect("arcade.db")
print(con.execute("SELECT COUNT(*) FROM matches").fetchone()[0])`, q: "There are 60 matches. What does it print?",
        options: ["60", "0", "None", "it stops with an error"], correct: 0,
        explain: "Without commit() the deletion doesn't reach the file: close() throws it away. Opening the database again, the matches are still 60." },
      { q: "An INSERT breaks a UNIQUE rule, and there's no try. What happens?",
        options: ["the program stops with sqlite3.IntegrityError", "the row is saved all the same", "SQLite changes the value by itself", "the INSERT is skipped without a word"], correct: 0,
        explain: "The rule holds from Python too: execute stops with IntegrityError and, without try, the program ends there." }]
  }
},
{
  id: "s_build7", engine: "py", build: true, part: 8, teaches: [], sample: ["Ada", "40"], must: [SQLPY_OPEN,
    { re: /=\s*\?/, it: "Il nome va nella domanda con un punto di domanda: WHERE nome = ?", en: "The name goes into the question with a question mark: WHERE name = ?" },
    SQLPY_COMMIT],
  it: {
    title: "Costruisci: il record che non si dimentica",
    theory: [
`<p>L'ultima parte del progetto chiude il cerchio. Il tuo gioco di Python, Indovina il numero, è il gioco 1 della sala, e nel database nessuno ci ha ancora giocato. Adesso le sue partite si salvano, e il record non sparisce più quando il programma finisce.</p>
<p>Il programma usa tutto quello che hai visto in questa cartella: chiede, cerca con i punti di domanda, controlla <code>None</code>, salva con <code>commit()</code> e scorre una classifica. Il giorno della partita lo lasci vuoto: per il record non serve. Eseguito due volte, con due giocatori:</p>
<pre class="term-sample">Come ti chiami? Ada
Quanti punti hai fatto? 40
Nuovo record!
1. Ada 40</pre>
<pre class="term-sample">Come ti chiami? Olga
Quanti punti hai fatto? 30
Il record resta di 40 punti
1. Ada 40
2. Olga 30</pre>`],
    task: `Il programma chiede il nome e poi i punti. Se il nome non è tra i giocatori stampa <code>Non conosco Zed</code> e non salva niente. Altrimenti trova il record di Indovina il numero (il gioco 1), salva la partita (giocatore, gioco 1 e punti) con <code>commit()</code> e stampa <code>Nuovo record!</code> se i punti superano il record o se il record non c'era ancora, altrimenti <code>Il record resta di 40 punti</code>. Alla fine la classifica di Indovina il numero, i primi 3, così: <code>1. Ada 40</code>; a pari punti viene prima la partita salvata prima.`,
    starter: `import sqlite3\n\nnome = input("Come ti chiami? ")\npunti = int(input("Quanti punti hai fatto? "))\n`,
    solution: `import sqlite3

nome = input("Come ti chiami? ")
punti = int(input("Quanti punti hai fatto? "))
con = sqlite3.connect("sala_giochi.db")
riga = con.execute("SELECT id FROM giocatori WHERE nome = ?", [nome]).fetchone()
if riga is None:
    print(f"Non conosco {nome}")
else:
    record = con.execute("SELECT MAX(punti) FROM partite WHERE gioco = 1").fetchone()[0]
    con.execute("INSERT INTO partite (giocatore, gioco, punti) VALUES (?, 1, ?)", [riga[0], punti])
    con.commit()
    if record is None or punti > record:
        print("Nuovo record!")
    else:
        print(f"Il record resta di {record} punti")
    classifica = "SELECT g.nome, p.punti FROM partite p JOIN giocatori g ON g.id = p.giocatore WHERE p.gioco = 1 ORDER BY p.punti DESC, p.id LIMIT 3"
    posto = 1
    for chi, quanti in con.execute(classifica):
        print(f"{posto}. {chi} {quanti}")
        posto += 1
con.close()`,
    hints: ["Prima cerca il giocatore con il suo nome: se fetchone() dà None ti fermi lì. Il record è il MAX dei punti del gioco 1: va letto prima o dopo aver salvato la partita nuova?",
      "Leggi il record prima dell'INSERT, se no dentro c'è già la partita nuova. Poi INSERT INTO partite (giocatore, gioco, punti) con due punti di domanda e commit(); confronta i punti con il record, attento a None; infine un for sulla JOIN di partite e giocatori del gioco 1, in ordine di punti DESC e poi di id, LIMIT 3."],
    tests: (c) => tlist(
      sqlPyTwin("it", 1, SQL_C07_SOL.s_build7.it, c, ["Bea", "7"], "un'altra sala giochi, dove Bea fa 7 punti e il record è di qualcun altro; dopo il programma ho riaperto il database per contare le partite di Indovina il numero (serve commit())",
        sqlPyLook("it", "SELECT COUNT(*) FROM partite WHERE gioco = 1", "Partite nel database:")),
      sqlPyTwin("it", 2, SQL_C07_SOL.s_build7.it, c, ["Teo", "12"], "un'altra sala ancora, dove Teo batte il record con 12 punti",
        sqlPyLook("it", "SELECT COUNT(*) FROM partite WHERE gioco = 1", "Partite nel database:")),
      sqlPyTwin("it", 1, SQL_C07_SOL.s_build7.it, c, ["Ivo", "8"], "Ivo che fa 8 punti, proprio quanti il record: superarlo vuol dire fare di più",
        sqlPyLook("it", "SELECT COUNT(*) FROM partite WHERE gioco = 1", "Partite nel database:")),
      sqlPyTwin("it", 0, SQL_C07_SOL.s_build7.it, c, ["Zed", "30"], "un giocatore che non c'è, Zed: non va salvato niente",
        sqlPyLook("it", "SELECT COUNT(*) FROM partite WHERE gioco = 1", "Partite nel database:")))
  },
  en: {
    title: "Build: the record that isn't forgotten",
    theory: [
`<p>The project's last part closes the circle. Your Python game, Guess the number, is game 1 of the arcade, and in the database nobody has played it yet. Now its matches get saved, and the record doesn't vanish any more when the program ends.</p>
<p>The program uses everything you saw in this folder: it asks, searches with question marks, checks <code>None</code>, saves with <code>commit()</code> and goes through a leaderboard. You leave the match's day empty: the record doesn't need it. Run twice, with two players:</p>
<pre class="term-sample">What's your name? Ada
How many points did you score? 40
New record!
1. Ada 40</pre>
<pre class="term-sample">What's your name? Olga
How many points did you score? 30
The record stays at 40 points
1. Ada 40
2. Olga 30</pre>`],
    task: `The program asks for the name and then the points. If the name isn't among the players it prints <code>I don't know Zed</code> and saves nothing. Otherwise it finds the record of Guess the number (game 1), saves the match (player, game 1 and score) with <code>commit()</code> and prints <code>New record!</code> if the points beat the record or if there was no record yet, otherwise <code>The record stays at 40 points</code>. At the end the leaderboard of Guess the number, the top 3, like this: <code>1. Ada 40</code>; on equal points the match saved first comes first.`,
    starter: `import sqlite3\n\nname = input("What's your name? ")\npoints = int(input("How many points did you score? "))\n`,
    solution: `import sqlite3

name = input("What's your name? ")
points = int(input("How many points did you score? "))
con = sqlite3.connect("arcade.db")
row = con.execute("SELECT id FROM players WHERE name = ?", [name]).fetchone()
if row is None:
    print(f"I don't know {name}")
else:
    record = con.execute("SELECT MAX(score) FROM matches WHERE game = 1").fetchone()[0]
    con.execute("INSERT INTO matches (player, game, score) VALUES (?, 1, ?)", [row[0], points])
    con.commit()
    if record is None or points > record:
        print("New record!")
    else:
        print(f"The record stays at {record} points")
    board = "SELECT p.name, m.score FROM matches m JOIN players p ON p.id = m.player WHERE m.game = 1 ORDER BY m.score DESC, m.id LIMIT 3"
    place = 1
    for who, score in con.execute(board):
        print(f"{place}. {who} {score}")
        place += 1
con.close()`,
    hints: ["First look for the player by name: if fetchone() gives None you stop there. The record is the MAX of game 1's scores: should it be read before or after saving the new match?",
      "Read the record before the INSERT, otherwise the new match is already in. Then INSERT INTO matches (player, game, score) with two question marks and commit(); compare the points with the record, careful with None; finally a for over the JOIN of matches and players of game 1, in order of score DESC and then id, LIMIT 3."],
    tests: (c) => tlist(
      sqlPyTwin("en", 1, SQL_C07_SOL.s_build7.en, c, ["Bea", "7"], "another arcade, where Bea scores 7 and the record is somebody else's; after the program I opened the database again to count the matches of Guess the number (you need commit())",
        sqlPyLook("en", "SELECT COUNT(*) FROM matches WHERE game = 1", "Matches in the database:")),
      sqlPyTwin("en", 2, SQL_C07_SOL.s_build7.en, c, ["Teo", "12"], "yet another arcade, where Teo beats the record with 12 points",
        sqlPyLook("en", "SELECT COUNT(*) FROM matches WHERE game = 1", "Matches in the database:")),
      sqlPyTwin("en", 1, SQL_C07_SOL.s_build7.en, c, ["Ivo", "8"], "Ivo scoring 8 points, exactly the record: beating it means scoring more",
        sqlPyLook("en", "SELECT COUNT(*) FROM matches WHERE game = 1", "Matches in the database:")),
      sqlPyTwin("en", 0, SQL_C07_SOL.s_build7.en, c, ["Zed", "30"], "a player who isn't there, Zed: nothing must be saved",
        sqlPyLook("en", "SELECT COUNT(*) FROM matches WHERE game = 1", "Matches in the database:")))
  }
},
{
  id: "s_pymany", engine: "py", teaches: [], must: [SQLPY_OPEN,
    { re: /\.executemany\s*\(/, it: "La consegna chiede un solo executemany per tutti i regali.", en: "The task asks for a single executemany for all the gifts." },
    SQLPY_COMMIT],
  it: {
    title: "Tante righe in una volta: executemany",
    theory: [
`<p>Quando la stessa istruzione va fatta con tanti valori diversi, non serve un ciclo di <code>execute</code>: <code>executemany</code> prende l'istruzione con i punti di domanda e una lista di liste, e la esegue una volta per ognuna, con i suoi valori al posto dei punti di domanda.</p>`,
{ code: `import sqlite3

prezzi = [[1, "Snake"], [3, "2048"]]
con = sqlite3.connect("sala_giochi.db")
con.executemany("UPDATE giochi SET gettoni = ? WHERE titolo = ?", prezzi)
con.commit()
for titolo, gettoni in con.execute("SELECT titolo, gettoni FROM giochi WHERE titolo IN ('Snake', '2048')"):
    print(titolo, gettoni)
con.close()` },
`<p>Va bene per <code>UPDATE</code>, per <code>DELETE</code> e soprattutto per <code>INSERT</code>, quando le righe nuove sono tante. E dopo un <code>INSERT</code> fatto con <code>execute</code>, il numero che SQLite ha dato alla riga nuova si legge da quello che <code>execute</code> restituisce: <code>con.execute(…).lastrowid</code>.</p>`],
    task: `Il proprietario fa dei regali: nella lista <code>regali</code> ogni elemento ha le monete da regalare e il numero del giocatore. Con un solo <code>executemany</code> aggiungi a ognuno le sue monete, salva, poi stampa nome e monete di ogni giocatore della lista, nell'ordine della lista, così: <code>Bruno: 95 monete</code>.`,
    starter: `import sqlite3\n\nregali = [[50, 2], [30, 9], [100, 12]]\n`,
    solution: `import sqlite3

regali = [[50, 2], [30, 9], [100, 12]]
con = sqlite3.connect("sala_giochi.db")
con.executemany("UPDATE giocatori SET monete = monete + ? WHERE id = ?", regali)
con.commit()
for monete, chi in regali:
    riga = con.execute("SELECT nome, monete FROM giocatori WHERE id = ?", [chi]).fetchone()
    print(f"{riga[0]}: {riga[1]} monete")
con.close()`,
    hints: ["Un solo UPDATE con due punti di domanda: in che ordine vanno, visto com'è fatto ogni elemento di regali? Poi, per stampare, quale ciclo e quale domanda per ogni giocatore?",
      "executemany con UPDATE giocatori SET monete = monete + ? WHERE id = ? e la lista regali; commit(); poi un for con due nomi su regali e, per ognuno, una SELECT di nome e monete con fetchone()."],
    tests: (c) => tlist(
      sqlPyTwin("it", 1, SQL_C07_SOL.s_pymany.it, c, [], "un'altra sala giochi, con altri giocatori ai numeri 2, 9 e 12; dopo il programma ho riaperto il database (serve commit())",
        sqlPyLook("it", "SELECT monete FROM giocatori WHERE id = 2", "Nel database:")),
      sqlPyTwin("it", 2, SQL_C07_SOL.s_pymany.it, c, [], "un'altra sala ancora",
        sqlPyLook("it", "SELECT monete FROM giocatori WHERE id = 12", "Nel database:")))
  },
  en: {
    title: "Many rows at once: executemany",
    theory: [
`<p>When the same statement has to be done with many different values, there's no need for a loop of <code>execute</code>: <code>executemany</code> takes the statement with its question marks and a list of lists, and runs it once for each, with its values in place of the question marks.</p>`,
{ code: `import sqlite3

prices = [[1, "Snake"], [3, "2048"]]
con = sqlite3.connect("arcade.db")
con.executemany("UPDATE games SET tokens = ? WHERE title = ?", prices)
con.commit()
for title, tokens in con.execute("SELECT title, tokens FROM games WHERE title IN ('Snake', '2048')"):
    print(title, tokens)
con.close()` },
`<p>It works for <code>UPDATE</code>, for <code>DELETE</code> and above all for <code>INSERT</code>, when the new rows are many. And after an <code>INSERT</code> done with <code>execute</code>, the number SQLite gave the new row is read from what <code>execute</code> returns: <code>con.execute(…).lastrowid</code>.</p>`],
    task: `The owner gives presents: in the list <code>gifts</code> each element has the coins to give and the player's number. With a single <code>executemany</code> add to each one their coins, save, then print name and coins of every player in the list, in the list's order, like this: <code>Bruno: 95 coins</code>.`,
    starter: `import sqlite3\n\ngifts = [[50, 2], [30, 9], [100, 12]]\n`,
    solution: `import sqlite3

gifts = [[50, 2], [30, 9], [100, 12]]
con = sqlite3.connect("arcade.db")
con.executemany("UPDATE players SET coins = coins + ? WHERE id = ?", gifts)
con.commit()
for coins, who in gifts:
    row = con.execute("SELECT name, coins FROM players WHERE id = ?", [who]).fetchone()
    print(f"{row[0]}: {row[1]} coins")
con.close()`,
    hints: ["A single UPDATE with two question marks: in what order do they go, given how each element of gifts is made? Then, to print, which loop and which question for each player?",
      "executemany with UPDATE players SET coins = coins + ? WHERE id = ? and the list gifts; commit(); then a for with two names over gifts and, for each, a SELECT of name and coins with fetchone()."],
    tests: (c) => tlist(
      sqlPyTwin("en", 1, SQL_C07_SOL.s_pymany.en, c, [], "another arcade, with other players at numbers 2, 9 and 12; after the program I opened the database again (you need commit())",
        sqlPyLook("en", "SELECT coins FROM players WHERE id = 2", "In the database:")),
      sqlPyTwin("en", 2, SQL_C07_SOL.s_pymany.en, c, [], "yet another arcade",
        sqlPyLook("en", "SELECT coins FROM players WHERE id = 12", "In the database:")))
  }
},
{
  id: "s_pyerror", engine: "py", teaches: [], sample: ["Fulmine", "3"], must: [SQLPY_OPEN,
    { re: /except\s+sqlite3\.IntegrityError/, it: "Prendi l'errore del database con except sqlite3.IntegrityError.", en: "Catch the database's error with except sqlite3.IntegrityError." },
    SQLPY_COMMIT],
  it: {
    title: "Quando il database dice no: IntegrityError",
    theory: [
`<p>Le regole di una tabella valgono anche per Python. Se un <code>INSERT</code> le rompe, con un doppione in una colonna <code>UNIQUE</code> o una casella <code>NOT NULL</code> lasciata vuota, <code>execute</code> si ferma con un errore: <code>sqlite3.IntegrityError</code>. Come <code>ValueError</code>, si prende con <code>try</code> ed <code>except</code>, e il programma va avanti.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("sala_giochi.db")
con.execute("CREATE TABLE IF NOT EXISTS colori (nome TEXT UNIQUE NOT NULL)")
for c in ["rosso", "blu", "rosso"]:
    try:
        con.execute("INSERT INTO colori (nome) VALUES (?)", [c])
        print("Aggiunto:", c)
    except sqlite3.IntegrityError:
        print("C'era già:", c)
con.commit()
con.close()` },
`<p>Eseguilo due volte: la seconda volta i colori ci sono già tutti, perché il database se li ricorda. È proprio il lavoro delle regole: tenere in ordine i dati, qualunque programma li scriva.</p>`],
    task: `Ogni giocatore può prenotare un soprannome, ma ognuno è unico. Il programma crea, se non c'è, la tabella <code>soprannomi</code> (<code>nome</code>, un testo unico e obbligatorio; <code>giocatore</code>, un intero), poi chiede il soprannome e il numero del giocatore e prova a salvarlo. Se ci riesce stampa <code>Fulmine è tuo!</code>, se è già preso <code>Fulmine è già preso</code>. Salva, e alla fine stampa quanti soprannomi ci sono: <code>Soprannomi: 1</code>.`,
    starter: `import sqlite3\n\nsoprannome = input("Soprannome? ")\ngiocatore = int(input("Numero del giocatore? "))\n`,
    solution: `import sqlite3

soprannome = input("Soprannome? ")
giocatore = int(input("Numero del giocatore? "))
con = sqlite3.connect("sala_giochi.db")
con.execute("CREATE TABLE IF NOT EXISTS soprannomi (nome TEXT UNIQUE NOT NULL, giocatore INTEGER)")
try:
    con.execute("INSERT INTO soprannomi (nome, giocatore) VALUES (?, ?)", [soprannome, giocatore])
    print(f"{soprannome} è tuo!")
except sqlite3.IntegrityError:
    print(f"{soprannome} è già preso")
con.commit()
n = con.execute("SELECT COUNT(*) FROM soprannomi").fetchone()[0]
print(f"Soprannomi: {n}")
con.close()`,
    hints: ["Quale istruzione può fallire, e dove la metti perché il programma non si fermi? Dopo, conta i soprannomi: con quale domanda?",
      "CREATE TABLE IF NOT EXISTS soprannomi con le due colonne; poi try con l'INSERT (due punti di domanda) e il messaggio di festa, except sqlite3.IntegrityError con quello del già preso; commit() e COUNT(*) con fetchone()[0]."],
    tests: (c) => tlist(
      sqlPyTwin("it", 1, SQL_C07_SOL.s_pyerror.it, c, ["Razzo", "7"], "una sala dove Razzo e Lampo sono già presi, chiedendo Razzo per il giocatore 7",
        sqlPyLook("it", "SELECT COUNT(*) FROM soprannomi", "Nel database:"), sqlPyNicks("it")),
      sqlPyTwin("it", 2, SQL_C07_SOL.s_pyerror.it, c, ["Turbo", "4"], "la stessa sala, chiedendo Turbo per il giocatore 4; dopo il programma ho riaperto il database (serve commit())",
        sqlPyLook("it", "SELECT COUNT(*) FROM soprannomi", "Nel database:"), sqlPyNicks("it")),
      sqlPyTwin("it", 0, SQL_C07_SOL.s_pyerror.it, c, ["Fulmine", "3"], "una sala dove la tabella dei soprannomi non c'è ancora",
        sqlPyLook("it", "SELECT COUNT(*) FROM soprannomi", "Nel database:")))
  },
  en: {
    title: "When the database says no: IntegrityError",
    theory: [
`<p>A table's rules hold for Python too. If an <code>INSERT</code> breaks them, with a duplicate in a <code>UNIQUE</code> column or a <code>NOT NULL</code> cell left empty, <code>execute</code> stops with an error: <code>sqlite3.IntegrityError</code>. Like <code>ValueError</code>, it's caught with <code>try</code> and <code>except</code>, and the program goes on.</p>`,
{ code: `import sqlite3

con = sqlite3.connect("arcade.db")
con.execute("CREATE TABLE IF NOT EXISTS colours (name TEXT UNIQUE NOT NULL)")
for c in ["red", "blue", "red"]:
    try:
        con.execute("INSERT INTO colours (name) VALUES (?)", [c])
        print("Added:", c)
    except sqlite3.IntegrityError:
        print("Already there:", c)
con.commit()
con.close()` },
`<p>Run it twice: the second time the colours are all there already, because the database remembers them. That's exactly the rules' job: keeping the data in order, whichever program writes it.</p>`],
    task: `Every player can book a nickname, but each one is unique. The program creates, if it isn't there, the table <code>nicknames</code> (<code>name</code>, a unique and required text; <code>player</code>, an integer), then asks for the nickname and the player's number and tries to save it. If it manages it prints <code>Flash is yours!</code>, if it's taken already <code>Flash is already taken</code>. Save, and at the end print how many nicknames there are: <code>Nicknames: 1</code>.`,
    starter: `import sqlite3\n\nnickname = input("Nickname? ")\nplayer = int(input("Player's number? "))\n`,
    solution: `import sqlite3

nickname = input("Nickname? ")
player = int(input("Player's number? "))
con = sqlite3.connect("arcade.db")
con.execute("CREATE TABLE IF NOT EXISTS nicknames (name TEXT UNIQUE NOT NULL, player INTEGER)")
try:
    con.execute("INSERT INTO nicknames (name, player) VALUES (?, ?)", [nickname, player])
    print(f"{nickname} is yours!")
except sqlite3.IntegrityError:
    print(f"{nickname} is already taken")
con.commit()
n = con.execute("SELECT COUNT(*) FROM nicknames").fetchone()[0]
print(f"Nicknames: {n}")
con.close()`,
    hints: ["Which statement can fail, and where do you put it so the program doesn't stop? Afterwards, count the nicknames: with which question?",
      "CREATE TABLE IF NOT EXISTS nicknames with the two columns; then try with the INSERT (two question marks) and the happy message, except sqlite3.IntegrityError with the taken one; commit() and COUNT(*) with fetchone()[0]."],
    tests: (c) => tlist(
      sqlPyTwin("en", 1, SQL_C07_SOL.s_pyerror.en, c, ["Rocket", "7"], "an arcade where Rocket and Spark are taken already, asking for Rocket for player 7",
        sqlPyLook("en", "SELECT COUNT(*) FROM nicknames", "In the database:"), sqlPyNicks("en")),
      sqlPyTwin("en", 2, SQL_C07_SOL.s_pyerror.en, c, ["Turbo", "4"], "the same arcade, asking for Turbo for player 4; after the program I opened the database again (you need commit())",
        sqlPyLook("en", "SELECT COUNT(*) FROM nicknames", "In the database:"), sqlPyNicks("en")),
      sqlPyTwin("en", 0, SQL_C07_SOL.s_pyerror.en, c, ["Flash", "3"], "an arcade where the nicknames table isn't there yet",
        sqlPyLook("en", "SELECT COUNT(*) FROM nicknames", "In the database:")))
  }
}
];
/* the solutions, for the hidden tests (which run them first, on the same copy) */
const SQL_C07_SOL = Object.fromEntries(SQL_C07.filter((l) => l.kind !== "quiz").map((l) => [l.id, { it: l.it.solution, en: l.en.solution }]));
