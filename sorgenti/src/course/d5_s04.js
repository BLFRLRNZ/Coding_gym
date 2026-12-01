/* ---------- SQL 04_unire: keys, JOIN, LEFT JOIN, JOIN with GROUP BY ---------- */
const SQL_C04 = [
{
  id: "s_keys", db: "sala", teaches: [], cmp: { names: true },
  it: {
    title: "Le chiavi: tabelle collegate",
    theory: [
`<p>Guarda una riga di <code>partite</code>: non c'è scritto il nome del giocatore né il titolo del gioco, ma due numeri. Sono le <b>chiavi</b> delle righe di altre tabelle. Ogni giocatore ha un <code>id</code> tutto suo, che nessun altro ha: è la sua <b>chiave primaria</b>. Nella partita, la colonna <code>giocatore</code> contiene proprio quell'<code>id</code>: è una <b>chiave esterna</b>, un rimando alla riga giusta di <code>giocatori</code>.</p>
<p>Perché non scrivere direttamente il nome in ogni partita? Perché così ogni cosa si scrive <b>una volta sola</b>: se Ada cambia città, basta cambiare la sua riga, e tutte le sue partite restano giuste. E due giocatori con lo stesso nome non si confondono.</p>`,
{ code: `SELECT nome, citta FROM giocatori WHERE id = 1;
SELECT punti, giorno FROM partite WHERE giocatore = 1;` },
`<p>Con due domande si segue il collegamento a mano: prima chi è il giocatore numero 1, poi le partite che hanno 1 nella colonna <code>giocatore</code>.</p>`],
    task: `Segui il collegamento per il giocatore numero 7: prima il suo nome, poi il gioco, i punti e il giorno di tutte le sue partite.`,
    starter: ``,
    solution: `SELECT nome FROM giocatori WHERE id = 7;
SELECT gioco, punti, giorno FROM partite WHERE giocatore = 7;`,
    hints: ["In quale tabella c'è il nome, e con quale colonna trovi il giocatore 7? E nelle partite, quale colonna contiene il suo numero?",
      "Due domande: nei giocatori WHERE id = 7; nelle partite WHERE giocatore = 7, con le tre colonne chieste."]
  },
  en: {
    title: "Keys: linked tables",
    theory: [
`<p>Look at a row of <code>matches</code>: the player's name and the game's title aren't written there, but two numbers. They are the <b>keys</b> of rows in other tables. Every player has an <code>id</code> of their own, which nobody else has: it's their <b>primary key</b>. In the match, the <code>player</code> column holds exactly that <code>id</code>: it's a <b>foreign key</b>, a pointer to the right row of <code>players</code>.</p>
<p>Why not write the name in every match straight away? Because this way everything is written <b>only once</b>: if Ada changes city, you change just her row, and all her matches stay right. And two players with the same name don't get mixed up.</p>`,
{ code: `SELECT name, city FROM players WHERE id = 1;
SELECT score, day FROM matches WHERE player = 1;` },
`<p>With two questions you follow the link by hand: first who player number 1 is, then the matches that have 1 in the <code>player</code> column.</p>`],
    task: `Follow the link for player number 7: first their name, then the game, the score and the day of all their matches.`,
    starter: ``,
    solution: `SELECT name FROM players WHERE id = 7;
SELECT game, score, day FROM matches WHERE player = 7;`,
    hints: ["Which table has the name, and with which column do you find player 7? And in the matches, which column holds their number?",
      "Two questions: in the players WHERE id = 7; in the matches WHERE player = 7, with the three columns asked for."]
  }
},
{
  id: "s_join", db: "sala", teaches: ["JOIN", "ON"], cmp: { names: true },
  it: {
    title: "Unire due tabelle: JOIN",
    theory: [
`<p>Seguire il collegamento a mano è lento. <code>JOIN</code> lo fa da solo: attacca a ogni riga di una tabella la riga dell'altra che le corrisponde, e dopo <code>ON</code> si dice quale colonna deve combaciare con quale.</p>`,
{ code: `SELECT giocatori.nome, partite.punti
FROM partite JOIN giocatori ON giocatori.id = partite.giocatore;` },
`<p>Ogni partita esce con il nome del suo giocatore. Le colonne si scrivono con il nome della tabella e un punto davanti, perché tutte e due le tabelle hanno una colonna <code>id</code>. Per scrivere meno, a ogni tabella si dà un nome corto subito dopo il suo nome: <code>FROM partite p JOIN giocatori g ON g.id = p.giocatore</code>, e poi <code>g.nome</code>, <code>p.punti</code>.</p>
<p>Dopo il <code>JOIN</code> si continua come sempre: <code>WHERE</code>, <code>ORDER BY</code>, <code>LIMIT</code> possono usare le colonne di tutte e due le tabelle.</p>`],
    task: `Mostra il titolo del gioco, i punti e il giorno delle partite con più di 15000 punti, dalla più alta.`,
    starter: ``,
    solution: `SELECT g.titolo, p.punti, p.giorno FROM partite p JOIN giochi g ON g.id = p.gioco WHERE p.punti > 15000 ORDER BY p.punti DESC;`,
    hints: ["Il titolo è nella tabella giochi, i punti nelle partite: quale colonna delle partite combacia con quale colonna dei giochi?",
      "FROM partite JOIN giochi ON l'id del gioco uguale alla colonna gioco della partita; poi WHERE sui punti e ORDER BY i punti DESC."]
  },
  en: {
    title: "Joining two tables: JOIN",
    theory: [
`<p>Following the link by hand is slow. <code>JOIN</code> does it by itself: it attaches to every row of one table the matching row of the other, and after <code>ON</code> you say which column must match which.</p>`,
{ code: `SELECT players.name, matches.score
FROM matches JOIN players ON players.id = matches.player;` },
`<p>Every match comes out with its player's name. The columns are written with the table's name and a dot in front, because both tables have an <code>id</code> column. To write less, each table gets a short name right after its name: <code>FROM matches m JOIN players p ON p.id = m.player</code>, and then <code>p.name</code>, <code>m.score</code>.</p>
<p>After the <code>JOIN</code> you carry on as always: <code>WHERE</code>, <code>ORDER BY</code>, <code>LIMIT</code> can use the columns of both tables.</p>`],
    task: `Show the game's title, the score and the day of the matches with more than 15000 points, from the highest.`,
    starter: ``,
    solution: `SELECT g.title, m.score, m.day FROM matches m JOIN games g ON g.id = m.game WHERE m.score > 15000 ORDER BY m.score DESC;`,
    hints: ["The title is in the games table, the score in the matches: which column of the matches matches which column of the games?",
      "FROM matches JOIN games ON the game's id equal to the match's game column; then WHERE on the score and ORDER BY the score DESC."]
  }
},
{
  id: "s_prev4", kind: "quiz", db: "sala", teaches: [],
  it: {
    title: "Prevedi: cosa unisce JOIN?",
    theory: [
`<p>Per prevedere un <code>JOIN</code> parti dalla prima tabella e, per ogni sua riga, cerca nell'altra la riga che combacia: esce una riga per ogni coppia trovata. Una riga che non trova la sua compagna non esce.</p>`],
    task: `Leggi ogni domanda e scegli la risposta. Dopo la risposta giusta potrai eseguirla per vederla.`,
    quiz: [
      { code: `SELECT g.nome, p.punti FROM partite p JOIN giocatori g ON g.id = p.giocatore;`, q: "Le partite sono 60 e i giocatori 16. Quante righe escono?",
        options: ["60", "16", "960", "76"], correct: 0,
        explain: "Ogni partita ha il suo giocatore, e uno solo: esce una riga per partita, con il nome attaccato." },
      { code: `SELECT g.titolo, COUNT(*) AS partite FROM partite p JOIN giochi g ON g.id = p.gioco WHERE g.gettoni = 3 GROUP BY g.titolo;`, table: true, q: "Che cosa esce?",
        options: ["titolo | partite\nTetris | 10", "titolo | partite\nTetris | 1", "titolo | partite\nTetris | 3", "partite\n60"], correct: 0,
        explain: "L'unico gioco da 3 gettoni è Tetris, e nelle partite compare 10 volte." },
      { code: `SELECT g.nome FROM partite p JOIN giocatori g ON g.id = p.giocatore WHERE g.nome = 'Nico';`, q: "Nico non ha mai giocato. Che cosa esce?",
        options: ["nessuna riga", "una riga con Nico", "una riga con NULL", "un errore"], correct: 0,
        explain: "JOIN unisce solo le coppie che trova: Nico non ha partite da attaccare, quindi non c'è nessuna riga con lui." }]
  },
  en: {
    title: "Predict: what does JOIN join?",
    theory: [
`<p>To predict a <code>JOIN</code>, start from the first table and, for each of its rows, look in the other for the row that matches: one row comes out for each pair found. A row that doesn't find its partner doesn't come out.</p>`],
    task: `Read each question and choose the answer. After the right answer you can run it to see.`,
    quiz: [
      { code: `SELECT p.name, m.score FROM matches m JOIN players p ON p.id = m.player;`, q: "There are 60 matches and 16 players. How many rows come out?",
        options: ["60", "16", "960", "76"], correct: 0,
        explain: "Every match has its player, and only one: one row comes out per match, with the name attached." },
      { code: `SELECT g.title, COUNT(*) AS matches FROM matches m JOIN games g ON g.id = m.game WHERE g.tokens = 3 GROUP BY g.title;`, table: true, q: "What comes out?",
        options: ["title  | matches\nTetris | 10", "title  | matches\nTetris | 1", "title  | matches\nTetris | 3", "matches\n60"], correct: 0,
        explain: "The only 3-token game is Tetris, and it appears 10 times in the matches." },
      { code: `SELECT p.name FROM matches m JOIN players p ON p.id = m.player WHERE p.name = 'Nico';`, q: "Nico has never played. What comes out?",
        options: ["no rows", "one row with Nico", "one row with NULL", "an error"], correct: 0,
        explain: "JOIN joins only the pairs it finds: Nico has no matches to attach, so there's no row with him." }]
  }
},
{
  id: "s_left", db: "sala", teaches: ["LEFT"], cmp: { names: true },
  must: [{ re: /\bLEFT\s+JOIN\b/i, it: "La consegna cerca quello che manca: serve LEFT JOIN.", en: "The task looks for what's missing: it needs LEFT JOIN." }],
  it: {
    title: "Chi manca: LEFT JOIN",
    theory: [
`<p><code>JOIN</code> fa uscire solo le coppie che trova: chi non ha una compagna sparisce. <code>LEFT JOIN</code> invece tiene <b>tutte</b> le righe della prima tabella (quella a sinistra della parola <code>JOIN</code>); dove non trova la compagna, mette <code>NULL</code> nelle colonne dell'altra.</p>`,
{ code: `SELECT g.nome, p.punti FROM giocatori g LEFT JOIN partite p ON p.giocatore = g.id;` },
`<p>Qui escono tutte le partite, più Fabio e Nico con i punti a <code>NULL</code>: non hanno mai giocato. Da qui il trucco per trovare chi manca: un <code>LEFT JOIN</code> e poi <code>WHERE</code> sulla chiave dell'altra tabella <code>IS NULL</code>.</p>`],
    task: `Quali giochi non sono mai stati giocati? Mostra il loro id e il titolo.`,
    starter: ``,
    solution: `SELECT g.id, g.titolo FROM giochi g LEFT JOIN partite p ON p.gioco = g.id WHERE p.id IS NULL;`,
    hints: ["Quale tabella va a sinistra, perché tutte le sue righe restino? E dopo il LEFT JOIN, come riconosci un gioco che non ha trovato nessuna partita?",
      "FROM giochi LEFT JOIN partite ON il gioco della partita uguale all'id del gioco, poi WHERE l'id della partita IS NULL."]
  },
  en: {
    title: "Who's missing: LEFT JOIN",
    theory: [
`<p><code>JOIN</code> lets out only the pairs it finds: whoever has no partner disappears. <code>LEFT JOIN</code> instead keeps <b>all</b> the rows of the first table (the one to the left of the word <code>JOIN</code>); where it finds no partner, it puts <code>NULL</code> in the other's columns.</p>`,
{ code: `SELECT p.name, m.score FROM players p LEFT JOIN matches m ON m.player = p.id;` },
`<p>Here all the matches come out, plus Fabio and Nico with the score as <code>NULL</code>: they've never played. Hence the trick to find who's missing: a <code>LEFT JOIN</code> and then <code>WHERE</code> on the other table's key <code>IS NULL</code>.</p>`],
    task: `Which games have never been played? Show their id and title.`,
    starter: ``,
    solution: `SELECT g.id, g.title FROM games g LEFT JOIN matches m ON m.game = g.id WHERE m.id IS NULL;`,
    hints: ["Which table goes on the left, so all its rows stay? And after the LEFT JOIN, how do you recognise a game that found no match?",
      "FROM games LEFT JOIN matches ON the match's game equal to the game's id, then WHERE the match's id IS NULL."]
  }
},
{
  id: "s_joingroup", db: "sala", teaches: [], cmp: { names: true },
  it: {
    title: "Unire e contare",
    theory: [
`<p><code>JOIN</code> e <code>GROUP BY</code> vanno d'accordo: prima si uniscono le tabelle, poi si formano i gruppi sulle colonne che servono, anche dell'altra tabella. Così i conteggi escono con i nomi al posto dei numeri.</p>`,
{ code: `SELECT g.titolo, COUNT(*) AS partite FROM partite p JOIN giochi g ON g.id = p.gioco GROUP BY g.titolo;` },
`<p>Se due righe diverse potessero avere lo stesso nome, è più sicuro raggruppare per la chiave (<code>GROUP BY g.id</code>) e mostrare il nome: la chiave è sempre diversa.</p>`],
    task: `Per ogni giocatore che ha giocato: il nome, quante partite (<code>partite</code>) e il punteggio migliore (<code>migliore</code>), dal più attivo e, a parità, in ordine di nome.`,
    starter: ``,
    solution: `SELECT g.nome, COUNT(*) AS partite, MAX(p.punti) AS migliore FROM partite p JOIN giocatori g ON g.id = p.giocatore GROUP BY g.id ORDER BY partite DESC, g.nome;`,
    hints: ["Quali due tabelle unisci, e su quale colonna formi i gruppi? Le funzioni sono due.",
      "partite JOIN giocatori sulla chiave del giocatore, GROUP BY l'id del giocatore, COUNT(*) e MAX dei punti; ORDER BY le partite DESC e il nome."]
  },
  en: {
    title: "Join and count",
    theory: [
`<p><code>JOIN</code> and <code>GROUP BY</code> get on well: first the tables are joined, then the groups are formed on the columns you need, from the other table too. That way the counts come out with names instead of numbers.</p>`,
{ code: `SELECT g.title, COUNT(*) AS matches FROM matches m JOIN games g ON g.id = m.game GROUP BY g.title;` },
`<p>If two different rows could have the same name, it's safer to group by the key (<code>GROUP BY g.id</code>) and show the name: the key is always different.</p>`],
    task: `For each player who has played: the name, how many matches (<code>matches</code>) and the best score (<code>best</code>), from the most active and, when equal, in order of name.`,
    starter: ``,
    solution: `SELECT p.name, COUNT(*) AS matches, MAX(m.score) AS best FROM matches m JOIN players p ON p.id = m.player GROUP BY p.id ORDER BY matches DESC, p.name;`,
    hints: ["Which two tables do you join, and on which column do you form the groups? There are two functions.",
      "matches JOIN players on the player's key, GROUP BY the player's id, COUNT(*) and MAX of the score; ORDER BY the matches DESC and the name."]
  }
},
{
  id: "s_rip4", kind: "quiz", db: "sala", review: true, teaches: [],
  it: {
    title: "Ripasso: più tabelle",
    theory: [
`<p>Un ripasso di questa cartella, con le precedenti: le chiavi, <code>JOIN</code> e <code>ON</code>, i nomi corti delle tabelle, <code>LEFT JOIN</code> per trovare chi manca, e i gruppi sulle tabelle unite.</p>`],
    task: `Rispondi alle domande: qualcuna chiede di toccare la riga che non va.`,
    quiz: [
      { spot: true, code: `SELECT id, g.nome, p.punti
FROM partite p
JOIN giocatori g ON g.id = p.giocatore;`, q: "SQLite dice ambiguous column name: id. Tocca la riga da correggere.",
        correct: 0, explain: "Tutte e due le tabelle hanno una colonna id: va scritto quale, per esempio p.id o g.id." },
      { q: "Per trovare i giocatori che non hanno mai giocato, cosa serve?",
        options: ["giocatori LEFT JOIN partite, poi WHERE la chiave della partita IS NULL", "giocatori JOIN partite", "partite JOIN giocatori WHERE punti = 0", "COUNT(*) = 0 nel WHERE"], correct: 0,
        explain: "Solo LEFT JOIN tiene anche chi non ha compagne, con NULL nelle colonne delle partite." },
      { code: `SELECT g.tipo, COUNT(*) AS partite FROM partite p JOIN giochi g ON g.id = p.gioco WHERE g.tipo = 'memoria' GROUP BY g.tipo;`, table: true, q: "Che cosa esce?",
        options: ["tipo    | partite\nmemoria | 5", "tipo    | partite\nmemoria | 1", "tipo    | partite\nmemoria | 60", "nessuna riga"], correct: 0,
        explain: "L'unico gioco di memoria è Memory (il gioco 3), che nelle partite compare 5 volte." }]
  },
  en: {
    title: "Review: several tables",
    theory: [
`<p>A review of this folder, with the earlier ones: keys, <code>JOIN</code> and <code>ON</code>, the tables' short names, <code>LEFT JOIN</code> to find who's missing, and groups on joined tables.</p>`],
    task: `Answer the questions: some ask you to tap the line that's wrong.`,
    quiz: [
      { spot: true, code: `SELECT id, p.name, m.score
FROM matches m
JOIN players p ON p.id = m.player;`, q: "SQLite says ambiguous column name: id. Tap the line to fix.",
        correct: 0, explain: "Both tables have an id column: you have to say which, for example m.id or p.id." },
      { q: "To find the players who have never played, what do you need?",
        options: ["players LEFT JOIN matches, then WHERE the match's key IS NULL", "players JOIN matches", "matches JOIN players WHERE score = 0", "COUNT(*) = 0 in the WHERE"], correct: 0,
        explain: "Only LEFT JOIN keeps those without partners too, with NULL in the matches' columns." },
      { code: `SELECT g.kind, COUNT(*) AS matches FROM matches m JOIN games g ON g.id = m.game WHERE g.kind = 'memory' GROUP BY g.kind;`, table: true, q: "What comes out?",
        options: ["kind   | matches\nmemory | 5", "kind   | matches\nmemory | 1", "kind   | matches\nmemory | 60", "no rows"], correct: 0,
        explain: "The only memory game is Memory (game 3), which appears 5 times in the matches." }]
  }
},
{
  id: "s_build4", db: "sala", build: true, part: 5, teaches: [], cmp: { names: true },
  it: {
    title: "Costruisci: il tabellone dei record",
    theory: [
`<p>Il tabellone della sala adesso può mostrare nomi e titoli invece dei numeri. Un <code>JOIN</code> può continuare: dopo il primo se ne aggiunge un altro, e la riga si allunga ancora.</p>`,
{ code: `SELECT g.nome, gi.titolo, p.punti
FROM partite p
JOIN giocatori g ON g.id = p.giocatore
JOIN giochi gi ON gi.id = p.gioco
WHERE p.punti > 30000;` }],
    task: `Scrivi due domande.<br>1. Il tabellone dei record: per ogni gioco giocato, il titolo e il punteggio migliore (<code>record</code>), in ordine di titolo.<br>2. Le ultime notizie: le 5 partite più recenti, con il giorno, il nome del giocatore, il titolo del gioco e i punti; dalla più recente e, a parità di giorno, dall'id più alto.`,
    starter: ``,
    solution: `SELECT g.titolo, MAX(p.punti) AS record FROM partite p JOIN giochi g ON g.id = p.gioco GROUP BY g.titolo ORDER BY g.titolo;
SELECT p.giorno, g.nome, gi.titolo, p.punti FROM partite p JOIN giocatori g ON g.id = p.giocatore JOIN giochi gi ON gi.id = p.gioco ORDER BY p.giorno DESC, p.id DESC LIMIT 5;`,
    hints: ["Nella prima: quali tabelle e quali gruppi? Nella seconda servono tre tabelle: quali due JOIN, e in che ordine le righe?",
      "1: partite JOIN giochi, GROUP BY il titolo, MAX dei punti AS record, ORDER BY il titolo. 2: partite con due JOIN (giocatori e giochi), ORDER BY il giorno DESC e l'id della partita DESC, LIMIT 5."]
  },
  en: {
    title: "Build: the records board",
    theory: [
`<p>The arcade's board can now show names and titles instead of numbers. A <code>JOIN</code> can go on: after the first you add another, and the row gets longer still.</p>`,
{ code: `SELECT p.name, g.title, m.score
FROM matches m
JOIN players p ON p.id = m.player
JOIN games g ON g.id = m.game
WHERE m.score > 30000;` }],
    task: `Write two questions.<br>1. The records board: for each game played, the title and the best score (<code>record</code>), in order of title.<br>2. The latest news: the 5 most recent matches, with the day, the player's name, the game's title and the score; from the most recent and, on the same day, from the highest id.`,
    starter: ``,
    solution: `SELECT g.title, MAX(m.score) AS record FROM matches m JOIN games g ON g.id = m.game GROUP BY g.title ORDER BY g.title;
SELECT m.day, p.name, g.title, m.score FROM matches m JOIN players p ON p.id = m.player JOIN games g ON g.id = m.game ORDER BY m.day DESC, m.id DESC LIMIT 5;`,
    hints: ["In the first: which tables and which groups? The second needs three tables: which two JOINs, and in what order the rows?",
      "1: matches JOIN games, GROUP BY the title, MAX of the score AS record, ORDER BY the title. 2: matches with two JOINs (players and games), ORDER BY the day DESC and the match's id DESC, LIMIT 5."]
  }
},
{
  id: "s_boss4", db: "caso", boss: true, teaches: [], cmp: { names: true },
  it: {
    title: "Indagine: di chi è la tessera?",
    theory: [
`<p>Il movente porta a Vera, che ha provato tre volte a battere Zeno senza riuscirci. Ma la moneta della partita truccata è stata pagata con la tessera 12. Di chi è?</p>
<p>La tabella <code>tessere</code> collega ogni numero di tessera al suo proprietario: <code>numero</code> è la sua chiave, e nel <code>cabinato</code> la colonna <code>tessera</code> rimanda proprio a lei.</p>`],
    task: `Mostra l'ora, l'evento e il nome del proprietario della tessera per tutto quello che è successo nel cabinato dalle 22:30 in poi. Di chi è la tessera usata?`,
    starter: ``,
    solution: `SELECT c.ora, c.evento, t.giocatore FROM cabinato c JOIN tessere t ON t.numero = c.tessera WHERE c.ora >= '22:30';`,
    hints: ["Il nome del proprietario è in tessere, l'ora e l'evento nel cabinato: quale colonna dell'una combacia con quale dell'altra?",
      "FROM cabinato JOIN tessere ON il numero della tessera uguale alla colonna tessera del cabinato, poi WHERE sull'ora."]
  },
  en: {
    title: "Case: whose card is it?",
    theory: [
`<p>The motive points to Vera, who tried three times to beat Zeno without making it. But the coin of the rigged match was paid with card 12. Whose is it?</p>
<p>The <code>cards</code> table links each card number to its owner: <code>number</code> is its key, and in the <code>cabinet</code> the <code>card</code> column points exactly to it.</p>`],
    task: `Show the time, the event and the name of the card's owner for everything that happened at the cabinet from 22:30 on. Whose is the card used?`,
    starter: ``,
    solution: `SELECT c.time, c.event, k.player FROM cabinet c JOIN cards k ON k.number = c.card WHERE c.time >= '22:30';`,
    hints: ["The owner's name is in cards, the time and the event in the cabinet: which column of one matches which of the other?",
      "FROM cabinet JOIN cards ON the card's number equal to the cabinet's card column, then WHERE on the time."]
  }
}
];
