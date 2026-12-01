/* ---------- SQL 06_sottoquery: subqueries, IN (SELECT …), CASE, views, rankings with RANK ---------- */
const SQL_C06 = [
{
  id: "s_sub", db: "sala", teaches: [], cmp: { names: true },
  must: [{ re: /\(\s*SELECT\b/i, it: "La consegna chiede una sottoquery: una SELECT tra parentesi dentro la condizione.", en: "The task asks for a subquery: a SELECT in brackets inside the condition." }],
  it: {
    title: "Domande dentro domande",
    theory: [
`<p>A volte la condizione ha bisogno di un valore che non conosci: la media delle monete, il punteggio più alto. Invece di calcolarlo a parte e scriverlo a mano, si mette la domanda che lo trova <b>tra parentesi</b>, proprio dove serve il valore: è una <b>sottoquery</b>.</p>`,
{ code: `SELECT nome, monete FROM giocatori WHERE monete > (SELECT AVG(monete) FROM giocatori);` },
`<p>SQLite fa prima la domanda tra parentesi, che dà un numero solo, e poi la usa come se l'avessi scritto tu. Il vantaggio: se i dati cambiano, la risposta resta giusta.</p>`],
    task: `Chi ha fatto il record assoluto della sala? Mostra il giocatore (il suo numero), il gioco e i punti della partita con più punti, usando una sottoquery con <code>MAX</code> (senza <code>ORDER BY</code>).`,
    starter: ``,
    solution: `SELECT giocatore, gioco, punti FROM partite WHERE punti = (SELECT MAX(punti) FROM partite);`,
    hints: ["Quale numero cerchi, e quale domanda lo trova da sola? Poi: quali partite hanno proprio quei punti?",
      "WHERE punti uguale a, tra parentesi, una SELECT del MAX dei punti di tutte le partite."]
  },
  en: {
    title: "Questions inside questions",
    theory: [
`<p>Sometimes the condition needs a value you don't know: the average coins, the highest score. Instead of working it out apart and writing it by hand, you put the question that finds it <b>in brackets</b>, right where the value is needed: it's a <b>subquery</b>.</p>`,
{ code: `SELECT name, coins FROM players WHERE coins > (SELECT AVG(coins) FROM players);` },
`<p>SQLite first does the question in brackets, which gives a single number, and then uses it as if you'd written it. The advantage: if the data changes, the answer stays right.</p>`],
    task: `Who made the arcade's all-time record? Show the player (their number), the game and the score of the match with the most points, using a subquery with <code>MAX</code> (without <code>ORDER BY</code>).`,
    starter: ``,
    solution: `SELECT player, game, score FROM matches WHERE score = (SELECT MAX(score) FROM matches);`,
    hints: ["Which number are you looking for, and which question finds it by itself? Then: which matches have exactly that score?",
      "WHERE score equal to, in brackets, a SELECT of the MAX of the score of all the matches."]
  }
},
{
  id: "s_subin", db: "sala", teaches: [], cmp: { names: true },
  must: [{ re: /\bIN\s*\(\s*SELECT\b/i, it: "La consegna chiede IN (o NOT IN) con una sottoquery.", en: "The task asks for IN (or NOT IN) with a subquery." }],
  it: {
    title: "Una lista da un'altra domanda: IN (SELECT …)",
    theory: [
`<p>Una sottoquery può dare anche una <b>lista</b> di valori, una colonna intera. Allora si usa con <code>IN</code>: «uguale a uno di quelli che escono da questa domanda».</p>`,
{ code: `SELECT nome FROM giocatori WHERE id IN (SELECT giocatore FROM partite WHERE gioco = 9);` },
`<p>Qui la domanda tra parentesi dà i numeri di chi ha giocato a Tetris, e fuori si prendono i loro nomi. Con <code>NOT IN</code> si cercano invece quelli che <b>non</b> sono nella lista: chi non ha mai fatto qualcosa.</p>`],
    task: `Quali giocatori non hanno mai giocato a Snake (il gioco 4)? Mostra il nome, in ordine alfabetico.`,
    starter: ``,
    solution: `SELECT nome FROM giocatori WHERE id NOT IN (SELECT giocatore FROM partite WHERE gioco = 4) ORDER BY nome;`,
    hints: ["Quale lista ti serve, e quale domanda la trova? Poi: un giocatore che cerchi sta dentro quella lista o fuori?",
      "WHERE id NOT IN, tra parentesi una SELECT dei giocatori delle partite con gioco 4; poi ORDER BY nome."]
  },
  en: {
    title: "A list from another question: IN (SELECT …)",
    theory: [
`<p>A subquery can also give a <b>list</b> of values, a whole column. Then it's used with <code>IN</code>: "equal to one of those coming out of this question".</p>`,
{ code: `SELECT name FROM players WHERE id IN (SELECT player FROM matches WHERE game = 9);` },
`<p>Here the question in brackets gives the numbers of those who played Tetris, and outside you take their names. With <code>NOT IN</code> you look instead for those who are <b>not</b> in the list: who has never done something.</p>`],
    task: `Which players have never played Snake (game 4)? Show the name, in alphabetical order.`,
    starter: ``,
    solution: `SELECT name FROM players WHERE id NOT IN (SELECT player FROM matches WHERE game = 4) ORDER BY name;`,
    hints: ["Which list do you need, and which question finds it? Then: is a player you're looking for inside that list or outside?",
      "WHERE id NOT IN, in brackets a SELECT of the players of the matches with game 4; then ORDER BY name."]
  }
},
{
  id: "s_case", db: "sala", teaches: ["CASE", "WHEN", "THEN", "ELSE", "END"], cmp: { names: true },
  it: {
    title: "Decidere in una colonna: CASE",
    theory: [
`<p><code>CASE</code> è l'<code>if</code> di SQL, dentro una colonna: <code>CASE WHEN</code> condizione <code>THEN</code> valore, altri <code>WHEN</code> se servono, <code>ELSE</code> per tutti gli altri casi e <code>END</code> per chiudere. Come con <code>elif</code>, vince il primo <code>WHEN</code> vero.</p>`,
{ code: `SELECT nome, monete,
  CASE WHEN monete >= 200 THEN 'ricco'
       WHEN monete >= 100 THEN 'medio'
       ELSE 'al verde' END AS portafoglio
FROM giocatori;` },
`<p>L'ordine conta: con 300 monete è vero anche <code>monete &gt;= 100</code>, ma prima viene <code>monete &gt;= 200</code>, e vince lui.</p>`],
    task: `Per le partite di Tetris (il gioco 9): l'id, i punti e un giudizio nella colonna <code>giudizio</code>: <code>'leggenda'</code> da 35000 punti in su, <code>'campione'</code> da 20000, altrimenti <code>'apprendista'</code>; dalla partita con più punti.`,
    starter: ``,
    solution: `SELECT id, punti,
  CASE WHEN punti >= 35000 THEN 'leggenda'
       WHEN punti >= 20000 THEN 'campione'
       ELSE 'apprendista' END AS giudizio
FROM partite WHERE gioco = 9 ORDER BY punti DESC;`,
    hints: ["Quali sono i tre casi, e in che ordine vanno controllati perché vinca quello giusto?",
      "CASE con due WHEN, prima il limite più alto e poi l'altro, ELSE per il resto, END AS giudizio; poi WHERE gioco = 9 e ORDER BY i punti DESC."]
  },
  en: {
    title: "Deciding inside a column: CASE",
    theory: [
`<p><code>CASE</code> is SQL's <code>if</code>, inside a column: <code>CASE WHEN</code> condition <code>THEN</code> value, more <code>WHEN</code>s if needed, <code>ELSE</code> for every other case and <code>END</code> to close. As with <code>elif</code>, the first true <code>WHEN</code> wins.</p>`,
{ code: `SELECT name, coins,
  CASE WHEN coins >= 200 THEN 'rich'
       WHEN coins >= 100 THEN 'average'
       ELSE 'broke' END AS wallet
FROM players;` },
`<p>The order matters: with 300 coins <code>coins &gt;= 100</code> is true too, but <code>coins &gt;= 200</code> comes first, and it wins.</p>`],
    task: `For the Tetris matches (game 9): the id, the score and a verdict in the <code>verdict</code> column: <code>'legend'</code> from 35000 points up, <code>'champion'</code> from 20000, otherwise <code>'apprentice'</code>; from the match with the most points.`,
    starter: ``,
    solution: `SELECT id, score,
  CASE WHEN score >= 35000 THEN 'legend'
       WHEN score >= 20000 THEN 'champion'
       ELSE 'apprentice' END AS verdict
FROM matches WHERE game = 9 ORDER BY score DESC;`,
    hints: ["What are the three cases, and in what order must they be checked so the right one wins?",
      "CASE with two WHENs, first the higher limit and then the other, ELSE for the rest, END AS verdict; then WHERE game = 9 and ORDER BY the score DESC."]
  }
},
{
  id: "s_prev6", kind: "quiz", db: "sala", teaches: [],
  it: {
    title: "Prevedi: dentro e fuori",
    theory: [
`<p>Per prevedere una sottoquery, falla per prima: scrivi a parte il valore (o la lista) che dà, poi leggi la domanda di fuori come se ci fosse scritto quello. Per <code>CASE</code>, prova ogni riga con i <code>WHEN</code> dall'alto in basso.</p>`],
    task: `Leggi ogni domanda e scegli il risultato. Dopo la risposta giusta potrai eseguirla per vederlo.`,
    quiz: [
      { code: `SELECT titolo FROM giochi WHERE gettoni = (SELECT MAX(gettoni) FROM giochi);`, table: true, q: "Che cosa esce?",
        options: ["titolo\nTetris", "titolo\n3", "titolo\nSnake\n2048\nBreakout\nCampo minato\nTetris", "nessuna riga"], correct: 0,
        explain: "La sottoquery dà 3, il prezzo più alto; fuori resta solo il gioco che costa 3 gettoni, Tetris." },
      { code: `SELECT titolo, CASE WHEN difficolta = 1 THEN 'facile' ELSE 'difficile' END AS livello FROM giochi WHERE tipo = 'memoria';`, table: true, q: "Che cosa esce?",
        options: ["titolo | livello\nMemory | facile", "titolo | livello\nMemory | difficile", "titolo | livello\nMemory | 1", "livello\nfacile"], correct: 0,
        explain: "L'unico gioco di memoria è Memory, di difficoltà 1: il primo WHEN è vero e dà 'facile'." },
      { code: `SELECT nome FROM giocatori WHERE id IN (SELECT giocatore FROM partite);`, q: "Quante righe escono?",
        options: ["14", "60", "16", "2"], correct: 0,
        explain: "La lista contiene chi ha giocato almeno una volta: tutti tranne Fabio e Nico. Ogni giocatore esce una volta sola, anche se ha tante partite." }]
  },
  en: {
    title: "Predict: inside and outside",
    theory: [
`<p>To predict a subquery, do it first: write down apart the value (or the list) it gives, then read the outer question as if that were written there. For <code>CASE</code>, try each row with the <code>WHEN</code>s from top to bottom.</p>`],
    task: `Read each question and choose the result. After the right answer you can run it to see.`,
    quiz: [
      { code: `SELECT title FROM games WHERE tokens = (SELECT MAX(tokens) FROM games);`, table: true, q: "What comes out?",
        options: ["title\nTetris", "title\n3", "title\nSnake\n2048\nBreakout\nMinesweeper\nTetris", "no rows"], correct: 0,
        explain: "The subquery gives 3, the highest price; outside only the game costing 3 tokens is left, Tetris." },
      { code: `SELECT title, CASE WHEN difficulty = 1 THEN 'easy' ELSE 'hard' END AS level FROM games WHERE kind = 'memory';`, table: true, q: "What comes out?",
        options: ["title  | level\nMemory | easy", "title  | level\nMemory | hard", "title  | level\nMemory | 1", "level\neasy"], correct: 0,
        explain: "The only memory game is Memory, difficulty 1: the first WHEN is true and gives 'easy'." },
      { code: `SELECT name FROM players WHERE id IN (SELECT player FROM matches);`, q: "How many rows come out?",
        options: ["14", "60", "16", "2"], correct: 0,
        explain: "The list holds those who played at least once: everybody but Fabio and Nico. Each player comes out only once, even with many matches." }]
  }
},
{
  id: "s_view", db: "sala", teaches: ["VIEW"], cmp: { names: true, state: ["podio"] },
  it: {
    title: "Una domanda con un nome: VIEW",
    theory: [
`<p>Una domanda lunga, che serve spesso, si può salvare con un nome: <code>CREATE VIEW</code>, il nome, <code>AS</code> e la domanda. Da lì in poi la <b>vista</b> si usa come una tabella, in qualsiasi <code>SELECT</code>.</p>`,
{ code: `CREATE VIEW ricchi AS SELECT nome, monete FROM giocatori WHERE monete >= 150;
SELECT * FROM ricchi ORDER BY monete DESC;` },
`<p>Una vista non è una copia dei dati: è la domanda, che riparte ogni volta che la usi. Se i dati cambiano, la vista è già aggiornata.</p>`],
    task: `Crea la vista <code>podio</code> con il nome del giocatore, il titolo del gioco e i punti di ogni partita (tre tabelle unite). Poi usala per mostrare nome e punti delle 3 migliori partite di Breakout (titolo <code>'Breakout'</code>), dalla più alta.`,
    starter: ``,
    solution: `CREATE VIEW podio AS SELECT g.nome, gi.titolo, p.punti FROM partite p JOIN giocatori g ON g.id = p.giocatore JOIN giochi gi ON gi.id = p.gioco;
SELECT nome, punti FROM podio WHERE titolo = 'Breakout' ORDER BY punti DESC LIMIT 3;`,
    hints: ["La vista è una SELECT con due JOIN: quali colonne deve avere? E la seconda domanda, da dove prende i dati?",
      "CREATE VIEW podio AS e la SELECT di nome, titolo e punti con partite, giocatori e giochi uniti; poi una SELECT FROM podio con WHERE sul titolo, ORDER BY i punti DESC e LIMIT 3."]
  },
  en: {
    title: "A question with a name: VIEW",
    theory: [
`<p>A long question that's needed often can be saved with a name: <code>CREATE VIEW</code>, the name, <code>AS</code> and the question. From then on the <b>view</b> is used like a table, in any <code>SELECT</code>.</p>`,
{ code: `CREATE VIEW rich AS SELECT name, coins FROM players WHERE coins >= 150;
SELECT * FROM rich ORDER BY coins DESC;` },
`<p>A view isn't a copy of the data: it's the question, which runs again every time you use it. If the data changes, the view is already up to date.</p>`],
    task: `Create the <code>podium</code> view with the player's name, the game's title and the score of every match (three tables joined). Then use it to show name and score of the 3 best Breakout matches (title <code>'Breakout'</code>), from the highest.`,
    starter: ``,
    solution: `CREATE VIEW podium AS SELECT p.name, g.title, m.score FROM matches m JOIN players p ON p.id = m.player JOIN games g ON g.id = m.game;
SELECT name, score FROM podium WHERE title = 'Breakout' ORDER BY score DESC LIMIT 3;`,
    hints: ["The view is a SELECT with two JOINs: which columns must it have? And the second question, where does it take its data from?",
      "CREATE VIEW podium AS and the SELECT of name, title and score with matches, players and games joined; then a SELECT FROM podium with WHERE on the title, ORDER BY the score DESC and LIMIT 3."]
  }
},
{
  id: "s_rank", db: "sala", teaches: ["RANK", "OVER", "PARTITION"], cmp: { names: true },
  must: [{ re: /\bRANK\s*\(/i, it: "La consegna chiede le posizioni con RANK().", en: "The task asks for the positions with RANK()." }],
  it: {
    title: "Le posizioni in classifica: RANK",
    theory: [
`<p>Una classifica vuole il numero della posizione: primo, secondo, terzo. <code>RANK() OVER (ORDER BY …)</code> lo calcola per ogni riga, guardando tutte le altre: chi viene prima in quell'ordine ha la posizione 1. Due righe pari hanno la stessa posizione, e la successiva salta un numero (1, 2, 2, 4).</p>`,
{ code: `SELECT nome, monete, RANK() OVER (ORDER BY monete DESC) AS posizione FROM giocatori;` },
`<p>Con <code>PARTITION BY</code> dentro le parentesi la classifica riparte da 1 per ogni gruppo: <code>RANK() OVER (PARTITION BY citta ORDER BY monete DESC)</code> dà la posizione di ognuno nella sua città. A differenza di <code>GROUP BY</code>, le righe restano tutte.</p>`],
    task: `Per ogni partita: il gioco, il giocatore, i punti e la posizione nella classifica del suo gioco (<code>posizione</code>), in ordine di gioco e di posizione.`,
    starter: ``,
    solution: `SELECT gioco, giocatore, punti, RANK() OVER (PARTITION BY gioco ORDER BY punti DESC) AS posizione FROM partite ORDER BY gioco, posizione;`,
    hints: ["La classifica deve ripartire per ogni gioco: cosa va dentro le parentesi di OVER, e in che ordine si mettono i punti?",
      "RANK() OVER con PARTITION BY gioco e ORDER BY i punti DESC, AS posizione; alla fine ORDER BY gioco e posizione."]
  },
  en: {
    title: "Positions in a ranking: RANK",
    theory: [
`<p>A leaderboard wants the position number: first, second, third. <code>RANK() OVER (ORDER BY …)</code> works it out for every row, looking at all the others: whoever comes first in that order has position 1. Two equal rows share the same position, and the next one skips a number (1, 2, 2, 4).</p>`,
{ code: `SELECT name, coins, RANK() OVER (ORDER BY coins DESC) AS position FROM players;` },
`<p>With <code>PARTITION BY</code> inside the brackets the ranking starts again from 1 for every group: <code>RANK() OVER (PARTITION BY city ORDER BY coins DESC)</code> gives each player's position in their city. Unlike <code>GROUP BY</code>, all the rows stay.</p>`],
    task: `For every match: the game, the player, the score and the position in its game's ranking (<code>position</code>), in order of game and position.`,
    starter: ``,
    solution: `SELECT game, player, score, RANK() OVER (PARTITION BY game ORDER BY score DESC) AS position FROM matches ORDER BY game, position;`,
    hints: ["The ranking must start again for every game: what goes inside OVER's brackets, and in what order go the scores?",
      "RANK() OVER with PARTITION BY game and ORDER BY the score DESC, AS position; at the end ORDER BY game and position."]
  }
},
{
  id: "s_rip6", kind: "quiz", db: "sala", review: true, teaches: [],
  it: {
    title: "Il grande ripasso",
    theory: [
`<p>L'ultimo ripasso prima di tornare a Python: una domanda per ogni cartella che hai fatto in questo mondo, compresa questa, e ognuna dice da quale cartella arriva.</p>`],
    task: `Rispondi alle domande: una per cartella, dalla 00 a questa.`,
    quiz: [
      { folder: 0, q: "Cosa vuol dire l'asterisco in SELECT * FROM giochi?",
        options: ["tutte le colonne", "tutte le tabelle", "moltiplica", "solo la prima colonna"], correct: 0,
        explain: "Dopo SELECT, l'asterisco sta per tutte le colonne della tabella." },
      { folder: 1, code: `SELECT nome FROM giocatori WHERE citta = 'Bologna' AND monete > 100;`, table: true, q: "Che cosa esce?",
        options: ["nome\nOlga", "nome\nIrene\nOlga", "nome\nIrene", "nessuna riga"], correct: 0,
        explain: "A Bologna ci sono Irene (95 monete) e Olga (140): con AND resta solo Olga." },
      { folder: 2, code: `SELECT nome FROM giocatori ORDER BY nascita LIMIT 1;`, table: true, q: "Che cosa esce?",
        options: ["nome\nHugo", "nome\nNico", "nome\nAda", "nome\nBruno"], correct: 0,
        explain: "In ordine di nascita viene prima chi è nato prima: Hugo, del 1979." },
      { folder: 3, q: "Per contare i giocatori di ogni città, cosa serve?",
        options: ["GROUP BY citta", "ORDER BY citta", "DISTINCT citta", "WHERE citta"], correct: 0,
        explain: "GROUP BY forma un gruppo per città, e COUNT conta in ognuno." },
      { folder: 4, q: "Che cosa tiene LEFT JOIN che JOIN perderebbe?",
        options: ["le righe della prima tabella che non trovano una compagna", "le righe doppie", "le colonne senza nome", "niente, sono uguali"], correct: 0,
        explain: "LEFT JOIN tiene tutte le righe della tabella a sinistra, con NULL dove la compagna manca." },
      { folder: 5, q: "Che cosa fa DELETE FROM partite; senza WHERE?",
        options: ["cancella tutte le partite e la tabella resta vuota", "cancella la tabella", "non fa niente", "cancella solo l'ultima partita"], correct: 0,
        explain: "Senza WHERE l'istruzione vale per tutte le righe. Per cancellare la tabella intera servirebbe DROP TABLE." },
      { folder: 6, q: "Che cosa tiene una vista fatta con CREATE VIEW?",
        options: ["la domanda, che riparte ogni volta che la usi", "una copia dei dati di quel momento", "una tabella vuota da riempire", "niente: sparisce alla fine del file"], correct: 0,
        explain: "Una vista è una domanda con un nome: non copia i dati, li richiede ogni volta, così è sempre aggiornata." }]
  },
  en: {
    title: "The big review",
    theory: [
`<p>The last review before going back to Python: one question for each folder you did in this world, this one included, and each one says which folder it comes from.</p>`],
    task: `Answer the questions: one per folder, from 00 to this one.`,
    quiz: [
      { folder: 0, q: "What does the asterisk mean in SELECT * FROM games?",
        options: ["all the columns", "all the tables", "multiply", "only the first column"], correct: 0,
        explain: "After SELECT, the asterisk stands for all the table's columns." },
      { folder: 1, code: `SELECT name FROM players WHERE city = 'Bologna' AND coins > 100;`, table: true, q: "What comes out?",
        options: ["name\nOlga", "name\nIrene\nOlga", "name\nIrene", "no rows"], correct: 0,
        explain: "In Bologna there are Irene (95 coins) and Olga (140): with AND only Olga is left." },
      { folder: 2, code: `SELECT name FROM players ORDER BY born LIMIT 1;`, table: true, q: "What comes out?",
        options: ["name\nHugo", "name\nNico", "name\nAda", "name\nBruno"], correct: 0,
        explain: "In order of birth whoever was born first comes first: Hugo, from 1979." },
      { folder: 3, q: "To count the players of each city, what do you need?",
        options: ["GROUP BY city", "ORDER BY city", "DISTINCT city", "WHERE city"], correct: 0,
        explain: "GROUP BY forms a group per city, and COUNT counts in each." },
      { folder: 4, q: "What does LEFT JOIN keep that JOIN would lose?",
        options: ["the first table's rows that find no partner", "duplicate rows", "columns without a name", "nothing, they're the same"], correct: 0,
        explain: "LEFT JOIN keeps all the rows of the table on the left, with NULL where the partner is missing." },
      { folder: 5, q: "What does DELETE FROM matches; do without WHERE?",
        options: ["deletes every match and the table stays empty", "deletes the table", "does nothing", "deletes only the last match"], correct: 0,
        explain: "Without WHERE the statement applies to every row. To delete the whole table you'd need DROP TABLE." },
      { folder: 6, q: "What does a view made with CREATE VIEW keep?",
        options: ["the question, which runs again every time you use it", "a copy of the data at that moment", "an empty table to fill", "nothing: it vanishes at the end of the file"], correct: 0,
        explain: "A view is a question with a name: it doesn't copy the data, it asks for it every time, so it's always up to date." }]
  }
},
{
  id: "s_build6", db: "sala", build: true, part: 7, teaches: [], cmp: { names: true, state: ["classifica"] },
  it: {
    title: "Costruisci: la classifica con le posizioni",
    theory: [
`<p>Il tabellone finale della sala: per ogni gioco, chi è primo. Si mettono insieme le cose di questa cartella: una vista che unisce le tabelle e dà le posizioni con <code>RANK</code>, e poi una domanda semplice sulla vista.</p>`,
{ code: `CREATE VIEW soldi AS SELECT nome, citta, RANK() OVER (PARTITION BY citta ORDER BY monete DESC) AS posto FROM giocatori;
SELECT citta, nome FROM soldi WHERE posto = 1;` }],
    task: `Crea la vista <code>classifica</code>: per ogni partita il nome del giocatore, il titolo del gioco, i punti e la posizione nel suo gioco (<code>posizione</code>). Poi mostra dalla vista i primi di ogni gioco: titolo, nome e punti, in ordine di titolo.`,
    starter: ``,
    solution: `CREATE VIEW classifica AS SELECT g.nome, gi.titolo, p.punti, RANK() OVER (PARTITION BY p.gioco ORDER BY p.punti DESC) AS posizione FROM partite p JOIN giocatori g ON g.id = p.giocatore JOIN giochi gi ON gi.id = p.gioco;
SELECT titolo, nome, punti FROM classifica WHERE posizione = 1 ORDER BY titolo;`,
    hints: ["La vista unisce tre tabelle e aggiunge una colonna con RANK: la classifica riparte per ogni cosa? Poi, quali righe della vista sono i primi?",
      "CREATE VIEW classifica AS: nome, titolo, punti e RANK() OVER (PARTITION BY il gioco ORDER BY i punti DESC) AS posizione, con partite, giocatori e giochi uniti; poi SELECT dalla vista WHERE posizione = 1 ORDER BY titolo."]
  },
  en: {
    title: "Build: the leaderboard with positions",
    theory: [
`<p>The arcade's final board: for every game, who's first. This folder's pieces come together: a view that joins the tables and gives the positions with <code>RANK</code>, then a simple question on the view.</p>`,
{ code: `CREATE VIEW money AS SELECT name, city, RANK() OVER (PARTITION BY city ORDER BY coins DESC) AS place FROM players;
SELECT city, name FROM money WHERE place = 1;` }],
    task: `Create the <code>leaderboard</code> view: for every match the player's name, the game's title, the score and the position in its game (<code>position</code>). Then show from the view the first of every game: title, name and score, in order of title.`,
    starter: ``,
    solution: `CREATE VIEW leaderboard AS SELECT p.name, g.title, m.score, RANK() OVER (PARTITION BY m.game ORDER BY m.score DESC) AS position FROM matches m JOIN players p ON p.id = m.player JOIN games g ON g.id = m.game;
SELECT title, name, score FROM leaderboard WHERE position = 1 ORDER BY title;`,
    hints: ["The view joins three tables and adds a column with RANK: does the ranking start again for each something? Then, which rows of the view are the first?",
      "CREATE VIEW leaderboard AS: name, title, score and RANK() OVER (PARTITION BY the game ORDER BY the score DESC) AS position, with matches, players and games joined; then SELECT from the view WHERE position = 1 ORDER BY title."]
  }
},
{
  id: "s_boss6", db: "casofix", boss: true, teaches: [], cmp: { names: true },
  it: {
    title: "Indagine: l'alibi",
    theory: [
`<p>La serata è tornata com'era: la partita delle 22:41 era stata pagata con la tessera di Ugo e registrata a nome suo, con 39800 punti, e poi qualcuno l'ha cambiata in «Zeno, 999999» per far credere che il campione avesse imbrogliato.</p>
<p>Ma Ugo alle 22:38 giocava a Snake: non poteva essere anche al cabinato di Tetris. La sua tessera era in mano a qualcun altro. Papera tira le somme: «Chi era nella sala alle 22:41, ma non ha nessuna partita a nome suo tra le 22:30 e le 22:45? Stava giocando con una tessera non sua».</p>`],
    task: `Mostra il giocatore di chi era nella sala alle 22:41 (entrato alle 22:41 o prima e uscito alle 22:41 o dopo) e non compare tra i giocatori delle partite della serata dalle 22:30 alle 22:45, estremi compresi. È il colpevole.`,
    starter: ``,
    solution: `SELECT giocatore FROM ingressi
WHERE entrata <= '22:41' AND uscita >= '22:41'
AND giocatore NOT IN (SELECT giocatore FROM serata WHERE ora BETWEEN '22:30' AND '22:45');`,
    hints: ["Le condizioni sono tre: due sull'ingresso, come nella seconda indagine, e una su una lista. Quale lista, e da quale domanda viene?",
      "Dagli ingressi, WHERE entrata e uscita intorno alle 22:41, AND il giocatore NOT IN una SELECT dei giocatori della serata con l'ora BETWEEN '22:30' AND '22:45'."]
  },
  en: {
    title: "Case: the alibi",
    theory: [
`<p>The evening is back as it was: the 22:41 match had been paid with Ugo's card and recorded in his name, with 39800 points, and then somebody changed it to "Zeno, 999999" to make people believe the champion had cheated.</p>
<p>But at 22:38 Ugo was playing Snake: he couldn't also be at the Tetris cabinet. His card was in somebody else's hands. Papera sums up: "Who was in the arcade at 22:41, but has no match in their own name between 22:30 and 22:45? They were playing with a card that wasn't theirs."</p>`],
    task: `Show the player of whoever was in the arcade at 22:41 (came in at 22:41 or earlier and went out at 22:41 or later) and isn't among the players of the evening's matches from 22:30 to 22:45, both ends included. That's the culprit.`,
    starter: ``,
    solution: `SELECT player FROM entries
WHERE came_in <= '22:41' AND went_out >= '22:41'
AND player NOT IN (SELECT player FROM evening WHERE time BETWEEN '22:30' AND '22:45');`,
    hints: ["There are three conditions: two on the entry, as in the second case, and one on a list. Which list, and from which question does it come?",
      "From the entries, WHERE came_in and went_out around 22:41, AND the player NOT IN a SELECT of the evening's players with the time BETWEEN '22:30' AND '22:45'."]
  }
},
{
  id: "s_exists", db: "sala", teaches: ["EXISTS"], cmp: { names: true },
  must: [{ re: /\bEXISTS\s*\(/i, it: "La consegna chiede NOT EXISTS con una sottoquery.", en: "The task asks for NOT EXISTS with a subquery." }],
  it: {
    title: "Ce n'è almeno una?: EXISTS",
    theory: [
`<p><code>EXISTS</code> e una sottoquery tra parentesi è vero se la sottoquery dà almeno una riga, e non importa quali colonne: per questo spesso si scrive <code>SELECT 1</code>. La sottoquery può guardare la riga della domanda di fuori, con il suo nome corto: così, per ogni riga di fuori, fa una ricerca diversa.</p>`,
{ code: `SELECT nome FROM giocatori g
WHERE EXISTS (SELECT 1 FROM partite p WHERE p.giocatore = g.id AND p.punti > 30000);` },
`<p>Qui, per ogni giocatore, la sottoquery cerca le sue partite sopra i 30000 punti: escono i giocatori che ne hanno almeno una. <code>NOT EXISTS</code> trova invece chi non ne ha nessuna.</p>`],
    task: `Quali giochi non sono mai stati giocati da nessun giocatore di Roma? Mostra il titolo, in ordine alfabetico.`,
    starter: ``,
    solution: `SELECT titolo FROM giochi gi
WHERE NOT EXISTS (SELECT 1 FROM partite p JOIN giocatori g ON g.id = p.giocatore WHERE p.gioco = gi.id AND g.citta = 'Roma')
ORDER BY titolo;`,
    hints: ["Per ogni gioco: c'è almeno una partita di quel gioco fatta da un giocatore di Roma? Quale parola dice «non ce n'è nessuna»?",
      "Dai giochi, WHERE NOT EXISTS e tra parentesi una SELECT 1 dalle partite unite ai giocatori, con la partita di quel gioco (gi.id) e la città Roma; poi ORDER BY titolo."]
  },
  en: {
    title: "Is there at least one?: EXISTS",
    theory: [
`<p><code>EXISTS</code> and a subquery in brackets is true if the subquery gives at least one row, and which columns doesn't matter: that's why <code>SELECT 1</code> is often written. The subquery can look at the outer question's row, with its short name: so, for every outer row, it does a different search.</p>`,
{ code: `SELECT name FROM players p
WHERE EXISTS (SELECT 1 FROM matches m WHERE m.player = p.id AND m.score > 30000);` },
`<p>Here, for every player, the subquery looks for their matches above 30000 points: the players who have at least one come out. <code>NOT EXISTS</code> instead finds whoever has none.</p>`],
    task: `Which games have never been played by any player from Rome? Show the title, in alphabetical order.`,
    starter: ``,
    solution: `SELECT title FROM games g
WHERE NOT EXISTS (SELECT 1 FROM matches m JOIN players p ON p.id = m.player WHERE m.game = g.id AND p.city = 'Rome')
ORDER BY title;`,
    hints: ["For every game: is there at least one match of that game played by a player from Rome? Which word says \"there's none\"?",
      "From the games, WHERE NOT EXISTS and in brackets a SELECT 1 from the matches joined to the players, with the match of that game (g.id) and the city Rome; then ORDER BY title."]
  }
},
{
  id: "s_union", db: "sala", teaches: ["UNION", "ALL"], cmp: { names: true },
  must: [{ re: /\bUNION\b/i, it: "La consegna chiede di unire le due liste con UNION.", en: "The task asks to join the two lists with UNION." }],
  it: {
    title: "Due liste in una: UNION",
    theory: [
`<p><code>UNION</code> mette uno sotto l'altro i risultati di due <code>SELECT</code>, che devono avere lo stesso numero di colonne: i nomi delle colonne sono quelli della prima. I doppioni spariscono, come con <code>DISTINCT</code>; con <code>UNION ALL</code> restano tutti. Un <code>ORDER BY</code> alla fine ordina la lista intera.</p>`,
{ code: `SELECT nome FROM giocatori WHERE citta = 'Roma'
UNION
SELECT nome FROM giocatori WHERE monete > 200
ORDER BY nome;` },
`<p>Qui escono i giocatori di Roma e quelli con più di 200 monete, in una lista sola, e chi è tutte e due le cose esce una volta.</p>`],
    task: `Gli inviti alla festa della sala vanno a chi ha più di 150 monete e a chi ha giocato almeno una volta a Tetris (il gioco 9). Mostra una lista sola di nomi, senza doppioni, in ordine alfabetico.`,
    starter: ``,
    solution: `SELECT nome FROM giocatori WHERE monete > 150
UNION
SELECT g.nome FROM partite p JOIN giocatori g ON g.id = p.giocatore WHERE p.gioco = 9
ORDER BY nome;`,
    hints: ["Le liste sono due, da tabelle diverse: quali? E quale parola le unisce togliendo i doppioni?",
      "Una SELECT dei nomi dei giocatori con più di 150 monete, UNION, una SELECT dei nomi dalle partite di Tetris unite ai giocatori; alla fine ORDER BY nome."]
  },
  en: {
    title: "Two lists in one: UNION",
    theory: [
`<p><code>UNION</code> puts the results of two <code>SELECT</code>s one under the other; they must have the same number of columns, and the column names are the first one's. Duplicates vanish, as with <code>DISTINCT</code>; with <code>UNION ALL</code> they all stay. An <code>ORDER BY</code> at the end sorts the whole list.</p>`,
{ code: `SELECT name FROM players WHERE city = 'Rome'
UNION
SELECT name FROM players WHERE coins > 200
ORDER BY name;` },
`<p>Here the players from Rome and those with more than 200 coins come out, in a single list, and whoever is both comes out once.</p>`],
    task: `The invitations to the arcade's party go to whoever has more than 150 coins and to whoever played Tetris (game 9) at least once. Show a single list of names, without duplicates, in alphabetical order.`,
    starter: ``,
    solution: `SELECT name FROM players WHERE coins > 150
UNION
SELECT p.name FROM matches m JOIN players p ON p.id = m.player WHERE m.game = 9
ORDER BY name;`,
    hints: ["There are two lists, from different tables: which? And which word joins them taking away duplicates?",
      "A SELECT of the names of the players with more than 150 coins, UNION, a SELECT of the names from the Tetris matches joined to the players; at the end ORDER BY name."]
  }
},
{
  id: "s_with", db: "sala", teaches: ["WITH"], cmp: { names: true },
  must: [{ re: /^\s*WITH\b/im, it: "La consegna chiede di preparare le medie con WITH, prima della domanda.", en: "The task asks to prepare the averages with WITH, before the question." }],
  it: {
    title: "Un nome provvisorio: WITH",
    theory: [
`<p>Una sottoquery lunga, dentro un'altra domanda, si legge male. Con <code>WITH</code> le si dà un nome <b>prima</b> della domanda: <code>WITH</code>, il nome, <code>AS</code> e la sottoquery tra parentesi; poi la domanda la usa come una tabella. È come una vista, ma vale solo per quella domanda e non resta nel database.</p>`,
{ code: `WITH ricchi AS (SELECT * FROM giocatori WHERE monete > 150)
SELECT citta, COUNT(*) AS quanti FROM ricchi GROUP BY citta;` }],
    task: `Quali giocatori hanno più monete della media della loro città? Con <code>WITH</code> prepara <code>medie</code>, la media delle monete di ogni città (<code>citta</code> e <code>media</code>); poi unisci i giocatori a <code>medie</code> sulla città e mostra nome, città e monete di chi sta sopra la media, in ordine di nome.`,
    starter: ``,
    solution: `WITH medie AS (SELECT citta, AVG(monete) AS media FROM giocatori GROUP BY citta)
SELECT g.nome, g.citta, g.monete FROM giocatori g JOIN medie m ON m.citta = g.citta
WHERE g.monete > m.media
ORDER BY g.nome;`,
    hints: ["Prima la tabella provvisoria: che cosa contiene, e con quale GROUP BY? Poi, quali due cose unisci, su quale colonna, e quale condizione tieni?",
      "WITH medie AS e tra parentesi la SELECT di citta e AVG(monete) AS media con GROUP BY citta; poi i giocatori JOIN medie ON la città, WHERE le monete maggiori della media, ORDER BY il nome."]
  },
  en: {
    title: "A name for a while: WITH",
    theory: [
`<p>A long subquery, inside another question, is hard to read. With <code>WITH</code> you give it a name <b>before</b> the question: <code>WITH</code>, the name, <code>AS</code> and the subquery in brackets; then the question uses it like a table. It's like a view, but it holds only for that question and doesn't stay in the database.</p>`,
{ code: `WITH rich AS (SELECT * FROM players WHERE coins > 150)
SELECT city, COUNT(*) AS how_many FROM rich GROUP BY city;` }],
    task: `Which players have more coins than the average of their city? With <code>WITH</code> prepare <code>averages</code>, the average coins of each city (<code>city</code> and <code>average</code>); then join the players to <code>averages</code> on the city and show name, city and coins of whoever is above the average, in order of name.`,
    starter: ``,
    solution: `WITH averages AS (SELECT city, AVG(coins) AS average FROM players GROUP BY city)
SELECT p.name, p.city, p.coins FROM players p JOIN averages a ON a.city = p.city
WHERE p.coins > a.average
ORDER BY p.name;`,
    hints: ["First the temporary table: what does it hold, and with which GROUP BY? Then, which two things do you join, on which column, and which condition do you keep?",
      "WITH averages AS and in brackets the SELECT of city and AVG(coins) AS average with GROUP BY city; then the players JOIN averages ON the city, WHERE the coins greater than the average, ORDER BY the name."]
  }
}
];
