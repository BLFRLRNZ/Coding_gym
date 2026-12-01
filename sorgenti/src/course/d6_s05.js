/* ---------- SQL 05_modificare: INSERT, UPDATE, DELETE, CREATE TABLE and its rules ---------- */
const SQL_C05 = [
{
  id: "s_insert", db: "sala", same: true, teaches: ["INSERT", "INTO", "VALUES"], cmp: { state: ["giochi"] },
  it: {
    title: "Aggiungere righe: INSERT",
    theory: [
`<p>Finora abbiamo solo letto. Da questa cartella si scrive: un database serve proprio a <b>ricordare</b> cose nuove. <code>INSERT INTO</code>, il nome della tabella e tra parentesi le colonne da riempire; poi <code>VALUES</code> e tra parentesi i valori, nello stesso ordine.</p>`,
{ code: `INSERT INTO giocatori (nome, citta, nascita, monete) VALUES ('Zoe', 'Roma', 2012, 50);
SELECT * FROM giocatori WHERE nome = 'Zoe';` },
`<p>L'<code>id</code> non si scrive: è la chiave, e SQLite le dà da solo il numero dopo l'ultimo. Una colonna lasciata fuori resta <code>NULL</code>. Più righe in una volta si scrivono una dopo l'altra, separate da virgole: <code>VALUES (…), (…)</code>.</p>
<p>Si possono anche copiare righe da un'altra domanda, scrivendo una <code>SELECT</code> al posto di <code>VALUES</code>: <code>INSERT INTO tabella SELECT …</code>. Nelle lezioni il database riparte da capo a ogni esecuzione, quindi puoi riprovare quanto vuoi.</p>`],
    task: `Arrivano due giochi nuovi: <code>Pong</code> (tipo <code>azione</code>, difficoltà 1, 1 gettone) e <code>Sudoku</code> (tipo <code>logica</code>, difficoltà 2, 1 gettone). Aggiungili, poi mostra tutta la tabella <code>giochi</code>.`,
    starter: ``,
    solution: `INSERT INTO giochi (titolo, tipo, difficolta, gettoni) VALUES ('Pong', 'azione', 1, 1), ('Sudoku', 'logica', 2, 1);
SELECT * FROM giochi;`,
    hints: ["Quali colonne riempi, visto che l'id lo mette SQLite? E i valori, in che ordine?",
      "INSERT INTO giochi con le quattro colonne tra parentesi, VALUES e due gruppi di valori separati da una virgola; poi la SELECT di tutta la tabella."]
  },
  en: {
    title: "Adding rows: INSERT",
    theory: [
`<p>So far we've only read. From this folder on you write: a database is there precisely to <b>remember</b> new things. <code>INSERT INTO</code>, the table's name and in brackets the columns to fill; then <code>VALUES</code> and in brackets the values, in the same order.</p>`,
{ code: `INSERT INTO players (name, city, born, coins) VALUES ('Zoe', 'Rome', 2012, 50);
SELECT * FROM players WHERE name = 'Zoe';` },
`<p>The <code>id</code> isn't written: it's the key, and SQLite gives it the number after the last one by itself. A column left out stays <code>NULL</code>. Several rows at once are written one after another, separated by commas: <code>VALUES (…), (…)</code>.</p>
<p>You can also copy rows from another question, writing a <code>SELECT</code> instead of <code>VALUES</code>: <code>INSERT INTO table SELECT …</code>. In the lessons the database starts again from scratch at every run, so you can try again as much as you like.</p>`],
    task: `Two new games arrive: <code>Pong</code> (kind <code>action</code>, difficulty 1, 1 token) and <code>Sudoku</code> (kind <code>logic</code>, difficulty 2, 1 token). Add them, then show the whole <code>games</code> table.`,
    starter: ``,
    solution: `INSERT INTO games (title, kind, difficulty, tokens) VALUES ('Pong', 'action', 1, 1), ('Sudoku', 'logic', 2, 1);
SELECT * FROM games;`,
    hints: ["Which columns do you fill, since SQLite puts the id? And the values, in what order?",
      "INSERT INTO games with the four columns in brackets, VALUES and two groups of values separated by a comma; then the SELECT of the whole table."]
  }
},
{
  id: "s_update", db: "sala", teaches: ["UPDATE", "SET"], cmp: { names: true, state: ["giocatori", "giochi"] },
  it: {
    title: "Cambiare righe: UPDATE",
    theory: [
`<p><code>UPDATE</code>, la tabella, <code>SET</code> e la colonna con il suo nuovo valore: così si cambiano le righe che ci sono già. Il nuovo valore può usare quello vecchio, come in Python <code>x = x + 10</code>. Più colonne si cambiano insieme, separate da virgole.</p>`,
{ code: `UPDATE giocatori SET monete = monete + 10 WHERE citta = 'Bologna';
SELECT nome, monete FROM giocatori WHERE citta = 'Bologna';` },
`<p>Il <code>WHERE</code> è importantissimo: dice quali righe cambiare. <b>Senza WHERE cambiano tutte</b>, e non si torna indietro. Un buon trucco è provare prima la stessa condizione con una <code>SELECT</code>, per vedere quali righe toccherà.</p>`],
    task: `Festa a Torino: regala 25 monete a ogni giocatore di Torino, e porta Breakout (il gioco 7) a 3 gettoni. Poi mostra il nome e le monete dei giocatori di Torino.`,
    starter: ``,
    solution: `UPDATE giocatori SET monete = monete + 25 WHERE citta = 'Torino';
UPDATE giochi SET gettoni = 3 WHERE id = 7;
SELECT nome, monete FROM giocatori WHERE citta = 'Torino';`,
    hints: ["Le modifiche sono due, su due tabelle diverse: quali righe tocca ognuna? Il nuovo valore delle monete dipende da quello vecchio?",
      "Un UPDATE dei giocatori con SET monete uguale alle monete più 25 e WHERE sulla città; un UPDATE dei giochi con SET gettoni = 3 e WHERE sull'id; poi la SELECT."]
  },
  en: {
    title: "Changing rows: UPDATE",
    theory: [
`<p><code>UPDATE</code>, the table, <code>SET</code> and the column with its new value: that's how you change the rows already there. The new value can use the old one, as in Python <code>x = x + 10</code>. Several columns are changed together, separated by commas.</p>`,
{ code: `UPDATE players SET coins = coins + 10 WHERE city = 'Bologna';
SELECT name, coins FROM players WHERE city = 'Bologna';` },
`<p>The <code>WHERE</code> is all-important: it says which rows to change. <b>Without WHERE they all change</b>, and there's no going back. A good trick is to try the same condition first with a <code>SELECT</code>, to see which rows it will touch.</p>`],
    task: `Party in Turin: give 25 coins to every player from Turin, and bring Breakout (game 7) up to 3 tokens. Then show the name and the coins of the players from Turin.`,
    starter: ``,
    solution: `UPDATE players SET coins = coins + 25 WHERE city = 'Turin';
UPDATE games SET tokens = 3 WHERE id = 7;
SELECT name, coins FROM players WHERE city = 'Turin';`,
    hints: ["There are two changes, on two different tables: which rows does each touch? Does the new value of the coins depend on the old one?",
      "An UPDATE of the players with SET coins equal to the coins plus 25 and WHERE on the city; an UPDATE of the games with SET tokens = 3 and WHERE on the id; then the SELECT."]
  }
},
{
  id: "s_delete", db: "sala", teaches: ["DELETE"], cmp: { names: true, state: ["partite"] },
  it: {
    title: "Togliere righe: DELETE",
    theory: [
`<p><code>DELETE FROM</code> e la tabella cancellano delle righe: quelle che rispettano il <code>WHERE</code>. Come per <code>UPDATE</code>, <b>senza WHERE si cancella tutto</b>: la tabella resta, ma vuota.</p>`,
{ code: `SELECT * FROM partite WHERE giorno < '2026-02-20';
DELETE FROM partite WHERE giorno < '2026-02-20';
SELECT COUNT(*) AS partite FROM partite;` },
`<p>Qui prima si guardano le righe che spariranno, poi si cancellano con la stessa condizione, poi si contano quelle rimaste.</p>`],
    task: `Il proprietario fa pulizia: cancella le partite con meno di 100 punti, poi mostra quante partite restano, in una colonna chiamata <code>rimaste</code>.`,
    starter: ``,
    solution: `DELETE FROM partite WHERE punti < 100;
SELECT COUNT(*) AS rimaste FROM partite;`,
    hints: ["Quali partite devono sparire? E dopo, quale funzione conta quelle rimaste?",
      "DELETE FROM partite con WHERE sui punti minori di 100, poi una SELECT con COUNT(*) AS rimaste."]
  },
  en: {
    title: "Removing rows: DELETE",
    theory: [
`<p><code>DELETE FROM</code> and the table delete some rows: those meeting the <code>WHERE</code>. As with <code>UPDATE</code>, <b>without WHERE everything is deleted</b>: the table stays, but empty.</p>`,
{ code: `SELECT * FROM matches WHERE day < '2026-02-20';
DELETE FROM matches WHERE day < '2026-02-20';
SELECT COUNT(*) AS matches FROM matches;` },
`<p>Here you first look at the rows that will vanish, then delete them with the same condition, then count the ones left.</p>`],
    task: `The owner tidies up: delete the matches with fewer than 100 points, then show how many matches are left, in a column called <code>left_over</code>.`,
    starter: ``,
    solution: `DELETE FROM matches WHERE score < 100;
SELECT COUNT(*) AS left_over FROM matches;`,
    hints: ["Which matches must disappear? And afterwards, which function counts the ones left?",
      "DELETE FROM matches with WHERE on the score less than 100, then a SELECT with COUNT(*) AS left_over."]
  }
},
{
  id: "s_prev5", kind: "quiz", db: "sala", teaches: [],
  it: {
    title: "Prevedi: cosa cambia?",
    theory: [
`<p>Prima di cambiare i dati conviene sapere cosa succederà: quali righe tocca un <code>UPDATE</code> o un <code>DELETE</code>, e che numero prende la chiave di una riga nuova. Guarda il riquadro <b>Database</b> e conta.</p>`],
    task: `Leggi ogni domanda e scegli la risposta. Dopo la risposta giusta potrai eseguirla per vederla.`,
    quiz: [
      { code: `UPDATE giochi SET gettoni = 2;`, q: "Dopo questa istruzione, quanti giochi costano 2 gettoni?",
        options: ["9", "4", "5", "nessuno"], correct: 0,
        explain: "Senza WHERE l'UPDATE cambia tutte le righe: tutti e nove i giochi costano 2 gettoni." },
      { code: `DELETE FROM giocatori WHERE citta IS NULL;
SELECT COUNT(*) AS rimasti FROM giocatori;`, table: true, q: "Che cosa esce?",
        options: ["rimasti\n14", "rimasti\n16", "rimasti\n2", "rimasti\n0"], correct: 0,
        explain: "Spariscono i due giocatori senza città, Fabio e Nico: ne restano 14." },
      { code: `INSERT INTO giochi (titolo, tipo, difficolta, gettoni) VALUES ('Pong', 'azione', 1, 1);
SELECT id FROM giochi WHERE titolo = 'Pong';`, table: true, q: "Che id prende Pong?",
        options: ["id\n10", "id\n1", "id\n9", "id\nNULL"], correct: 0,
        explain: "La chiave la dà SQLite: il numero dopo l'ultimo, che era 9." }]
  },
  en: {
    title: "Predict: what changes?",
    theory: [
`<p>Before changing data it's worth knowing what will happen: which rows an <code>UPDATE</code> or a <code>DELETE</code> touches, and what number the key of a new row gets. Look at the <b>Database</b> box and count.</p>`],
    task: `Read each question and choose the answer. After the right answer you can run it to see.`,
    quiz: [
      { code: `UPDATE games SET tokens = 2;`, q: "After this statement, how many games cost 2 tokens?",
        options: ["9", "4", "5", "none"], correct: 0,
        explain: "Without WHERE the UPDATE changes every row: all nine games cost 2 tokens." },
      { code: `DELETE FROM players WHERE city IS NULL;
SELECT COUNT(*) AS left_over FROM players;`, table: true, q: "What comes out?",
        options: ["left_over\n14", "left_over\n16", "left_over\n2", "left_over\n0"], correct: 0,
        explain: "The two players without a city, Fabio and Nico, vanish: 14 are left." },
      { code: `INSERT INTO games (title, kind, difficulty, tokens) VALUES ('Pong', 'action', 1, 1);
SELECT id FROM games WHERE title = 'Pong';`, table: true, q: "What id does Pong get?",
        options: ["id\n10", "id\n1", "id\n9", "id\nNULL"], correct: 0,
        explain: "SQLite gives the key: the number after the last, which was 9." }]
  }
},
{
  id: "s_create", db: "sala", same: true, teaches: ["CREATE", "TABLE", "INTEGER", "TEXT", "PRIMARY", "KEY", "DEFAULT", "UNIQUE", "REFERENCES", "DROP"],
  cmp: { state: ["orari"], schema: true },
  it: {
    title: "Una tabella nuova: CREATE TABLE",
    theory: [
`<p><code>CREATE TABLE</code>, il nome, e tra parentesi le colonne, separate da virgole. Ogni colonna ha un nome e un <b>tipo</b>: <code>INTEGER</code> per i numeri interi, <code>TEXT</code> per i testi (e <code>REAL</code> per i numeri con la virgola).</p>
<p>Dopo il tipo si possono mettere delle <b>regole</b> per ogni riga: <code>PRIMARY KEY</code> fa della colonna la chiave (con <code>INTEGER</code>, il numero lo dà SQLite); <code>NOT NULL</code> la rende obbligatoria; <code>UNIQUE</code> vieta i doppioni; <code>DEFAULT</code> e un valore dice cosa metterci quando non viene scritta; <code>REFERENCES</code> e una tabella dicono che la colonna rimanda alla chiave di quella tabella.</p>
<p>Attenzione a una stranezza di SQLite: tutte queste regole le controlla da sé, tranne <code>REFERENCES</code>. Quella la controlla solo se glielo chiedi, con <code>PRAGMA foreign_keys = ON;</code>; altrimenti accetta anche un numero che nell'altra tabella non c'è.</p>`,
{ code: `CREATE TABLE premi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, costo INTEGER DEFAULT 10);
INSERT INTO premi (nome) VALUES ('Adesivo');
INSERT INTO premi (nome, costo) VALUES ('Peluche', 50);
SELECT * FROM premi;` },
`<p>L'adesivo costa 10, perché il costo non è scritto. Prova ad aggiungere un secondo «Adesivo»: <code>UNIQUE</code> non lo permette. <code>DROP TABLE</code> e il nome cancellano una tabella intera, con tutti i suoi dati.</p>`],
    task: `Crea la tabella <code>orari</code> con: <code>id</code>, la chiave; <code>giorno</code>, un testo obbligatorio e senza doppioni; <code>apertura</code>, un testo che vale <code>'15:00'</code> se non è scritto; <code>chiusura</code>, un testo obbligatorio. Inserisci il sabato (apertura <code>'10:00'</code>, chiusura <code>'23:00'</code>) e la domenica (solo la chiusura, <code>'20:00'</code>), poi mostra tutta la tabella.`,
    starter: ``,
    solution: `CREATE TABLE orari (id INTEGER PRIMARY KEY, giorno TEXT NOT NULL UNIQUE, apertura TEXT DEFAULT '15:00', chiusura TEXT NOT NULL);
INSERT INTO orari (giorno, apertura, chiusura) VALUES ('sabato', '10:00', '23:00');
INSERT INTO orari (giorno, chiusura) VALUES ('domenica', '20:00');
SELECT * FROM orari;`,
    hints: ["Per ogni colonna: che tipo ha, e quali regole? E nella riga della domenica, quale colonna non scrivi?",
      "Quattro colonne: id INTEGER PRIMARY KEY; giorno TEXT con NOT NULL e UNIQUE; apertura TEXT con DEFAULT e l'orario tra apici; chiusura TEXT con NOT NULL. Poi due INSERT (nella seconda senza l'apertura) e la SELECT."]
  },
  en: {
    title: "A new table: CREATE TABLE",
    theory: [
`<p><code>CREATE TABLE</code>, the name, and in brackets the columns, separated by commas. Each column has a name and a <b>type</b>: <code>INTEGER</code> for whole numbers, <code>TEXT</code> for texts (and <code>REAL</code> for numbers with a decimal point).</p>
<p>After the type you can put <b>rules</b> for every row: <code>PRIMARY KEY</code> makes the column the key (with <code>INTEGER</code>, SQLite gives the number); <code>NOT NULL</code> makes it required; <code>UNIQUE</code> forbids duplicates; <code>DEFAULT</code> and a value say what to put there when it isn't written; <code>REFERENCES</code> and a table say the column points to that table's key.</p>
<p>Mind one of SQLite's oddities: it checks all these rules by itself, except <code>REFERENCES</code>. That one it checks only if you ask, with <code>PRAGMA foreign_keys = ON;</code>; otherwise it accepts even a number that isn't in the other table.</p>`,
{ code: `CREATE TABLE prizes (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, price INTEGER DEFAULT 10);
INSERT INTO prizes (name) VALUES ('Sticker');
INSERT INTO prizes (name, price) VALUES ('Teddy', 50);
SELECT * FROM prizes;` },
`<p>The sticker costs 10, because the price isn't written. Try adding a second "Sticker": <code>UNIQUE</code> won't allow it. <code>DROP TABLE</code> and the name delete a whole table, with all its data.</p>`],
    task: `Create the <code>hours</code> table with: <code>id</code>, the key; <code>day</code>, a required text with no duplicates; <code>opens</code>, a text that is <code>'15:00'</code> when not written; <code>closes</code>, a required text. Insert Saturday (opens <code>'10:00'</code>, closes <code>'23:00'</code>) and Sunday (only the closing, <code>'20:00'</code>), then show the whole table.`,
    starter: ``,
    solution: `CREATE TABLE hours (id INTEGER PRIMARY KEY, day TEXT NOT NULL UNIQUE, opens TEXT DEFAULT '15:00', closes TEXT NOT NULL);
INSERT INTO hours (day, opens, closes) VALUES ('Saturday', '10:00', '23:00');
INSERT INTO hours (day, closes) VALUES ('Sunday', '20:00');
SELECT * FROM hours;`,
    hints: ["For each column: what type is it, and which rules? And in Sunday's row, which column don't you write?",
      "Four columns: id INTEGER PRIMARY KEY; day TEXT with NOT NULL and UNIQUE; opens TEXT with DEFAULT and the time between quotes; closes TEXT with NOT NULL. Then two INSERTs (the second without the opening) and the SELECT."]
  }
},
{
  id: "s_rip5", kind: "quiz", db: "sala", review: true, teaches: [],
  it: {
    title: "Ripasso: cambiare i dati",
    theory: [
`<p>Un ripasso di questa cartella, con le precedenti: <code>INSERT</code>, <code>UPDATE</code> e <code>DELETE</code> (con il loro <code>WHERE</code>!), le transazioni, <code>CREATE TABLE</code>, i tipi e le regole con <code>CHECK</code>, <code>IF NOT EXISTS</code>, <code>ALTER TABLE</code> e gli indici.</p>`],
    task: `Rispondi alle domande: qualcuna chiede di toccare la riga che non va.`,
    quiz: [
      { spot: true, code: `INSERT INTO giocatori (nome, citta, monete)
VALUES ('Leo', 'Napoli');`, q: "SQLite dice 2 values for 3 columns. Tocca la riga da correggere.",
        correct: 1, explain: "Le colonne sono tre, i valori solo due: manca il valore delle monete." },
      { q: "Il custode scrive UPDATE giocatori SET monete = 0; e preme Esegui. Cosa succede?",
        options: ["tutti i giocatori restano con 0 monete", "nessun giocatore cambia: manca il WHERE", "SQLite dà un errore", "cambia solo il primo giocatore"], correct: 0,
        explain: "Senza WHERE l'UPDATE cambia tutte le righe. Per questo si prova prima la condizione con una SELECT." },
      { q: "Quale regola rende una colonna obbligatoria?",
        options: ["NOT NULL", "UNIQUE", "DEFAULT", "PRIMARY KEY da sola"], correct: 0,
        explain: "NOT NULL vieta le caselle vuote. UNIQUE vieta i doppioni, DEFAULT riempie quelle non scritte." },
      { code: `DELETE FROM partite WHERE gioco = 9;
SELECT COUNT(*) AS tetris FROM partite WHERE gioco = 9;`, table: true, q: "Che cosa esce?",
        options: ["tetris\n0", "tetris\n10", "nessuna riga", "tetris\nNULL"], correct: 0,
        explain: "Le partite di Tetris sono state cancellate tutte: il conteggio è 0, e COUNT dà sempre una riga." },
      { code: `BEGIN;\nDELETE FROM partite;\nROLLBACK;\nSELECT COUNT(*) AS partite FROM partite;`, table: true, q: "Che cosa esce?",
        options: ["partite\n60", "partite\n0", "nessuna riga", "un errore, perché la tabella è vuota"], correct: 0,
        explain: "ROLLBACK annulla tutto quello che è successo dopo BEGIN: la cancellazione non conta, e le partite sono ancora 60." },
      { q: "A che cosa serve un indice, fatto con CREATE INDEX?",
        options: ["a trovare in fretta le righe con un certo valore", "a tenere la tabella sempre in ordine", "a vietare le caselle vuote", "a fare una copia di sicurezza della tabella"], correct: 0,
        explain: "Un indice è come quello di un libro: SQLite va dritto alle righe giuste invece di guardarle tutte. Il prezzo è che INSERT e UPDATE devono tenerlo aggiornato." }]
  },
  en: {
    title: "Review: changing data",
    theory: [
`<p>A review of this folder, with the earlier ones: <code>INSERT</code>, <code>UPDATE</code> and <code>DELETE</code> (with their <code>WHERE</code>!), transactions, <code>CREATE TABLE</code>, types and rules with <code>CHECK</code>, <code>IF NOT EXISTS</code>, <code>ALTER TABLE</code> and indexes.</p>`],
    task: `Answer the questions: some ask you to tap the line that's wrong.`,
    quiz: [
      { spot: true, code: `INSERT INTO players (name, city, coins)
VALUES ('Leo', 'Naples');`, q: "SQLite says 2 values for 3 columns. Tap the line to fix.",
        correct: 1, explain: "There are three columns but only two values: the coins' value is missing." },
      { q: "The caretaker writes UPDATE players SET coins = 0; and presses Run. What happens?",
        options: ["every player is left with 0 coins", "no player changes: the WHERE is missing", "SQLite gives an error", "only the first player changes"], correct: 0,
        explain: "Without WHERE the UPDATE changes every row. That's why you try the condition with a SELECT first." },
      { q: "Which rule makes a column required?",
        options: ["NOT NULL", "UNIQUE", "DEFAULT", "PRIMARY KEY on its own"], correct: 0,
        explain: "NOT NULL forbids empty cells. UNIQUE forbids duplicates, DEFAULT fills those not written." },
      { code: `DELETE FROM matches WHERE game = 9;
SELECT COUNT(*) AS tetris FROM matches WHERE game = 9;`, table: true, q: "What comes out?",
        options: ["tetris\n0", "tetris\n10", "no rows", "tetris\nNULL"], correct: 0,
        explain: "The Tetris matches were all deleted: the count is 0, and COUNT always gives a row." },
      { code: `BEGIN;\nDELETE FROM matches;\nROLLBACK;\nSELECT COUNT(*) AS matches FROM matches;`, table: true, q: "What comes out?",
        options: ["matches\n60", "matches\n0", "no rows", "an error, because the table is empty"], correct: 0,
        explain: "ROLLBACK undoes everything that happened after BEGIN: the deletion doesn't count, and there are still 60 matches." },
      { q: "What is an index, made with CREATE INDEX, for?",
        options: ["finding fast the rows with a certain value", "keeping the table always in order", "forbidding empty cells", "making a backup copy of the table"], correct: 0,
        explain: "An index is like a book's one: SQLite goes straight to the right rows instead of looking at them all. The price is that INSERT and UPDATE have to keep it up to date." }]
  }
},
{
  id: "s_build5", db: "sala", build: true, part: 6, teaches: [], cmp: { names: true, state: ["tornei", "iscrizioni"], schema: true },
  it: {
    title: "Costruisci: i tornei",
    theory: [
`<p>La sala organizza i tornei: servono due tabelle nuove. In <code>tornei</code> ogni torneo ha la sua chiave e rimanda al gioco su cui si gioca; in <code>iscrizioni</code> ogni riga collega un torneo e un giocatore. Una tabella così, fatta solo di chiavi, serve quando ogni torneo ha tanti giocatori e ogni giocatore può fare tanti tornei.</p>`,
{ code: `CREATE TABLE squadre (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
INSERT INTO squadre (nome) VALUES ('I Pixel'), ('Le Nocciole');
SELECT * FROM squadre;` }],
    task: `1. Crea <code>tornei</code>: <code>id</code> la chiave, <code>nome</code> un testo obbligatorio, <code>gioco</code> un intero che rimanda ai giochi (<code>REFERENCES giochi(id)</code>).<br>2. Crea <code>iscrizioni</code>: <code>torneo</code> e <code>giocatore</code>, due interi che rimandano a <code>tornei</code> e a <code>giocatori</code>.<br>3. Inserisci i tornei <code>Coppa Tetris</code> (gioco 9) e <code>Notte di Snake</code> (gioco 4); iscrivi al primo i giocatori 1 e 3, al secondo il giocatore 2.<br>4. Mostra per ogni iscrizione il nome del torneo (<code>torneo</code>) e il nome del giocatore (<code>giocatore</code>), in ordine di torneo e di giocatore.`,
    starter: ``,
    solution: `CREATE TABLE tornei (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, gioco INTEGER REFERENCES giochi(id));
CREATE TABLE iscrizioni (torneo INTEGER REFERENCES tornei(id), giocatore INTEGER REFERENCES giocatori(id));
INSERT INTO tornei (nome, gioco) VALUES ('Coppa Tetris', 9), ('Notte di Snake', 4);
INSERT INTO iscrizioni (torneo, giocatore) VALUES (1, 1), (1, 3), (2, 2);
SELECT t.nome AS torneo, g.nome AS giocatore FROM iscrizioni i JOIN tornei t ON t.id = i.torneo JOIN giocatori g ON g.id = i.giocatore ORDER BY torneo, giocatore;`,
    hints: ["Quante istruzioni servono, e in che ordine? Le iscrizioni rimandano ai tornei: che numeri prendono i due tornei appena inseriti?",
      "Due CREATE TABLE, due INSERT (i tornei prendono le chiavi 1 e 2), poi una SELECT che parte dalle iscrizioni con due JOIN, tornei e giocatori, i due nomi con AS e ORDER BY."]
  },
  en: {
    title: "Build: the tournaments",
    theory: [
`<p>The arcade holds tournaments: two new tables are needed. In <code>tournaments</code> each tournament has its key and points to the game it's played on; in <code>entries</code> each row links a tournament and a player. A table like this, made only of keys, is needed when each tournament has many players and each player can enter many tournaments.</p>`,
{ code: `CREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO teams (name) VALUES ('The Pixels'), ('The Hazelnuts');
SELECT * FROM teams;` }],
    task: `1. Create <code>tournaments</code>: <code>id</code> the key, <code>name</code> a required text, <code>game</code> a whole number pointing to the games (<code>REFERENCES games(id)</code>).<br>2. Create <code>signups</code>: <code>tournament</code> and <code>player</code>, two whole numbers pointing to <code>tournaments</code> and to <code>players</code>.<br>3. Insert the tournaments <code>Tetris Cup</code> (game 9) and <code>Snake Night</code> (game 4); sign up players 1 and 3 for the first, player 2 for the second.<br>4. Show for each signup the tournament's name (<code>tournament</code>) and the player's name (<code>player</code>), in order of tournament and player.`,
    starter: ``,
    solution: `CREATE TABLE tournaments (id INTEGER PRIMARY KEY, name TEXT NOT NULL, game INTEGER REFERENCES games(id));
CREATE TABLE signups (tournament INTEGER REFERENCES tournaments(id), player INTEGER REFERENCES players(id));
INSERT INTO tournaments (name, game) VALUES ('Tetris Cup', 9), ('Snake Night', 4);
INSERT INTO signups (tournament, player) VALUES (1, 1), (1, 3), (2, 2);
SELECT t.name AS tournament, p.name AS player FROM signups s JOIN tournaments t ON t.id = s.tournament JOIN players p ON p.id = s.player ORDER BY tournament, player;`,
    hints: ["How many statements do you need, and in what order? The signups point to the tournaments: what numbers do the two tournaments just inserted get?",
      "Two CREATE TABLEs, two INSERTs (the tournaments get keys 1 and 2), then a SELECT starting from the signups with two JOINs, tournaments and players, the two names with AS and ORDER BY."]
  }
},
{
  id: "s_boss5", db: "casocopia", boss: true, teaches: [], cmp: { names: true, state: ["serata"] },
  it: {
    title: "Indagine: la riga truccata",
    theory: [
`<p>La tessera 12 è di Ugo. Ma Ugo giura che alle 22:38 stava giocando a Snake, e la serata lo conferma. E poi: con la tessera di Ugo, perché il record dice «Zeno»?</p>
<p>Papera si ricorda una cosa: «Ogni sera, alle 22:45, il computer della sala fa una copia di sicurezza delle partite, nella tabella <code>copia</code>. Se qualcuno ha cambiato una riga dopo, la copia ha ancora quella vera». La tabella <code>copia</code> ha le stesse colonne di <code>serata</code> e le stesse chiavi.</p>`],
    task: `1. Mostra la riga che è stata cambiata: unisci <code>serata</code> e <code>copia</code> sullo stesso <code>id</code> e mostra l'id, il giocatore e i punti di adesso, poi il giocatore e i punti della copia (<code>giocatore_vero</code>, <code>punti_vero</code>), solo dove i punti sono diversi.<br>2. Rimetti a posto la serata: svuotala e ricopiaci tutte le righe della copia.`,
    starter: ``,
    solution: `SELECT s.id, s.giocatore, s.punti, c.giocatore AS giocatore_vero, c.punti AS punti_vero
FROM serata s JOIN copia c ON c.id = s.id
WHERE s.punti <> c.punti;
DELETE FROM serata;
INSERT INTO serata SELECT * FROM copia;`,
    hints: ["Per confrontare una riga con la sua copia, su quale colonna si uniscono le due tabelle? E per rimettere tutto com'era, quali due istruzioni servono?",
      "serata JOIN copia ON le due chiavi uguali, WHERE i punti diversi, con le due colonne della copia rinominate con AS. Poi DELETE di tutta la serata e INSERT INTO serata con una SELECT di tutta la copia."]
  },
  en: {
    title: "Case: the rigged row",
    theory: [
`<p>Card 12 is Ugo's. But Ugo swears that at 22:38 he was playing Snake, and the evening confirms it. And then: with Ugo's card, why does the record say "Zeno"?</p>
<p>Papera remembers something: "Every evening, at 22:45, the arcade's computer makes a backup of the matches, in the <code>backup</code> table. If somebody changed a row afterwards, the backup still has the real one." The <code>backup</code> table has the same columns as <code>evening</code> and the same keys.</p>`],
    task: `1. Show the row that was changed: join <code>evening</code> and <code>backup</code> on the same <code>id</code> and show the id, the player and the score as they are now, then the backup's player and score (<code>real_player</code>, <code>real_score</code>), only where the scores differ.<br>2. Put the evening right: empty it and copy all the backup's rows back into it.`,
    starter: ``,
    solution: `SELECT e.id, e.player, e.score, b.player AS real_player, b.score AS real_score
FROM evening e JOIN backup b ON b.id = e.id
WHERE e.score <> b.score;
DELETE FROM evening;
INSERT INTO evening SELECT * FROM backup;`,
    hints: ["To compare a row with its backup, on which column do the two tables join? And to put everything back as it was, which two statements do you need?",
      "evening JOIN backup ON the two keys equal, WHERE the scores differ, with the backup's two columns renamed with AS. Then DELETE all of the evening and INSERT INTO evening with a SELECT of the whole backup."]
  }
},
{
  id: "s_trans", db: "sala", teaches: ["BEGIN", "COMMIT", "ROLLBACK"], cmp: { names: true, state: ["giocatori"] },
  must: [{ re: /\bBEGIN\b/i, it: "La consegna chiede di aprire le transazioni con BEGIN.", en: "The task asks to open the transactions with BEGIN." },
    { re: /\bROLLBACK\b/i, it: "Il regalo va annullato con ROLLBACK.", en: "The gift has to be undone with ROLLBACK." },
    { re: /\bCOMMIT\b/i, it: "Lo spostamento delle monete va salvato con COMMIT.", en: "The move of the coins has to be saved with COMMIT." }],
  it: {
    title: "Tutto o niente: le transazioni",
    theory: [
`<p>Spostare 30 monete da Carla ad Ada vuol dire due <code>UPDATE</code>: toglierle a una e darle all'altra. Se tra i due qualcosa va storto, un errore o il computer che si spegne, le monete sparirebbero a metà strada. Una <b>transazione</b> tiene insieme più istruzioni: o vanno tutte, o nessuna.</p>
<p><code>BEGIN</code> la apre. Da lì le modifiche restano in sospeso, finché <code>COMMIT</code> le salva tutte insieme; <code>ROLLBACK</code> invece le annulla tutte, e il database torna com'era al <code>BEGIN</code>.</p>`,
{ code: `BEGIN;
UPDATE giocatori SET monete = monete - 30 WHERE nome = 'Carla';
UPDATE giocatori SET monete = monete + 30 WHERE nome = 'Ada';
COMMIT;
SELECT nome, monete FROM giocatori WHERE nome IN ('Carla', 'Ada');` },
`<p>Senza <code>BEGIN</code>, ogni istruzione è una transazione da sola, salvata subito: è quello che è successo finora. E un file che finisce con una transazione ancora aperta, senza <code>COMMIT</code>, la perde: SQLite la annulla.</p>`],
    task: `1. Apri una transazione e regala 100 monete a ogni giocatore di Napoli; poi mostra nome e monete dei giocatori di Napoli.<br>2. Il proprietario ci ripensa: annulla con <code>ROLLBACK</code> e mostra di nuovo nome e monete dei giocatori di Napoli.<br>3. In una nuova transazione sposta 40 monete dal giocatore numero 7 al numero 2, salvala, e mostra id, nome e monete dei giocatori 2 e 7.`,
    starter: ``,
    solution: `BEGIN;
UPDATE giocatori SET monete = monete + 100 WHERE citta = 'Napoli';
SELECT nome, monete FROM giocatori WHERE citta = 'Napoli';
ROLLBACK;
SELECT nome, monete FROM giocatori WHERE citta = 'Napoli';
BEGIN;
UPDATE giocatori SET monete = monete - 40 WHERE id = 7;
UPDATE giocatori SET monete = monete + 40 WHERE id = 2;
COMMIT;
SELECT id, nome, monete FROM giocatori WHERE id IN (2, 7);`,
    hints: ["Le transazioni sono due: dove si apre e dove si chiude ognuna, e con quale parola si chiude la prima, che va annullata?",
      "BEGIN, l'UPDATE sulla città, la SELECT, ROLLBACK, di nuovo la SELECT; poi BEGIN, due UPDATE sugli id (meno 40 al 7, più 40 al 2), COMMIT e la SELECT con WHERE id IN."]
  },
  en: {
    title: "All or nothing: transactions",
    theory: [
`<p>Moving 30 coins from Carla to Ada means two <code>UPDATE</code>s: taking them from one and giving them to the other. If something goes wrong between the two, an error or the computer switching off, the coins would vanish halfway. A <b>transaction</b> holds several statements together: either they all go, or none does.</p>
<p><code>BEGIN</code> opens it. From there the changes stay pending, until <code>COMMIT</code> saves them all together; <code>ROLLBACK</code> instead undoes them all, and the database goes back to how it was at <code>BEGIN</code>.</p>`,
{ code: `BEGIN;
UPDATE players SET coins = coins - 30 WHERE name = 'Carla';
UPDATE players SET coins = coins + 30 WHERE name = 'Ada';
COMMIT;
SELECT name, coins FROM players WHERE name IN ('Carla', 'Ada');` },
`<p>Without <code>BEGIN</code>, every statement is a transaction by itself, saved at once: that's what happened so far. And a file that ends with a transaction still open, without <code>COMMIT</code>, loses it: SQLite undoes it.</p>`],
    task: `1. Open a transaction and give 100 coins to every player from Naples; then show name and coins of the players from Naples.<br>2. The owner thinks again: undo with <code>ROLLBACK</code> and show again name and coins of the players from Naples.<br>3. In a new transaction move 40 coins from player number 7 to number 2, save it, and show id, name and coins of players 2 and 7.`,
    starter: ``,
    solution: `BEGIN;
UPDATE players SET coins = coins + 100 WHERE city = 'Naples';
SELECT name, coins FROM players WHERE city = 'Naples';
ROLLBACK;
SELECT name, coins FROM players WHERE city = 'Naples';
BEGIN;
UPDATE players SET coins = coins - 40 WHERE id = 7;
UPDATE players SET coins = coins + 40 WHERE id = 2;
COMMIT;
SELECT id, name, coins FROM players WHERE id IN (2, 7);`,
    hints: ["There are two transactions: where does each one open and close, and with which word does the first one close, since it has to be undone?",
      "BEGIN, the UPDATE on the city, the SELECT, ROLLBACK, the SELECT again; then BEGIN, two UPDATEs on the ids (minus 40 to 7, plus 40 to 2), COMMIT and the SELECT with WHERE id IN."]
  }
},
{
  id: "s_alter", db: "sala", teaches: ["IF", "EXISTS", "ALTER", "ADD", "COLUMN"], cmp: { names: true, state: ["giocatori", "premi"], schema: true },
  must: [{ re: /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS/i, it: "La tabella dei premi va creata con CREATE TABLE IF NOT EXISTS.", en: "The prizes table has to be created with CREATE TABLE IF NOT EXISTS." },
    { re: /DROP\s+TABLE\s+IF\s+EXISTS/i, it: "La tabella vecchia va cancellata con DROP TABLE IF EXISTS.", en: "The old table has to be dropped with DROP TABLE IF EXISTS." }],
  it: {
    title: "Tabelle che ci sono già: IF NOT EXISTS e ALTER TABLE",
    theory: [
`<p>Nel Lab il database resta: un file con <code>CREATE TABLE</code>, eseguito una seconda volta, si ferma con <code>table … already exists</code>. Con <code>CREATE TABLE IF NOT EXISTS</code> la tabella si crea solo se non c'è ancora, e con <code>DROP TABLE IF EXISTS</code> si cancella solo se c'è. Così lo stesso file si può eseguire quante volte vuoi.</p>
<p>E se a una tabella che c'è già serve una colonna in più? Non serve rifarla: <code>ALTER TABLE</code> e il nome, poi <code>ADD COLUMN</code> e la colonna nuova, con il suo tipo e le sue regole. Le righe che c'erano prendono il valore di <code>DEFAULT</code>, o <code>NULL</code>. Con <code>ALTER TABLE</code> si può anche cambiare il nome di una tabella, con <code>RENAME TO</code>.</p>`,
{ code: `CREATE TABLE IF NOT EXISTS regali (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS regali (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
ALTER TABLE giochi ADD COLUMN anno INTEGER DEFAULT 1980;
SELECT titolo, anno FROM giochi;` },
`<p>La seconda <code>CREATE TABLE</code> non fa niente e non dà errore. La colonna nuova, <code>anno</code>, vale 1980 per tutti i giochi.</p>`],
    task: `La sala comincia a dare i biglietti premio. Aggiungi ai giocatori la colonna <code>biglietti</code>, un intero che vale 0 per tutti. Crea, se non c'è già, la tabella <code>premi</code>: <code>id</code> la chiave, <code>nome</code> un testo obbligatorio, <code>biglietti</code> un intero obbligatorio. Cancella, se c'è, la tabella <code>vecchi_premi</code>. Alla fine mostra nome e biglietti dei giocatori di Roma.`,
    starter: ``,
    solution: `ALTER TABLE giocatori ADD COLUMN biglietti INTEGER DEFAULT 0;
CREATE TABLE IF NOT EXISTS premi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, biglietti INTEGER NOT NULL);
DROP TABLE IF EXISTS vecchi_premi;
SELECT nome, biglietti FROM giocatori WHERE citta = 'Roma';`,
    hints: ["Tre cose prima della domanda finale: una colonna in più in una tabella che c'è, una tabella da creare solo se manca, una da cancellare solo se c'è. Con quali parole?",
      "ALTER TABLE giocatori ADD COLUMN con il tipo e DEFAULT 0; CREATE TABLE IF NOT EXISTS premi con le tre colonne e le loro regole; DROP TABLE IF EXISTS e il nome; poi la SELECT dei giocatori di Roma."]
  },
  en: {
    title: "Tables that are already there: IF NOT EXISTS and ALTER TABLE",
    theory: [
`<p>In the Lab the database stays: a file with <code>CREATE TABLE</code>, run a second time, stops with <code>table … already exists</code>. With <code>CREATE TABLE IF NOT EXISTS</code> the table is created only if it isn't there yet, and with <code>DROP TABLE IF EXISTS</code> it's dropped only if it is there. So the same file can run as many times as you like.</p>
<p>And if a table that's already there needs one more column? No need to make it again: <code>ALTER TABLE</code> and the name, then <code>ADD COLUMN</code> and the new column, with its type and its rules. The rows that were there take the <code>DEFAULT</code> value, or <code>NULL</code>. With <code>ALTER TABLE</code> you can also change a table's name, with <code>RENAME TO</code>.</p>`,
{ code: `CREATE TABLE IF NOT EXISTS gifts (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS gifts (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
ALTER TABLE games ADD COLUMN year INTEGER DEFAULT 1980;
SELECT title, year FROM games;` },
`<p>The second <code>CREATE TABLE</code> does nothing and gives no error. The new column, <code>year</code>, is 1980 for every game.</p>`],
    task: `The arcade starts giving prize tickets. Add to the players the column <code>tickets</code>, an integer that is 0 for everybody. Create, if it isn't there yet, the table <code>prizes</code>: <code>id</code> the key, <code>name</code> a required text, <code>tickets</code> a required integer. Drop, if it's there, the table <code>old_prizes</code>. At the end show name and tickets of the players from Rome.`,
    starter: ``,
    solution: `ALTER TABLE players ADD COLUMN tickets INTEGER DEFAULT 0;
CREATE TABLE IF NOT EXISTS prizes (id INTEGER PRIMARY KEY, name TEXT NOT NULL, tickets INTEGER NOT NULL);
DROP TABLE IF EXISTS old_prizes;
SELECT name, tickets FROM players WHERE city = 'Rome';`,
    hints: ["Three things before the last question: one more column in a table that's there, a table to create only if it's missing, one to drop only if it's there. With which words?",
      "ALTER TABLE players ADD COLUMN with the type and DEFAULT 0; CREATE TABLE IF NOT EXISTS prizes with the three columns and their rules; DROP TABLE IF EXISTS and the name; then the SELECT of the players from Rome."]
  }
},
{
  id: "s_rules", db: "sala", teaches: ["CHECK", "PRAGMA"], cmp: { names: true, state: ["ricariche"], schema: true }, same: true,
  must: [{ re: /\bCHECK\s*\(/i, it: "Le monete hanno una regola: serve CHECK con la condizione tra parentesi.", en: "The coins have a rule: you need CHECK with the condition in brackets." },
    { re: /PRAGMA\s+foreign_keys\s*=\s*ON/i, it: "Il controllo delle chiavi esterne si accende con PRAGMA foreign_keys = ON.", en: "The foreign key check is switched on with PRAGMA foreign_keys = ON." }],
  it: {
    title: "Regole controllate: CHECK e le chiavi esterne",
    theory: [
`<p>Le regole viste finora dicono se una casella c'è e se è unica. <code>CHECK</code> e una condizione tra parentesi dicono com'è fatto il valore: <code>monete INTEGER CHECK (monete >= 0)</code> non accetta monete negative. Una riga che rompe la regola non entra, e SQLite si ferma con <code>CHECK constraint failed</code>.</p>`,
{ code: `CREATE TABLE salvadanai (id INTEGER PRIMARY KEY, monete INTEGER CHECK (monete >= 0));
INSERT INTO salvadanai (monete) VALUES (10);
INSERT INTO salvadanai (monete) VALUES (-5);`, error: true },
`<p>Poi c'è la stranezza di <code>REFERENCES</code>: SQLite la controlla solo dopo <code>PRAGMA foreign_keys = ON;</code>. Un <code>PRAGMA</code> è un'istruzione che cambia il modo di lavorare di SQLite. Da lì in poi, un numero che rimanda a una riga che non c'è si ferma con <code>FOREIGN KEY constraint failed</code>.</p>`,
{ code: `PRAGMA foreign_keys = ON;  -- da qui SQLite controlla REFERENCES
INSERT INTO partite (giocatore, gioco, punti, giorno) VALUES (99, 4, 100, '2026-04-01');`, error: true },
`<p>Le regole servono anche perché SQLite è elastico con i tipi: in una colonna <code>INTEGER</code> accetta anche un testo come <code>'tante'</code>, e lo tiene così. Sono le regole a tenere fuori quello che non va.</p>`],
    task: `Crea la tabella <code>ricariche</code>: <code>id</code> la chiave; <code>giocatore</code>, un intero che rimanda ai giocatori; <code>monete</code>, un intero obbligatorio che deve stare tra 1 e 500. Prima accendi il controllo delle chiavi esterne. Poi registra una ricarica di 50 monete per il giocatore 3 e una di 200 per il giocatore 8, e mostra tutta la tabella.`,
    starter: ``,
    solution: `PRAGMA foreign_keys = ON;
CREATE TABLE ricariche (id INTEGER PRIMARY KEY, giocatore INTEGER REFERENCES giocatori(id), monete INTEGER NOT NULL CHECK (monete BETWEEN 1 AND 500));
INSERT INTO ricariche (giocatore, monete) VALUES (3, 50), (8, 200);
SELECT * FROM ricariche;`,
    hints: ["Quattro istruzioni: quale va per prima? E nella colonna delle monete, quali regole servono, una per l'obbligo e una per i limiti?",
      "Prima il PRAGMA che accende le chiavi esterne; poi CREATE TABLE con giocatore INTEGER REFERENCES giocatori(id) e monete INTEGER NOT NULL CHECK con BETWEEN 1 AND 500; un INSERT con due gruppi di valori; la SELECT."]
  },
  en: {
    title: "Checked rules: CHECK and foreign keys",
    theory: [
`<p>The rules seen so far say whether a cell is there and whether it's unique. <code>CHECK</code> and a condition in brackets say what the value is like: <code>coins INTEGER CHECK (coins >= 0)</code> doesn't accept negative coins. A row that breaks the rule doesn't get in, and SQLite stops with <code>CHECK constraint failed</code>.</p>`,
{ code: `CREATE TABLE piggy_banks (id INTEGER PRIMARY KEY, coins INTEGER CHECK (coins >= 0));
INSERT INTO piggy_banks (coins) VALUES (10);
INSERT INTO piggy_banks (coins) VALUES (-5);`, error: true },
`<p>Then there's the oddity of <code>REFERENCES</code>: SQLite checks it only after <code>PRAGMA foreign_keys = ON;</code>. A <code>PRAGMA</code> is a statement that changes the way SQLite works. From then on, a number pointing to a row that isn't there stops with <code>FOREIGN KEY constraint failed</code>.</p>`,
{ code: `PRAGMA foreign_keys = ON;  -- from here SQLite checks REFERENCES
INSERT INTO matches (player, game, score, day) VALUES (99, 4, 100, '2026-04-01');`, error: true },
`<p>Rules are also needed because SQLite is flexible with types: in an <code>INTEGER</code> column it accepts a text like <code>'lots'</code> too, and keeps it like that. It's the rules that keep out what doesn't belong.</p>`],
    task: `Create the table <code>top_ups</code>: <code>id</code> the key; <code>player</code>, an integer pointing to the players; <code>coins</code>, a required integer that must be between 1 and 500. First switch on the foreign key check. Then record a top-up of 50 coins for player 3 and one of 200 for player 8, and show the whole table.`,
    starter: ``,
    solution: `PRAGMA foreign_keys = ON;
CREATE TABLE top_ups (id INTEGER PRIMARY KEY, player INTEGER REFERENCES players(id), coins INTEGER NOT NULL CHECK (coins BETWEEN 1 AND 500));
INSERT INTO top_ups (player, coins) VALUES (3, 50), (8, 200);
SELECT * FROM top_ups;`,
    hints: ["Four statements: which one goes first? And in the coins column, which rules do you need, one for being required and one for the limits?",
      "First the PRAGMA that switches foreign keys on; then CREATE TABLE with player INTEGER REFERENCES players(id) and coins INTEGER NOT NULL CHECK with BETWEEN 1 AND 500; an INSERT with two groups of values; the SELECT."]
  }
},
{
  id: "s_index", db: "sala", teaches: ["INDEX", "EXPLAIN", "QUERY", "PLAN"], cmp: { names: true }, same: true,
  must: [{ re: /CREATE\s+INDEX\s+idx_(partite|matches)_(gioco|game)\s+ON/i, it: "La consegna chiede l'indice idx_partite_gioco, con CREATE INDEX … ON.", en: "The task asks for the index idx_matches_game, with CREATE INDEX … ON." }],
  it: {
    title: "Trovare in fretta: gli indici",
    theory: [
`<p>Per trovare le partite di un giocatore, SQLite le guarda tutte, una per una: con 60 righe non si nota, con un milione sì. Un <b>indice</b> è come l'indice di un libro: una lista ordinata dei valori di una colonna, ognuno con il posto della sua riga. Si crea con <code>CREATE INDEX</code>, un nome, <code>ON</code>, la tabella e la colonna tra parentesi.</p>`,
{ code: `EXPLAIN QUERY PLAN SELECT * FROM partite WHERE giocatore = 3;
CREATE INDEX idx_partite_giocatore ON partite (giocatore);
EXPLAIN QUERY PLAN SELECT * FROM partite WHERE giocatore = 3;` },
`<p><code>EXPLAIN QUERY PLAN</code> davanti a una domanda non la esegue: dice come la farebbe. Prima dell'indice dice <code>SCAN partite</code>, cioè le guarda tutte; dopo, <code>SEARCH partite USING INDEX</code>, cioè va dritto alle righe giuste. Un indice rende più veloci le domande, ma un po' più lenti <code>INSERT</code> e <code>UPDATE</code>, che devono tenerlo in ordine: si mette sulle colonne che si cercano spesso. E <code>CREATE UNIQUE INDEX</code> vieta anche i doppioni, come <code>UNIQUE</code>.</p>`],
    task: `Le partite si cercano spesso per gioco. Crea l'indice <code>idx_partite_gioco</code> sulla colonna <code>gioco</code> delle partite, poi mostra con <code>EXPLAIN QUERY PLAN</code> come SQLite farebbe <code>SELECT * FROM partite WHERE gioco = 9</code>.`,
    starter: ``,
    solution: `CREATE INDEX idx_partite_gioco ON partite (gioco);
EXPLAIN QUERY PLAN SELECT * FROM partite WHERE gioco = 9;`,
    hints: ["Due istruzioni: prima l'indice, con il suo nome, la tabella e la colonna; poi la domanda, con le tre parole che chiedono il piano davanti.",
      "CREATE INDEX idx_partite_gioco ON partite e la colonna gioco tra parentesi; poi EXPLAIN QUERY PLAN seguito dalla SELECT della consegna."]
  },
  en: {
    title: "Finding fast: indexes",
    theory: [
`<p>To find a player's matches, SQLite looks at all of them, one by one: with 60 rows you don't notice, with a million you do. An <b>index</b> is like a book's index: a sorted list of a column's values, each with the place of its row. It's created with <code>CREATE INDEX</code>, a name, <code>ON</code>, the table and the column in brackets.</p>`,
{ code: `EXPLAIN QUERY PLAN SELECT * FROM matches WHERE player = 3;
CREATE INDEX idx_matches_player ON matches (player);
EXPLAIN QUERY PLAN SELECT * FROM matches WHERE player = 3;` },
`<p><code>EXPLAIN QUERY PLAN</code> in front of a question doesn't run it: it says how it would do it. Before the index it says <code>SCAN matches</code>, that is it looks at all of them; after, <code>SEARCH matches USING INDEX</code>, that is it goes straight to the right rows. An index makes questions faster, but <code>INSERT</code> and <code>UPDATE</code> a bit slower, since they have to keep it in order: you put it on the columns that are searched often. And <code>CREATE UNIQUE INDEX</code> also forbids duplicates, like <code>UNIQUE</code>.</p>`],
    task: `Matches are often searched by game. Create the index <code>idx_matches_game</code> on the <code>game</code> column of the matches, then show with <code>EXPLAIN QUERY PLAN</code> how SQLite would do <code>SELECT * FROM matches WHERE game = 9</code>.`,
    starter: ``,
    solution: `CREATE INDEX idx_matches_game ON matches (game);
EXPLAIN QUERY PLAN SELECT * FROM matches WHERE game = 9;`,
    hints: ["Two statements: first the index, with its name, the table and the column; then the question, with the three words that ask for the plan in front.",
      "CREATE INDEX idx_matches_game ON matches and the game column in brackets; then EXPLAIN QUERY PLAN followed by the task's SELECT."]
  }
}
];
