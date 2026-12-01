/* ---------- SQL 00_tabelle: what a database is, SELECT, the columns, reading an error ---------- */
const SQL_C00 = [
{
  id: "s_db", db: "sala", same: true, teaches: ["SELECT", "FROM", "*"],
  it: {
    title: "Cos'è un database",
    theory: [
`<p>In Python l'hai visto: quando il programma finisce, le variabili spariscono, e i tuoi punti con loro. Per <b>ricordare</b> serve un posto che resti anche dopo: un <b>database</b>. È un archivio fatto di <b>tabelle</b>. Ogni tabella ha delle <b>colonne</b>, cioè cosa si ricorda (il nome, la città, i punti), e delle <b>righe</b>, una per ogni cosa ricordata (un giocatore, una partita).</p>
<p>Le lezioni di questo mondo usano il database della sala giochi di Arcode, <code>sala_giochi.db</code>. Lo trovi qui sotto, nel riquadro <b>Database</b>, con le sue tre tabelle: tocca una tabella per vederne le colonne e le righe.</p>
<p>Con un database si parla in <b>SQL</b>. Non si scrivono i passi da fare, come in Python: si descrive <b>quello che si vuole</b>, e il database lo trova. La prima domanda è <code>SELECT</code>, «mostrami»: dopo <code>SELECT</code> si dice cosa mostrare (l'asterisco <code>*</code> vuol dire tutte le colonne), dopo <code>FROM</code> da quale tabella. Il punto e virgola <code>;</code> chiude la domanda.</p>`,
{ code: `SELECT * FROM giocatori;` },
`<p>Il risultato è una tabella: tutte le colonne e tutte le righe di <code>giocatori</code>. Premi <b>▶ Prova</b> sotto l'esempio per vederlo nel terminale.</p>`],
    task: `Mostra tutta la tabella <code>giochi</code>: tutte le sue colonne e tutte le sue righe.`,
    starter: ``,
    solution: `SELECT * FROM giochi;`,
    hints: ["Quale tabella devi mostrare? E quante delle sue colonne?",
      "Dopo SELECT va l'asterisco, che vuol dire tutte le colonne; dopo FROM il nome della tabella. Chiudi con il punto e virgola."]
  },
  en: {
    title: "What a database is",
    theory: [
`<p>You saw it in Python: when the program ends, the variables vanish, and your points with them. To <b>remember</b> you need a place that stays afterwards: a <b>database</b>. It's an archive made of <b>tables</b>. Every table has <b>columns</b>, that is what is remembered (the name, the city, the score), and <b>rows</b>, one for each thing remembered (a player, a match).</p>
<p>The lessons of this world use the database of Arcode's arcade, <code>arcade.db</code>. You'll find it below, in the <b>Database</b> box, with its three tables: tap a table to see its columns and rows.</p>
<p>You talk to a database in <b>SQL</b>. You don't write the steps to take, as in Python: you describe <b>what you want</b>, and the database finds it. The first question is <code>SELECT</code>, "show me": after <code>SELECT</code> you say what to show (the asterisk <code>*</code> means all the columns), after <code>FROM</code> from which table. The semicolon <code>;</code> ends the question.</p>`,
{ code: `SELECT * FROM players;` },
`<p>The result is a table: all the columns and all the rows of <code>players</code>. Press <b>▶ Try it</b> under the example to see it in the terminal.</p>`],
    task: `Show the whole <code>games</code> table: all its columns and all its rows.`,
    starter: ``,
    solution: `SELECT * FROM games;`,
    hints: ["Which table must you show? And how many of its columns?",
      "After SELECT goes the asterisk, which means all the columns; after FROM the name of the table. End with the semicolon."]
  }
},
{
  id: "s_cols", db: "sala", same: true, teaches: [], cmp: { names: true },
  it: {
    title: "Scegliere le colonne",
    theory: [
`<p>Spesso non servono tutte le colonne. Al posto dell'asterisco si scrivono i <b>nomi delle colonne</b> che si vogliono, separati da una virgola: escono nell'ordine in cui li scrivi.</p>`,
{ code: `SELECT nome, citta FROM giocatori;` },
`<p>Qui escono due colonne, prima <code>nome</code> e poi <code>citta</code>, per ogni giocatore. I nomi delle colonne sono quelli del riquadro <b>Database</b>, scritti esattamente così: senza accenti e senza spazi.</p>
<p>Gli spazi e gli a capo non contano: una domanda lunga si può scrivere su più righe. Anche le maiuscole delle parole chiave non contano (<code>select</code> funziona come <code>SELECT</code>), ma si usa scriverle in maiuscolo perché si distinguano dai nomi.</p>`],
    task: `Mostra solo il titolo e i gettoni di ogni gioco, in quest'ordine: prima <code>titolo</code>, poi <code>gettoni</code>.`,
    starter: ``,
    solution: `SELECT titolo, gettoni FROM giochi;`,
    hints: ["Al posto dell'asterisco, cosa scrivi per avere solo due colonne?",
      "Dopo SELECT scrivi i nomi delle due colonne separati da una virgola, nell'ordine chiesto; poi FROM e la tabella dei giochi."]
  },
  en: {
    title: "Choosing the columns",
    theory: [
`<p>Often you don't need every column. Instead of the asterisk you write the <b>names of the columns</b> you want, separated by commas: they come out in the order you write them.</p>`,
{ code: `SELECT name, city FROM players;` },
`<p>Here two columns come out, first <code>name</code> and then <code>city</code>, for every player. The column names are the ones in the <b>Database</b> box, written exactly like that.</p>
<p>Spaces and new lines don't matter: a long question can go on several lines. Neither does the case of the keywords (<code>select</code> works like <code>SELECT</code>), but they're usually written in capitals so they stand out from the names.</p>`],
    task: `Show only the title and the tokens of every game, in this order: first <code>title</code>, then <code>tokens</code>.`,
    starter: ``,
    solution: `SELECT title, tokens FROM games;`,
    hints: ["Instead of the asterisk, what do you write to get only two columns?",
      "After SELECT write the names of the two columns separated by a comma, in the order asked; then FROM and the games table."]
  }
},
{
  id: "s_prev0", kind: "quiz", db: "sala", teaches: [],
  it: {
    title: "Prevedi: cosa esce?",
    theory: [
`<p>Prima di eseguire una domanda, prova a immaginare il risultato: quante righe, quali colonne, in che ordine. È l'allenamento più utile, e lo ritroverai in ogni cartella.</p>
<p>Per prevedere guarda il riquadro <b>Database</b>: <code>SELECT</code> dà una riga per ogni riga della tabella e le colonne scritte dopo di lui, nell'ordine in cui sono scritte; con <code>*</code> tutte quelle della tabella.</p>`],
    task: `Leggi ogni domanda e scegli cosa esce. Dopo la risposta giusta potrai eseguirla per vederlo.`,
    quiz: [
      { code: `SELECT titolo FROM giochi;`, q: "Quante righe e quante colonne ha il risultato?",
        options: ["9 righe, 1 colonna", "1 riga, 9 colonne", "9 righe, 5 colonne", "5 righe, 1 colonna"], correct: 0,
        explain: "Una riga per ogni gioco della tabella, che sono 9, e una sola colonna: titolo." },
      { code: `SELECT monete, nome FROM giocatori;`, q: "Quali colonne ha il risultato, e in che ordine?",
        options: ["monete, nome", "nome, monete", "id, nome, citta, nascita, monete", "nome"], correct: 0,
        explain: "Le colonne escono nell'ordine in cui sono scritte dopo SELECT: prima monete, poi nome." },
      { code: `SELECT * FROM partite;`, q: "Quante colonne ha il risultato?",
        options: ["5", "1", "60", "3"], correct: 0,
        explain: "L'asterisco vuol dire tutte le colonne: partite ne ha 5 (id, giocatore, gioco, punti, giorno). Le righe invece sono 60." }]
  },
  en: {
    title: "Predict: what comes out?",
    theory: [
`<p>Before running a question, try to picture the result: how many rows, which columns, in what order. It's the most useful training there is, and you'll find it in every folder.</p>
<p>To predict, look at the <b>Database</b> box: <code>SELECT</code> gives one row for each row of the table and the columns written after it, in the order they're written; with <code>*</code> all the table's.</p>`],
    task: `Read each question and choose what comes out. After the right answer you can run it to see.`,
    quiz: [
      { code: `SELECT title FROM games;`, q: "How many rows and how many columns does the result have?",
        options: ["9 rows, 1 column", "1 row, 9 columns", "9 rows, 5 columns", "5 rows, 1 column"], correct: 0,
        explain: "One row for each game in the table, which are 9, and a single column: title." },
      { code: `SELECT coins, name FROM players;`, q: "Which columns does the result have, and in what order?",
        options: ["coins, name", "name, coins", "id, name, city, born, coins", "name"], correct: 0,
        explain: "The columns come out in the order they're written after SELECT: first coins, then name." },
      { code: `SELECT * FROM matches;`, q: "How many columns does the result have?",
        options: ["5", "1", "60", "3"], correct: 0,
        explain: "The asterisk means all the columns: matches has 5 (id, player, game, score, day). The rows, instead, are 60." }]
  }
},
{
  id: "s_err", db: "sala", teaches: [],
  it: {
    title: "Leggere un errore",
    theory: [
`<p>Quando qualcosa non va, SQLite si ferma e dice perché: il messaggio esce in rosso nel terminale e la riga sbagliata si colora nell'editor. Sotto il messaggio, Arcode lo spiega in italiano.</p>
<p>Gli errori più comuni sono tre. Una <b>parola chiave scritta male</b>, come <code>FORM</code> al posto di <code>FROM</code>: il messaggio dice <code>syntax error</code> e la parola vicino a cui si è perso. Una <b>tabella che non c'è</b>: <code>no such table</code>. Una <b>colonna che non c'è</b>: <code>no such column</code>, di solito per un nome scritto in modo diverso da quello del riquadro <b>Database</b>.</p>`,
{ code: `SELECT nome, cognome FROM giocatori;`, error: true },
`<p>Qui la tabella <code>giocatori</code> non ha una colonna <code>cognome</code>: SQLite si ferma e lo dice. Prova a eseguirlo, poi correggilo togliendo <code>cognome</code>.</p>
<p>SQLite si ferma al primo errore che trova: dopo averlo corretto, può comparirne un altro più avanti. Si corregge uno alla volta.</p>`],
    task: `Questa domanda doveva mostrare il nome e la città di tutti i giocatori, ma ha due errori. Eseguila, leggi i messaggi e correggila.`,
    starter: `SELECT nome, cita
FORM giocatori;`,
    solution: `SELECT nome, citta
FROM giocatori;`,
    hints: ["Esegui: quale riga segna l'errore, e cosa dice l'ultima riga rossa del terminale?",
      "Una parola chiave è scritta male, e un nome di colonna non è quello della tabella: nel riquadro Database controlla come si chiama la colonna della città."]
  },
  en: {
    title: "Reading an error",
    theory: [
`<p>When something's wrong, SQLite stops and says why: the message comes out in red in the terminal and the wrong line is coloured in the editor. Under the message, Arcode explains it in plain words.</p>
<p>The most common errors are three. A <b>misspelled keyword</b>, like <code>FORM</code> instead of <code>FROM</code>: the message says <code>syntax error</code> and the word it got lost near. A <b>table that doesn't exist</b>: <code>no such table</code>. A <b>column that doesn't exist</b>: <code>no such column</code>, usually because of a name written differently from the one in the <b>Database</b> box.</p>`,
{ code: `SELECT name, surname FROM players;`, error: true },
`<p>Here the <code>players</code> table has no <code>surname</code> column: SQLite stops and says so. Try running it, then fix it by removing <code>surname</code>.</p>
<p>SQLite stops at the first error it finds: once you've fixed it, another one may show up further on. You fix them one at a time.</p>`],
    task: `This question should show the name and the city of every player, but it has two errors. Run it, read the messages and fix it.`,
    starter: `SELECT name, cty
FORM players;`,
    solution: `SELECT name, city
FROM players;`,
    hints: ["Run it: which line does the error mark, and what does the last red line in the terminal say?",
      "A keyword is misspelled, and a column name isn't the table's: in the Database box check what the city column is called."]
  }
},
{
  id: "s_rip0", kind: "quiz", db: "sala", review: true, teaches: [],
  it: {
    title: "Ripasso: le prime domande",
    theory: [
`<p>Un ripasso di questa cartella: le tabelle, <code>SELECT</code> e <code>FROM</code>, le colonne separate dalla virgola, il punto e virgola alla fine di ogni domanda e i messaggi di errore.</p>`],
    task: `Rispondi alle domande: qualcuna chiede di toccare la riga che non va.`,
    quiz: [
      { spot: true, code: `SELECT titolo, gettoni
FROM giochi
SELECT nome FROM giocatori;`, q: "Il file contiene due domande, ma SQLite dà un errore. Tocca la riga da correggere.",
        correct: 1, explain: "Alla fine della seconda riga manca il punto e virgola: senza, SQLite legge le due domande come una sola e si perde alla parola SELECT della terza riga." },
      { q: "Quale domanda mostra solo i nomi dei giocatori?",
        options: ["SELECT nome FROM giocatori;", "SELECT * FROM giocatori;", "SELECT giocatori FROM nome;", "FROM giocatori SELECT nome;"], correct: 0,
        explain: "Dopo SELECT la colonna, dopo FROM la tabella. L'asterisco darebbe tutte le colonne." },
      { code: `SELECT gettoni, titolo FROM giochi;`, q: "Qual è la prima colonna del risultato?",
        options: ["gettoni", "titolo", "id", "tutte e cinque"], correct: 0,
        explain: "Le colonne escono nell'ordine scritto dopo SELECT: gettoni viene prima di titolo." }]
  },
  en: {
    title: "Review: the first questions",
    theory: [
`<p>A review of this folder: tables, <code>SELECT</code> and <code>FROM</code>, columns separated by commas, the semicolon at the end of each question and the error messages.</p>`],
    task: `Answer the questions: some ask you to tap the line that's wrong.`,
    quiz: [
      { spot: true, code: `SELECT title, tokens
FROM games
SELECT name FROM players;`, q: "The file holds two questions, but SQLite gives an error. Tap the line to fix.",
        correct: 1, explain: "The end of the second line is missing its semicolon: without it, SQLite reads the two questions as one and gets lost at the word SELECT on the third line." },
      { q: "Which question shows only the players' names?",
        options: ["SELECT name FROM players;", "SELECT * FROM players;", "SELECT players FROM name;", "FROM players SELECT name;"], correct: 0,
        explain: "After SELECT the column, after FROM the table. The asterisk would give every column." },
      { code: `SELECT tokens, title FROM games;`, q: "Which is the first column of the result?",
        options: ["tokens", "title", "id", "all five"], correct: 0,
        explain: "The columns come out in the order written after SELECT: tokens comes before title." }]
  }
},
{
  id: "s_build0", db: "sala", build: true, part: 1, teaches: [], cmp: { names: true },
  it: {
    title: "Costruisci: il cartellone della sala",
    theory: [
`<p>In ogni cartella costruisci un pezzo della <b>sala giochi</b>, con quello che hai imparato. Si comincia dal cartellone all'ingresso, che mostra i giochi e chi li gioca.</p>
<p>Un file <code>.sql</code> può contenere più domande, una dopo l'altra: ognuna finisce con il suo <code>;</code> e dà la sua tabella nel terminale.</p>`,
{ code: `SELECT titolo FROM giochi;
SELECT nome FROM giocatori;` },
`<p>Qui escono due tabelle: prima i titoli dei giochi, poi i nomi dei giocatori.</p>`],
    task: `Scrivi due domande. La prima mostra il titolo, il tipo e i gettoni di ogni gioco, in quest'ordine; la seconda il nome e la città di ogni giocatore.`,
    starter: ``,
    solution: `SELECT titolo, tipo, gettoni FROM giochi;
SELECT nome, citta FROM giocatori;`,
    hints: ["Quante domande servono, e su quali tabelle?",
      "Una SELECT per tabella, ognuna chiusa dal suo punto e virgola: nella prima tre colonne di giochi, nella seconda due di giocatori."]
  },
  en: {
    title: "Build: the arcade's board",
    theory: [
`<p>In every folder you build a piece of the <b>arcade</b>, with what you've learnt. You start from the board at the entrance, which shows the games and who plays them.</p>
<p>A <code>.sql</code> file can hold several questions, one after the other: each one ends with its own <code>;</code> and gives its own table in the terminal.</p>`,
{ code: `SELECT title FROM games;
SELECT name FROM players;` },
`<p>Here two tables come out: first the games' titles, then the players' names.</p>`],
    task: `Write two questions. The first shows the title, the kind and the tokens of every game, in this order; the second the name and the city of every player.`,
    starter: ``,
    solution: `SELECT title, kind, tokens FROM games;
SELECT name, city FROM players;`,
    hints: ["How many questions do you need, and on which tables?",
      "One SELECT per table, each closed by its semicolon: in the first three columns of games, in the second two of players."]
  }
},
{
  id: "s_boss0", db: "caso", boss: true, teaches: [], cmp: { names: true },
  it: {
    title: "Indagine: il punteggio impossibile",
    theory: [
`<p>Ieri sera, il 14 marzo, nella sala giochi è successo qualcosa. Il tabellone di Tetris mostra un record che nessuno può fare, e il proprietario accusa subito Zeno, il campione. Papera non è convinta: «Prima di accusare qualcuno, guardiamo i dati».</p>
<p>Il database della serata è <code>caso.db</code>: ha quattro tabelle, ma per ora basta <code>serata</code>, l'elenco delle partite finite quella sera. Il custode ha già scritto una domanda per vederla, ma qualcosa non torna: ne escono solo due colonne.</p>`],
    task: `La domanda del custode doveva mostrare l'ora, il giocatore, il gioco e i punti di ogni partita della serata, in quest'ordine. Correggila, poi guarda il risultato: quale punteggio è impossibile, a che ora e a nome di chi?`,
    starter: `-- la domanda del custode: ne escono solo due colonne!
SELECT ora giocatore, gioco punti FROM serata;`,
    solution: `SELECT ora, giocatore, gioco, punti FROM serata;`,
    hints: ["Conta le virgole tra le colonne: quante ce ne sono, e quante ne servono per quattro colonne?",
      "Tra una colonna e l'altra serve la virgola: senza, SQLite prende la seconda parola come un nuovo nome della prima, e la colonna che volevi sparisce."]
  },
  en: {
    title: "Case: the impossible score",
    theory: [
`<p>Last night, on 14 March, something happened in the arcade. The Tetris board shows a high score nobody can make, and the owner straight away blames Zeno, the champion. Papera isn't convinced: "Before blaming anyone, let's look at the data."</p>
<p>The evening's database is <code>case.db</code>: it has four tables, but for now <code>evening</code> is enough, the list of the matches that ended that night. The caretaker has already written a question to see it, but something's off: only two columns come out.</p>`],
    task: `The caretaker's question should show the time, the player, the game and the score of every match of the evening, in this order. Fix it, then look at the result: which score is impossible, at what time and in whose name?`,
    starter: `-- the caretaker's question: only two columns come out!
SELECT time player, game score FROM evening;`,
    solution: `SELECT time, player, game, score FROM evening;`,
    hints: ["Count the commas between the columns: how many are there, and how many do four columns need?",
      "Between one column and the next you need a comma: without it, SQLite takes the second word as a new name for the first, and the column you wanted vanishes."]
  }
}
];
