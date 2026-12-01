/* ---------- SQL 01_filtri: WHERE, text between quotes, AND/OR/NOT, IN and BETWEEN, LIKE, NULL ---------- */
const SQL_C01 = [
{
  id: "s_where", db: "sala", teaches: ["WHERE"], cmp: { names: true },
  it: {
    title: "Scegliere le righe: WHERE",
    theory: [
`<p>Finora ogni domanda dava tutte le righe della tabella. Con <code>WHERE</code>, dopo <code>FROM</code>, si tengono solo le righe che rispettano una <b>condizione</b>: le altre restano nella tabella, ma non escono nel risultato.</p>
<p>Le condizioni confrontano una colonna con un valore. I numeri si scrivono così come sono. I confronti sono quelli di Python, con una differenza: l'uguale è un solo <code>=</code>, e il diverso si scrive <code>&lt;&gt;</code> (va bene anche <code>!=</code>).</p>
<p><code>=</code> uguale · <code>&lt;&gt;</code> diverso · <code>&lt;</code> minore · <code>&gt;</code> maggiore · <code>&lt;=</code> minore o uguale · <code>&gt;=</code> maggiore o uguale</p>`,
{ code: `SELECT nome, monete FROM giocatori WHERE monete > 100;` },
`<p>Qui escono solo i giocatori con più di 100 monete sulla tessera, con il loro nome e le loro monete.</p>`],
    task: `Mostra il nome e le monete dei giocatori che hanno <b>meno di 50</b> monete.`,
    starter: ``,
    solution: `SELECT nome, monete FROM giocatori WHERE monete < 50;`,
    hints: ["Quale colonna decide se un giocatore va mostrato? E con quale confronto?",
      "Dopo FROM giocatori aggiungi WHERE con la condizione: la colonna delle monete, il segno di minore e il numero."]
  },
  en: {
    title: "Choosing the rows: WHERE",
    theory: [
`<p>So far every question gave all the rows of the table. With <code>WHERE</code>, after <code>FROM</code>, you keep only the rows that meet a <b>condition</b>: the others stay in the table, but don't come out in the result.</p>
<p>Conditions compare a column with a value. Numbers are written as they are. The comparisons are Python's, with one difference: equals is a single <code>=</code>, and not-equal is written <code>&lt;&gt;</code> (<code>!=</code> works too).</p>
<p><code>=</code> equal · <code>&lt;&gt;</code> not equal · <code>&lt;</code> less · <code>&gt;</code> greater · <code>&lt;=</code> less or equal · <code>&gt;=</code> greater or equal</p>`,
{ code: `SELECT name, coins FROM players WHERE coins > 100;` },
`<p>Here only the players with more than 100 coins on their card come out, with their name and their coins.</p>`],
    task: `Show the name and the coins of the players who have <b>fewer than 50</b> coins.`,
    starter: ``,
    solution: `SELECT name, coins FROM players WHERE coins < 50;`,
    hints: ["Which column decides whether a player is shown? And with which comparison?",
      "After FROM players add WHERE with the condition: the coins column, the less-than sign and the number."]
  }
},
{
  id: "s_text", db: "sala", teaches: [],
  it: {
    title: "Il testo tra apici",
    theory: [
`<p>Un testo in una condizione va tra <b>apici</b>: <code>'Roma'</code>. Senza apici, SQLite pensa che <code>Roma</code> sia il nome di una colonna, e dice <code>no such column</code>. Dentro gli apici le maiuscole contano: <code>'roma'</code> non è <code>'Roma'</code>.</p>`,
{ code: `SELECT nome, nascita FROM giocatori WHERE citta = 'Milano';` },
`<p>Anche le date della tabella <code>partite</code> sono testi, scritti anno-mese-giorno: <code>'2026-03-14'</code>. Scritte così, si confrontano nell'ordine giusto anche con <code>&lt;</code> e <code>&gt;</code>: <code>'2026-02-28'</code> viene prima di <code>'2026-03-01'</code>, come sul calendario.</p>`],
    task: `Mostra tutte le colonne delle partite giocate dal 20 marzo 2026 in poi, cioè con il giorno <code>'2026-03-20'</code> o successivo.`,
    starter: ``,
    solution: `SELECT * FROM partite WHERE giorno >= '2026-03-20';`,
    hints: ["Il giorno è un testo: come si scrive un testo in SQL? E quale confronto vuol dire «da quel giorno in poi»?",
      "WHERE sulla colonna del giorno, poi il segno di maggiore o uguale, poi la data tra apici, scritta anno-mese-giorno come nella tabella."]
  },
  en: {
    title: "Text between quotes",
    theory: [
`<p>A piece of text in a condition goes between <b>single quotes</b>: <code>'Rome'</code>. Without quotes, SQLite thinks <code>Rome</code> is the name of a column, and says <code>no such column</code>. Inside the quotes capitals matter: <code>'rome'</code> isn't <code>'Rome'</code>.</p>`,
{ code: `SELECT name, born FROM players WHERE city = 'Milan';` },
`<p>The dates in the <code>matches</code> table are texts too, written year-month-day: <code>'2026-03-14'</code>. Written like that, they compare in the right order even with <code>&lt;</code> and <code>&gt;</code>: <code>'2026-02-28'</code> comes before <code>'2026-03-01'</code>, as on the calendar.</p>`],
    task: `Show every column of the matches played from 20 March 2026 on, that is with the day <code>'2026-03-20'</code> or later.`,
    starter: ``,
    solution: `SELECT * FROM matches WHERE day >= '2026-03-20';`,
    hints: ["The day is a text: how do you write a text in SQL? And which comparison means \"from that day on\"?",
      "WHERE on the day column, then the greater-or-equal sign, then the date between quotes, written year-month-day as in the table."]
  }
},
{
  id: "s_andor", db: "sala", teaches: ["AND", "OR", "NOT"], cmp: { names: true },
  it: {
    title: "E, o, non: AND, OR, NOT",
    theory: [
`<p>Più condizioni si uniscono come in Python: con <code>AND</code> devono essere vere tutte e due, con <code>OR</code> ne basta una, <code>NOT</code> rovescia quella che segue.</p>`,
{ code: `SELECT nome, citta, monete FROM giocatori WHERE citta = 'Roma' AND monete > 100;` },
`<p>Qui escono i giocatori di Roma che hanno anche più di 100 monete. Con <code>OR</code> uscirebbero tutti quelli di Roma, più tutti quelli con più di 100 monete.</p>
<p>Attenzione all'ordine: <code>AND</code> si fa prima di <code>OR</code>, come in matematica la moltiplicazione prima della somma. Quando una condizione con <code>OR</code> va presa tutta insieme, si mette <b>tra parentesi</b>.</p>
<p><code>NOT</code> si scrive davanti a una condizione e la rovescia: passa chi non la rispetta. Davanti a una condizione con le parentesi, rovescia tutto quello che c'è dentro.</p>`,
{ code: `SELECT nome, citta, monete FROM giocatori WHERE NOT (citta = 'Roma' OR monete < 50);` },
`<p>Qui escono i giocatori che non sono di Roma e che hanno almeno 50 monete.</p>`],
    task: `Mostra nome, città e anno di nascita dei giocatori di Torino o di Napoli nati dal 2009 in poi.`,
    starter: ``,
    solution: `SELECT nome, citta, nascita FROM giocatori WHERE (citta = 'Torino' OR citta = 'Napoli') AND nascita >= 2009;`,
    hints: ["Le condizioni sono due: la città, che può essere una o l'altra, e l'anno. Quale delle due va tra parentesi?",
      "Tra parentesi le due città unite da OR, poi AND e la condizione sull'anno di nascita: senza parentesi AND verrebbe prima di OR."]
  },
  en: {
    title: "And, or, not: AND, OR, NOT",
    theory: [
`<p>Several conditions are joined as in Python: with <code>AND</code> both must be true, with <code>OR</code> one is enough, <code>NOT</code> turns round the one after it.</p>`,
{ code: `SELECT name, city, coins FROM players WHERE city = 'Rome' AND coins > 100;` },
`<p>Here the players from Rome who also have more than 100 coins come out. With <code>OR</code> all the ones from Rome would come out, plus all the ones with more than 100 coins.</p>
<p>Mind the order: <code>AND</code> is done before <code>OR</code>, as multiplication comes before addition in maths. When a condition with <code>OR</code> has to be taken as a whole, it goes <b>between brackets</b>.</p>
<p><code>NOT</code> is written in front of a condition and turns it round: what doesn't meet it passes. In front of a condition in brackets, it turns round everything inside.</p>`,
{ code: `SELECT name, city, coins FROM players WHERE NOT (city = 'Rome' OR coins < 50);` },
`<p>Here the players come out who aren't from Rome and have at least 50 coins.</p>`],
    task: `Show name, city and year of birth of the players from Turin or from Naples born in 2009 or later.`,
    starter: ``,
    solution: `SELECT name, city, born FROM players WHERE (city = 'Turin' OR city = 'Naples') AND born >= 2009;`,
    hints: ["There are two conditions: the city, which can be one or the other, and the year. Which of the two goes between brackets?",
      "In brackets the two cities joined by OR, then AND and the condition on the year of birth: without brackets AND would come before OR."]
  }
},
{
  id: "s_prev1", kind: "quiz", db: "sala", teaches: [],
  it: {
    title: "Prevedi: quali righe passano?",
    theory: [
`<p>Per prevedere il risultato di un <code>WHERE</code>, prendi la tabella e controlla la condizione riga per riga: escono solo le righe dove è vera, nell'ordine in cui sono nella tabella.</p>
<p>Le domande di questo livello usano la tabella <code>giochi</code>: aprila nel riquadro <b>Database</b> e tienila sotto gli occhi.</p>`],
    task: `Leggi ogni domanda e scegli il risultato. Dopo la risposta giusta potrai eseguirla per vederlo.`,
    quiz: [
      { code: `SELECT titolo FROM giochi WHERE gettoni = 1;`, table: true, q: "Che cosa esce?",
        options: ["titolo\nIndovina il numero\nLabirinto\nMemory\nForza 4", "titolo\nIndovina il numero\nLabirinto\nMemory",
          "titolo\nSnake\n2048\nBreakout\nCampo minato", "gettoni\n1\n1\n1\n1"], correct: 0,
        explain: "Costano un gettone quattro giochi: Indovina il numero, Labirinto, Memory e Forza 4. Esce solo la colonna titolo." },
      { code: `SELECT titolo, gettoni FROM giochi WHERE difficolta = 2 AND gettoni > 1;`, table: true, q: "Che cosa esce?",
        options: ["titolo   | gettoni\nSnake    | 2\n2048     | 2\nBreakout | 2", "titolo   | gettoni\nSnake    | 2\nForza 4  | 1\n2048     | 2\nBreakout | 2",
          "titolo   | gettoni\nSnake    | 2\n2048     | 2\nBreakout | 2\nTetris   | 3", "titolo  | gettoni\nForza 4 | 1"], correct: 0,
        explain: "Di difficoltà 2 sono Snake, Forza 4, 2048 e Breakout; con AND deve valere anche gettoni > 1, e Forza 4 ne costa uno solo." },
      { code: `SELECT titolo FROM giochi WHERE tipo = 'azione' OR difficolta = 3;`, q: "Quante righe escono?",
        options: ["5", "6", "1", "4"], correct: 0,
        explain: "Sono d'azione Labirinto, Snake, Breakout e Tetris; di difficoltà 3 Campo minato e Tetris. Con OR basta una condizione, e Tetris esce una volta sola: 5 righe." },
      { code: `SELECT titolo FROM giochi WHERE NOT tipo = 'azione' AND gettoni = 2;`, table: true, q: "Che cosa esce?",
        options: ["titolo\n2048\nCampo minato", "titolo\nSnake\nBreakout", "titolo\nSnake\n2048\nBreakout\nCampo minato", "nessuna riga"], correct: 0,
        explain: "NOT rovescia solo la condizione che lo segue, tipo = 'azione': restano i giochi che non sono d'azione e costano 2 gettoni, 2048 e Campo minato." }]
  },
  en: {
    title: "Predict: which rows get through?",
    theory: [
`<p>To predict the result of a <code>WHERE</code>, take the table and check the condition row by row: only the rows where it's true come out, in the order they are in the table.</p>
<p>The questions of this level use the <code>games</code> table: open it in the <b>Database</b> box and keep it in sight.</p>`],
    task: `Read each question and choose the result. After the right answer you can run it to see.`,
    quiz: [
      { code: `SELECT title FROM games WHERE tokens = 1;`, table: true, q: "What comes out?",
        options: ["title\nGuess the number\nMaze\nMemory\nConnect Four", "title\nGuess the number\nMaze\nMemory",
          "title\nSnake\n2048\nBreakout\nMinesweeper", "tokens\n1\n1\n1\n1"], correct: 0,
        explain: "Four games cost one token: Guess the number, Maze, Memory and Connect Four. Only the title column comes out." },
      { code: `SELECT title, tokens FROM games WHERE difficulty = 2 AND tokens > 1;`, table: true, q: "What comes out?",
        options: ["title    | tokens\nSnake    | 2\n2048     | 2\nBreakout | 2", "title        | tokens\nSnake        | 2\nConnect Four | 1\n2048         | 2\nBreakout     | 2",
          "title    | tokens\nSnake    | 2\n2048     | 2\nBreakout | 2\nTetris   | 3", "title        | tokens\nConnect Four | 1"], correct: 0,
        explain: "Difficulty 2 are Snake, Connect Four, 2048 and Breakout; with AND, tokens > 1 must hold too, and Connect Four costs only one." },
      { code: `SELECT title FROM games WHERE kind = 'action' OR difficulty = 3;`, q: "How many rows come out?",
        options: ["5", "6", "1", "4"], correct: 0,
        explain: "Maze, Snake, Breakout and Tetris are action games; Minesweeper and Tetris are difficulty 3. With OR one condition is enough, and Tetris comes out only once: 5 rows." },
      { code: `SELECT title FROM games WHERE NOT kind = 'action' AND tokens = 2;`, table: true, q: "What comes out?",
        options: ["title\n2048\nMinesweeper", "title\nSnake\nBreakout", "title\nSnake\n2048\nBreakout\nMinesweeper", "no rows"], correct: 0,
        explain: "NOT turns round only the condition after it, kind = 'action': the games left are the ones that aren't action games and cost 2 tokens, 2048 and Minesweeper." }]
  }
},
{
  id: "s_inbet", db: "sala", teaches: ["IN", "BETWEEN"], cmp: { names: true },
  must: [{ re: /\bBETWEEN\b/i, it: "La consegna chiede di usare BETWEEN per l'intervallo di giorni.", en: "The task asks you to use BETWEEN for the range of days." }],
  it: {
    title: "Una lista o un intervallo: IN e BETWEEN",
    theory: [
`<p>Due modi brevi per scrivere condizioni lunghe. <code>IN</code> seguito da una lista tra parentesi vuol dire «uguale a uno di questi»: al posto di tante condizioni unite da <code>OR</code> ne basta una.</p>`,
{ code: `SELECT nome, citta FROM giocatori WHERE citta IN ('Roma', 'Bologna');` },
`<p><code>BETWEEN</code> <i>a</i> <code>AND</code> <i>b</i> vuol dire «da <i>a</i> a <i>b</i>», con <i>a</i> e <i>b</i> compresi. Vale per i numeri (<code>monete BETWEEN 50 AND 100</code>) e anche per le date scritte anno-mese-giorno.</p>
<p>Con <code>NOT</code> davanti si rovesciano tutti e due: <code>citta NOT IN ('Roma', 'Bologna')</code> tiene le altre città, <code>monete NOT BETWEEN 50 AND 100</code> chi ne ha meno di 50 o più di 100.</p>`],
    task: `Mostra id, giocatore, punti e giorno delle partite giocate dal 1° al 10 marzo 2026, estremi compresi. Usa <code>BETWEEN</code>.`,
    starter: ``,
    solution: `SELECT id, giocatore, punti, giorno FROM partite WHERE giorno BETWEEN '2026-03-01' AND '2026-03-10';`,
    hints: ["Che tipo di valori sono le date, e come si scrive un intervallo con gli estremi compresi?",
      "WHERE sulla colonna del giorno, BETWEEN, la prima data tra apici, AND, l'ultima data tra apici."]
  },
  en: {
    title: "A list or a range: IN and BETWEEN",
    theory: [
`<p>Two short ways to write long conditions. <code>IN</code> followed by a list in brackets means "equal to one of these": instead of many conditions joined by <code>OR</code>, one is enough.</p>`,
{ code: `SELECT name, city FROM players WHERE city IN ('Rome', 'Bologna');` },
`<p><code>BETWEEN</code> <i>a</i> <code>AND</code> <i>b</i> means "from <i>a</i> to <i>b</i>", with <i>a</i> and <i>b</i> included. It works for numbers (<code>coins BETWEEN 50 AND 100</code>) and also for dates written year-month-day.</p>
<p>With <code>NOT</code> in front both turn round: <code>city NOT IN ('Rome', 'Bologna')</code> keeps the other cities, <code>coins NOT BETWEEN 50 AND 100</code> whoever has less than 50 or more than 100.</p>`],
    task: `Show id, player, score and day of the matches played from 1 to 10 March 2026, both ends included. Use <code>BETWEEN</code>.`,
    starter: ``,
    solution: `SELECT id, player, score, day FROM matches WHERE day BETWEEN '2026-03-01' AND '2026-03-10';`,
    hints: ["What kind of values are the dates, and how do you write a range with both ends included?",
      "WHERE on the day column, BETWEEN, the first date between quotes, AND, the last date between quotes."]
  }
},
{
  id: "s_like", db: "sala", teaches: ["LIKE"], cmp: { names: true },
  must: [{ re: /\bLIKE\b/i, it: "La consegna chiede di cercare con LIKE.", en: "The task asks you to search with LIKE." }],
  it: {
    title: "Cercare nel testo: LIKE",
    theory: [
`<p>Con <code>=</code> un testo deve essere identico. Con <code>LIKE</code> si cerca uno <b>schema</b>, con due simboli speciali: <code>%</code> sta per «qualsiasi cosa», anche niente, e <code>_</code> per «un carattere qualsiasi», uno solo.</p>`,
{ code: `SELECT nome FROM giocatori WHERE nome LIKE 'M%';` },
`<p><code>'M%'</code> vuol dire: comincia con M, poi qualsiasi cosa. Allo stesso modo <code>'%ar%'</code> trova i testi che contengono «ar» in qualunque punto, e <code>'_a%'</code> quelli con la a come seconda lettera. In SQLite <code>LIKE</code> non bada alle maiuscole: <code>'m%'</code> trova anche Marta. E <code>NOT LIKE</code> tiene i testi che lo schema non lo rispettano.</p>`],
    task: `Mostra il nome e la città dei giocatori il cui nome <b>finisce</b> con la lettera a.`,
    starter: ``,
    solution: `SELECT nome, citta FROM giocatori WHERE nome LIKE '%a';`,
    hints: ["Il nome può cominciare in qualsiasi modo: quale simbolo sta per «qualsiasi cosa», e va prima o dopo la a?",
      "WHERE nome LIKE, poi tra apici il simbolo della percentuale seguito dalla lettera a."]
  },
  en: {
    title: "Searching text: LIKE",
    theory: [
`<p>With <code>=</code> a text must be identical. With <code>LIKE</code> you search for a <b>pattern</b>, with two special symbols: <code>%</code> stands for "anything", even nothing, and <code>_</code> for "any one character", a single one.</p>`,
{ code: `SELECT name FROM players WHERE name LIKE 'M%';` },
`<p><code>'M%'</code> means: starts with M, then anything. In the same way <code>'%ar%'</code> finds the texts that contain "ar" anywhere, and <code>'_a%'</code> those with a as their second letter. In SQLite <code>LIKE</code> doesn't mind capitals: <code>'m%'</code> finds Marta too. And <code>NOT LIKE</code> keeps the texts that don't fit the pattern.</p>`],
    task: `Show the name and the city of the players whose name <b>ends</b> with the letter a.`,
    starter: ``,
    solution: `SELECT name, city FROM players WHERE name LIKE '%a';`,
    hints: ["The name can start any way: which symbol stands for \"anything\", and does it go before or after the a?",
      "WHERE name LIKE, then between quotes the percent symbol followed by the letter a."]
  }
},
{
  id: "s_null", db: "sala", teaches: ["IS", "NULL"], cmp: { names: true },
  it: {
    title: "I valori vuoti: NULL",
    theory: [
`<p>Due giocatori non hanno detto la loro città: nel riquadro <b>Database</b> la loro casella dice <code>NULL</code>. <code>NULL</code> vuol dire «nessun valore»: non è zero e non è un testo vuoto. Come <code>None</code> in Python.</p>
<p>Con <code>NULL</code> i confronti normali non funzionano: <code>citta = NULL</code> non è mai vero, nemmeno per chi la città non ce l'ha. Per i valori vuoti c'è <code>IS NULL</code>, e per quelli pieni <code>IS NOT NULL</code>.</p>`,
{ code: `SELECT nome FROM giocatori WHERE citta IS NULL;` },
`<p>C'è una sorpresa: anche <code>citta &lt;&gt; 'Roma'</code> non è vero per chi non ha la città. Una casella vuota non è diversa da Roma: per SQLite non si sa, e la riga non passa.</p>`],
    task: `Mostra il nome e la città dei giocatori che <b>non</b> sono di Roma, compresi quelli senza città.`,
    starter: ``,
    solution: `SELECT nome, citta FROM giocatori WHERE citta <> 'Roma' OR citta IS NULL;`,
    hints: ["Quanti giocatori escono con la sola condizione «città diversa da Roma»? Chi manca, e perché?",
      "Unisci con OR due condizioni: la città diversa da 'Roma', oppure la città IS NULL."]
  },
  en: {
    title: "Empty values: NULL",
    theory: [
`<p>Two players didn't give their city: in the <b>Database</b> box their cell says <code>NULL</code>. <code>NULL</code> means "no value": it isn't zero and it isn't an empty text. Like <code>None</code> in Python.</p>
<p>With <code>NULL</code> the usual comparisons don't work: <code>city = NULL</code> is never true, not even for those who have no city. For empty values there's <code>IS NULL</code>, and for full ones <code>IS NOT NULL</code>.</p>`,
{ code: `SELECT name FROM players WHERE city IS NULL;` },
`<p>There's a surprise: <code>city &lt;&gt; 'Rome'</code> isn't true either for those without a city. An empty cell isn't different from Rome: for SQLite it's unknown, and the row doesn't get through.</p>`],
    task: `Show the name and the city of the players who are <b>not</b> from Rome, including those without a city.`,
    starter: ``,
    solution: `SELECT name, city FROM players WHERE city <> 'Rome' OR city IS NULL;`,
    hints: ["How many players come out with just the condition \"city different from Rome\"? Who's missing, and why?",
      "Join two conditions with OR: the city different from 'Rome', or the city IS NULL."]
  }
},
{
  id: "s_rip1", kind: "quiz", db: "sala", review: true, teaches: [],
  it: {
    title: "Ripasso: i filtri",
    theory: [
`<p>Un ripasso di questa cartella, con qualcosa della prima: <code>WHERE</code> e i confronti, il testo tra apici, <code>AND</code>, <code>OR</code> e le parentesi, <code>IN</code>, <code>BETWEEN</code>, <code>LIKE</code> e <code>NULL</code>.</p>`],
    task: `Rispondi alle domande: qualcuna chiede di toccare la riga che non va.`,
    quiz: [
      { spot: true, code: `SELECT nome
FROM giocatori
WHERE citta = Roma;`, q: "SQLite dice no such column: Roma. Tocca la riga da correggere.",
        correct: 2, explain: "Roma senza apici è il nome di una colonna, che non c'è: un testo va tra apici, 'Roma'." },
      { q: "Quale condizione trova i giocatori senza città?",
        options: ["citta IS NULL", "citta = NULL", "citta = ''", "citta = 0"], correct: 0,
        explain: "NULL non si confronta con =: per i valori vuoti c'è IS NULL." },
      { code: `SELECT titolo FROM giochi WHERE titolo LIKE '%o%' AND gettoni = 2;`, table: true, q: "Che cosa esce?",
        options: ["titolo\nBreakout\nCampo minato", "titolo\nBreakout", "titolo\nSnake\n2048\nBreakout\nCampo minato", "titolo\nCampo minato"], correct: 0,
        explain: "Costano 2 gettoni Snake, 2048, Breakout e Campo minato; di questi solo Breakout e Campo minato hanno una o nel titolo." },
      { q: "Quali monete trova monete BETWEEN 50 AND 100?",
        options: ["da 50 a 100, compresi 50 e 100", "da 51 a 99", "da 50 a 99", "solo 50 e 100"], correct: 0,
        explain: "BETWEEN comprende i due estremi: è come monete >= 50 AND monete <= 100." }]
  },
  en: {
    title: "Review: filters",
    theory: [
`<p>A review of this folder, with something from the first: <code>WHERE</code> and the comparisons, text between quotes, <code>AND</code>, <code>OR</code> and brackets, <code>IN</code>, <code>BETWEEN</code>, <code>LIKE</code> and <code>NULL</code>.</p>`],
    task: `Answer the questions: some ask you to tap the line that's wrong.`,
    quiz: [
      { spot: true, code: `SELECT name
FROM players
WHERE city = Rome;`, q: "SQLite says no such column: Rome. Tap the line to fix.",
        correct: 2, explain: "Rome without quotes is the name of a column, which doesn't exist: a text goes between quotes, 'Rome'." },
      { q: "Which condition finds the players without a city?",
        options: ["city IS NULL", "city = NULL", "city = ''", "city = 0"], correct: 0,
        explain: "NULL isn't compared with =: for empty values there's IS NULL." },
      { code: `SELECT title FROM games WHERE title LIKE '%e%' AND tokens = 2;`, table: true, q: "What comes out?",
        options: ["title\nSnake\nBreakout\nMinesweeper", "title\nBreakout", "title\nSnake\n2048\nBreakout\nMinesweeper", "title\nMinesweeper"], correct: 0,
        explain: "Snake, 2048, Breakout and Minesweeper cost 2 tokens; of these, all but 2048 have an e in the title." },
      { q: "Which coins does coins BETWEEN 50 AND 100 find?",
        options: ["from 50 to 100, 50 and 100 included", "from 51 to 99", "from 50 to 99", "only 50 and 100"], correct: 0,
        explain: "BETWEEN includes both ends: it's like coins >= 50 AND coins <= 100." }]
  }
},
{
  id: "s_build1", db: "sala", build: true, part: 2, teaches: [], cmp: { names: true },
  it: {
    title: "Costruisci: i giocatori che cerchi",
    theory: [
`<p>La sala prepara le serate speciali, e il proprietario ti chiede tre liste. Ognuna è una domanda con il suo <code>WHERE</code>: a volte basta una condizione, a volte ne servono due.</p>`,
{ code: `SELECT nome, monete FROM giocatori WHERE citta = 'Bologna' AND monete >= 100;` },
`<p>Ricorda: i testi tra apici, i numeri senza, e <code>IS NULL</code> per le caselle vuote.</p>`],
    task: `Scrivi tre domande, in quest'ordine.<br>1. Per la serata dei più giovani: nome e anno di nascita dei giocatori nati dal 2010 in poi.<br>2. Per la gara di Tetris (il gioco 9): id, giocatore e punti delle partite di Tetris con almeno 30000 punti.<br>3. Per la tessera regalo: nome, città e monete dei giocatori senza città o con meno di 50 monete.`,
    starter: ``,
    solution: `SELECT nome, nascita FROM giocatori WHERE nascita >= 2010;
SELECT id, giocatore, punti FROM partite WHERE gioco = 9 AND punti >= 30000;
SELECT nome, citta, monete FROM giocatori WHERE citta IS NULL OR monete < 50;`,
    hints: ["Una domanda per lista: quale tabella usa ognuna, e quali condizioni? Nella seconda e nella terza le condizioni sono due: vanno unite da AND o da OR?",
      "1: una condizione sull'anno di nascita. 2: il gioco uguale a 9 AND i punti almeno 30000. 3: la città IS NULL OR le monete meno di 50."]
  },
  en: {
    title: "Build: the players you're looking for",
    theory: [
`<p>The arcade is planning special evenings, and the owner asks you for three lists. Each one is a question with its own <code>WHERE</code>: sometimes one condition is enough, sometimes two are needed.</p>`,
{ code: `SELECT name, coins FROM players WHERE city = 'Bologna' AND coins >= 100;` },
`<p>Remember: texts between quotes, numbers without, and <code>IS NULL</code> for empty cells.</p>`],
    task: `Write three questions, in this order.<br>1. For the youngest players' evening: name and year of birth of the players born in 2010 or later.<br>2. For the Tetris contest (game 9): id, player and score of the Tetris matches with at least 30000 points.<br>3. For the gift card: name, city and coins of the players without a city or with fewer than 50 coins.`,
    starter: ``,
    solution: `SELECT name, born FROM players WHERE born >= 2010;
SELECT id, player, score FROM matches WHERE game = 9 AND score >= 30000;
SELECT name, city, coins FROM players WHERE city IS NULL OR coins < 50;`,
    hints: ["One question per list: which table does each use, and which conditions? In the second and third there are two conditions: joined by AND or by OR?",
      "1: one condition on the year of birth. 2: the game equal to 9 AND the score at least 30000. 3: the city IS NULL OR the coins fewer than 50."]
  }
},
{
  id: "s_boss1", db: "caso", boss: true, teaches: [], cmp: { names: true },
  it: {
    title: "Indagine: chi c'era?",
    theory: [
`<p>Il punteggio impossibile è delle 22:41, a nome di Zeno. Ma Zeno era davvero nella sala a quell'ora? All'ingresso c'è un lettore di tessere: la tabella <code>ingressi</code> segna per ognuno l'ora in cui è entrato e quella in cui è uscito.</p>
<p>Gli orari sono testi come <code>'21:05'</code>, sempre con due cifre: per questo si confrontano bene, come le date. Il custode ha provato a trovare chi era dentro alle 22:41, ma la sua domanda fa uscire quasi tutti.</p>`],
    task: `Correggi la domanda del custode: deve mostrare giocatore, entrata e uscita di chi era nella sala alle 22:41, cioè entrato alle 22:41 o prima <b>e</b> uscito alle 22:41 o dopo. Poi guarda il risultato: Zeno c'è?`,
    starter: `-- la domanda del custode: escono quasi tutti!
SELECT giocatore, entrata, uscita FROM ingressi
WHERE entrata <= '22:41' OR uscita >= '22:41';`,
    solution: `SELECT giocatore, entrata, uscita FROM ingressi
WHERE entrata <= '22:41' AND uscita >= '22:41';`,
    hints: ["Per essere dentro alle 22:41 servono due cose insieme. La parola che unisce le condizioni del custode le chiede tutte e due?",
      "Con OR basta una delle due condizioni, e passano quasi tutti: le due condizioni vanno unite con AND."]
  },
  en: {
    title: "Case: who was there?",
    theory: [
`<p>The impossible score is from 22:41, in Zeno's name. But was Zeno really in the arcade at that time? At the door there's a card reader: the <code>entries</code> table records for each player the time they came in and the time they went out.</p>
<p>The times are texts like <code>'21:05'</code>, always with two digits: that's why they compare well, like the dates. The caretaker tried to find who was inside at 22:41, but his question lets nearly everybody out.</p>`],
    task: `Fix the caretaker's question: it must show player, came_in and went_out of those who were in the arcade at 22:41, that is who came in at 22:41 or earlier <b>and</b> went out at 22:41 or later. Then look at the result: is Zeno there?`,
    starter: `-- the caretaker's question: nearly everybody comes out!
SELECT player, came_in, went_out FROM entries
WHERE came_in <= '22:41' OR went_out >= '22:41';`,
    solution: `SELECT player, came_in, went_out FROM entries
WHERE came_in <= '22:41' AND went_out >= '22:41';`,
    hints: ["To be inside at 22:41 two things are needed together. Does the word joining the caretaker's conditions ask for both?",
      "With OR one of the two conditions is enough, and nearly everybody gets through: the two conditions must be joined with AND."]
  }
}
];
