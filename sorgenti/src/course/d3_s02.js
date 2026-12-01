/* ---------- SQL 02_ordine: ORDER BY, LIMIT and OFFSET, DISTINCT, calculations with AS, text functions ---------- */
const SQL_C02 = [
{
  id: "s_order", db: "sala", teaches: ["ORDER", "BY", "ASC", "DESC"], cmp: { names: true },
  it: {
    title: "In ordine: ORDER BY",
    theory: [
`<p>Senza istruzioni, le righe escono nell'ordine che fa comodo a SQLite: di solito quello in cui sono state inserite, ma non è una promessa. Per avere un ordine preciso si aggiunge <code>ORDER BY</code> e la colonna, alla fine della domanda.</p>
<p>L'ordine normale è crescente (<code>ASC</code>, che si può non scrivere): i numeri dal più piccolo, i testi in ordine alfabetico, le date dalla più vecchia. <code>DESC</code> lo rovescia.</p>`,
{ code: `SELECT nome, monete FROM giocatori ORDER BY monete DESC;` },
`<p>Si può ordinare per più colonne, separate da una virgola: la seconda decide solo tra le righe che nella prima sono uguali. Ognuna ha il suo <code>ASC</code> o <code>DESC</code>. Le caselle vuote (<code>NULL</code>) vengono prima di tutte in ordine crescente, e per ultime con <code>DESC</code>.</p>`],
    task: `Mostra nome, città e anno di nascita di tutti i giocatori, in ordine di città (dalla A alla Z) e, nella stessa città, dal più giovane al più vecchio.`,
    starter: ``,
    solution: `SELECT nome, citta, nascita FROM giocatori ORDER BY citta, nascita DESC;`,
    hints: ["Quale colonna decide l'ordine prima di tutto, e quale solo a parità della prima? Il più giovane è nato prima o dopo?",
      "ORDER BY con due colonne separate da una virgola: prima la città, poi l'anno di nascita con DESC, perché il più giovane ha l'anno più alto."]
  },
  en: {
    title: "In order: ORDER BY",
    theory: [
`<p>Without instructions, the rows come out in whatever order suits SQLite: usually the one they were inserted in, but that's no promise. For a precise order you add <code>ORDER BY</code> and the column, at the end of the question.</p>
<p>The normal order is ascending (<code>ASC</code>, which can be left out): numbers from the smallest, texts in alphabetical order, dates from the oldest. <code>DESC</code> turns it round.</p>`,
{ code: `SELECT name, coins FROM players ORDER BY coins DESC;` },
`<p>You can sort by several columns, separated by commas: the second decides only between the rows that are equal in the first. Each has its own <code>ASC</code> or <code>DESC</code>. Empty cells (<code>NULL</code>) come before all the others in ascending order, and last with <code>DESC</code>.</p>`],
    task: `Show name, city and year of birth of every player, in order of city (from A to Z) and, within the same city, from the youngest to the oldest.`,
    starter: ``,
    solution: `SELECT name, city, born FROM players ORDER BY city, born DESC;`,
    hints: ["Which column decides the order first, and which only when the first is equal? Was the youngest born earlier or later?",
      "ORDER BY with two columns separated by a comma: first the city, then the year of birth with DESC, because the youngest has the highest year."]
  }
},
{
  id: "s_limit", db: "sala", teaches: ["LIMIT", "OFFSET"], cmp: { names: true },
  must: [{ re: /\bLIMIT\b/i, it: "La consegna chiede solo i primi 5: usa LIMIT.", en: "The task asks only for the first 5: use LIMIT." }],
  it: {
    title: "I primi della lista: LIMIT",
    theory: [
`<p><code>LIMIT</code> e un numero, alla fine della domanda, tengono solo le prime righe del risultato. Insieme a <code>ORDER BY</code> danno «i primi»: i più ricchi, i punteggi più alti, le partite più vecchie.</p>`,
{ code: `SELECT nome, monete FROM giocatori ORDER BY monete DESC LIMIT 3;` },
`<p><code>OFFSET</code> salta delle righe prima di cominciare: <code>LIMIT 3 OFFSET 3</code> dà la quarta, la quinta e la sesta. È il modo di mostrare una classifica una pagina alla volta.</p>`],
    task: `Mostra i 5 punteggi più alti di sempre, dal più alto: id della partita, giocatore, gioco e punti.`,
    starter: ``,
    solution: `SELECT id, giocatore, gioco, punti FROM partite ORDER BY punti DESC LIMIT 5;`,
    hints: ["Prima l'ordine giusto: su quale colonna, e in che verso? Poi: quante righe tenere?",
      "ORDER BY sui punti con DESC, così i più alti vengono prima, e alla fine LIMIT 5."]
  },
  en: {
    title: "The top of the list: LIMIT",
    theory: [
`<p><code>LIMIT</code> and a number, at the end of the question, keep only the first rows of the result. Together with <code>ORDER BY</code> they give "the top ones": the richest, the highest scores, the oldest matches.</p>`,
{ code: `SELECT name, coins FROM players ORDER BY coins DESC LIMIT 3;` },
`<p><code>OFFSET</code> skips some rows before starting: <code>LIMIT 3 OFFSET 3</code> gives the fourth, the fifth and the sixth. It's how a leaderboard is shown one page at a time.</p>`],
    task: `Show the 5 highest scores ever, from the highest: id of the match, player, game and score.`,
    starter: ``,
    solution: `SELECT id, player, game, score FROM matches ORDER BY score DESC LIMIT 5;`,
    hints: ["First the right order: on which column, and which way? Then: how many rows to keep?",
      "ORDER BY on the score with DESC, so the highest come first, and at the end LIMIT 5."]
  }
},
{
  id: "s_distinct", db: "sala", teaches: ["DISTINCT"], cmp: { names: true },
  it: {
    title: "Senza doppioni: DISTINCT",
    theory: [
`<p>In una tabella lo stesso valore può comparire tante volte: la città di Roma, per esempio, è di quattro giocatori. <code>SELECT DISTINCT</code> toglie i doppioni dal risultato: ogni riga esce una volta sola.</p>`,
{ code: `SELECT DISTINCT citta FROM giocatori;` },
`<p>Qui ogni città esce una volta, e anche <code>NULL</code> una volta sola. Con più colonne, <code>DISTINCT</code> toglie le righe uguali in tutte le colonne insieme.</p>`],
    task: `Mostra i giorni di marzo 2026 in cui si è giocato almeno una partita: ogni giorno una volta sola, in ordine di data.`,
    starter: ``,
    solution: `SELECT DISTINCT giorno FROM partite WHERE giorno >= '2026-03-01' ORDER BY giorno;`,
    hints: ["Nella tabella delle partite lo stesso giorno compare più volte: quale parola lo fa uscire una volta sola? E quale condizione tiene solo marzo?",
      "SELECT DISTINCT giorno dalle partite, WHERE il giorno da '2026-03-01' in poi, e alla fine ORDER BY giorno."]
  },
  en: {
    title: "No duplicates: DISTINCT",
    theory: [
`<p>In a table the same value can appear many times: the city of Rome, for example, belongs to four players. <code>SELECT DISTINCT</code> removes the duplicates from the result: each row comes out only once.</p>`,
{ code: `SELECT DISTINCT city FROM players;` },
`<p>Here each city comes out once, and <code>NULL</code> only once too. With several columns, <code>DISTINCT</code> removes the rows that are equal in all the columns together.</p>`],
    task: `Show the days of March 2026 on which at least one match was played: each day only once, in order of date.`,
    starter: ``,
    solution: `SELECT DISTINCT day FROM matches WHERE day >= '2026-03-01' ORDER BY day;`,
    hints: ["In the matches table the same day appears several times: which word makes it come out only once? And which condition keeps only March?",
      "SELECT DISTINCT day from the matches, WHERE the day from '2026-03-01' on, and at the end ORDER BY day."]
  }
},
{
  id: "s_prev2", kind: "quiz", db: "sala", teaches: [],
  it: {
    title: "Prevedi: in che ordine?",
    theory: [
`<p>Per prevedere un <code>ORDER BY</code> metti in fila le righe come dice la prima colonna, e usa la seconda solo dove la prima è uguale. Poi, se c'è, conta <code>LIMIT</code> (e <code>OFFSET</code>). Un trucco: i numeri scritti come testo vengono prima delle lettere, quindi «2048» viene prima di «Breakout».</p>
<p>Anche qui le domande usano la tabella <code>giochi</code>: tienila aperta nel riquadro <b>Database</b>.</p>`],
    task: `Leggi ogni domanda e scegli il risultato. Dopo la risposta giusta potrai eseguirla per vederlo.`,
    quiz: [
      { code: `SELECT titolo, gettoni FROM giochi ORDER BY gettoni DESC, titolo LIMIT 3;`, table: true, q: "Che cosa esce?",
        options: ["titolo   | gettoni\nTetris   | 3\n2048     | 2\nBreakout | 2", "titolo | gettoni\nTetris | 3\nSnake  | 2\n2048   | 2",
          "titolo       | gettoni\nTetris       | 3\nBreakout     | 2\nCampo minato | 2", "titolo             | gettoni\nIndovina il numero | 1\nLabirinto          | 1\nMemory             | 1"], correct: 0,
        explain: "Prima i gettoni dal più alto: Tetris, l'unico da 3. Poi i giochi da 2 in ordine di titolo: 2048, Breakout, Campo minato, Snake. LIMIT 3 tiene i primi tre." },
      { code: `SELECT DISTINCT tipo FROM giochi;`, table: true, q: "Che cosa esce?",
        options: ["tipo\nlogica\nazione\nmemoria", "tipo\nlogica\nazione\nmemoria\nazione\nlogica\nlogica\nazione\nlogica\nazione", "tipo\nazione", "tipo\nlogica\nazione"], correct: 0,
        explain: "Tre tipi diversi, ognuno una volta sola, nell'ordine in cui li trova: il primo gioco è di logica, il secondo d'azione, il terzo di memoria." },
      { code: `SELECT titolo FROM giochi ORDER BY difficolta DESC, titolo LIMIT 2 OFFSET 1;`, table: true, q: "Che cosa esce?",
        options: ["titolo\nTetris\n2048", "titolo\nCampo minato\nTetris", "titolo\n2048\nBreakout", "titolo\nTetris"], correct: 0,
        explain: "In ordine: Campo minato e Tetris (difficoltà 3), poi 2048, Breakout… OFFSET 1 salta Campo minato, LIMIT 2 tiene Tetris e 2048." }]
  },
  en: {
    title: "Predict: in what order?",
    theory: [
`<p>To predict an <code>ORDER BY</code>, line up the rows as the first column says, and use the second only where the first is equal. Then, if it's there, count <code>LIMIT</code> (and <code>OFFSET</code>). A trick: numbers written as text come before letters, so "2048" comes before "Breakout".</p>
<p>Here too the questions use the <code>games</code> table: keep it open in the <b>Database</b> box.</p>`],
    task: `Read each question and choose the result. After the right answer you can run it to see.`,
    quiz: [
      { code: `SELECT title, tokens FROM games ORDER BY tokens DESC, title LIMIT 3;`, table: true, q: "What comes out?",
        options: ["title    | tokens\nTetris   | 3\n2048     | 2\nBreakout | 2", "title  | tokens\nTetris | 3\nSnake  | 2\n2048   | 2",
          "title       | tokens\nTetris      | 3\nBreakout    | 2\nMinesweeper | 2", "title            | tokens\nGuess the number | 1\nMaze             | 1\nMemory           | 1"], correct: 0,
        explain: "First the tokens from the highest: Tetris, the only one with 3. Then the 2-token games in order of title: 2048, Breakout, Minesweeper, Snake. LIMIT 3 keeps the first three." },
      { code: `SELECT DISTINCT kind FROM games;`, table: true, q: "What comes out?",
        options: ["kind\nlogic\naction\nmemory", "kind\nlogic\naction\nmemory\naction\nlogic\nlogic\naction\nlogic\naction", "kind\naction", "kind\nlogic\naction"], correct: 0,
        explain: "Three different kinds, each only once, in the order it finds them: the first game is logic, the second action, the third memory." },
      { code: `SELECT title FROM games ORDER BY difficulty DESC, title LIMIT 2 OFFSET 1;`, table: true, q: "What comes out?",
        options: ["title\nTetris\n2048", "title\nMinesweeper\nTetris", "title\n2048\nBreakout", "title\nTetris"], correct: 0,
        explain: "In order: Minesweeper and Tetris (difficulty 3), then 2048, Breakout… OFFSET 1 skips Minesweeper, LIMIT 2 keeps Tetris and 2048." }]
  }
},
{
  id: "s_calc", db: "sala", teaches: ["AS", "ROUND"], cmp: { names: true },
  it: {
    title: "Calcoli e nomi: AS",
    theory: [
`<p>Dopo <code>SELECT</code> non ci sono solo colonne: ci possono essere <b>calcoli</b>, con <code>+</code>, <code>-</code>, <code>*</code> e <code>/</code>. Il calcolo si fa su ogni riga. Con <code>AS</code> si dà un nome alla colonna che ne esce.</p>`,
{ code: `SELECT nome, monete, monete * 2 AS doppie FROM giocatori;` },
`<p>Attenzione alla divisione: tra due numeri interi SQLite dà un intero, senza virgola (<code>7 / 2</code> fa <code>3</code>). Per i decimali basta che uno dei due abbia la virgola: <code>7 / 2.0</code> fa <code>3.5</code>. <code>ROUND(x, 1)</code> arrotonda a un decimale.</p>`,
{ code: `SELECT nome, ROUND(monete / 3.0, 1) AS un_terzo FROM giocatori;` }],
    task: `Il proprietario regala un gettone ogni 20 monete intere. Per i giocatori con almeno 100 monete, mostra nome, monete e quanti gettoni ricevono, in una colonna chiamata <code>gettoni_regalo</code>.`,
    starter: ``,
    solution: `SELECT nome, monete, monete / 20 AS gettoni_regalo FROM giocatori WHERE monete >= 100;`,
    hints: ["Quante volte il 20 sta nelle monete? Quale divisione dà proprio le volte intere, senza decimali?",
      "La terza colonna è le monete diviso 20, con AS e il nome chiesto; la divisione tra interi dà già le volte intere. Poi WHERE sulle monete."]
  },
  en: {
    title: "Calculations and names: AS",
    theory: [
`<p>After <code>SELECT</code> there aren't only columns: there can be <b>calculations</b>, with <code>+</code>, <code>-</code>, <code>*</code> and <code>/</code>. The calculation is done on every row. With <code>AS</code> you give a name to the column that comes out.</p>`,
{ code: `SELECT name, coins, coins * 2 AS doubled FROM players;` },
`<p>Mind division: between two whole numbers SQLite gives a whole number, with no decimals (<code>7 / 2</code> is <code>3</code>). For decimals it's enough that one of the two has a point: <code>7 / 2.0</code> is <code>3.5</code>. <code>ROUND(x, 1)</code> rounds to one decimal.</p>`,
{ code: `SELECT name, ROUND(coins / 3.0, 1) AS a_third FROM players;` }],
    task: `The owner gives a token for every 20 whole coins. For the players with at least 100 coins, show name, coins and how many tokens they get, in a column called <code>gift_tokens</code>.`,
    starter: ``,
    solution: `SELECT name, coins, coins / 20 AS gift_tokens FROM players WHERE coins >= 100;`,
    hints: ["How many times does 20 go into the coins? Which division gives exactly the whole times, without decimals?",
      "The third column is the coins divided by 20, with AS and the name asked for; division between whole numbers already gives the whole times. Then WHERE on the coins."]
  }
},
{
  id: "s_textfn", db: "sala", teaches: ["UPPER", "LOWER", "LENGTH"], cmp: { names: true },
  it: {
    title: "Lavorare il testo: ||, UPPER, LENGTH",
    theory: [
`<p>Anche sul testo si fanno calcoli. <code>||</code> unisce due testi in uno (come <code>+</code> tra stringhe in Python), e si può unire anche un numero. <code>UPPER</code> e <code>LOWER</code> danno il testo in maiuscolo o in minuscolo, <code>LENGTH</code> conta i suoi caratteri.</p>`,
{ code: `SELECT UPPER(nome) AS grande, LENGTH(nome) AS lettere FROM giocatori;` },
`<p>Con <code>||</code> anche gli spazi e i segni vanno scritti, tra apici: <code>nome || ' di ' || citta</code> dà «Ada di Torino». Se uno dei pezzi è <code>NULL</code>, tutto il risultato diventa <code>NULL</code>.</p>`],
    task: `Per i cartellini dei giocatori di Roma, mostra una sola colonna chiamata <code>cartellino</code> con il nome, un trattino tra due spazi e le monete, per esempio <code>Bruno - 45</code>.`,
    starter: ``,
    solution: `SELECT nome || ' - ' || monete AS cartellino FROM giocatori WHERE citta = 'Roma';`,
    hints: ["Il cartellino è fatto di tre pezzi: quali? E quale segno li unisce?",
      "Il nome, poi tra apici spazio-trattino-spazio, poi le monete, uniti da ||; AS cartellino, e WHERE sulla città."]
  },
  en: {
    title: "Working on text: ||, UPPER, LENGTH",
    theory: [
`<p>You can work on text too. <code>||</code> joins two texts into one (like <code>+</code> between strings in Python), and it can join a number too. <code>UPPER</code> and <code>LOWER</code> give the text in capitals or in small letters, <code>LENGTH</code> counts its characters.</p>`,
{ code: `SELECT UPPER(name) AS big, LENGTH(name) AS letters FROM players;` },
`<p>With <code>||</code> spaces and signs must be written too, between quotes: <code>name || ' from ' || city</code> gives "Ada from Turin". If one of the pieces is <code>NULL</code>, the whole result becomes <code>NULL</code>.</p>`],
    task: `For the badges of the players from Rome, show a single column called <code>badge</code> with the name, a dash between two spaces and the coins, for example <code>Bruno - 45</code>.`,
    starter: ``,
    solution: `SELECT name || ' - ' || coins AS badge FROM players WHERE city = 'Rome';`,
    hints: ["The badge is made of three pieces: which? And which sign joins them?",
      "The name, then between quotes space-dash-space, then the coins, joined by ||; AS badge, and WHERE on the city."]
  }
},
{
  id: "s_rip2", kind: "quiz", db: "sala", review: true, teaches: [],
  it: {
    title: "Ripasso: ordine e calcoli",
    theory: [
`<p>Un ripasso di questa cartella e delle altre: <code>ORDER BY</code> con <code>ASC</code> e <code>DESC</code>, <code>LIMIT</code> e <code>OFFSET</code>, <code>DISTINCT</code>, i calcoli con <code>AS</code>, la divisione tra interi, <code>||</code> e <code>COALESCE</code>.</p>`],
    task: `Rispondi alle domande: qualcuna chiede di toccare la riga che non va.`,
    quiz: [
      { spot: true, code: `SELECT nome, monete / 2 AS meta
FROM giocatori
ORDER BY meta DES;`, q: "SQLite dà un errore. Tocca la riga da correggere.",
        correct: 2, explain: "DES non è una parola di SQL: dal più alto si scrive DESC." },
      { q: "Quanto fa 7 / 2 in SQLite?",
        options: ["3", "3.5", "4", "un errore"], correct: 0,
        explain: "Tra due interi la divisione dà un intero e il resto si perde: per avere 3.5 serve 7 / 2.0." },
      { code: `SELECT nome || '!' AS saluto FROM giocatori WHERE nome LIKE 'A%';`, table: true, q: "Che cosa esce?",
        options: ["saluto\nAda!", "nome\nAda!", "saluto\nAda", "saluto\nAda !"], correct: 0,
        explain: "Solo Ada comincia con la A. || attacca il punto esclamativo al nome, senza spazi, e AS dà il nome saluto alla colonna." },
      { q: "Che cosa fa LIMIT 3 OFFSET 3?",
        options: ["salta le prime 3 righe e mostra le 3 dopo", "mostra le prime 3 righe", "mostra 6 righe", "mostra le ultime 3 righe"], correct: 0,
        explain: "OFFSET salta, LIMIT conta: dalla quarta alla sesta riga." },
      { code: `SELECT nome, COALESCE(citta, 'boh') AS citta FROM giocatori WHERE nome IN ('Fabio', 'Ada');`, table: true, q: "Che cosa esce?",
        options: ["nome  | citta\nAda   | Torino\nFabio | boh", "nome  | citta\nAda   | Torino\nFabio | NULL", "nome | citta\nAda  | Torino", "nome  | citta\nAda   | boh\nFabio | boh"], correct: 0,
        explain: "COALESCE dà la città quando c'è: per Ada Torino; per Fabio, che non ce l'ha, il testo di riserva 'boh'." }]
  },
  en: {
    title: "Review: order and calculations",
    theory: [
`<p>A review of this folder and the others: <code>ORDER BY</code> with <code>ASC</code> and <code>DESC</code>, <code>LIMIT</code> and <code>OFFSET</code>, <code>DISTINCT</code>, calculations with <code>AS</code>, division between whole numbers, <code>||</code> and <code>COALESCE</code>.</p>`],
    task: `Answer the questions: some ask you to tap the line that's wrong.`,
    quiz: [
      { spot: true, code: `SELECT name, coins / 2 AS half
FROM players
ORDER BY half DES;`, q: "SQLite gives an error. Tap the line to fix.",
        correct: 2, explain: "DES isn't an SQL word: highest first is written DESC." },
      { q: "What is 7 / 2 in SQLite?",
        options: ["3", "3.5", "4", "an error"], correct: 0,
        explain: "Between two whole numbers division gives a whole number and the rest is lost: to get 3.5 you need 7 / 2.0." },
      { code: `SELECT name || '!' AS hello FROM players WHERE name LIKE 'A%';`, table: true, q: "What comes out?",
        options: ["hello\nAda!", "name\nAda!", "hello\nAda", "hello\nAda !"], correct: 0,
        explain: "Only Ada starts with A. || sticks the exclamation mark to the name, with no space, and AS names the column hello." },
      { q: "What does LIMIT 3 OFFSET 3 do?",
        options: ["skips the first 3 rows and shows the 3 after them", "shows the first 3 rows", "shows 6 rows", "shows the last 3 rows"], correct: 0,
        explain: "OFFSET skips, LIMIT counts: from the fourth to the sixth row." },
      { code: `SELECT name, COALESCE(city, 'dunno') AS city FROM players WHERE name IN ('Fabio', 'Ada');`, table: true, q: "What comes out?",
        options: ["name  | city\nAda   | Turin\nFabio | dunno", "name  | city\nAda   | Turin\nFabio | NULL", "name | city\nAda  | Turin", "name  | city\nAda   | dunno\nFabio | dunno"], correct: 0,
        explain: "COALESCE gives the city when there is one: for Ada Turin; for Fabio, who has none, the spare text 'dunno'." }]
  }
},
{
  id: "s_build2", db: "sala", build: true, part: 3, teaches: [], cmp: { names: true },
  it: {
    title: "Costruisci: la classifica",
    theory: [
`<p>Il tabellone della sala vuole le classifiche. Una classifica è una domanda con <code>ORDER BY</code> dal più alto e <code>LIMIT</code>, e con colonne dai nomi chiari grazie ad <code>AS</code>.</p>`,
{ code: `SELECT nome, monete AS tesoro FROM giocatori ORDER BY monete DESC LIMIT 3;` }],
    task: `Scrivi due domande.<br>1. Il podio di Snake (il gioco 4): giorno e punti delle 3 partite migliori, dalla più alta, con i punti in una colonna chiamata <code>record</code>.<br>2. I più ricchi: i 5 giocatori con più monete, tra quelli che hanno la città, con una colonna <code>giocatore</code> fatta così: <code>Carla (Milano)</code>, e poi le monete.`,
    starter: ``,
    solution: `SELECT giorno, punti AS record FROM partite WHERE gioco = 4 ORDER BY punti DESC LIMIT 3;
SELECT nome || ' (' || citta || ')' AS giocatore, monete FROM giocatori WHERE citta IS NOT NULL ORDER BY monete DESC LIMIT 5;`,
    hints: ["In tutte e due: quale condizione (WHERE), quale ordine (ORDER BY) e quante righe (LIMIT)? Nella seconda, quali pezzi formano Carla (Milano)?",
      "1: WHERE gioco = 4, ORDER BY punti DESC, LIMIT 3, e AS record sui punti. 2: il nome, poi ' (' , la città e ')' uniti da ||, AS giocatore; WHERE citta IS NOT NULL, ORDER BY monete DESC, LIMIT 5."]
  },
  en: {
    title: "Build: the leaderboard",
    theory: [
`<p>The arcade's board wants its leaderboards. A leaderboard is a question with <code>ORDER BY</code> from the highest and <code>LIMIT</code>, and with clearly named columns thanks to <code>AS</code>.</p>`,
{ code: `SELECT name, coins AS treasure FROM players ORDER BY coins DESC LIMIT 3;` }],
    task: `Write two questions.<br>1. The Snake podium (game 4): day and score of the 3 best matches, from the highest, with the score in a column called <code>record</code>.<br>2. The richest: the 5 players with the most coins, among those who have a city, with a <code>player</code> column made like this: <code>Carla (Milan)</code>, and then the coins.`,
    starter: ``,
    solution: `SELECT day, score AS record FROM matches WHERE game = 4 ORDER BY score DESC LIMIT 3;
SELECT name || ' (' || city || ')' AS player, coins FROM players WHERE city IS NOT NULL ORDER BY coins DESC LIMIT 5;`,
    hints: ["In both: which condition (WHERE), which order (ORDER BY) and how many rows (LIMIT)? In the second, which pieces make Carla (Milan)?",
      "1: WHERE game = 4, ORDER BY score DESC, LIMIT 3, and AS record on the score. 2: the name, then ' (' , the city and ')' joined by ||, AS player; WHERE city IS NOT NULL, ORDER BY coins DESC, LIMIT 5."]
  }
},
{
  id: "s_boss2", db: "caso", boss: true, teaches: [], cmp: { names: true },
  it: {
    title: "Indagine: l'ultima moneta",
    theory: [
`<p>Alle 22:41 Zeno non era nella sala: qualcuno ha giocato a Tetris usando il suo nome. Ma per giocare serve una moneta, e il cabinato di Tetris tiene un registro: la tabella <code>cabinato</code> segna ogni moneta inserita (<code>'moneta'</code>) e ogni partita finita (<code>'fine'</code>), con l'ora e il numero della tessera usata.</p>
<p>Papera ha un'idea: «La partita truccata è finita alle 22:41. Chi ha pagato l'ultima moneta prima di allora?»</p>`],
    task: `Trova l'ultima moneta inserita nel cabinato prima delle 22:41: mostra l'ora e la tessera di quella riga sola.`,
    starter: ``,
    solution: `SELECT ora, tessera FROM cabinato WHERE evento = 'moneta' AND ora < '22:41' ORDER BY ora DESC LIMIT 1;`,
    hints: ["Tre passi: tenere solo le monete prima delle 22:41, metterle in ordine dalla più recente, tenerne una sola. Con quali parole?",
      "WHERE evento = 'moneta' AND ora < '22:41', poi ORDER BY ora DESC, e LIMIT 1."]
  },
  en: {
    title: "Case: the last coin",
    theory: [
`<p>At 22:41 Zeno wasn't in the arcade: somebody played Tetris using his name. But to play you need a coin, and the Tetris cabinet keeps a log: the <code>cabinet</code> table records every coin inserted (<code>'coin'</code>) and every match ended (<code>'end'</code>), with the time and the number of the card used.</p>
<p>Papera has an idea: "The rigged match ended at 22:41. Who paid the last coin before then?"</p>`],
    task: `Find the last coin inserted in the cabinet before 22:41: show the time and the card of that one row.`,
    starter: ``,
    solution: `SELECT time, card FROM cabinet WHERE event = 'coin' AND time < '22:41' ORDER BY time DESC LIMIT 1;`,
    hints: ["Three steps: keep only the coins before 22:41, put them in order from the latest, keep just one. With which words?",
      "WHERE event = 'coin' AND time < '22:41', then ORDER BY time DESC, and LIMIT 1."]
  }
},
{
  id: "s_coalesce", db: "sala", teaches: ["COALESCE", "IFNULL"], cmp: { names: true },
  must: [{ re: /\b(COALESCE|IFNULL)\s*\(/i, it: "La consegna chiede COALESCE (o IFNULL) per le città che mancano.", en: "The task asks for COALESCE (or IFNULL) for the missing cities." }],
  it: {
    title: "Riempire i vuoti: COALESCE",
    theory: [
`<p>Un <code>NULL</code> dentro un calcolo lo rovina tutto: per Fabio, che non ha la città, <code>nome || ' di ' || citta</code> dà <code>NULL</code>, e anche <code>monete + NULL</code> fa <code>NULL</code>. <code>COALESCE</code> prende una lista di valori e dà il primo che non è <code>NULL</code>: <code>COALESCE(citta, 'nessuna')</code> dà la città se c'è, altrimenti il testo di riserva.</p>`,
{ code: `SELECT nome, COALESCE(citta, 'nessuna') AS citta FROM giocatori WHERE nascita < 2000;` },
`<p>SQLite ha anche <code>IFNULL(a, b)</code>, che fa lo stesso con due valori soli. <code>COALESCE</code> funziona in tutti i database, ed è quello da ricordare.</p>`],
    task: `Per i cartellini di tutti i giocatori, in ordine di nome, mostra una sola colonna <code>cartellino</code> fatta così: <code>Ada di Torino</code>; per chi non ha la città, al suo posto un punto di domanda: <code>Fabio di ?</code>.`,
    starter: ``,
    solution: `SELECT nome || ' di ' || COALESCE(citta, '?') AS cartellino FROM giocatori ORDER BY nome;`,
    hints: ["Il cartellino ha tre pezzi uniti da ||: quale dei tre può essere NULL, e cosa lo sostituisce?",
      "Il nome, poi ' di ', poi COALESCE della città e del punto di domanda tra apici; AS cartellino e ORDER BY nome."]
  },
  en: {
    title: "Filling the gaps: COALESCE",
    theory: [
`<p>A <code>NULL</code> inside a calculation spoils it all: for Fabio, who has no city, <code>name || ' from ' || city</code> gives <code>NULL</code>, and <code>coins + NULL</code> is <code>NULL</code> too. <code>COALESCE</code> takes a list of values and gives the first that isn't <code>NULL</code>: <code>COALESCE(city, 'none')</code> gives the city if there is one, otherwise the spare text.</p>`,
{ code: `SELECT name, COALESCE(city, 'none') AS city FROM players WHERE born < 2000;` },
`<p>SQLite also has <code>IFNULL(a, b)</code>, which does the same with two values only. <code>COALESCE</code> works in every database, and it's the one to remember.</p>`],
    task: `For all the players' badges, in order of name, show a single column <code>badge</code> like this: <code>Ada from Turin</code>; for whoever has no city, a question mark instead: <code>Fabio from ?</code>.`,
    starter: ``,
    solution: `SELECT name || ' from ' || COALESCE(city, '?') AS badge FROM players ORDER BY name;`,
    hints: ["The badge has three pieces joined by ||: which of the three can be NULL, and what replaces it?",
      "The name, then ' from ', then COALESCE of the city and the question mark in quotes; AS badge and ORDER BY name."]
  }
}
];
