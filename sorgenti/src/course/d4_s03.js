/* ---------- SQL 03_contare: COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING ---------- */
const SQL_C03 = [
{
  id: "s_count", db: "sala", teaches: ["COUNT"], cmp: { names: true },
  it: {
    title: "Contare: COUNT",
    theory: [
`<p>Finora ogni riga della tabella dava una riga di risultato. Le funzioni che <b>riassumono</b> fanno il contrario: prendono tante righe e ne danno una sola. La prima è <code>COUNT(*)</code>, che conta le righe.</p>`,
{ code: `SELECT COUNT(*) AS giocatori FROM giocatori;` },
`<p>Con <code>WHERE</code> conta solo le righe che passano: <code>SELECT COUNT(*) FROM giocatori WHERE citta = 'Roma'</code> dà 4. <code>COUNT(colonna)</code> conta solo le caselle piene, saltando i <code>NULL</code>; <code>COUNT(DISTINCT colonna)</code> conta i valori diversi.</p>`],
    task: `Quanti giocatori hanno la città scritta, e quante città diverse ci sono? Mostra i due numeri in una riga, nelle colonne <code>con_citta</code> e <code>citta_diverse</code>.`,
    starter: ``,
    solution: `SELECT COUNT(citta) AS con_citta, COUNT(DISTINCT citta) AS citta_diverse FROM giocatori;`,
    hints: ["COUNT(*) conterebbe tutti i giocatori, anche quelli senza città. Cosa metti tra le parentesi per contare solo le caselle piene? E per contare le città diverse?",
      "Due conteggi sulla colonna citta, uno semplice e uno con DISTINCT dentro le parentesi, ognuno con il suo AS."]
  },
  en: {
    title: "Counting: COUNT",
    theory: [
`<p>So far every row of the table gave a row of result. The functions that <b>summarise</b> do the opposite: they take many rows and give a single one. The first is <code>COUNT(*)</code>, which counts the rows.</p>`,
{ code: `SELECT COUNT(*) AS players FROM players;` },
`<p>With <code>WHERE</code> it counts only the rows that get through: <code>SELECT COUNT(*) FROM players WHERE city = 'Rome'</code> gives 4. <code>COUNT(column)</code> counts only the full cells, skipping the <code>NULL</code>s; <code>COUNT(DISTINCT column)</code> counts the different values.</p>`],
    task: `How many players have their city written, and how many different cities are there? Show the two numbers in one row, in the columns <code>with_city</code> and <code>different_cities</code>.`,
    starter: ``,
    solution: `SELECT COUNT(city) AS with_city, COUNT(DISTINCT city) AS different_cities FROM players;`,
    hints: ["COUNT(*) would count every player, even those without a city. What do you put in the brackets to count only the full cells? And to count the different cities?",
      "Two counts on the city column, a plain one and one with DISTINCT inside the brackets, each with its AS."]
  }
},
{
  id: "s_agg", db: "sala", teaches: ["SUM", "AVG", "MIN", "MAX"], cmp: { names: true },
  it: {
    title: "Somme, medie, minimo e massimo",
    theory: [
`<p>Le altre funzioni che riassumono: <code>SUM</code> somma, <code>AVG</code> fa la media, <code>MIN</code> e <code>MAX</code> trovano il valore più piccolo e il più grande. Anche loro saltano i <code>NULL</code>, e con <code>WHERE</code> lavorano solo sulle righe che passano.</p>`,
{ code: `SELECT SUM(monete) AS totale, AVG(monete) AS media FROM giocatori;` },
`<p>La media di solito ha tanti decimali: <code>ROUND</code> la arrotonda. In una stessa riga si possono mettere più funzioni, separate da virgole.</p>`],
    task: `Per le partite di Tetris (il gioco 9) mostra in una riga: quante sono, il punteggio più basso, il più alto e la media arrotondata a un decimale, nelle colonne <code>partite</code>, <code>minimo</code>, <code>massimo</code> e <code>media</code>.`,
    starter: ``,
    solution: `SELECT COUNT(*) AS partite, MIN(punti) AS minimo, MAX(punti) AS massimo, ROUND(AVG(punti), 1) AS media FROM partite WHERE gioco = 9;`,
    hints: ["Quattro funzioni, una per colonna: quali? E quale condizione tiene solo Tetris?",
      "COUNT(*), MIN e MAX dei punti, e AVG dei punti dentro ROUND con 1; ognuna con il suo AS, poi WHERE gioco = 9."]
  },
  en: {
    title: "Sums, averages, minimum and maximum",
    theory: [
`<p>The other summarising functions: <code>SUM</code> adds up, <code>AVG</code> takes the average, <code>MIN</code> and <code>MAX</code> find the smallest and the largest value. They skip the <code>NULL</code>s too, and with <code>WHERE</code> they work only on the rows that get through.</p>`,
{ code: `SELECT SUM(coins) AS total, AVG(coins) AS average FROM players;` },
`<p>The average usually has lots of decimals: <code>ROUND</code> rounds it. In the same row you can put several functions, separated by commas.</p>`],
    task: `For the Tetris matches (game 9) show in one row: how many there are, the lowest score, the highest and the average rounded to one decimal, in the columns <code>matches</code>, <code>lowest</code>, <code>highest</code> and <code>average</code>.`,
    starter: ``,
    solution: `SELECT COUNT(*) AS matches, MIN(score) AS lowest, MAX(score) AS highest, ROUND(AVG(score), 1) AS average FROM matches WHERE game = 9;`,
    hints: ["Four functions, one per column: which ones? And which condition keeps only Tetris?",
      "COUNT(*), MIN and MAX of the score, and AVG of the score inside ROUND with 1; each with its AS, then WHERE game = 9."]
  }
},
{
  id: "s_group", db: "sala", teaches: ["GROUP"], cmp: { names: true },
  it: {
    title: "Un risultato per gruppo: GROUP BY",
    theory: [
`<p>Spesso si vuole un riassunto per ogni gruppo: quanti giocatori <b>per ogni</b> città, quante partite <b>per ogni</b> gioco. <code>GROUP BY</code> e una colonna mettono insieme le righe che hanno lo stesso valore, e le funzioni come <code>COUNT</code> lavorano su ogni gruppo: esce una riga per gruppo.</p>`,
{ code: `SELECT citta, COUNT(*) AS giocatori FROM giocatori GROUP BY citta;` },
`<p>Dopo <code>SELECT</code> si mettono la colonna dei gruppi e le funzioni: le altre colonne non hanno senso, perché in un gruppo ci sono tante righe diverse. L'ordine delle parti è sempre: <code>SELECT</code>, <code>FROM</code>, <code>WHERE</code>, <code>GROUP BY</code>, <code>ORDER BY</code>, <code>LIMIT</code>.</p>`],
    task: `Per ogni gioco, con il suo numero, mostra quante partite sono state giocate (<code>partite</code>) e il punteggio migliore (<code>migliore</code>): dal gioco più giocato al meno giocato e, a parità, dal numero più piccolo.`,
    starter: ``,
    solution: `SELECT gioco, COUNT(*) AS partite, MAX(punti) AS migliore FROM partite GROUP BY gioco ORDER BY partite DESC, gioco;`,
    hints: ["Quale colonna forma i gruppi? Quali due funzioni servono per ogni gruppo? E l'ordine, su che cosa?",
      "GROUP BY gioco, con COUNT(*) e MAX dei punti con i loro AS; poi ORDER BY le partite DESC e, a parità, il gioco."]
  },
  en: {
    title: "One result per group: GROUP BY",
    theory: [
`<p>Often you want a summary for each group: how many players <b>in each</b> city, how many matches <b>for each</b> game. <code>GROUP BY</code> and a column put together the rows that have the same value, and functions like <code>COUNT</code> work on each group: one row comes out per group.</p>`,
{ code: `SELECT city, COUNT(*) AS players FROM players GROUP BY city;` },
`<p>After <code>SELECT</code> you put the group column and the functions: the other columns make no sense, because a group holds many different rows. The order of the parts is always: <code>SELECT</code>, <code>FROM</code>, <code>WHERE</code>, <code>GROUP BY</code>, <code>ORDER BY</code>, <code>LIMIT</code>.</p>`],
    task: `For each game, with its number, show how many matches were played (<code>matches</code>) and the best score (<code>best</code>): from the most played game to the least and, when equal, from the smallest number.`,
    starter: ``,
    solution: `SELECT game, COUNT(*) AS matches, MAX(score) AS best FROM matches GROUP BY game ORDER BY matches DESC, game;`,
    hints: ["Which column makes the groups? Which two functions does each group need? And the order, on what?",
      "GROUP BY game, with COUNT(*) and MAX of the score with their AS; then ORDER BY the matches DESC and, when equal, the game."]
  }
},
{
  id: "s_prev3", kind: "quiz", db: "sala", teaches: [],
  it: {
    title: "Prevedi: i gruppi",
    theory: [
`<p>Per prevedere un <code>GROUP BY</code> dividi la tabella in mucchietti, uno per ogni valore della colonna, e fai il conto su ogni mucchietto: ognuno dà una riga. In SQLite i gruppi escono di solito in ordine del loro valore.</p>
<p>Le domande usano la tabella <code>giochi</code>: tienila aperta nel riquadro <b>Database</b>.</p>`],
    task: `Leggi ogni domanda e scegli il risultato. Dopo la risposta giusta potrai eseguirla per vederlo.`,
    quiz: [
      { code: `SELECT tipo, COUNT(*) AS giochi FROM giochi GROUP BY tipo;`, table: true, q: "Che cosa esce?",
        options: ["tipo    | giochi\nazione  | 4\nlogica  | 4\nmemoria | 1", "tipo    | giochi\nazione  | 9\nlogica  | 9\nmemoria | 9",
          "giochi\n9", "tipo    | giochi\nazione  | 4\nlogica  | 5"], correct: 0,
        explain: "Tre gruppi, uno per tipo: quattro giochi d'azione, quattro di logica, uno di memoria." },
      { code: `SELECT difficolta, SUM(gettoni) AS gettoni FROM giochi GROUP BY difficolta;`, table: true, q: "Che cosa esce?",
        options: ["difficolta | gettoni\n1          | 3\n2          | 7\n3          | 5", "difficolta | gettoni\n1          | 3\n2          | 4\n3          | 2",
          "gettoni\n15", "difficolta | gettoni\n1          | 1\n2          | 2\n3          | 3"], correct: 0,
        explain: "Si sommano i gettoni di ogni gruppo: 1+1+1 per la difficoltà 1, 2+1+2+2 per la 2, 2+3 per la 3." },
      { code: `SELECT COUNT(*) FROM partite WHERE punti > 1000000;`, q: "Nessuna partita ha più di un milione di punti. Che cosa esce?",
        options: ["una riga con 0", "nessuna riga", "una riga con NULL", "un errore"], correct: 0,
        explain: "COUNT riassume sempre in una riga: se nessuna riga passa il WHERE, il conto è 0." }]
  },
  en: {
    title: "Predict: the groups",
    theory: [
`<p>To predict a <code>GROUP BY</code>, split the table into little piles, one for each value of the column, and do the sum on each pile: each one gives a row. In SQLite the groups usually come out in order of their value.</p>
<p>The questions use the <code>games</code> table: keep it open in the <b>Database</b> box.</p>`],
    task: `Read each question and choose the result. After the right answer you can run it to see.`,
    quiz: [
      { code: `SELECT kind, COUNT(*) AS games FROM games GROUP BY kind;`, table: true, q: "What comes out?",
        options: ["kind   | games\naction | 4\nlogic  | 4\nmemory | 1", "kind   | games\naction | 9\nlogic  | 9\nmemory | 9",
          "games\n9", "kind   | games\naction | 4\nlogic  | 5"], correct: 0,
        explain: "Three groups, one per kind: four action games, four logic, one memory." },
      { code: `SELECT difficulty, SUM(tokens) AS tokens FROM games GROUP BY difficulty;`, table: true, q: "What comes out?",
        options: ["difficulty | tokens\n1          | 3\n2          | 7\n3          | 5", "difficulty | tokens\n1          | 3\n2          | 4\n3          | 2",
          "tokens\n15", "difficulty | tokens\n1          | 1\n2          | 2\n3          | 3"], correct: 0,
        explain: "Each group's tokens are added up: 1+1+1 for difficulty 1, 2+1+2+2 for 2, 2+3 for 3." },
      { code: `SELECT COUNT(*) FROM matches WHERE score > 1000000;`, q: "No match has more than a million points. What comes out?",
        options: ["one row with 0", "no rows", "one row with NULL", "an error"], correct: 0,
        explain: "COUNT always summarises into one row: if no row gets through the WHERE, the count is 0." }]
  }
},
{
  id: "s_having", db: "sala", teaches: ["HAVING"], cmp: { names: true },
  must: [{ re: /\bHAVING\b/i, it: "La consegna sceglie dei gruppi: serve HAVING.", en: "The task chooses some groups: it needs HAVING." }],
  it: {
    title: "Scegliere i gruppi: HAVING",
    theory: [
`<p><code>WHERE</code> sceglie le <b>righe</b>, prima che si formino i gruppi: per questo non può usare <code>COUNT</code> o <code>SUM</code>, che ancora non ci sono. Per scegliere i <b>gruppi</b> c'è <code>HAVING</code>, che viene dopo <code>GROUP BY</code> e può usare le funzioni.</p>`,
{ code: `SELECT citta, COUNT(*) AS giocatori FROM giocatori GROUP BY citta HAVING COUNT(*) >= 3;` },
`<p>Qui escono solo le città con almeno tre giocatori. Nella stessa domanda possono esserci tutti e due: <code>WHERE</code> sulle righe, poi <code>GROUP BY</code>, poi <code>HAVING</code> sui gruppi.</p>`],
    task: `I giocatori più attivi: per ogni giocatore (il suo numero) con almeno 5 partite, mostra quante partite ha fatto (<code>partite</code>) e la somma dei suoi punti (<code>totale</code>), dal più attivo e, a parità, dal numero più piccolo.`,
    starter: ``,
    solution: `SELECT giocatore, COUNT(*) AS partite, SUM(punti) AS totale FROM partite GROUP BY giocatore HAVING COUNT(*) >= 5 ORDER BY partite DESC, giocatore;`,
    hints: ["I gruppi sono i giocatori. «Almeno 5 partite» riguarda una riga o un gruppo? Quindi WHERE o HAVING?",
      "GROUP BY giocatore, con COUNT(*) e SUM dei punti; poi HAVING COUNT(*) >= 5 e ORDER BY le partite DESC e il giocatore."]
  },
  en: {
    title: "Choosing groups: HAVING",
    theory: [
`<p><code>WHERE</code> chooses the <b>rows</b>, before the groups are formed: that's why it can't use <code>COUNT</code> or <code>SUM</code>, which don't exist yet. To choose the <b>groups</b> there's <code>HAVING</code>, which comes after <code>GROUP BY</code> and can use the functions.</p>`,
{ code: `SELECT city, COUNT(*) AS players FROM players GROUP BY city HAVING COUNT(*) >= 3;` },
`<p>Here only the cities with at least three players come out. The same question can have both: <code>WHERE</code> on the rows, then <code>GROUP BY</code>, then <code>HAVING</code> on the groups.</p>`],
    task: `The most active players: for each player (their number) with at least 5 matches, show how many matches they played (<code>matches</code>) and the sum of their scores (<code>total</code>), from the most active and, when equal, from the smallest number.`,
    starter: ``,
    solution: `SELECT player, COUNT(*) AS matches, SUM(score) AS total FROM matches GROUP BY player HAVING COUNT(*) >= 5 ORDER BY matches DESC, player;`,
    hints: ["The groups are the players. Is \"at least 5 matches\" about a row or a group? So WHERE or HAVING?",
      "GROUP BY player, with COUNT(*) and SUM of the score; then HAVING COUNT(*) >= 5 and ORDER BY the matches DESC and the player."]
  }
},
{
  id: "s_rip3", kind: "quiz", db: "sala", review: true, teaches: [],
  it: {
    title: "Ripasso: contare",
    theory: [
`<p>Un ripasso di questa cartella, con le precedenti: <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>, <code>GROUP BY</code>, <code>HAVING</code>, l'ordine delle parti di una domanda e le date con <code>strftime</code> e <code>date</code>.</p>`],
    task: `Rispondi alle domande: qualcuna chiede di toccare la riga che non va.`,
    quiz: [
      { spot: true, code: `SELECT gioco, COUNT(*) AS partite
FROM partite
WHERE COUNT(*) > 5
GROUP BY gioco;`, q: "SQLite dà un errore. Tocca la riga da correggere.",
        correct: 2, explain: "WHERE guarda una riga alla volta e non può contare: per scegliere i gruppi serve HAVING COUNT(*) > 5, dopo GROUP BY." },
      { q: "Che differenza c'è tra WHERE e HAVING?",
        options: ["WHERE sceglie le righe prima dei gruppi, HAVING sceglie i gruppi", "nessuna, sono due nomi della stessa cosa", "HAVING si scrive prima di WHERE", "WHERE funziona solo con i numeri"], correct: 0,
        explain: "Prima WHERE toglie le righe, poi GROUP BY forma i gruppi, poi HAVING tiene i gruppi che servono." },
      { code: `SELECT MAX(gettoni) AS piu_caro, MIN(difficolta) AS piu_facile FROM giochi;`, table: true, q: "Che cosa esce?",
        options: ["piu_caro | piu_facile\n3        | 1", "piu_caro | piu_facile\n1        | 3", "piu_caro | piu_facile\nTetris   | Labirinto", "piu_caro\n3"], correct: 0,
        explain: "Una riga sola con due numeri: il prezzo più alto è 3 gettoni, la difficoltà più bassa è 1." },
      { q: "Sulla tabella giocatori COUNT(*) dà 16, COUNT(citta) dà 14. Perché?",
        options: ["COUNT(citta) salta le due città NULL", "COUNT(*) conta due volte Roma", "due giocatori hanno due città", "uno dei due è sbagliato"], correct: 0,
        explain: "COUNT(*) conta le righe, COUNT(colonna) solo le caselle piene: Fabio e Nico non hanno la città." },
      { code: `SELECT strftime('%m', '2026-03-14') AS mese, date('2026-03-14', '+7 days') AS dopo;`, table: true, q: "Che cosa esce?",
        options: ["mese | dopo\n03   | 2026-03-21", "mese | dopo\n14   | 2026-03-21", "mese  | dopo\nmarzo | 2026-03-21", "mese | dopo\n03   | 2026-03-07"], correct: 0,
        explain: "'%m' tira fuori il mese, come testo a due cifre: 03. E '+7 days' va avanti di una settimana: dal 14 al 21 marzo." }]
  },
  en: {
    title: "Review: counting",
    theory: [
`<p>A review of this folder, with the earlier ones: <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>, <code>GROUP BY</code>, <code>HAVING</code>, the order of the parts of a question and dates with <code>strftime</code> and <code>date</code>.</p>`],
    task: `Answer the questions: some ask you to tap the line that's wrong.`,
    quiz: [
      { spot: true, code: `SELECT game, COUNT(*) AS matches
FROM matches
WHERE COUNT(*) > 5
GROUP BY game;`, q: "SQLite gives an error. Tap the line to fix.",
        correct: 2, explain: "WHERE looks at one row at a time and can't count: to choose the groups you need HAVING COUNT(*) > 5, after GROUP BY." },
      { q: "What's the difference between WHERE and HAVING?",
        options: ["WHERE chooses the rows before the groups, HAVING chooses the groups", "none, they're two names for the same thing", "HAVING is written before WHERE", "WHERE only works with numbers"], correct: 0,
        explain: "First WHERE removes rows, then GROUP BY forms the groups, then HAVING keeps the groups you need." },
      { code: `SELECT MAX(tokens) AS dearest, MIN(difficulty) AS easiest FROM games;`, table: true, q: "What comes out?",
        options: ["dearest | easiest\n3       | 1", "dearest | easiest\n1       | 3", "dearest | easiest\nTetris  | Maze", "dearest\n3"], correct: 0,
        explain: "A single row with two numbers: the highest price is 3 tokens, the lowest difficulty is 1." },
      { q: "On the players table COUNT(*) gives 16, COUNT(city) gives 14. Why?",
        options: ["COUNT(city) skips the two NULL cities", "COUNT(*) counts Rome twice", "two players have two cities", "one of the two is wrong"], correct: 0,
        explain: "COUNT(*) counts rows, COUNT(column) only the full cells: Fabio and Nico have no city." },
      { code: `SELECT strftime('%m', '2026-03-14') AS month, date('2026-03-14', '+7 days') AS later;`, table: true, q: "What comes out?",
        options: ["month | later\n03    | 2026-03-21", "month | later\n14    | 2026-03-21", "month | later\nMarch | 2026-03-21", "month | later\n03    | 2026-03-07"], correct: 0,
        explain: "'%m' takes out the month, as a two-digit text: 03. And '+7 days' goes on by a week: from the 14th to the 21st of March." }]
  }
},
{
  id: "s_build3", db: "sala", build: true, part: 4, teaches: [], cmp: { names: true },
  it: {
    title: "Costruisci: le statistiche",
    theory: [
`<p>Il proprietario vuole sapere come va la sala: quali giochi rendono e da dove vengono i giocatori. Sono domande con <code>GROUP BY</code>, e a volte con <code>WHERE</code> e <code>HAVING</code> insieme.</p>`,
{ code: `SELECT tipo, COUNT(*) AS giochi, SUM(gettoni) AS gettoni FROM giochi GROUP BY tipo ORDER BY gettoni DESC;` },
`<p><code>ROUND(x)</code> senza il secondo numero arrotonda all'intero.</p>`],
    task: `Scrivi due domande.<br>1. Per ogni gioco giocato almeno 6 volte: il numero del gioco, le partite (<code>partite</code>) e la media dei punti arrotondata all'intero (<code>media</code>), dalla media più alta.<br>2. Per ogni città, senza i giocatori che non ce l'hanno: la città, quanti giocatori (<code>giocatori</code>) e il totale delle loro monete (<code>totale_monete</code>), dalla città con più monete e, a parità, in ordine di nome della città.`,
    starter: ``,
    solution: `SELECT gioco, COUNT(*) AS partite, ROUND(AVG(punti)) AS media FROM partite GROUP BY gioco HAVING COUNT(*) >= 6 ORDER BY media DESC;
SELECT citta, COUNT(*) AS giocatori, SUM(monete) AS totale_monete FROM giocatori WHERE citta IS NOT NULL GROUP BY citta ORDER BY totale_monete DESC, citta;`,
    hints: ["In ognuna: quali sono i gruppi? Quale condizione riguarda le righe (WHERE) e quale i gruppi (HAVING)?",
      "1: GROUP BY gioco con HAVING COUNT(*) >= 6 e ORDER BY media DESC. 2: WHERE citta IS NOT NULL prima di GROUP BY citta, poi ORDER BY totale_monete DESC e citta."]
  },
  en: {
    title: "Build: the statistics",
    theory: [
`<p>The owner wants to know how the arcade is doing: which games pay and where the players come from. These are questions with <code>GROUP BY</code>, and sometimes with <code>WHERE</code> and <code>HAVING</code> together.</p>`,
{ code: `SELECT kind, COUNT(*) AS games, SUM(tokens) AS tokens FROM games GROUP BY kind ORDER BY tokens DESC;` },
`<p><code>ROUND(x)</code> without the second number rounds to a whole number.</p>`],
    task: `Write two questions.<br>1. For each game played at least 6 times: the game's number, the matches (<code>matches</code>) and the average score rounded to a whole number (<code>average</code>), from the highest average.<br>2. For each city, leaving out the players who don't have one: the city, how many players (<code>players</code>) and the total of their coins (<code>total_coins</code>), from the city with the most coins and, when equal, in order of the city's name.`,
    starter: ``,
    solution: `SELECT game, COUNT(*) AS matches, ROUND(AVG(score)) AS average FROM matches GROUP BY game HAVING COUNT(*) >= 6 ORDER BY average DESC;
SELECT city, COUNT(*) AS players, SUM(coins) AS total_coins FROM players WHERE city IS NOT NULL GROUP BY city ORDER BY total_coins DESC, city;`,
    hints: ["In each: what are the groups? Which condition is about the rows (WHERE) and which about the groups (HAVING)?",
      "1: GROUP BY game with HAVING COUNT(*) >= 6 and ORDER BY average DESC. 2: WHERE city IS NOT NULL before GROUP BY city, then ORDER BY total_coins DESC and city."]
  }
},
{
  id: "s_boss3", db: "caso", boss: true, teaches: [], cmp: { names: true },
  it: {
    title: "Indagine: il movente",
    theory: [
`<p>La partita truccata è stata pagata con la tessera 12. Ma chi aveva un motivo per prendersela con Zeno? Papera ci pensa: «Chi voleva il record di Tetris, e non ci riusciva?»</p>
<p>Il custode ha provato a contare quante volte ognuno ha giocato a Tetris quella sera, con il suo punteggio migliore. Voleva una riga per giocatore, ma ne esce una sola.</p>`],
    task: `Correggi la domanda del custode: per ogni giocatore che ha giocato a Tetris quella sera, quante partite (<code>partite</code>) e il punteggio migliore (<code>migliore</code>), dal più assiduo. Poi guarda: chi ci ha provato più volte, senza mai arrivare ai 45200 punti della partita vera di Zeno?`,
    starter: `-- la domanda del custode: voleva una riga per giocatore, ne esce una sola!
SELECT giocatore, COUNT(*) AS partite, MAX(punti) AS migliore
FROM serata
WHERE gioco = 'Tetris'
ORDER BY partite DESC;`,
    solution: `SELECT giocatore, COUNT(*) AS partite, MAX(punti) AS migliore
FROM serata
WHERE gioco = 'Tetris'
GROUP BY giocatore
ORDER BY partite DESC;`,
    hints: ["Senza gruppi, COUNT e MAX riassumono tutte le partite di Tetris in una riga sola. Quale parte manca per avere una riga per ogni giocatore?",
      "Manca la parte che forma i gruppi, con la colonna del giocatore: va tra WHERE e ORDER BY."]
  },
  en: {
    title: "Case: the motive",
    theory: [
`<p>The rigged match was paid with card 12. But who had a reason to go after Zeno? Papera thinks it over: "Who wanted the Tetris record, and couldn't get it?"</p>
<p>The caretaker tried to count how many times each person played Tetris that evening, with their best score. He wanted one row per player, but only one comes out.</p>`],
    task: `Fix the caretaker's question: for each player who played Tetris that evening, how many matches (<code>matches</code>) and the best score (<code>best</code>), from the keenest. Then look: who tried the most times, without ever reaching the 45200 points of Zeno's real match?`,
    starter: `-- the caretaker's question: he wanted one row per player, only one comes out!
SELECT player, COUNT(*) AS matches, MAX(score) AS best
FROM evening
WHERE game = 'Tetris'
ORDER BY matches DESC;`,
    solution: `SELECT player, COUNT(*) AS matches, MAX(score) AS best
FROM evening
WHERE game = 'Tetris'
GROUP BY player
ORDER BY matches DESC;`,
    hints: ["Without groups, COUNT and MAX summarise all the Tetris matches into one row. Which part is missing to get one row for each player?",
      "The part that forms the groups is missing, with the player column: it goes between WHERE and ORDER BY."]
  }
},
{
  id: "s_dates", db: "sala", teaches: ["strftime", "date"], cmp: { names: true },
  must: [{ re: /\bstrftime\s*\(/i, it: "La consegna chiede il giorno della settimana con strftime.", en: "The task asks for the day of the week with strftime." }],
  it: {
    title: "Le date: strftime e date",
    theory: [
`<p>SQLite non ha un tipo apposta per le date: le tiene come testo, <code>'2026-03-14'</code>, e per lavorarci ha delle funzioni. <code>strftime</code> tira fuori un pezzo della data, secondo un codice: <code>'%Y'</code> l'anno, <code>'%m'</code> il mese, <code>'%d'</code> il giorno, <code>'%w'</code> il giorno della settimana, da <code>0</code> la domenica a <code>6</code> il sabato. Quello che esce è un testo.</p>`,
{ code: `SELECT giorno, strftime('%m', giorno) AS mese, strftime('%w', giorno) AS settimana FROM partite LIMIT 5;` },
`<p><code>date</code> fa i conti con i giorni: <code>date('now')</code> è la data di oggi, <code>date(giorno, '+7 days')</code> una settimana dopo, <code>date(giorno, '-1 month')</code> un mese prima. E con <code>GROUP BY</code> su un pezzo di data si conta per mese, o per giorno della settimana.</p>`,
{ code: `SELECT strftime('%m', giorno) AS mese, COUNT(*) AS partite FROM partite GROUP BY mese;` }],
    task: `In che giorno della settimana si gioca di più? Per ogni giorno della settimana (<code>settimana</code>, il numero che dà <code>strftime</code> con <code>'%w'</code>) mostra quante partite si sono giocate (<code>partite</code>), dal giorno con più partite e, a parità, dal numero più piccolo.`,
    starter: ``,
    solution: `SELECT strftime('%w', giorno) AS settimana, COUNT(*) AS partite FROM partite GROUP BY settimana ORDER BY partite DESC, settimana;`,
    hints: ["Quale pezzo della data forma i gruppi? E con quale funzione lo tiri fuori?",
      "strftime con '%w' sul giorno, AS settimana, e COUNT(*) AS partite; GROUP BY settimana, poi ORDER BY le partite DESC e la settimana."]
  },
  en: {
    title: "Dates: strftime and date",
    theory: [
`<p>SQLite has no type of its own for dates: it keeps them as text, <code>'2026-03-14'</code>, and has functions to work with them. <code>strftime</code> takes a piece out of a date, by a code: <code>'%Y'</code> the year, <code>'%m'</code> the month, <code>'%d'</code> the day, <code>'%w'</code> the day of the week, from <code>0</code> for Sunday to <code>6</code> for Saturday. What comes out is a text.</p>`,
{ code: `SELECT day, strftime('%m', day) AS month, strftime('%w', day) AS weekday FROM matches LIMIT 5;` },
`<p><code>date</code> does sums with days: <code>date('now')</code> is today's date, <code>date(day, '+7 days')</code> a week later, <code>date(day, '-1 month')</code> a month earlier. And with <code>GROUP BY</code> on a piece of a date you count per month, or per day of the week.</p>`,
{ code: `SELECT strftime('%m', day) AS month, COUNT(*) AS matches FROM matches GROUP BY month;` }],
    task: `On which day of the week do people play most? For every day of the week (<code>weekday</code>, the number <code>strftime</code> gives with <code>'%w'</code>) show how many matches were played (<code>matches</code>), from the day with the most matches and, on equal terms, from the smallest number.`,
    starter: ``,
    solution: `SELECT strftime('%w', day) AS weekday, COUNT(*) AS matches FROM matches GROUP BY weekday ORDER BY matches DESC, weekday;`,
    hints: ["Which piece of the date forms the groups? And with which function do you take it out?",
      "strftime with '%w' on the day, AS weekday, and COUNT(*) AS matches; GROUP BY weekday, then ORDER BY the matches DESC and the weekday."]
  }
}
];
