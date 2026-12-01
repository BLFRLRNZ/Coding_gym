
/* ---------- Snake: the build levels of the "Snake" project ----------
   Eleven parts, one per slot of the path (see PART_SLOTS): a cover in 00; in the terminal, the head in two
   variables (01), the rules with if (02), the body as a list of positions in a game loop (03) and the functions (04);
   then the window, with the clock and the arrows (04); the random apple and the records for every speed (05); the
   Snake and Apple classes and the full game (06); ready to run on your own computer (07). Each part starts from the
   learner's code of the part before. */

/* The cover: frame, title, the field with the snake and the apple, the commands, a number worked out by Python */
function snakeCoverWhy(o, c, lang) {
  const it = lang === "it", r = o.split("\n").filter((l) => l.trim());
  const frame = (s) => s.trim().length >= 3 && /^[^A-Za-z0-9À-ÿ\s]+$/.test(s.trim());
  const firstCode = (c.trim().split("\n")[0] || "").trim();
  if (r.length < 6) return it ? "La copertina deve avere almeno 6 righe." : "The cover needs at least 6 lines.";
  if (!frame(r[0]) || !frame(r[r.length - 1])) return it ? "La prima e l'ultima riga devono essere fatte solo di simboli, almeno 3." : "The first and last lines must be made only of symbols, at least 3.";
  const mid = r.slice(1, -1), inside = (l) => l.trim().slice(1, -1);
  if (!mid.some((l) => /s\s*n\s*a\s*k\s*e/i.test(l))) return it ? "In mezzo ci vuole il titolo del gioco: SNAKE." : "The game's title has to be in the middle: SNAKE.";
  const field = mid.filter((l) => l.trim().length >= 3 && /^#.*#$/.test(l.trim()));
  if (field.length < 3) return it ? "Il campo deve avere almeno 3 righe che cominciano e finiscono con #." : "The field needs at least 3 lines that start and end with #.";
  if (!field.some((l) => /o/i.test(inside(l)))) return it ? "Dentro il campo disegna il serpente, con le lettere o (e la testa O)." : "Draw the snake inside the field, with the letters o (and the head O).";
  if (!field.some((l) => inside(l).includes("@"))) return it ? "Dentro il campo manca la mela: @." : "The apple is missing inside the field: @.";
  if (!mid.some((l) => /\bw\b[\s,]*\ba\b[\s,]*\bs\b[\s,]*\bd\b/i.test(l) || /\bwasd\b/i.test(l))) return it ? "Scrivi i comandi del gioco: w a s d." : "Write the game's commands: w a s d.";
  if (!/print\s*\(\s*[\d.]+\s*(\*\*|\/\/|[-+*/%])\s*[\d.]+/.test(c)) return it ? "Manca un numero calcolato da Python, come print(5 + 5)." : "A number worked out by Python is missing, like print(5 + 5).";
  if (!/^#/.test(firstCode)) return it ? "Il programma deve cominciare con un commento con il nome del gioco e il tuo." : "The program must start with a comment with the game's name and yours.";
  return null;
}

/* The terminal parts: what the program prints, from the answers given (as for "Indovina il numero", see runGame) */
const SNK = {
  it: {
    start: (x, y, mx, my) => `La testa è in (${x}, ${y}), la mela in (${mx}, ${my}).`, now: (x, y) => `Ora la testa è in (${x}, ${y}).`,
    far: (d) => `Passi per arrivare alla mela: ${d}`, unknown: "Direzione sconosciuta: la testa resta ferma.",
    wall: "Bum! Hai sbattuto contro il bordo.", gotApple: "Gnam! Hai preso la mela.", score: (n) => `Mele: ${n}`, bye: "Ciao!",
    use: "Usa w, a, s o d.", tail: "Ahi! Ti sei morso la coda.", yum: "Gnam!", won: "Hai mangiato tutte le mele: hai vinto!",
    end: (n, l) => `Partita finita: ${n} mele, lunghezza ${l}.`
  },
  en: {
    start: (x, y, mx, my) => `The head is at (${x}, ${y}), the apple at (${mx}, ${my}).`, now: (x, y) => `Now the head is at (${x}, ${y}).`,
    far: (d) => `Steps to reach the apple: ${d}`, unknown: "Unknown direction: the head stays put.",
    wall: "Bang! You hit the edge.", gotApple: "Yum! You got the apple.", score: (n) => `Apples: ${n}`, bye: "Bye!",
    use: "Use w, a, s or d.", tail: "Ouch! You bit your tail.", yum: "Yum!", won: "You ate all the apples: you win!",
    end: (n, l) => `Game over: ${n} apples, length ${l}.`
  }
};
const SNK_DIRS = { w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
const snkDir = (m) => (Object.prototype.hasOwnProperty.call(SNK_DIRS, m) ? SNK_DIRS[m] : null);
/* end: "done", "more" (it would ask for more), "extra" (the answers were more than the questions), "crash" (int() of
   something that isn't a number) */
function snakeRun(lang, part, ins) {
  const T = SNK[lang], lines = [], res = (end) => ({ lines, end });
  const pmod = (a, n) => ((a % n) + n) % n;
  if (part === 1) {
    if (ins.length < 2) return res("more");
    if (!isIntText(ins[0]) || !isIntText(ins[1])) return res("crash");
    const x = pmod(2 + toInt(ins[0]), 10), y = pmod(3 + toInt(ins[1]), 6);
    lines.push(T.start(2, 3, 7, 1), T.now(x, y), T.far(Math.abs(7 - x) + Math.abs(1 - y)));
    return res(ins.length === 2 ? "done" : "extra");
  }
  if (part === 2) {
    if (ins.length < 2) return res("more");
    if (!isIntText(ins[1])) return res("crash");
    let x = 2, y = 3;
    const d = snkDir(ins[0]), n = toInt(ins[1]);
    lines.push(T.start(2, 3, 7, 3));
    if (d) { x += d[0] * n; y += d[1] * n; } else lines.push(T.unknown);
    if (x < 0 || x >= 10 || y < 0 || y >= 6) lines.push(T.wall);
    else if (x === 7 && y === 3) lines.push(T.gotApple);
    else lines.push(T.now(x, y));
    return res(ins.length === 2 ? "done" : "extra");
  }
  /* parts 3 and 4: the game in turns; from part 4 the moves can be in capitals and have spaces around */
  const W = 10, H = 6, apples = [[6, 2], [6, 4], [1, 4]], same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const body = [[1, 2], [2, 2], [3, 2]], has = (c) => body.some((b) => same(b, c));
  let eaten = 0, apple = apples[0], i = 0;
  for (;;) {
    for (let y = 0; y < H; y++) {
      let row = "";
      for (let x = 0; x < W; x++) row += same([x, y], body[body.length - 1]) ? "O " : has([x, y]) ? "o " : same([x, y], apple) ? "@ " : ". ";
      lines.push(row.trimEnd());
    }
    lines.push(T.score(eaten));
    if (i >= ins.length) return res("more");
    const mv = part >= 4 ? ins[i++].trim().toLowerCase() : ins[i++];
    if (mv === "q") { lines.push(T.bye); break; }
    const d = snkDir(mv), head = body[body.length - 1];
    if (!d) { lines.push(T.use); continue; }
    const nw = [head[0] + d[0], head[1] + d[1]];
    if (nw[0] < 0 || nw[0] >= W || nw[1] < 0 || nw[1] >= H) { lines.push(T.wall); break; }
    if (has(nw)) { lines.push(T.tail); break; }
    body.push(nw);
    if (same(nw, apple)) {
      eaten++;
      lines.push(T.yum);
      if (eaten === apples.length) { lines.push(T.won); break; }
      apple = apples[eaten];
    } else body.shift();
  }
  lines.push(T.end(eaten, body.length));
  return res(i === ins.length ? "done" : "extra");
}
const snakeExpect = (lang, part, ins) => { const r = snakeRun(lang, part, ins || []); return r.end === "done" ? r.lines.join("\n") : null; };
const snakeCheck = (lang, part, needs) => (o, c, x) => needs.every((re) => re.test(c)) && o === snakeExpect(lang, part, x.inputs);
/* Hidden tests: whole games with other answers */
const snakeTests = (lang, part, games) => (c) => games.map((ins) => {
  const want = snakeExpect(lang, part, ins), end = want.split("\n").pop();
  return tcase(c, (o) => o === want,
    lang === "it" ? `con le risposte ${ins.join(", ")} doveva finire con ${end}` : `with the answers ${ins.join(", ")} it had to end with ${end}`, { inputs: ins });
});

/* The window parts. Loaded dice for the hidden tests: random.randint gives these numbers in turn (then 0), and
   random.choice the first or the last thing it's offered */
const SNK_RIG = (nums, choice) => "import random\n_rig = iter(" + JSON.stringify(nums) + " + [0] * 1000)\nrandom.randint = lambda a, b: next(_rig)\n" +
  (choice ? "random.choice = lambda seq: seq[" + (choice === "last" ? "-1" : "0") + "]\n" : "");
/* What the window parts need besides import, draw() and pgzrun.go() (see pgzWhy) */
const SNK_KEYS = [/^def\s+on_key_down\s*\(/m, "Le frecce vanno in def on_key_down(key):, che Pygame Zero chiama a ogni tasto premuto.", "The arrows go in def on_key_down(key):, which Pygame Zero calls at every key pressed."];
const SNK_ARROWS = [/\bkeys\.(UP|DOWN|LEFT|RIGHT)\b/, "In on_key_down confronta key con keys.UP, keys.DOWN, keys.LEFT e keys.RIGHT.", "In on_key_down compare key with keys.UP, keys.DOWN, keys.LEFT and keys.RIGHT."];
const SNK_CLOCK = [/\bclock\.schedule_interval\s*\(\s*\w+\s*,/, "Il serpente avanza da solo: consegna la funzione del passo a clock.schedule_interval, senza parentesi.", "The snake moves by itself: hand the step function to clock.schedule_interval, without brackets."];
const SNK_NOINPUT = [/^(?![\s\S]*\binput\s*\()/, "Nella finestra non si usa più input: le mosse arrivano dalle frecce, in on_key_down.", "In the window there's no more input: the moves come from the arrows, in on_key_down."];
const SNK_RANDOM = [/\brandom\.randint\s*\(/, "La mela va messa a caso con random.randint, prima la x e poi la y.", "The apple goes in a random place with random.randint, first x and then y."];
const SNK_DICT = [/\{\s*["'][^"']+["']\s*:/, "Le velocità e i record stanno in due dizionari, con i nomi delle velocità come chiavi.", "The speeds and the records go in two dictionaries, with the speeds' names as keys."];
const SNK_UNSCHEDULE = [/\bclock\.unschedule\s*\(/, "A fine partita ferma il passo con clock.unschedule, se no il serpente continua.", "At the end of a game stop the step with clock.unschedule, or the snake goes on."];
const snkNeed = (re, msg) => [re, msg, msg];
const SNK_CLASS = {
  it: [snkNeed(/\bclass\s+Serpente\b/, "Il serpente diventa una classe: class Serpente:, con __init__ e i suoi metodi."),
    snkNeed(/\bdef\s+testa\s*\(\s*self/, "Manca il metodo testa(self), che restituisce l'ultima posizione del corpo."),
    snkNeed(/\bdef\s+prossima\s*\(\s*self/, "Manca il metodo prossima(self), che restituisce la cella dove andrà la testa."),
    snkNeed(/\bdef\s+gira\s*\(\s*self/, "Manca il metodo gira(self, dx, dy), che cambia direzione ma non all'indietro."),
    snkNeed(/\bdef\s+avanza\s*\(\s*self/, "Manca il metodo avanza(self, cresce), che sposta il serpente di un quadretto.")],
  en: [snkNeed(/\bclass\s+Snake\b/, "The snake becomes a class: class Snake:, with __init__ and its methods."),
    snkNeed(/\bdef\s+head\s*\(\s*self/, "The method head(self) is missing: it gives back the last position of the body."),
    snkNeed(/\bdef\s+next_cell\s*\(\s*self/, "The method next_cell(self) is missing: it gives back the cell the head will go to."),
    snkNeed(/\bdef\s+turn\s*\(\s*self/, "The method turn(self, dx, dy) is missing: it changes direction, but not backwards."),
    snkNeed(/\bdef\s+advance\s*\(\s*self/, "The method advance(self, grows) is missing: it moves the snake one square.")]
};
const SNK_APPLES = {
  it: [snkNeed(/\bclass\s+Mela\b/, "Le mele diventano oggetti: class Mela:, con la cella, il colore e i punti."),
    snkNeed(/\brandom\.choice\s*\(/, "Il colore di una mela nuova si sceglie con random.choice, tra ROSSA, ROSSA e DORATA."),
    snkNeed(/\bmax\s*\(/, "Il passo accelera fino a 0.05 secondi: il nuovo intervallo si calcola con max.")],
  en: [snkNeed(/\bclass\s+Apple\b/, "The apples become objects: class Apple:, with the cell, the colour and the points."),
    snkNeed(/\brandom\.choice\s*\(/, "The colour of a new apple is chosen with random.choice, among RED, RED and GOLD."),
    snkNeed(/\bmax\s*\(/, "The step speeds up down to 0.05 seconds: work out the new interval with max.")]
};
const SNK_COMPUTER = {
  it: [snkNeed(/^TITLE\s*=/m, "In cima dai un nome alla finestra con TITLE, come fanno WIDTH e HEIGHT con la misura."),
    snkNeed(/\bkeys\.ESCAPE\b/, "Esc si riconosce con keys.ESCAPE, in on_key_down."),
    snkNeed(/\bexit\s*\(\s*\)/, "Con Esc il gioco si chiude con exit()."),
    snkNeed(/\bkeys\.P\b/, "La pausa va con il tasto P: keys.P, in on_key_down.")],
  en: [snkNeed(/^TITLE\s*=/m, "At the top give the window a name with TITLE, as WIDTH and HEIGHT do with its size."),
    snkNeed(/\bkeys\.ESCAPE\b/, "Esc is recognised with keys.ESCAPE, in on_key_down."),
    snkNeed(/\bexit\s*\(\s*\)/, "With Esc the game closes with exit()."),
    snkNeed(/\bkeys\.P\b/, "The pause goes with the P key: keys.P, in on_key_down.")]
};

/* part 11, with pygame: the keys with their pygame names, the steps in milliseconds */
const SNK_PG = {
  it: [snkNeed(/^(?=[\s\S]*\bpygame\.K_UP\b)(?=[\s\S]*\bpygame\.K_DOWN\b)(?=[\s\S]*\bpygame\.K_LEFT\b)(?=[\s\S]*\bpygame\.K_RIGHT\b)/, "Le frecce in pygame si chiamano pygame.K_UP, pygame.K_DOWN, pygame.K_LEFT e pygame.K_RIGHT."),
    snkNeed(/^(?=[\s\S]*\bpygame\.K_1\b)(?=[\s\S]*\bpygame\.K_2\b)(?=[\s\S]*\bpygame\.K_3\b)(?=[\s\S]*\bpygame\.K_p\b)(?=[\s\S]*\bpygame\.K_SPACE\b)/, "Gli altri tasti in pygame sono pygame.K_1, pygame.K_2, pygame.K_3, pygame.K_p e pygame.K_SPACE."),
    snkNeed(/\bmax\s*\(\s*50\s*,/, "In pygame il tempo si conta in millisecondi: le velocità sono 250, 150 e 80, e dopo una mela il passo scende di 10, fino a 50, con max(50, ...).")],
  en: [snkNeed(/^(?=[\s\S]*\bpygame\.K_UP\b)(?=[\s\S]*\bpygame\.K_DOWN\b)(?=[\s\S]*\bpygame\.K_LEFT\b)(?=[\s\S]*\bpygame\.K_RIGHT\b)/, "In pygame the arrows are called pygame.K_UP, pygame.K_DOWN, pygame.K_LEFT and pygame.K_RIGHT."),
    snkNeed(/^(?=[\s\S]*\bpygame\.K_1\b)(?=[\s\S]*\bpygame\.K_2\b)(?=[\s\S]*\bpygame\.K_3\b)(?=[\s\S]*\bpygame\.K_p\b)(?=[\s\S]*\bpygame\.K_SPACE\b)/, "In pygame the other keys are pygame.K_1, pygame.K_2, pygame.K_3, pygame.K_p and pygame.K_SPACE."),
    snkNeed(/\bmax\s*\(\s*50\s*,/, "In pygame time is counted in milliseconds: the speeds are 250, 150 and 80, and after an apple the step goes down by 10, down to 50, with max(50, ...).")]
};
const snakePg = (lang) => PG_GAME.concat(SNK_PG[lang], SNK_CLASS[lang], SNK_APPLES[lang].slice(0, 2));
/* Hidden tests of the window parts: the game played without a screen, drawn as in the chooser's preview. The field is
   600 × 360, of 30-pixel squares, on "#10261a"; a piece of the snake in the square [x, y] is a 24 × 24 rectangle at
   (x * 30 + 3, y * 30 + 3), striped "#6fd39a" and "#4fb57e", with the head "#b5f27a" on top; an apple is a circle of
   radius 12 at (x * 30 + 15, y * 30 + 15), "#e53935" (or gold, "#ffd54f"). _hd: the head; _cells: how many squares the
   snake covers, head included; _ap: the red apples. */
const SNK_SQ = (x, y) => `(${x * 30 + 3}, ${y * 30 + 3}, 24, 24)`;
const SNK_AP = (x, y) => `(${x * 30 + 15}, ${y * 30 + 15}, 12)`;
const SNK_LOOK = "_hd = lambda: _t.rects('#b5f27a')\n_cells = lambda: len(set(_t.rects('#6fd39a') + _t.rects('#4fb57e') + _hd()))\n_ap = lambda: _t.circles('#e53935')\n";
const snakeWinTests = (lang) => (c) => {
  const it = lang === "it", m = it ? "Mele" : "Apples";
  return [
    gtcase(c, SNK_LOOK + "_t.step()\ng = _t.rects('#6fd39a') + _t.rects('#4fb57e')\nprint(_hd(), " + SNK_SQ(5, 7) + " in g and " + SNK_SQ(6, 7) + " in g, _ap())",
      (o) => o === `[${SNK_SQ(7, 7)}] True [${SNK_AP(12, 7)}]`,
      it ? "all'inizio la testa #b5f27a è in (7, 7), il corpo in (5, 7) e (6, 7) e la mela, un cerchio #e53935 di raggio 12, in (12, 7)" : "at the start the #b5f27a head is at (7, 7), the body at (5, 7) and (6, 7) and the apple, a #e53935 circle of radius 12, at (12, 7)"),
    gtcase(c, SNK_LOOK + "_t.step()\n_t.wait(0.5)\nprint(_hd())", (o) => o === `[${SNK_SQ(9, 7)}]`,
      it ? "in mezzo secondo la testa fa 2 passi verso destra, uno ogni 0.2 secondi" : "in half a second the head takes 2 steps right, one every 0.2 seconds"),
    gtcase(c, SNK_LOOK + "_t.step()\n_t.tap('up')\n_t.wait(0.4)\nprint(_hd())", (o) => o === `[${SNK_SQ(7, 5)}]`,
      it ? "con la freccia su il serpente sale di un quadretto a ogni passo" : "with the up arrow the snake goes up one square at every step"),
    gtcase(c, SNK_LOOK + "_t.step()\n_t.tap('left')\n_t.wait(0.4)\nprint(_hd())", (o) => o === `[${SNK_SQ(9, 7)}]`,
      it ? "la freccia opposta, a sinistra, non cambia direzione" : "the opposite arrow, left, doesn't change the direction"),
    gtcase(c, SNK_LOOK + "_t.step()\n_t.wait(1.1)\nprint(_cells(), _ap(), " + JSON.stringify(m + ": 1") + " in _t.texts())", (o) => o === `4 [${SNK_AP(12, 3)}] True`,
      it ? "mangiata la prima mela il serpente è lungo 4, arriva la mela in (12, 3) e c'è scritto Mele: 1" : "after the first apple the snake is 4 long, the apple at (12, 3) comes and it says Apples: 1"),
    gtcase(c, SNK_LOOK + "_t.step()\n_t.wait(3)\nprint('GAME OVER' in _t.texts(), _hd())", (o) => o === `True [${SNK_SQ(19, 7)}]`,
      it ? "contro il bordo destro compare GAME OVER e il serpente si ferma" : "against the right edge GAME OVER appears and the snake stops"),
    gtcase(c, "_t.step()\n_h = " + SNK_SQ(7, 7) + "\nprint(_t.size, _t.background(), len(_t.rects('#162b20')), _t.rects('#6fd39a'), [_r for _r in _t.rects('#4fb57e') if _r != _h], sorted(_t.circles('#10261a')))",
      (o) => o === `(600, 360) #10261a 120 [${SNK_SQ(6, 7)}] [${SNK_SQ(5, 7)}] [(220, 220, 4), (230, 220, 4)]`,
      it ? "la finestra è 600 × 360 come nell'anteprima: lo sfondo #10261a con 120 quadretti #162b20 a scacchi, il pezzo dietro la testa #6fd39a e quello dopo #4fb57e, e sulla testa due occhi #10261a di raggio 4"
        : "the window is 600 × 360 as in the preview: the background #10261a with 120 #162b20 squares as a chessboard, the piece behind the head #6fd39a and the one after #4fb57e, and on the head two #10261a eyes of radius 4")
  ];
};
const snakeAppleTests = (lang) => (c) => {
  const it = lang === "it";
  return [
    gtcase(SNK_RIG([7, 7, 9, 2]) + c, SNK_LOOK + "_t.step()\nprint(_ap())", (o) => o === `[${SNK_AP(9, 2)}]`,
      it ? "se randint dà prima 7 e 7, una cella del serpente, la mela si sceglie di nuovo: con 9 e 2 va in (9, 2)" : "if randint first gives 7 and 7, a cell of the snake, the apple is chosen again: with 9 and 2 it goes to (9, 2)"),
    gtcase("import random\nrandom.randint = lambda a, b: b\n" + c, SNK_LOOK + "_t.step()\nprint(_ap())", (o) => o === `[${SNK_AP(19, 11)}]`,
      it ? "la mela resta nel campo: se randint dà sempre il massimo, va nell'angolo in basso a destra, (19, 11)" : "the apple stays in the field: if randint always gives the top value, it goes to the bottom right corner, (19, 11)"),
    gtcase(SNK_RIG([10, 7, 3, 3]) + c, SNK_LOOK + "_t.step()\n_t.wait(0.7)\nprint(_ap(), _cells())", (o) => o === `[${SNK_AP(3, 3)}] 4`,
      it ? "mangiata la mela in (10, 7) ne arriva una nuova a caso: con 3 e 3 va in (3, 3)" : "once the apple at (10, 7) is eaten a new one comes at random: with 3 and 3 it goes to (3, 3)")
  ];
};
/* from part 7: the speed menu (1, 2, 3), the points and the records, Space back to the menu */
const snakeMenuTests = (lang, recordVar) => (c) => {
  const it = lang === "it", P = it ? "Punti" : "Points", S = it ? ["lenta", "media", "veloce"] : ["slow", "medium", "fast"];
  const rec = (a, b, d) => JSON.stringify({ [S[0]]: a, [S[1]]: b, [S[2]]: d }).replace(/:/g, ": ").replace(/,/g, ", ").replace(/"/g, "'");
  return [
    gtcase(SNK_RIG([0, 0]) + c, SNK_LOOK + "_t.step()\nt = ' '.join(_t.texts())\nprint(_cells() == 0 and " + JSON.stringify(S) + " == [n for n in " + JSON.stringify(S) + " if n in t], _t.background(), len(_t.rects('#162b20')))",
      (o) => o === "True #10261a 120", it ? "all'inizio c'è il menu, con le tre velocità sul campo a scacchi, e il serpente non c'è ancora" : "at the start there's the menu, with the three speeds on the chessboard field, and the snake isn't there yet"),
    gtcase(SNK_RIG([0, 0]) + c, SNK_LOOK + "_t.step()\n_t.tap('1')\n_t.wait(0.6)\nprint(_hd())", (o) => o === `[${SNK_SQ(9, 7)}]`,
      it ? "con 1, lenta, in 0.6 secondi la testa fa 2 passi (uno ogni 0.25)" : "with 1, slow, in 0.6 seconds the head takes 2 steps (one every 0.25)"),
    gtcase(SNK_RIG([0, 0]) + c, SNK_LOOK + "_t.step()\n_t.tap('2')\n_t.wait(0.6)\nprint(_hd())", (o) => o === `[${SNK_SQ(11, 7)}]`,
      it ? "con 2, media, in 0.6 secondi la testa fa 4 passi (uno ogni 0.15)" : "with 2, medium, in 0.6 seconds the head takes 4 steps (one every 0.15)"),
    gtcase(SNK_RIG([0, 0]) + c, SNK_LOOK + "_t.step()\n_t.tap('3')\n_t.wait(0.5)\nprint(_hd())", (o) => o === `[${SNK_SQ(13, 7)}]`,
      it ? "con 3, veloce, in mezzo secondo la testa fa 6 passi (uno ogni 0.08)" : "with 3, fast, in half a second the head takes 6 steps (one every 0.08)"),
    gtcase(SNK_RIG([9, 7, 0, 0]) + c, "_t.step()\n_t.tap('3')\n_t.wait(0.3)\nprint(" + JSON.stringify(P + ": 1") + " in _t.texts())\n_t.wait(1.5)\nprint('GAME OVER' in _t.texts(), _t.var(" + JSON.stringify(recordVar) + "))\n_t.tap('space')\n_t.tap('3')\n_t.wait(1.5)\nprint(_t.var(" + JSON.stringify(recordVar) + "))",
      (o) => o === "True\nTrue " + rec(0, 0, 1) + "\n" + rec(0, 0, 1),
      it ? `con la mela in (9, 7) a velocità veloce fai 1 punto, poi contro il bordo GAME OVER e il record di veloce diventa 1; una partita da 0 punti non lo abbassa` : `with the apple at (9, 7) at fast speed you score 1 point, then against the edge GAME OVER and the fast record becomes 1; a game with 0 points doesn't lower it`),
    gtcase(SNK_RIG([0, 0]) + c, SNK_LOOK + "_t.step()\n_t.tap('3')\n_t.wait(1.5)\n_t.tap('space')\nt = ' '.join(_t.texts())\n_t.tap('1')\nprint(" + JSON.stringify(S[0]) + " in t, _cells(), " + JSON.stringify(P + ": 0") + " in _t.texts())",
      (o) => o === "True 3 True", it ? "dopo GAME OVER Spazio riporta al menu, e la partita nuova riparte da capo" : "after GAME OVER Space goes back to the menu, and the new game starts from scratch")
  ];
};
/* part 8: the Snake class on its own */
const snakeClassTests = (lang) => (c) => {
  const it = lang === "it", K = it ? "Serpente" : "Snake", B = it ? "corpo" : "body", H = it ? "testa" : "head", N = it ? "prossima" : "next_cell", G = it ? "gira" : "turn", A = it ? "avanza" : "advance";
  return [
    gtcase(c, `s = ${K}([[1, 1], [2, 1]])\ns.${G}(0, -1)\ns.${A}(False)\nprint(s.${B}, s.${H}())`, (o) => o === "[[2, 1], [2, 0]] [2, 0]",
      it ? `${K}([[1, 1], [2, 1]]) girato in su con gira(0, -1) e avanzato senza crescere doveva avere il corpo [[2, 1], [2, 0]] e la testa in [2, 0]` : `${K}([[1, 1], [2, 1]]) turned up with turn(0, -1) and moved on without growing had to have the body [[2, 1], [2, 0]] and the head at [2, 0]`),
    gtcase(c, `s = ${K}([[1, 1], [2, 1]])\ns.${G}(-1, 0)\nprint(s.${N}())`, (o) => o === "[3, 1]",
      it ? "un serpente che va a destra non si gira all'indietro: dopo gira(-1, 0) la prossima cella resta [3, 1]" : "a snake going right doesn't turn back: after turn(-1, 0) the next cell stays [3, 1]"),
    gtcase(c, `s = ${K}([[1, 1], [2, 1]])\ns.${A}(True)\nprint(len(s.${B}), s.${H}())`, (o) => o === "3 [3, 1]",
      it ? "avanza(True) allunga il serpente di uno, con la testa in [3, 1]" : "advance(True) makes the snake one longer, with the head at [3, 1]")
  ];
};
/* part 9: the apples as objects, three on the field, the gold ones worth 3, the step getting quicker */
const snakeApplesTests = (lang, intervalVar, ms) => (c) => {
  const it = lang === "it", P = it ? "Punti" : "Points";
  return [
    gtcase(SNK_RIG([9, 7, 0, 0, 1, 1], "last") + c, "_t.step()\n_t.tap('2')\nprint(sorted(_t.circles('#ffd54f')))", (o) => o === `[${SNK_AP(0, 0)}, ${SNK_AP(1, 1)}, ${SNK_AP(9, 7)}]`,
      it ? "a ogni partita nel campo ci sono tre mele, qui tutte dorate: cerchi #ffd54f di raggio 12" : "in every game there are three apples on the field, here all gold: #ffd54f circles of radius 12"),
    gtcase(SNK_RIG([9, 7, 0, 0, 1, 1, 3, 3], "last") + c, "_t.step()\n_t.tap('2')\n_t.wait(0.35)\nprint(" + JSON.stringify(P + ": 3") + " in _t.texts(), round(_t.var(" + JSON.stringify(intervalVar) + "), 2))\n_t.wait(1.1)\nprint(_t.rects('#b5f27a'))",
      (o) => o === (ms ? "True 140" : "True 0.14") + `\n[${SNK_SQ(17, 7)}]`, it ? `una mela dorata vale 3 punti, e dopo una mela il passo a velocità media accelera davvero, da uno ogni ${ms ? "150 a uno ogni 140 millisecondi" : "0.15 a uno ogni 0.14 secondi"}`
        : `a gold apple is worth 3 points, and after an apple the step at medium speed really speeds up, from one every ${ms ? "150 to one every 140 milliseconds" : "0.15 to one every 0.14 seconds"}`),
    gtcase(SNK_RIG([9, 7, 0, 0, 1, 1, 3, 3], "first") + c, "_t.step()\n_t.tap('2')\n_t.wait(0.35)\nprint(" + JSON.stringify(P + ": 1") + " in _t.texts())", (o) => o === "True",
      it ? "una mela rossa vale 1 punto" : "a red apple is worth 1 point"),
    gtcase(SNK_RIG([7, 7, 2, 2, 2, 2, 4, 4, 2, 2, 6, 6], "first") + c, "_t.step()\n_t.tap('2')\nprint(sorted(_t.circles('#e53935')))", (o) => o === `[${SNK_AP(2, 2)}, ${SNK_AP(4, 4)}, ${SNK_AP(6, 6)}]`,
      it ? "le mele non stanno mai sul serpente né una sopra l'altra: con 7 7, 2 2, 2 2, 4 4, 2 2, 6 6 vanno in (2, 2), (4, 4) e (6, 6)" : "the apples are never on the snake or on top of each other: with 7 7, 2 2, 2 2, 4 4, 2 2, 6 6 they go to (2, 2), (4, 4) and (6, 6)")
  ];
};
/* part 10: the window's title, P for the pause, Esc to close */
const snakeComputerTests = (lang) => (c) => {
  const it = lang === "it", pause = it ? "PAUSA" : "PAUSED";
  return [
    gtcase(c, "print(type(_t.title) == str and len(_t.title) > 0 and _t.title != 'Pygame Zero')", (o) => o === "True",
      it ? "la finestra ha un titolo tuo, con TITLE" : "the window has a title of yours, with TITLE"),
    gtcase(SNK_RIG([0, 0, 1, 1, 2, 2]) + c, "_t.step()\n_t.tap('2')\n_t.wait(0.4)\na = _t.rects('#b5f27a')\n_t.tap('p')\n_t.tap('up')\n_t.wait(1)\nb = _t.rects('#b5f27a')\nt = ' '.join(_t.texts())\n_t.tap('p')\n_t.wait(0.4)\nprint(a == b, " + JSON.stringify(pause) + " in t, _t.rects('#b5f27a'))",
      (o) => o === `True True [${SNK_SQ(11, 7)}]`, it ? "con P il serpente si ferma, compare PAUSA e le frecce non contano; con P di nuovo riparte verso destra" : "with P the snake stops, PAUSED appears and the arrows don't count; with P again it goes on to the right"),
    gtcase(SNK_RIG([0, 0, 1, 1, 2, 2]) + c, "_t.step()\n_t.tap('2')\n_t.tap('escape')\nprint(_t.over)", (o) => o === "True",
      it ? "Esc chiude il gioco, con exit()" : "Esc closes the game, with exit()")
  ];
};
/* part 11, with pygame: the same game, its own title, the loop that ends with Esc and with the X, then the tests of
   parts 9 and 10 played on it (with the steps counted in milliseconds) */
const snakePgTests = (lang) => (c) => pgBaseTests(lang, 600, 360)(c).concat(asPygame(snakeApplesTests(lang, lang === "it" ? "intervallo" : "interval", true)(c)
  .concat(snakeClassTests(lang)(c).slice(1, 2), snakeMenuTests(lang, lang === "it" ? "record" : "records")(c).slice(0, 1), snakeComputerTests(lang)(c).slice(1, 2))));
addProjectBuilds("snake", [
{
  id: "build0", build: true, part: 0, teaches: [], file: ["costruisci_copertina.py", "build_cover.py"],
  it: {
    title: "Costruisci: la copertina di Snake",
    theory: [
`<p>Da qui comincia il tuo progetto, <b>Snake</b>: un serpente che gira in un campo, mangia le mele e si allunga, e non deve sbattere contro i bordi né mordersi la coda. Lo farai crescere un pezzo alla volta, in tutte le cartelle, con quello che impari. Il primo pezzo è la <b>copertina</b>: una cornice sopra e sotto, il titolo, il campo disegnato con <code>print</code>, i comandi e un numero calcolato da Python. Per esempio:</p>
<pre class="term-sample">========================
       S N A K E
########################
#                      #
#   o o o O       @    #
#                      #
########################
Muovi il serpente con w a s d,
mangia le mele e non sbattere!
Mele per vincere:
10
========================</pre>
<p>Il campo disegnalo come vuoi, con i bordi fatti di <code>#</code>: dentro ci sono il serpente, fatto di lettere o con la testa O, e la mela @.</p>`],
    task: `Scrivi la copertina di Snake: la prima e l'ultima riga fatte solo di simboli, il titolo <code>SNAKE</code>, il campo (almeno 3 righe che cominciano e finiscono con <code>#</code>, con dentro il serpente fatto di <code>o</code> e la mela <code>@</code>), i comandi <code>w a s d</code> e un numero calcolato da Python, come <code>5 + 5</code>. In cima metti un commento con il nome del gioco e il tuo.`,
    starter: ``,
    solution: `# Snake, di Ada
print("========================")
print("       S N A K E")
print("########################")
print("#                      #")
print("#   o o o O       @    #")
print("#                      #")
print("########################")
print("Muovi il serpente con w a s d,")
print("mangia le mele e non sbattere!")
print("Mele per vincere:")
print(5 + 5)
print("========================")`,
    hints: ["Quante righe ha la copertina, dalla cornice in alto a quella in basso? Quali sono le righe del campo, e cosa c'è dentro?",
      "Prima riga: un commento con #. Poi un print di simboli, uno con SNAKE, tre o più print che cominciano e finiscono con #, con le o e la @ in quello di mezzo, un print con w a s d, un print con un calcolo senza virgolette e di nuovo il print di simboli."],
    check: (o, c) => !snakeCoverWhy(o, c, "it"),
    why: (o, c) => snakeCoverWhy(o, c, "it")
  },
  en: {
    title: "Build: Snake's cover",
    theory: [
`<p>Your project starts here, <b>Snake</b>: a snake that goes round a field, eats apples and grows longer, and mustn't hit the edges or bite its own tail. You'll grow it a piece at a time, in every folder, with what you learn. The first piece is the <b>cover</b>: a frame above and below, the title, the field drawn with <code>print</code>, the commands and a number worked out by Python. For example:</p>
<pre class="term-sample">========================
       S N A K E
########################
#                      #
#   o o o O       @    #
#                      #
########################
Move the snake with w a s d,
eat the apples and don't crash!
Apples to win:
10
========================</pre>
<p>Draw the field as you like, with edges made of <code>#</code>: inside are the snake, made of the letter o with the head O, and the apple @.</p>`],
    task: `Write Snake's cover: the first and last lines made only of symbols, the title <code>SNAKE</code>, the field (at least 3 lines that start and end with <code>#</code>, with the snake made of <code>o</code> and the apple <code>@</code> inside), the commands <code>w a s d</code> and a number worked out by Python, like <code>5 + 5</code>. At the top, put a comment with the game's name and yours.`,
    starter: ``,
    solution: `# Snake, by Ada
print("========================")
print("       S N A K E")
print("########################")
print("#                      #")
print("#   o o o O       @    #")
print("#                      #")
print("########################")
print("Move the snake with w a s d,")
print("eat the apples and don't crash!")
print("Apples to win:")
print(5 + 5)
print("========================")`,
    hints: ["How many lines does the cover have, from the frame at the top to the one at the bottom? Which are the field's lines, and what's inside?",
      "First line: a comment with #. Then a print of symbols, one with SNAKE, three or more prints that start and end with #, with the o's and the @ in the middle one, a print with w a s d, a print with a calculation without quotes and the print of symbols again."],
    check: (o, c) => !snakeCoverWhy(o, c, "en"),
    why: (o, c) => snakeCoverWhy(o, c, "en")
  }
},
{
  id: "build1", build: true, part: 1, teaches: ["abs"], sample: ["3", "4"], file: ["costruisci_snake_1.py", "build_snake_1.py"],
  it: {
    title: "Costruisci: Snake, parte 1",
    theory: [
`<p>Parte 1: il serpente vive in un <b>campo a quadretti</b>, largo 10 e alto 6. Ogni quadretto ha due numeri: <code>x</code> conta le colonne da sinistra, da 0 a 9, e <code>y</code> le righe dall'alto, da 0 a 5. Per ora del serpente c'è solo la testa, e la sua posizione sta in due variabili.</p>
<p>Quando la testa esce da un lato, rientra da quello opposto: ci pensa il resto della divisione, <code>%</code>. Con la testa in x = 2 e 9 passi a destra, <code>(2 + 9) % 10</code> fa 1: uscita a destra, rientrata da sinistra. Funziona anche all'indietro, con i passi negativi: <code>(2 - 5) % 10</code> fa 7.</p>
<p>E quanti passi mancano alla mela? In orizzontale la differenza delle x, in verticale quella delle y; ma una differenza può venire negativa, e i passi no. <code>abs</code> toglie il segno: <code>abs(-3)</code> fa 3, <code>abs(3)</code> resta 3.</p>
<pre class="term-sample">La testa è in (2, 3), la mela in (7, 1).
Quanti passi a destra? 3
Quanti passi in giù? 4
Ora la testa è in (5, 1).
Passi per arrivare alla mela: 2</pre>`],
    task: `Stampa dove sono la testa e la mela, chiedi quanti passi fare a destra e quanti in giù (numeri interi), sposta la testa facendola rientrare dall'altro lato con <code>%</code>, poi stampa la nuova posizione e i passi che mancano alla mela, con <code>abs</code>. Le righe devono essere proprio come nell'esempio. Proverò anche con altri passi, pure negativi.`,
    starter: `# Snake, parte 1: la testa si muove\nlarghezza = 10\naltezza = 6\nx = 2\ny = 3\nmela_x = 7\nmela_y = 1\n\n`,
    solution: `# Snake, parte 1: la testa si muove
larghezza = 10
altezza = 6
x = 2
y = 3
mela_x = 7
mela_y = 1

print(f"La testa è in ({x}, {y}), la mela in ({mela_x}, {mela_y}).")
destra = int(input("Quanti passi a destra? "))
giu = int(input("Quanti passi in giù? "))
x = (x + destra) % larghezza
y = (y + giu) % altezza
print(f"Ora la testa è in ({x}, {y}).")
print(f"Passi per arrivare alla mela: {abs(mela_x - x) + abs(mela_y - y)}")`,
    hints: ["Quali due numeri chiedi, e come diventano numeri? Per far rientrare la testa dall'altro lato, di quale divisione prendi il resto?",
      "Stampa la prima riga con una f-string. Poi due input dentro int(); la x nuova è il resto di x più i passi diviso la larghezza, e lo stesso per la y con l'altezza. I passi per la mela sono abs della differenza delle x più abs della differenza delle y."],
    check: snakeCheck("it", 1, [/%/, /\babs\s*\(/]), expect: (x) => snakeExpect("it", 1, x.inputs),
    tests: snakeTests("it", 1, [["9", "4"], ["-3", "-4"], ["0", "0"], ["25", "8"]])
  },
  en: {
    title: "Build: Snake, part 1",
    theory: [
`<p>Part 1: the snake lives in a <b>field of squares</b>, 10 wide and 6 high. Every square has two numbers: <code>x</code> counts the columns from the left, from 0 to 9, and <code>y</code> the rows from the top, from 0 to 5. For now the snake is just its head, and its position is in two variables.</p>
<p>When the head goes out on one side, it comes back in on the opposite one: the remainder of the division, <code>%</code>, takes care of that. With the head at x = 2 and 9 steps right, <code>(2 + 9) % 10</code> gives 1: out on the right, back in on the left. It works backwards too, with negative steps: <code>(2 - 5) % 10</code> gives 7.</p>
<p>And how many steps to the apple? Across, the difference of the x's, up and down the difference of the y's; but a difference can come out negative, and steps can't. <code>abs</code> takes the sign away: <code>abs(-3)</code> gives 3, <code>abs(3)</code> stays 3.</p>
<pre class="term-sample">The head is at (2, 3), the apple at (7, 1).
How many steps right? 3
How many steps down? 4
Now the head is at (5, 1).
Steps to reach the apple: 2</pre>`],
    task: `Print where the head and the apple are, ask how many steps to take right and how many down (whole numbers), move the head bringing it back in on the other side with <code>%</code>, then print the new position and the steps left to the apple, with <code>abs</code>. The lines must be exactly as in the example. I'll also try other steps, negative ones too.`,
    starter: `# Snake, part 1: the head moves\ncols = 10\nrows = 6\nx = 2\ny = 3\napple_x = 7\napple_y = 1\n\n`,
    solution: `# Snake, part 1: the head moves
cols = 10
rows = 6
x = 2
y = 3
apple_x = 7
apple_y = 1

print(f"The head is at ({x}, {y}), the apple at ({apple_x}, {apple_y}).")
right = int(input("How many steps right? "))
down = int(input("How many steps down? "))
x = (x + right) % cols
y = (y + down) % rows
print(f"Now the head is at ({x}, {y}).")
print(f"Steps to reach the apple: {abs(apple_x - x) + abs(apple_y - y)}")`,
    hints: ["Which two numbers do you ask for, and how do they become numbers? To bring the head back in on the other side, the remainder of which division do you take?",
      "Print the first line with an f-string. Then two inputs inside int(); the new x is the remainder of x plus the steps divided by the columns, and the same for y with the rows. The steps to the apple are abs of the difference of the x's plus abs of the difference of the y's."],
    check: snakeCheck("en", 1, [/%/, /\babs\s*\(/]), expect: (x) => snakeExpect("en", 1, x.inputs),
    tests: snakeTests("en", 1, [["9", "4"], ["-3", "-4"], ["0", "0"], ["25", "8"]])
  }
},
{
  id: "build2", build: true, part: 2, from: "build1", teaches: [], sample: ["d", "5"], file: ["costruisci_snake_2.py", "build_snake_2.py"],
  it: {
    title: "Costruisci: Snake, parte 2",
    theory: [
`<p>Parte 2: arrivano le <b>regole</b>. Nel gioco vero i bordi sono muri: niente più <code>%</code>, se la testa esce dal campo hai sbattuto. E la mela si sposta in (7, 3), sulla stessa riga della testa.</p>
<p>Ora chiedi una direzione con le lettere dei giochi, <code>w</code> su, <code>s</code> giù, <code>a</code> sinistra, <code>d</code> destra, e quanti passi fare. Su e giù cambiano la y, sinistra e destra la x; ricorda che la y cresce andando in giù.</p>
<p>Dopo la mossa, un'altra catena di <code>if</code> decide cosa è successo: fuori dal campo (x minore di 0 o almeno 10, y minore di 0 o almeno 6), sulla mela, oppure niente di speciale.</p>
<pre class="term-sample">La testa è in (2, 3), la mela in (7, 3).
Direzione (w a s d)? d
Quanti passi? 5
Gnam! Hai preso la mela.</pre>
<p>Con una lettera diversa da w, a, s, d il programma scrive <code>Direzione sconosciuta: la testa resta ferma.</code> e la testa non si muove. Se finisci fuori: <code>Bum! Hai sbattuto contro il bordo.</code>; se no, <code>Ora la testa è in (x, y).</code> con i numeri giusti.</p>`],
    task: `Fai crescere il programma: togli il <code>%</code> e la riga dei passi per la mela, metti la mela in (7, 3), chiedi la direzione e i passi e muovi la testa con una catena di <code>if</code>. Poi controlla nell'ordine: fuori dal campo, sulla mela, altrimenti la nuova posizione. Proverò tutte le direzioni, i bordi e una lettera sbagliata.`,
    solution: `# Snake, parte 2: le regole
larghezza = 10
altezza = 6
x = 2
y = 3
mela_x = 7
mela_y = 3

print(f"La testa è in ({x}, {y}), la mela in ({mela_x}, {mela_y}).")
direzione = input("Direzione (w a s d)? ")
passi = int(input("Quanti passi? "))
if direzione == "w":
    y = y - passi
elif direzione == "s":
    y = y + passi
elif direzione == "a":
    x = x - passi
elif direzione == "d":
    x = x + passi
else:
    print("Direzione sconosciuta: la testa resta ferma.")
if x < 0 or x >= larghezza or y < 0 or y >= altezza:
    print("Bum! Hai sbattuto contro il bordo.")
elif x == mela_x and y == mela_y:
    print("Gnam! Hai preso la mela.")
else:
    print(f"Ora la testa è in ({x}, {y}).")`,
    hints: ["Quante catene di if ti servono: una per muovere la testa e una per dire cosa è successo? In quale ordine controlli il bordo e la mela?",
      "Con if ed elif sulla direzione aggiungi o togli i passi a x o a y, con un else per la lettera sconosciuta. Poi if fuori dal campo (con or), elif x e y uguali a quelle della mela (con and), else la nuova posizione."],
    check: snakeCheck("it", 2, [/\belif\b/]), expect: (x) => snakeExpect("it", 2, x.inputs),
    tests: snakeTests("it", 2, [["w", "4"], ["s", "2"], ["s", "3"], ["a", "2"], ["a", "3"], ["x", "3"], ["d", "8"]])
  },
  en: {
    title: "Build: Snake, part 2",
    theory: [
`<p>Part 2: here come the <b>rules</b>. In the real game the edges are walls: no more <code>%</code>, if the head goes out of the field you've crashed. And the apple moves to (7, 3), on the same row as the head.</p>
<p>Now ask for a direction with the letters games use, <code>w</code> up, <code>s</code> down, <code>a</code> left, <code>d</code> right, and how many steps to take. Up and down change y, left and right change x; remember that y grows going down.</p>
<p>After the move, another chain of <code>if</code> decides what happened: out of the field (x less than 0 or at least 10, y less than 0 or at least 6), on the apple, or nothing special.</p>
<pre class="term-sample">The head is at (2, 3), the apple at (7, 3).
Direction (w a s d)? d
How many steps? 5
Yum! You got the apple.</pre>
<p>With a letter other than w, a, s, d the program writes <code>Unknown direction: the head stays put.</code> and the head doesn't move. If you end up outside: <code>Bang! You hit the edge.</code>; otherwise, <code>Now the head is at (x, y).</code> with the right numbers.</p>`],
    task: `Make the program grow: remove the <code>%</code> and the line with the steps to the apple, put the apple at (7, 3), ask for the direction and the steps and move the head with a chain of <code>if</code>. Then check, in this order: out of the field, on the apple, otherwise the new position. I'll try every direction, the edges and a wrong letter.`,
    solution: `# Snake, part 2: the rules
cols = 10
rows = 6
x = 2
y = 3
apple_x = 7
apple_y = 3

print(f"The head is at ({x}, {y}), the apple at ({apple_x}, {apple_y}).")
direction = input("Direction (w a s d)? ")
steps = int(input("How many steps? "))
if direction == "w":
    y = y - steps
elif direction == "s":
    y = y + steps
elif direction == "a":
    x = x - steps
elif direction == "d":
    x = x + steps
else:
    print("Unknown direction: the head stays put.")
if x < 0 or x >= cols or y < 0 or y >= rows:
    print("Bang! You hit the edge.")
elif x == apple_x and y == apple_y:
    print("Yum! You got the apple.")
else:
    print(f"Now the head is at ({x}, {y}).")`,
    hints: ["How many chains of if do you need: one to move the head and one to say what happened? In what order do you check the edge and the apple?",
      "With if and elif on the direction add or take away the steps from x or y, with an else for the unknown letter. Then if out of the field (with or), elif x and y equal to the apple's (with and), else the new position."],
    check: snakeCheck("en", 2, [/\belif\b/]), expect: (x) => snakeExpect("en", 2, x.inputs),
    tests: snakeTests("en", 2, [["w", "4"], ["s", "2"], ["s", "3"], ["a", "2"], ["a", "3"], ["x", "3"], ["d", "8"]])
  }
},
{
  id: "build3", build: true, part: 3, from: "build2", teaches: [], sample: ["d", "d", "d", "s", "s", "a", "a", "a", "a", "a"], file: ["costruisci_snake_3.py", "build_snake_3.py"],
  it: {
    title: "Costruisci: Snake, parte 3",
    theory: [
`<p>Parte 3: il serpente diventa lungo e il gioco diventa un ciclo. Il corpo è una <b>lista di posizioni</b>, ognuna una lista di due numeri <code>[x, y]</code>. Si parte con <code>corpo = [[1, 2], [2, 2], [3, 2]]</code>: la coda per prima e la testa in fondo, <code>corpo[-1]</code>.</p>
<p>Per avanzare di un quadretto aggiungi in fondo la nuova testa con <code>append</code> e togli la coda, il primo elemento, con <code>remove</code>: la lunghezza resta uguale. Quando la nuova testa finisce sulla mela la coda non la togli, e il serpente si allunga di uno. Le mele sono in una lista, <code>mele = [[6, 2], [6, 4], [1, 4]]</code>: mangiata una, arriva la successiva.</p>
<p>A ogni giro il programma disegna il campo, una riga alla volta con due <code>for</code>: la testa è <code>O</code>, il resto del corpo <code>o</code>, la mela <code>@</code> e i quadretti vuoti <code>.</code>, ognuno seguito da uno spazio. Sotto scrive quante mele hai mangiato e chiede la mossa: w, a, s, d per spostarsi di un quadretto, q per uscire.</p>
<pre class="term-sample">. . . . . . . . . .
. . . . . . . . . .
. o o O . . @ . . .
. . . . . . . . . .
. . . . . . . . . .
. . . . . . . . . .
Mele: 0
Mossa (w a s d, q per uscire)? d</pre>
<p>Le regole, nell'ordine. Con q scrivi <code>Ciao!</code> ed esci; con una lettera che non sia w, a, s, d scrivi <code>Usa w, a, s o d.</code> e il serpente sta fermo. Se la nuova testa è fuori dal campo: <code>Bum! Hai sbattuto contro il bordo.</code> e la partita finisce; se è già nel corpo, coda compresa: <code>Ahi! Ti sei morso la coda.</code> e finisce. Sulla mela: <code>Gnam!</code>, e dopo la terza <code>Hai mangiato tutte le mele: hai vinto!</code> e finisce. Alla fine, comunque sia andata, una riga come <code>Partita finita: 3 mele, lunghezza 6.</code></p>`],
    task: `Trasforma il programma nel gioco a turni: il corpo e le mele nelle liste, un ciclo <code>while</code> che a ogni giro disegna il campo, scrive <code>Mele:</code> con le mele mangiate e chiede la mossa, e le regole qui sopra, nell'ordine. Proverò tante partite: vinte, finite contro il bordo, con un morso alla coda e con lettere sbagliate.`,
    solution: `# Snake, parte 3: il serpente si allunga
larghezza = 10
altezza = 6
corpo = [[1, 2], [2, 2], [3, 2]]
mele = [[6, 2], [6, 4], [1, 4]]
mangiate = 0
mela = mele[0]

while True:
    for y in range(altezza):
        riga = ""
        for x in range(larghezza):
            if [x, y] == corpo[-1]:
                riga = riga + "O "
            elif [x, y] in corpo:
                riga = riga + "o "
            elif [x, y] == mela:
                riga = riga + "@ "
            else:
                riga = riga + ". "
        print(riga)
    print(f"Mele: {mangiate}")
    mossa = input("Mossa (w a s d, q per uscire)? ")
    if mossa == "q":
        print("Ciao!")
        break
    dx = 0
    dy = 0
    if mossa == "w":
        dy = -1
    elif mossa == "s":
        dy = 1
    elif mossa == "a":
        dx = -1
    elif mossa == "d":
        dx = 1
    testa = corpo[-1]
    nuova = [testa[0] + dx, testa[1] + dy]
    if nuova == testa:
        print("Usa w, a, s o d.")
    elif nuova[0] < 0 or nuova[0] >= larghezza or nuova[1] < 0 or nuova[1] >= altezza:
        print("Bum! Hai sbattuto contro il bordo.")
        break
    elif nuova in corpo:
        print("Ahi! Ti sei morso la coda.")
        break
    else:
        corpo.append(nuova)
        if nuova == mela:
            mangiate += 1
            print("Gnam!")
            if mangiate == len(mele):
                print("Hai mangiato tutte le mele: hai vinto!")
                break
            mela = mele[mangiate]
        else:
            corpo.remove(corpo[0])
print(f"Partita finita: {mangiate} mele, lunghezza {len(corpo)}.")`,
    hints: ["Cosa si ripete a ogni giro, e quali sono i modi per uscire dal ciclo? Come trasformi la lettera in uno spostamento della testa?",
      "Prima del ciclo corpo, mele, mangiate e mela. Nel while True: due for annidati che costruiscono le righe del campo, la riga delle mele e l'input; con q, break. Poi dx e dy a 0 e una catena di if che li cambia; la nuova testa è la testa più dx e dy. Se è uguale alla testa la lettera era sbagliata; se è fuori o nel corpo, break; se no append, e sulla mela conti la mela, altrimenti togli la coda con remove."],
    check: snakeCheck("it", 3, [/\bwhile\b/, /\.append\s*\(/, /\.remove\s*\(|\.pop\s*\(|\bdel\s+\w/]), expect: (x) => snakeExpect("it", 3, x.inputs),
    tests: snakeTests("it", 3, [["d", "d", "d", "s", "s", "a", "a", "a", "a", "a"], ["w", "w", "w"], ["a"], ["d", "d", "d", "s", "a", "w"], ["x", "D", "q"], ["s", "s", "s", "s"]])
  },
  en: {
    title: "Build: Snake, part 3",
    theory: [
`<p>Part 3: the snake gets long and the game becomes a loop. The body is a <b>list of positions</b>, each one a list of two numbers <code>[x, y]</code>. It starts with <code>body = [[1, 2], [2, 2], [3, 2]]</code>: the tail first and the head at the end, <code>body[-1]</code>.</p>
<p>To move one square, add the new head at the end with <code>append</code> and take away the tail, the first item, with <code>remove</code>: the length stays the same. When the new head lands on the apple you don't take the tail away, and the snake grows by one. The apples are in a list, <code>apples = [[6, 2], [6, 4], [1, 4]]</code>: once one is eaten, the next one comes.</p>
<p>At every turn the program draws the field, one row at a time with two <code>for</code> loops: the head is <code>O</code>, the rest of the body <code>o</code>, the apple <code>@</code> and the empty squares <code>.</code>, each followed by a space. Below it writes how many apples you've eaten and asks for the move: w, a, s, d to move one square, q to quit.</p>
<pre class="term-sample">. . . . . . . . . .
. . . . . . . . . .
. o o O . . @ . . .
. . . . . . . . . .
. . . . . . . . . .
. . . . . . . . . .
Apples: 0
Move (w a s d, q to quit)? d</pre>
<p>The rules, in order. With q write <code>Bye!</code> and quit; with a letter that isn't w, a, s, d write <code>Use w, a, s or d.</code> and the snake stays still. If the new head is out of the field: <code>Bang! You hit the edge.</code> and the game ends; if it's already in the body, tail included: <code>Ouch! You bit your tail.</code> and it ends. On the apple: <code>Yum!</code>, and after the third one <code>You ate all the apples: you win!</code> and it ends. At the end, however it went, a line like <code>Game over: 3 apples, length 6.</code></p>`],
    task: `Turn the program into the game in turns: the body and the apples in lists, a <code>while</code> loop that at every turn draws the field, writes <code>Apples:</code> with the apples eaten and asks for the move, and the rules above, in order. I'll try lots of games: won, ended against the edge, with a bite on the tail and with wrong letters.`,
    solution: `# Snake, part 3: the snake grows
cols = 10
rows = 6
body = [[1, 2], [2, 2], [3, 2]]
apples = [[6, 2], [6, 4], [1, 4]]
eaten = 0
apple = apples[0]

while True:
    for y in range(rows):
        line = ""
        for x in range(cols):
            if [x, y] == body[-1]:
                line = line + "O "
            elif [x, y] in body:
                line = line + "o "
            elif [x, y] == apple:
                line = line + "@ "
            else:
                line = line + ". "
        print(line)
    print(f"Apples: {eaten}")
    move = input("Move (w a s d, q to quit)? ")
    if move == "q":
        print("Bye!")
        break
    dx = 0
    dy = 0
    if move == "w":
        dy = -1
    elif move == "s":
        dy = 1
    elif move == "a":
        dx = -1
    elif move == "d":
        dx = 1
    head = body[-1]
    new_head = [head[0] + dx, head[1] + dy]
    if new_head == head:
        print("Use w, a, s or d.")
    elif new_head[0] < 0 or new_head[0] >= cols or new_head[1] < 0 or new_head[1] >= rows:
        print("Bang! You hit the edge.")
        break
    elif new_head in body:
        print("Ouch! You bit your tail.")
        break
    else:
        body.append(new_head)
        if new_head == apple:
            eaten += 1
            print("Yum!")
            if eaten == len(apples):
                print("You ate all the apples: you win!")
                break
            apple = apples[eaten]
        else:
            body.remove(body[0])
print(f"Game over: {eaten} apples, length {len(body)}.")`,
    hints: ["What repeats at every turn, and what are the ways out of the loop? How do you turn the letter into a move of the head?",
      "Before the loop body, apples, eaten and apple. In the while True: two nested for loops that build the field's rows, the apples line and the input; with q, break. Then dx and dy at 0 and a chain of if that changes them; the new head is the head plus dx and dy. If it's equal to the head the letter was wrong; if it's outside or in the body, break; otherwise append, and on the apple count the apple, otherwise take the tail away with remove."],
    check: snakeCheck("en", 3, [/\bwhile\b/, /\.append\s*\(/, /\.remove\s*\(|\.pop\s*\(|\bdel\s+\w/]), expect: (x) => snakeExpect("en", 3, x.inputs),
    tests: snakeTests("en", 3, [["d", "d", "d", "s", "s", "a", "a", "a", "a", "a"], ["w", "w", "w"], ["a"], ["d", "d", "d", "s", "a", "w"], ["x", "D", "q"], ["s", "s", "s", "s"]])
  }
},
{
  id: "build4a", build: true, part: 4, from: "build3", teaches: [], sample: ["D", " d ", "d", "s", "s", "a", "a", "a", "a", "a"], file: ["costruisci_snake_4.py", "build_snake_4.py"],
  it: {
    title: "Costruisci: Snake, parte 4",
    theory: [
`<p>Parte 4: il gioco funziona, ma è un blocco unico. Lo dividi in <b>funzioni</b>, ognuna con un compito e un nome che lo dice:</p>
<ul><li><code>disegna(corpo, mela)</code> stampa le righe del campo;</li>
<li><code>muovi(testa, mossa)</code> restituisce la posizione nuova della testa, oppure la testa com'è se la lettera è sbagliata;</li>
<li><code>scontro(cella, corpo)</code> restituisce <code>"bordo"</code> se la cella è fuori dal campo, <code>"coda"</code> se è nel corpo, e un testo vuoto <code>""</code> se è libera.</li></ul>
<p>Il ciclo resta, ma diventa corto: chiama le funzioni e decide cosa fare con quello che restituiscono. E già che ci sei, rendi il gioco più gentile: con <code>strip</code> e <code>lower</code> la mossa vale anche scritta in maiuscolo o con degli spazi intorno, come <code>D</code> o <code> d </code>.</p>`],
    task: `Metti il disegno del campo in <code>disegna(corpo, mela)</code>, lo spostamento della testa in <code>muovi(testa, mossa)</code> e i controlli in <code>scontro(cella, corpo)</code>, come qui sopra, e usale nel ciclo. Pulisci la mossa con <code>strip</code> e <code>lower</code>. Quello che il gioco scrive resta uguale. Proverò le funzioni una per una e partite con mosse in maiuscolo.`,
    solution: `# Snake, parte 4: funzioni per il serpente
larghezza = 10
altezza = 6


def disegna(corpo, mela):
    for y in range(altezza):
        riga = ""
        for x in range(larghezza):
            if [x, y] == corpo[-1]:
                riga = riga + "O "
            elif [x, y] in corpo:
                riga = riga + "o "
            elif [x, y] == mela:
                riga = riga + "@ "
            else:
                riga = riga + ". "
        print(riga)


def muovi(testa, mossa):
    if mossa == "w":
        return [testa[0], testa[1] - 1]
    elif mossa == "s":
        return [testa[0], testa[1] + 1]
    elif mossa == "a":
        return [testa[0] - 1, testa[1]]
    elif mossa == "d":
        return [testa[0] + 1, testa[1]]
    return testa


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


corpo = [[1, 2], [2, 2], [3, 2]]
mele = [[6, 2], [6, 4], [1, 4]]
mangiate = 0
mela = mele[0]

while True:
    disegna(corpo, mela)
    print(f"Mele: {mangiate}")
    mossa = input("Mossa (w a s d, q per uscire)? ").strip().lower()
    if mossa == "q":
        print("Ciao!")
        break
    testa = corpo[-1]
    nuova = muovi(testa, mossa)
    urto = scontro(nuova, corpo)
    if nuova == testa:
        print("Usa w, a, s o d.")
    elif urto == "bordo":
        print("Bum! Hai sbattuto contro il bordo.")
        break
    elif urto == "coda":
        print("Ahi! Ti sei morso la coda.")
        break
    else:
        corpo.append(nuova)
        if nuova == mela:
            mangiate += 1
            print("Gnam!")
            if mangiate == len(mele):
                print("Hai mangiato tutte le mele: hai vinto!")
                break
            mela = mele[mangiate]
        else:
            corpo.remove(corpo[0])
print(f"Partita finita: {mangiate} mele, lunghezza {len(corpo)}.")`,
    hints: ["Quali pezzi del ciclo diventano funzioni, e cosa ricevono e restituiscono? Per muovi e scontro, cosa conviene restituire nei casi speciali?",
      "Sposta i due for del campo nella funzione disegna. In muovi una catena di if che restituisce la nuova lista [x, y] e, alla fine, la testa com'era. In scontro restituisci il testo bordo se la cella è fuori, il testo coda se è nel corpo e, alla fine, un testo vuoto. Nel ciclo aggiungi strip e lower all'input."],
    check: snakeCheck("it", 4, [/def\s+disegna\s*\(/, /def\s+muovi\s*\(/, /def\s+scontro\s*\(/, /\.lower\s*\(/, /\.strip\s*\(/]), expect: (x) => snakeExpect("it", 4, x.inputs),
    tests: (c) => snakeTests("it", 4, [["d", "d", "d", "s", "s", "a", "a", "a", "a", "a"], ["W", " w ", "w"], ["d", "d", "d", "s", "a", "w"], ["x", "Q"]])(c).concat([
      tcase(c + `\nprint(muovi([3, 2], "w"), muovi([3, 2], "s"), muovi([3, 2], "a"), muovi([3, 2], "d"), muovi([0, 0], "x"))`,
        (o) => lastLines(o, 1) === "[3, 1] [3, 3] [2, 2] [4, 2] [0, 0]", "muovi([3, 2], ...) doveva dare [3, 1], [3, 3], [2, 2], [4, 2], e con una lettera sbagliata la testa com'era", { inputs: ["q"] }),
      tcase(c + `\nprint(scontro([-1, 2], [[0, 2]]), scontro([9, 6], [[0, 2]]), scontro([1, 2], [[0, 2], [1, 2]]), scontro([5, 5], [[0, 2]]) == "")`,
        (o) => lastLines(o, 1) === "bordo bordo coda True", "scontro doveva dare bordo per (-1, 2) e (9, 6), coda per una cella del corpo e un testo vuoto per una cella libera", { inputs: ["q"] }),
      tcase(c + `\ndisegna([[0, 0], [1, 0]], [3, 1])`,
        (o) => lastLines(o, 6) === "o O . . . . . . . .\n. . . @ . . . . . .\n. . . . . . . . . .\n. . . . . . . . . .\n. . . . . . . . . .\n. . . . . . . . . .", "disegna([[0, 0], [1, 0]], [3, 1]) doveva disegnare il serpente in alto a sinistra e la mela in (3, 1)", { inputs: ["q"] })])
  },
  en: {
    title: "Build: Snake, part 4",
    theory: [
`<p>Part 4: the game works, but it's one big block. You split it into <b>functions</b>, each with one job and a name that says it:</p>
<ul><li><code>draw_field(body, apple)</code> prints the field's rows;</li>
<li><code>move_head(head, move)</code> gives back the head's new position, or the head as it is if the letter is wrong;</li>
<li><code>crash(cell, body)</code> gives back <code>"edge"</code> if the cell is out of the field, <code>"tail"</code> if it's in the body, and an empty text <code>""</code> if it's free.</li></ul>
<p>The loop stays, but it gets short: it calls the functions and decides what to do with what they give back. And while you're at it, make the game kinder: with <code>strip</code> and <code>lower</code> the move works in capitals too, or with spaces around it, like <code>D</code> or <code> d </code>.</p>`],
    task: `Put the drawing of the field in <code>draw_field(body, apple)</code>, the head's move in <code>move_head(head, move)</code> and the checks in <code>crash(cell, body)</code>, as above, and use them in the loop. Clean the move with <code>strip</code> and <code>lower</code>. What the game writes stays the same. I'll test the functions one by one and games with moves in capitals.`,
    solution: `# Snake, part 4: functions for the snake
cols = 10
rows = 6


def draw_field(body, apple):
    for y in range(rows):
        line = ""
        for x in range(cols):
            if [x, y] == body[-1]:
                line = line + "O "
            elif [x, y] in body:
                line = line + "o "
            elif [x, y] == apple:
                line = line + "@ "
            else:
                line = line + ". "
        print(line)


def move_head(head, move):
    if move == "w":
        return [head[0], head[1] - 1]
    elif move == "s":
        return [head[0], head[1] + 1]
    elif move == "a":
        return [head[0] - 1, head[1]]
    elif move == "d":
        return [head[0] + 1, head[1]]
    return head


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


body = [[1, 2], [2, 2], [3, 2]]
apples = [[6, 2], [6, 4], [1, 4]]
eaten = 0
apple = apples[0]

while True:
    draw_field(body, apple)
    print(f"Apples: {eaten}")
    move = input("Move (w a s d, q to quit)? ").strip().lower()
    if move == "q":
        print("Bye!")
        break
    head = body[-1]
    new_head = move_head(head, move)
    hit = crash(new_head, body)
    if new_head == head:
        print("Use w, a, s or d.")
    elif hit == "edge":
        print("Bang! You hit the edge.")
        break
    elif hit == "tail":
        print("Ouch! You bit your tail.")
        break
    else:
        body.append(new_head)
        if new_head == apple:
            eaten += 1
            print("Yum!")
            if eaten == len(apples):
                print("You ate all the apples: you win!")
                break
            apple = apples[eaten]
        else:
            body.remove(body[0])
print(f"Game over: {eaten} apples, length {len(body)}.")`,
    hints: ["Which pieces of the loop become functions, and what do they get and give back? For move_head and crash, what's best to give back in the special cases?",
      "Move the field's two for loops into the function draw_field. In move_head a chain of if that gives back the new list [x, y] and, at the end, the head as it was. In crash give back the text edge if the cell is outside, the text tail if it's in the body and, at the end, an empty text. In the loop add strip and lower to the input."],
    check: snakeCheck("en", 4, [/def\s+draw_field\s*\(/, /def\s+move_head\s*\(/, /def\s+crash\s*\(/, /\.lower\s*\(/, /\.strip\s*\(/]), expect: (x) => snakeExpect("en", 4, x.inputs),
    tests: (c) => snakeTests("en", 4, [["d", "d", "d", "s", "s", "a", "a", "a", "a", "a"], ["W", " w ", "w"], ["d", "d", "d", "s", "a", "w"], ["x", "Q"]])(c).concat([
      tcase(c + `\nprint(move_head([3, 2], "w"), move_head([3, 2], "s"), move_head([3, 2], "a"), move_head([3, 2], "d"), move_head([0, 0], "x"))`,
        (o) => lastLines(o, 1) === "[3, 1] [3, 3] [2, 2] [4, 2] [0, 0]", "move_head([3, 2], ...) had to give [3, 1], [3, 3], [2, 2], [4, 2], and with a wrong letter the head as it was", { inputs: ["q"] }),
      tcase(c + `\nprint(crash([-1, 2], [[0, 2]]), crash([9, 6], [[0, 2]]), crash([1, 2], [[0, 2], [1, 2]]), crash([5, 5], [[0, 2]]) == "")`,
        (o) => lastLines(o, 1) === "edge edge tail True", "crash had to give edge for (-1, 2) and (9, 6), tail for a cell of the body and an empty text for a free cell", { inputs: ["q"] }),
      tcase(c + `\ndraw_field([[0, 0], [1, 0]], [3, 1])`,
        (o) => lastLines(o, 6) === "o O . . . . . . . .\n. . . @ . . . . . .\n. . . . . . . . . .\n. . . . . . . . . .\n. . . . . . . . . .\n. . . . . . . . . .", "draw_field([[0, 0], [1, 0]], [3, 1]) had to draw the snake at the top left and the apple at (3, 1)", { inputs: ["q"] })])
  }
},
{
  id: "build4", build: true, part: 5, from: "build4a", needs: "full", teaches: [], file: ["costruisci_snake_5.py", "build_snake_5.py"],
  it: {
    title: "Costruisci: Snake, parte 5",
    theory: [
`<p>Parte 5: Snake esce dal terminale ed entra in una <b>finestra</b>, uguale all'anteprima della scelta del progetto. Il campo diventa di 20 × 12 quadretti da 30 pixel, quindi la finestra è larga 600 e alta 360. Il quadretto <code>[x, y]</code> ha l'angolo in <code>(x * 30, y * 30)</code>, ma i pezzi del serpente si disegnano un po' più piccoli: un <code>Rect</code> con l'angolo in <code>(x * 30 + 3, y * 30 + 3)</code>, largo e alto 24, così tra un pezzo e l'altro si vede una riga di campo.</p>
<p>Cosa tieni del tuo codice: il corpo come lista di posizioni, che ora parte da <code>[[5, 7], [6, 7], [7, 7]]</code>, la lista delle mele e la funzione <code>scontro</code>, con il campo nuovo. Cosa togli: il ciclo con <code>input</code> e il campo stampato con <code>print</code>.</p>
<p>Ora il serpente si muove <b>da solo</b>. La direzione sta in due variabili, <code>dx</code> e <code>dy</code>, all'inizio 1 e 0, verso destra. Ogni 0.2 secondi l'orologio, <code>clock</code>, chiama una tua funzione <code>passo()</code>, che fa avanzare la testa di un quadretto con le regole di prima. Le frecce, in <code>on_key_down</code>, cambiano <code>dx</code> e <code>dy</code>; la freccia opposta alla direzione di adesso non conta, se no il serpente si morderebbe da solo.</p>
<p>Il disegno sta in quattro funzioni piccole. <code>campo()</code> colora lo sfondo di <code>"#10261a"</code> e, con due <code>for</code> uno dentro l'altro, ripassa di <code>"#162b20"</code> i quadretti in cui <code>(x + y) % 2</code> vale 1: viene una scacchiera di due verdi scuri. <code>quadretto(cella, colore)</code> disegna un pezzo del serpente, e <code>pallino(cella, colore)</code> la mela: un cerchio di raggio 12 al centro del quadretto, in <code>(x * 30 + 15, y * 30 + 15)</code>, con <code>screen.draw.filled_circle</code>. <code>disegna_serpente(corpo)</code> fa le strisce contando dalla testa: il pezzo <code>k</code> della lista è a <code>len(corpo) - 1 - k</code> passi dalla testa, e quando <code>(len(corpo) - k) % 2</code> vale 0 è <code>"#6fd39a"</code>, se no <code>"#4fb57e"</code>; poi ridisegna la testa <code>"#b5f27a"</code>, con due occhi <code>"#10261a"</code> di raggio 4 in <code>(x * 30 + 10, y * 30 + 10)</code> e <code>(x * 30 + 20, y * 30 + 10)</code>.</p>
<p><code>draw()</code> chiama <code>campo()</code>, disegna la mela <code>"#e53935"</code> e il serpente, e in alto a sinistra scrive <code>Mele: 0</code> con le mele mangiate. Quando il serpente sbatte o si morde, <code>passo()</code> non lo muove più e compare <code>GAME OVER</code>, al centro: con <code>center=(300, 180)</code> al posto della posizione, il centro della scritta va in quel punto. Sul telefono le frecce compaiono accanto al gioco.</p>`],
    task: `Porta Snake nella finestra come qui sopra, uguale all'anteprima: 600 × 360, il campo a scacchi, il corpo che parte da [[5, 7], [6, 7], [7, 7]] verso destra, un passo ogni 0.2 secondi con <code>clock</code>, le frecce (ma non quella opposta), le mele dalla lista [[12, 7], [12, 3], [4, 3]], una dopo l'altra e poi da capo, la mela tonda, il serpente a strisce con la testa e gli occhi, con i colori di qui sopra, la scritta <code>Mele:</code> e <code>GAME OVER</code> alla fine. Quando chiudi la finestra, proverò a lasciarlo andare, a girare, a mangiare la mela e a sbattere, e guarderò il disegno.`,
    solution: `# Snake, parte 5: nella finestra
import pgzrun

CELLA = 30
larghezza = 20
altezza = 12
WIDTH = larghezza * CELLA
HEIGHT = altezza * CELLA

corpo = [[5, 7], [6, 7], [7, 7]]
dx = 1
dy = 0
mele = [[12, 7], [12, 3], [4, 3]]
mangiate = 0
mela = mele[0]
finita = False


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


def quadretto(cella, colore):
    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (CELLA - 6, CELLA - 6)), colore)


def pallino(cella, colore):
    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)


def campo():
    screen.fill("#10261a")
    for x in range(larghezza):
        for y in range(altezza):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELLA, y * CELLA), (CELLA, CELLA)), "#162b20")


def disegna_serpente(corpo):
    for k in range(len(corpo)):
        if (len(corpo) - k) % 2 == 0:
            quadretto(corpo[k], "#6fd39a")
        else:
            quadretto(corpo[k], "#4fb57e")
    testa = corpo[-1]
    quadretto(testa, "#b5f27a")
    screen.draw.filled_circle((testa[0] * CELLA + 10, testa[1] * CELLA + 10), 4, "#10261a")
    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")


def draw():
    campo()
    pallino(mela, "#e53935")
    disegna_serpente(corpo)
    screen.draw.text(f"Mele: {mangiate}", (10, 10))
    if finita:
        screen.draw.text("GAME OVER", center=(300, 180))


def on_key_down(key):
    global dx, dy
    if key == keys.UP and dy != 1:
        dx = 0
        dy = -1
    elif key == keys.DOWN and dy != -1:
        dx = 0
        dy = 1
    elif key == keys.LEFT and dx != 1:
        dx = -1
        dy = 0
    elif key == keys.RIGHT and dx != -1:
        dx = 1
        dy = 0


def passo():
    global mela, mangiate, finita
    if finita:
        return
    testa = corpo[-1]
    nuova = [testa[0] + dx, testa[1] + dy]
    if scontro(nuova, corpo) != "":
        finita = True
        return
    corpo.append(nuova)
    if nuova == mela:
        mangiate += 1
        mela = mele[mangiate % len(mele)]
    else:
        corpo.remove(corpo[0])


clock.schedule_interval(passo, 0.2)
pgzrun.go()`,
    hints: ["Quali variabili servono a passo() per spostare la testa, e chi le cambia? Come riconosci la freccia opposta alla direzione di adesso?",
      "In cima import pgzrun, WIDTH, HEIGHT, il corpo, dx e dy, le mele e una variabile per la fine della partita. In passo(), con global, la nuova testa è l'ultima più dx e dy: se scontro trova qualcosa la partita è finita, se no append e, sulla mela, la mela dopo, altrimenti remove della coda. In on_key_down un if per freccia, che controlla di non andare all'indietro. Per disegnare, quadretto, pallino, campo e disegna_serpente, chiamate da draw(). In fondo l'orologio con passo e 0.2, poi pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK]),
    why: (o, c) => pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK]),
    tests: snakeWinTests("it")
  },
  en: {
    title: "Build: Snake, part 5",
    theory: [
`<p>Part 5: Snake leaves the terminal and goes into a <b>window</b>, just like the preview where you chose the project. The field becomes 20 × 12 squares of 30 pixels, so the window is 600 wide and 360 high. The square <code>[x, y]</code> has its corner at <code>(x * 30, y * 30)</code>, but the snake's pieces are drawn a bit smaller: a <code>Rect</code> with its corner at <code>(x * 30 + 3, y * 30 + 3)</code>, 24 wide and high, so a line of field shows between one piece and the next.</p>
<p>What you keep from your code: the body as a list of positions, which now starts from <code>[[5, 7], [6, 7], [7, 7]]</code>, the list of apples and the function <code>crash</code>, with the new field. What you take away: the loop with <code>input</code> and the field printed with <code>print</code>.</p>
<p>Now the snake moves <b>by itself</b>. The direction is in two variables, <code>dx</code> and <code>dy</code>, at the start 1 and 0, to the right. Every 0.2 seconds the clock, <code>clock</code>, calls a function of yours, <code>step()</code>, which moves the head one square with the rules from before. The arrows, in <code>on_key_down</code>, change <code>dx</code> and <code>dy</code>; the arrow opposite to the direction now doesn't count, otherwise the snake would bite itself.</p>
<p>The drawing is in four small functions. <code>field()</code> colours the background <code>"#10261a"</code> and, with two <code>for</code>s one inside the other, goes over the squares where <code>(x + y) % 2</code> is 1 with <code>"#162b20"</code>: a chessboard of two dark greens comes out. <code>square(cell, colour)</code> draws a piece of the snake, and <code>dot(cell, colour)</code> the apple: a circle of radius 12 in the middle of the square, at <code>(x * 30 + 15, y * 30 + 15)</code>, with <code>screen.draw.filled_circle</code>. <code>draw_snake(body)</code> makes the stripes counting from the head: the piece <code>k</code> of the list is <code>len(body) - 1 - k</code> steps from the head, and when <code>(len(body) - k) % 2</code> is 0 it's <code>"#6fd39a"</code>, otherwise <code>"#4fb57e"</code>; then it draws the head again, <code>"#b5f27a"</code>, with two <code>"#10261a"</code> eyes of radius 4 at <code>(x * 30 + 10, y * 30 + 10)</code> and <code>(x * 30 + 20, y * 30 + 10)</code>.</p>
<p><code>draw()</code> calls <code>field()</code>, draws the <code>"#e53935"</code> apple and the snake, and at the top left writes <code>Apples: 0</code> with the apples eaten. When the snake crashes or bites itself, <code>step()</code> doesn't move it any more and <code>GAME OVER</code> appears, in the middle: with <code>center=(300, 180)</code> instead of the position, the middle of the text goes at that point. On a phone the arrows show up beside the game.</p>`],
    task: `Take Snake into the window as above, just like the preview: 600 × 360, the chessboard field, the body starting from [[5, 7], [6, 7], [7, 7]] going right, a step every 0.2 seconds with <code>clock</code>, the arrows (but not the opposite one), the apples from the list [[12, 7], [12, 3], [4, 3]], one after the other and then from the start again, the round apple, the striped snake with its head and eyes, in the colours above, the text <code>Apples:</code> and <code>GAME OVER</code> at the end. When you close the window, I'll test it: letting it go, turning, eating the apple and crashing, and I'll look at the drawing.`,
    solution: `# Snake, part 5: in a window
import pgzrun

CELL = 30
cols = 20
rows = 12
WIDTH = cols * CELL
HEIGHT = rows * CELL

body = [[5, 7], [6, 7], [7, 7]]
dx = 1
dy = 0
apples = [[12, 7], [12, 3], [4, 3]]
eaten = 0
apple = apples[0]
over = False


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


def square(cell, colour):
    screen.draw.filled_rect(Rect((cell[0] * CELL + 3, cell[1] * CELL + 3), (CELL - 6, CELL - 6)), colour)


def dot(cell, colour):
    screen.draw.filled_circle((cell[0] * CELL + 15, cell[1] * CELL + 15), 12, colour)


def field():
    screen.fill("#10261a")
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELL, y * CELL), (CELL, CELL)), "#162b20")


def draw_snake(body):
    for k in range(len(body)):
        if (len(body) - k) % 2 == 0:
            square(body[k], "#6fd39a")
        else:
            square(body[k], "#4fb57e")
    head = body[-1]
    square(head, "#b5f27a")
    screen.draw.filled_circle((head[0] * CELL + 10, head[1] * CELL + 10), 4, "#10261a")
    screen.draw.filled_circle((head[0] * CELL + 20, head[1] * CELL + 10), 4, "#10261a")


def draw():
    field()
    dot(apple, "#e53935")
    draw_snake(body)
    screen.draw.text(f"Apples: {eaten}", (10, 10))
    if over:
        screen.draw.text("GAME OVER", center=(300, 180))


def on_key_down(key):
    global dx, dy
    if key == keys.UP and dy != 1:
        dx = 0
        dy = -1
    elif key == keys.DOWN and dy != -1:
        dx = 0
        dy = 1
    elif key == keys.LEFT and dx != 1:
        dx = -1
        dy = 0
    elif key == keys.RIGHT and dx != -1:
        dx = 1
        dy = 0


def step():
    global apple, eaten, over
    if over:
        return
    head = body[-1]
    new_head = [head[0] + dx, head[1] + dy]
    if crash(new_head, body) != "":
        over = True
        return
    body.append(new_head)
    if new_head == apple:
        eaten += 1
        apple = apples[eaten % len(apples)]
    else:
        body.remove(body[0])


clock.schedule_interval(step, 0.2)
pgzrun.go()`,
    hints: ["Which variables does step() need to move the head, and who changes them? How do you tell the arrow opposite to the direction now?",
      "At the top import pgzrun, WIDTH, HEIGHT, the body, dx and dy, the apples and a variable for the end of the game. In step(), with global, the new head is the last one plus dx and dy: if crash finds something the game is over, otherwise append and, on the apple, the next apple, otherwise remove the tail. In on_key_down an if for each arrow, checking you don't go backwards. For the drawing, square, dot, field and draw_snake, called from draw(). At the bottom the clock with step and 0.2, then pgzrun.go()."],
    check: (o, c) => !pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK]),
    why: (o, c) => pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK]),
    tests: snakeWinTests("en")
  }
},
{
  id: "build5a", build: true, part: 6, from: "build4", needs: "full", teaches: [], file: ["costruisci_snake_6.py", "build_snake_6.py"],
  it: {
    title: "Costruisci: Snake, parte 6",
    theory: [
`<p>Parte 6: con il modulo <code>random</code> la mela smette di seguire una lista e compare in un posto <b>a caso</b>: <code>random.randint(0, larghezza - 1)</code> per la x e <code>random.randint(0, altezza - 1)</code> per la y, proprio in quest'ordine.</p>
<p>C'è un però: il posto scelto potrebbe essere sotto il serpente. Allora scegli di nuovo, finché non esce un quadretto libero: è un ciclo <code>while True</code> che esce con <code>return</code> appena la cella non è nel corpo. Mettilo in una funzione, <code>nuova_mela()</code>, che usi due volte: per la prima mela e ogni volta che ne mangi una.</p>`],
    task: `Togli la lista delle mele e scrivi <code>nuova_mela()</code>: restituisce una cella a caso, prima la x e poi la y, che non sia nel corpo. Usala per la prima mela e ogni volta che ne mangi una; il resto non cambia. Con dei dadi truccati proverò che la mela non compare mai sopra il serpente e non esce dal campo.`,
    solution: `# Snake, parte 6: la mela a caso
import pgzrun
import random

CELLA = 30
larghezza = 20
altezza = 12
WIDTH = larghezza * CELLA
HEIGHT = altezza * CELLA

corpo = [[5, 7], [6, 7], [7, 7]]
dx = 1
dy = 0
mangiate = 0
finita = False


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


def nuova_mela():
    while True:
        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]
        if cella not in corpo:
            return cella


mela = nuova_mela()


def quadretto(cella, colore):
    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (CELLA - 6, CELLA - 6)), colore)


def pallino(cella, colore):
    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)


def campo():
    screen.fill("#10261a")
    for x in range(larghezza):
        for y in range(altezza):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELLA, y * CELLA), (CELLA, CELLA)), "#162b20")


def disegna_serpente(corpo):
    for k in range(len(corpo)):
        if (len(corpo) - k) % 2 == 0:
            quadretto(corpo[k], "#6fd39a")
        else:
            quadretto(corpo[k], "#4fb57e")
    testa = corpo[-1]
    quadretto(testa, "#b5f27a")
    screen.draw.filled_circle((testa[0] * CELLA + 10, testa[1] * CELLA + 10), 4, "#10261a")
    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")


def draw():
    campo()
    pallino(mela, "#e53935")
    disegna_serpente(corpo)
    screen.draw.text(f"Mele: {mangiate}", (10, 10))
    if finita:
        screen.draw.text("GAME OVER", center=(300, 180))


def on_key_down(key):
    global dx, dy
    if key == keys.UP and dy != 1:
        dx = 0
        dy = -1
    elif key == keys.DOWN and dy != -1:
        dx = 0
        dy = 1
    elif key == keys.LEFT and dx != 1:
        dx = -1
        dy = 0
    elif key == keys.RIGHT and dx != -1:
        dx = 1
        dy = 0


def passo():
    global mela, mangiate, finita
    if finita:
        return
    testa = corpo[-1]
    nuova = [testa[0] + dx, testa[1] + dy]
    if scontro(nuova, corpo) != "":
        finita = True
        return
    corpo.append(nuova)
    if nuova == mela:
        mangiate += 1
        mela = nuova_mela()
    else:
        corpo.remove(corpo[0])


clock.schedule_interval(passo, 0.2)
pgzrun.go()`,
    hints: ["Cosa deve fare la funzione se la cella uscita a caso è sul serpente? In quali due momenti la chiami?",
      "In cima import random. In def nuova_mela() un while True: la cella è una lista con due randint, da 0 alla larghezza meno 1 e da 0 all'altezza meno 1, e se non è nel corpo la restituisci. Dopo la funzione dai alla mela quello che restituisce, e lo stesso in passo() al posto della mela presa dalla lista."],
    check: (o, c) => !pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM]),
    why: (o, c) => pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM]),
    tests: (c) => snakeAppleTests("it")(c).concat(snakeWinTests("it")(c).slice(2, 4))
  },
  en: {
    title: "Build: Snake, part 6",
    theory: [
`<p>Part 6: with the <code>random</code> module the apple stops following a list and appears in a <b>random</b> place: <code>random.randint(0, cols - 1)</code> for x and <code>random.randint(0, rows - 1)</code> for y, in exactly this order.</p>
<p>There's a catch: the place chosen might be under the snake. Then choose again, until a free square comes up: it's a <code>while True</code> loop that leaves with <code>return</code> as soon as the cell isn't in the body. Put it in a function, <code>new_apple()</code>, that you use twice: for the first apple and every time you eat one.</p>`],
    task: `Take away the list of apples and write <code>new_apple()</code>: it gives back a random cell, first x and then y, that isn't in the body. Use it for the first apple and every time you eat one; the rest doesn't change. With loaded dice I'll check that the apple never appears on top of the snake and doesn't go out of the field.`,
    solution: `# Snake, part 6: a random apple
import pgzrun
import random

CELL = 30
cols = 20
rows = 12
WIDTH = cols * CELL
HEIGHT = rows * CELL

body = [[5, 7], [6, 7], [7, 7]]
dx = 1
dy = 0
eaten = 0
over = False


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


def new_apple():
    while True:
        cell = [random.randint(0, cols - 1), random.randint(0, rows - 1)]
        if cell not in body:
            return cell


apple = new_apple()


def square(cell, colour):
    screen.draw.filled_rect(Rect((cell[0] * CELL + 3, cell[1] * CELL + 3), (CELL - 6, CELL - 6)), colour)


def dot(cell, colour):
    screen.draw.filled_circle((cell[0] * CELL + 15, cell[1] * CELL + 15), 12, colour)


def field():
    screen.fill("#10261a")
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELL, y * CELL), (CELL, CELL)), "#162b20")


def draw_snake(body):
    for k in range(len(body)):
        if (len(body) - k) % 2 == 0:
            square(body[k], "#6fd39a")
        else:
            square(body[k], "#4fb57e")
    head = body[-1]
    square(head, "#b5f27a")
    screen.draw.filled_circle((head[0] * CELL + 10, head[1] * CELL + 10), 4, "#10261a")
    screen.draw.filled_circle((head[0] * CELL + 20, head[1] * CELL + 10), 4, "#10261a")


def draw():
    field()
    dot(apple, "#e53935")
    draw_snake(body)
    screen.draw.text(f"Apples: {eaten}", (10, 10))
    if over:
        screen.draw.text("GAME OVER", center=(300, 180))


def on_key_down(key):
    global dx, dy
    if key == keys.UP and dy != 1:
        dx = 0
        dy = -1
    elif key == keys.DOWN and dy != -1:
        dx = 0
        dy = 1
    elif key == keys.LEFT and dx != 1:
        dx = -1
        dy = 0
    elif key == keys.RIGHT and dx != -1:
        dx = 1
        dy = 0


def step():
    global apple, eaten, over
    if over:
        return
    head = body[-1]
    new_head = [head[0] + dx, head[1] + dy]
    if crash(new_head, body) != "":
        over = True
        return
    body.append(new_head)
    if new_head == apple:
        eaten += 1
        apple = new_apple()
    else:
        body.remove(body[0])


clock.schedule_interval(step, 0.2)
pgzrun.go()`,
    hints: ["What must the function do if the random cell is on the snake? At which two moments do you call it?",
      "At the top import random. In def new_apple() a while True: the cell is a list with two randint, from 0 to the columns minus 1 and from 0 to the rows minus 1, and if it isn't in the body you give it back. After the function give the apple what it gives back, and the same in step() instead of the apple taken from the list."],
    check: (o, c) => !pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM]),
    why: (o, c) => pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM]),
    tests: (c) => snakeAppleTests("en")(c).concat(snakeWinTests("en")(c).slice(2, 4))
  }
},
{
  id: "build5", build: true, part: 7, from: "build5a", needs: "full", teaches: [], file: ["costruisci_snake_7.py", "build_snake_7.py"],
  it: {
    title: "Costruisci: Snake, parte 7",
    theory: [
`<p>Parte 7: Snake diventa un gioco con dei <b>record</b> da battere, e lo fai con i dizionari. Le velocità hanno un nome: <code>velocita = {"lenta": 0.25, "media": 0.15, "veloce": 0.08}</code> dice quanti secondi passano tra un passo e l'altro. I record, uno per velocità, stanno in <code>record = {"lenta": 0, "media": 0, "veloce": 0}</code>.</p>
<p>Il gioco ora ha tre momenti, e una variabile <code>stato</code> dice in quale sei. <code>"menu"</code>: scegli la velocità con i tasti 1, 2 e 3, che in Pygame Zero sono <code>keys.K_1</code>, <code>keys.K_2</code> e <code>keys.K_3</code>. <code>"gioco"</code>: il serpente corre. <code>"fine"</code>: dopo lo scontro, finché Spazio non ti riporta al menu. <code>draw()</code> e <code>on_key_down</code> fanno cose diverse a seconda dello stato.</p>
<p>Una partita nuova rimette a posto serpente, direzione, punti e mela, e fa partire il passo con la velocità scelta: <code>clock.schedule_interval(passo, velocita[nome])</code>. A fine partita il passo si ferma con <code>clock.unschedule(passo)</code> e, se i punti superano il record di quella velocità, il record si aggiorna. Ogni mela vale un punto, scritto in alto come <code>Punti: 0</code>. Le scritte del menu e della fine vanno al centro, con <code>center=</code> come <code>GAME OVER</code>, sopra il campo a scacchi; <code>SNAKE</code> è più grande, con <code>fontsize=48</code>, e verde come la testa, <code>color="#b5f27a"</code>.</p>`],
    task: `Aggiungi il menu, le velocità e i record, come qui sopra. Nel menu scrivi <code>SNAKE</code>, le tre velocità con i loro tasti (<code>1 lenta</code>, <code>2 media</code>, <code>3 veloce</code>) e i record; durante la partita <code>Punti:</code> con i punti; alla fine <code>GAME OVER</code>, il record di quella velocità e che con Spazio si torna al menu. Il dizionario dei record si chiama <code>record</code>. Proverò le tre velocità, i punti, il record e il ritorno al menu.`,
    solution: `# Snake, parte 7: punti e record
import pgzrun
import random

CELLA = 30
larghezza = 20
altezza = 12
WIDTH = larghezza * CELLA
HEIGHT = altezza * CELLA

velocita = {"lenta": 0.25, "media": 0.15, "veloce": 0.08}
record = {"lenta": 0, "media": 0, "veloce": 0}
livello = "media"
stato = "menu"
corpo = [[5, 7], [6, 7], [7, 7]]
dx = 1
dy = 0
punti = 0
mela = [0, 0]


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


def nuova_mela():
    while True:
        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]
        if cella not in corpo:
            return cella


def nuova_partita(nome):
    global livello, corpo, dx, dy, punti, mela, stato
    livello = nome
    corpo = [[5, 7], [6, 7], [7, 7]]
    dx = 1
    dy = 0
    punti = 0
    mela = nuova_mela()
    stato = "gioco"
    clock.schedule_interval(passo, velocita[nome])


def fine_partita():
    global stato
    stato = "fine"
    clock.unschedule(passo)
    if punti > record[livello]:
        record[livello] = punti


def quadretto(cella, colore):
    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (CELLA - 6, CELLA - 6)), colore)


def pallino(cella, colore):
    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)


def campo():
    screen.fill("#10261a")
    for x in range(larghezza):
        for y in range(altezza):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELLA, y * CELLA), (CELLA, CELLA)), "#162b20")


def disegna_serpente(corpo):
    for k in range(len(corpo)):
        if (len(corpo) - k) % 2 == 0:
            quadretto(corpo[k], "#6fd39a")
        else:
            quadretto(corpo[k], "#4fb57e")
    testa = corpo[-1]
    quadretto(testa, "#b5f27a")
    screen.draw.filled_circle((testa[0] * CELLA + 10, testa[1] * CELLA + 10), 4, "#10261a")
    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")


def draw():
    campo()
    if stato == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Scegli la velocità:", center=(300, 130))
        screen.draw.text("1 lenta   2 media   3 veloce", center=(300, 165))
        y = 220
        for nome, valore in record.items():
            screen.draw.text(f"Record {nome}: {valore}", center=(300, y))
            y += 30
        return
    pallino(mela, "#e53935")
    disegna_serpente(corpo)
    screen.draw.text(f"Punti: {punti}", (10, 10))
    if stato == "fine":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {livello}: {record[livello]}", center=(300, 180))
        screen.draw.text("Spazio per tornare al menu", center=(300, 220))


def on_key_down(key):
    global dx, dy, stato
    if stato == "menu":
        if key == keys.K_1:
            nuova_partita("lenta")
        elif key == keys.K_2:
            nuova_partita("media")
        elif key == keys.K_3:
            nuova_partita("veloce")
    elif stato == "fine":
        if key == keys.SPACE:
            stato = "menu"
    elif key == keys.UP and dy != 1:
        dx = 0
        dy = -1
    elif key == keys.DOWN and dy != -1:
        dx = 0
        dy = 1
    elif key == keys.LEFT and dx != 1:
        dx = -1
        dy = 0
    elif key == keys.RIGHT and dx != -1:
        dx = 1
        dy = 0


def passo():
    global mela, punti
    testa = corpo[-1]
    nuova = [testa[0] + dx, testa[1] + dy]
    if scontro(nuova, corpo) != "":
        fine_partita()
        return
    corpo.append(nuova)
    if nuova == mela:
        punti += 1
        mela = nuova_mela()
    else:
        corpo.remove(corpo[0])


pgzrun.go()`,
    hints: ["Cosa cambia da uno stato all'altro, e chi lo cambia? Cosa deve rimettere a posto una partita nuova, e cosa deve fare la fine di una partita?",
      "In cima i due dizionari, lo stato che parte da menu e il livello scelto. Una funzione nuova_partita(nome) che, con global, rimette corpo, dx, dy, punti e mela, passa allo stato di gioco e fa partire passo con la velocità di quel nome. Una funzione per la fine che ferma passo, cambia lo stato e aggiorna il record se serve. draw() e on_key_down cominciano guardando lo stato."],
    check: (o, c) => !pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE]),
    why: (o, c) => pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE]),
    tests: snakeMenuTests("it", "record")
  },
  en: {
    title: "Build: Snake, part 7",
    theory: [
`<p>Part 7: Snake becomes a game with <b>records</b> to beat, and you do it with dictionaries. The speeds have names: <code>speeds = {"slow": 0.25, "medium": 0.15, "fast": 0.08}</code> says how many seconds go by between one step and the next. The records, one per speed, are in <code>records = {"slow": 0, "medium": 0, "fast": 0}</code>.</p>
<p>The game now has three moments, and a variable <code>state</code> says which one you're in. <code>"menu"</code>: you choose the speed with the keys 1, 2 and 3, which in Pygame Zero are <code>keys.K_1</code>, <code>keys.K_2</code> and <code>keys.K_3</code>. <code>"game"</code>: the snake runs. <code>"over"</code>: after the crash, until Space takes you back to the menu. <code>draw()</code> and <code>on_key_down</code> do different things depending on the state.</p>
<p>A new game puts the snake, the direction, the points and the apple back in place, and starts the step at the chosen speed: <code>clock.schedule_interval(step, speeds[name])</code>. At the end of a game the step stops with <code>clock.unschedule(step)</code> and, if the points beat the record for that speed, the record is updated. Every apple is worth one point, written at the top as <code>Points: 0</code>. The texts of the menu and of the end go in the middle, with <code>center=</code> like <code>GAME OVER</code>, on top of the chessboard field; <code>SNAKE</code> is bigger, with <code>fontsize=48</code>, and green like the head, <code>color="#b5f27a"</code>.</p>`],
    task: `Add the menu, the speeds and the records, as above. In the menu write <code>SNAKE</code>, the three speeds with their keys (<code>1 slow</code>, <code>2 medium</code>, <code>3 fast</code>) and the records; during the game <code>Points:</code> with the points; at the end <code>GAME OVER</code>, the record for that speed and that Space goes back to the menu. The dictionary of the records is called <code>records</code>. I'll test the three speeds, the points, the record and going back to the menu.`,
    solution: `# Snake, part 7: points and records
import pgzrun
import random

CELL = 30
cols = 20
rows = 12
WIDTH = cols * CELL
HEIGHT = rows * CELL

speeds = {"slow": 0.25, "medium": 0.15, "fast": 0.08}
records = {"slow": 0, "medium": 0, "fast": 0}
level = "medium"
state = "menu"
body = [[5, 7], [6, 7], [7, 7]]
dx = 1
dy = 0
points = 0
apple = [0, 0]


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


def new_apple():
    while True:
        cell = [random.randint(0, cols - 1), random.randint(0, rows - 1)]
        if cell not in body:
            return cell


def new_game(name):
    global level, body, dx, dy, points, apple, state
    level = name
    body = [[5, 7], [6, 7], [7, 7]]
    dx = 1
    dy = 0
    points = 0
    apple = new_apple()
    state = "game"
    clock.schedule_interval(step, speeds[name])


def end_game():
    global state
    state = "over"
    clock.unschedule(step)
    if points > records[level]:
        records[level] = points


def square(cell, colour):
    screen.draw.filled_rect(Rect((cell[0] * CELL + 3, cell[1] * CELL + 3), (CELL - 6, CELL - 6)), colour)


def dot(cell, colour):
    screen.draw.filled_circle((cell[0] * CELL + 15, cell[1] * CELL + 15), 12, colour)


def field():
    screen.fill("#10261a")
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELL, y * CELL), (CELL, CELL)), "#162b20")


def draw_snake(body):
    for k in range(len(body)):
        if (len(body) - k) % 2 == 0:
            square(body[k], "#6fd39a")
        else:
            square(body[k], "#4fb57e")
    head = body[-1]
    square(head, "#b5f27a")
    screen.draw.filled_circle((head[0] * CELL + 10, head[1] * CELL + 10), 4, "#10261a")
    screen.draw.filled_circle((head[0] * CELL + 20, head[1] * CELL + 10), 4, "#10261a")


def draw():
    field()
    if state == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Choose the speed:", center=(300, 130))
        screen.draw.text("1 slow   2 medium   3 fast", center=(300, 165))
        y = 220
        for name, value in records.items():
            screen.draw.text(f"Record {name}: {value}", center=(300, y))
            y += 30
        return
    dot(apple, "#e53935")
    draw_snake(body)
    screen.draw.text(f"Points: {points}", (10, 10))
    if state == "over":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {level}: {records[level]}", center=(300, 180))
        screen.draw.text("Space for the menu", center=(300, 220))


def on_key_down(key):
    global dx, dy, state
    if state == "menu":
        if key == keys.K_1:
            new_game("slow")
        elif key == keys.K_2:
            new_game("medium")
        elif key == keys.K_3:
            new_game("fast")
    elif state == "over":
        if key == keys.SPACE:
            state = "menu"
    elif key == keys.UP and dy != 1:
        dx = 0
        dy = -1
    elif key == keys.DOWN and dy != -1:
        dx = 0
        dy = 1
    elif key == keys.LEFT and dx != 1:
        dx = -1
        dy = 0
    elif key == keys.RIGHT and dx != -1:
        dx = 1
        dy = 0


def step():
    global apple, points
    head = body[-1]
    new_head = [head[0] + dx, head[1] + dy]
    if crash(new_head, body) != "":
        end_game()
        return
    body.append(new_head)
    if new_head == apple:
        points += 1
        apple = new_apple()
    else:
        body.remove(body[0])


pgzrun.go()`,
    hints: ["What changes from one state to the other, and who changes it? What must a new game put back in place, and what must the end of a game do?",
      "At the top the two dictionaries, the state starting from menu and the chosen level. A function new_game(name) that, with global, puts back body, dx, dy, points and apple, moves to the game state and starts step at that name's speed. A function for the end that stops step, changes the state and updates the record if needed. draw() and on_key_down start by looking at the state."],
    check: (o, c) => !pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE]),
    why: (o, c) => pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE]),
    tests: snakeMenuTests("en", "records")
  }
},
{
  id: "build6a", build: true, part: 8, from: "build5", needs: "full", teaches: [], file: ["costruisci_snake_8.py", "build_snake_8.py"],
  it: {
    title: "Costruisci: Snake, parte 8",
    theory: [
`<p>Parte 8: tutto quello che riguarda il serpente va in una <b>classe</b>, <code>Serpente</code>. Un oggetto tiene insieme i suoi dati, il corpo e la direzione, e i metodi che li usano:</p>
<ul><li><code>__init__(self, corpo)</code> salva il corpo e parte verso destra, con <code>self.dx</code> a 1 e <code>self.dy</code> a 0;</li>
<li><code>testa(self)</code> restituisce l'ultima posizione del corpo;</li>
<li><code>prossima(self)</code> restituisce la cella dove andrà la testa al prossimo passo;</li>
<li><code>gira(self, dx, dy)</code> cambia direzione, ma non se è quella opposta;</li>
<li><code>avanza(self, cresce)</code> aggiunge la testa nuova e, se <code>cresce</code> è falso, toglie la coda.</li></ul>
<p>Il resto del gioco non tocca più il corpo da solo: crea un <code>Serpente</code> a ogni partita, le frecce chiamano <code>gira</code>, e <code>passo()</code> chiede <code>prossima()</code>, controlla lo scontro e poi chiama <code>avanza</code>, dicendogli se la nuova testa è sulla mela. Le variabili <code>dx</code> e <code>dy</code> fuori dalla classe non servono più.</p>`],
    task: `Scrivi la classe <code>Serpente</code> con i cinque metodi qui sopra e usala nel gioco, in una variabile <code>serpente</code>, al posto del corpo e di dx e dy. Il gioco resta uguale. Proverò la classe da sola e poi qualche partita.`,
    solution: `# Snake, parte 8: il serpente è un oggetto
import pgzrun
import random

CELLA = 30
larghezza = 20
altezza = 12
WIDTH = larghezza * CELLA
HEIGHT = altezza * CELLA


class Serpente:
    def __init__(self, corpo):
        self.corpo = corpo
        self.dx = 1
        self.dy = 0

    def testa(self):
        return self.corpo[-1]

    def prossima(self):
        t = self.testa()
        return [t[0] + self.dx, t[1] + self.dy]

    def gira(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def avanza(self, cresce):
        self.corpo.append(self.prossima())
        if not cresce:
            self.corpo.remove(self.corpo[0])


velocita = {"lenta": 0.25, "media": 0.15, "veloce": 0.08}
record = {"lenta": 0, "media": 0, "veloce": 0}
livello = "media"
stato = "menu"
serpente = Serpente([[5, 7], [6, 7], [7, 7]])
punti = 0
mela = [0, 0]


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


def nuova_mela():
    while True:
        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]
        if cella not in serpente.corpo:
            return cella


def nuova_partita(nome):
    global livello, serpente, punti, mela, stato
    livello = nome
    serpente = Serpente([[5, 7], [6, 7], [7, 7]])
    punti = 0
    mela = nuova_mela()
    stato = "gioco"
    clock.schedule_interval(passo, velocita[nome])


def fine_partita():
    global stato
    stato = "fine"
    clock.unschedule(passo)
    if punti > record[livello]:
        record[livello] = punti


def quadretto(cella, colore):
    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (CELLA - 6, CELLA - 6)), colore)


def pallino(cella, colore):
    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)


def campo():
    screen.fill("#10261a")
    for x in range(larghezza):
        for y in range(altezza):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELLA, y * CELLA), (CELLA, CELLA)), "#162b20")


def disegna_serpente(corpo):
    for k in range(len(corpo)):
        if (len(corpo) - k) % 2 == 0:
            quadretto(corpo[k], "#6fd39a")
        else:
            quadretto(corpo[k], "#4fb57e")
    testa = corpo[-1]
    quadretto(testa, "#b5f27a")
    screen.draw.filled_circle((testa[0] * CELLA + 10, testa[1] * CELLA + 10), 4, "#10261a")
    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")


def draw():
    campo()
    if stato == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Scegli la velocità:", center=(300, 130))
        screen.draw.text("1 lenta   2 media   3 veloce", center=(300, 165))
        y = 220
        for nome, valore in record.items():
            screen.draw.text(f"Record {nome}: {valore}", center=(300, y))
            y += 30
        return
    pallino(mela, "#e53935")
    disegna_serpente(serpente.corpo)
    screen.draw.text(f"Punti: {punti}", (10, 10))
    if stato == "fine":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {livello}: {record[livello]}", center=(300, 180))
        screen.draw.text("Spazio per tornare al menu", center=(300, 220))


def on_key_down(key):
    global stato
    if stato == "menu":
        if key == keys.K_1:
            nuova_partita("lenta")
        elif key == keys.K_2:
            nuova_partita("media")
        elif key == keys.K_3:
            nuova_partita("veloce")
    elif stato == "fine":
        if key == keys.SPACE:
            stato = "menu"
    elif key == keys.UP:
        serpente.gira(0, -1)
    elif key == keys.DOWN:
        serpente.gira(0, 1)
    elif key == keys.LEFT:
        serpente.gira(-1, 0)
    elif key == keys.RIGHT:
        serpente.gira(1, 0)


def passo():
    global mela, punti
    nuova = serpente.prossima()
    if scontro(nuova, serpente.corpo) != "":
        fine_partita()
        return
    mangia = nuova == mela
    serpente.avanza(mangia)
    if mangia:
        punti += 1
        mela = nuova_mela()


pgzrun.go()`,
    hints: ["Quali variabili del gioco diventano attributi dell'oggetto? In quali punti del gioco usavi il corpo o la direzione, e quale metodo li sostituisce?",
      "In __init__ salva il corpo in self.corpo, poi self.dx e self.dy. testa restituisce l'ultimo elemento del corpo; prossima la testa più self.dx e self.dy; gira cambia i due attributi solo se non sono l'opposto di quelli di adesso; avanza fa append della prossima cella e, se non cresce, remove del primo pezzo. Nel gioco crea il serpente in nuova_partita e usa i suoi metodi."],
    check: (o, c) => !pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.it)),
    why: (o, c) => pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.it)),
    tests: (c) => snakeClassTests("it")(c).concat(snakeMenuTests("it", "record")(c).slice(2, 3), snakeMenuTests("it", "record")(c).slice(4))
  },
  en: {
    title: "Build: Snake, part 8",
    theory: [
`<p>Part 8: everything about the snake goes into a <b>class</b>, <code>Snake</code>. An object keeps its data together, the body and the direction, and the methods that use them:</p>
<ul><li><code>__init__(self, body)</code> saves the body and starts going right, with <code>self.dx</code> at 1 and <code>self.dy</code> at 0;</li>
<li><code>head(self)</code> gives back the last position of the body;</li>
<li><code>next_cell(self)</code> gives back the cell the head will go to at the next step;</li>
<li><code>turn(self, dx, dy)</code> changes direction, but not if it's the opposite one;</li>
<li><code>advance(self, grows)</code> adds the new head and, if <code>grows</code> is false, takes away the tail.</li></ul>
<p>The rest of the game doesn't touch the body by itself any more: it makes a <code>Snake</code> at every game, the arrows call <code>turn</code>, and <code>step()</code> asks for <code>next_cell()</code>, checks for a crash and then calls <code>advance</code>, telling it whether the new head is on the apple. The variables <code>dx</code> and <code>dy</code> outside the class aren't needed any more.</p>`],
    task: `Write the class <code>Snake</code> with the five methods above and use it in the game, in a variable <code>snake</code>, instead of the body and dx and dy. The game stays the same. I'll test the class on its own and then a few games.`,
    solution: `# Snake, part 8: the snake is an object
import pgzrun
import random

CELL = 30
cols = 20
rows = 12
WIDTH = cols * CELL
HEIGHT = rows * CELL


class Snake:
    def __init__(self, body):
        self.body = body
        self.dx = 1
        self.dy = 0

    def head(self):
        return self.body[-1]

    def next_cell(self):
        t = self.head()
        return [t[0] + self.dx, t[1] + self.dy]

    def turn(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def advance(self, grows):
        self.body.append(self.next_cell())
        if not grows:
            self.body.remove(self.body[0])


speeds = {"slow": 0.25, "medium": 0.15, "fast": 0.08}
records = {"slow": 0, "medium": 0, "fast": 0}
level = "medium"
state = "menu"
snake = Snake([[5, 7], [6, 7], [7, 7]])
points = 0
apple = [0, 0]


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


def new_apple():
    while True:
        cell = [random.randint(0, cols - 1), random.randint(0, rows - 1)]
        if cell not in snake.body:
            return cell


def new_game(name):
    global level, snake, points, apple, state
    level = name
    snake = Snake([[5, 7], [6, 7], [7, 7]])
    points = 0
    apple = new_apple()
    state = "game"
    clock.schedule_interval(step, speeds[name])


def end_game():
    global state
    state = "over"
    clock.unschedule(step)
    if points > records[level]:
        records[level] = points


def square(cell, colour):
    screen.draw.filled_rect(Rect((cell[0] * CELL + 3, cell[1] * CELL + 3), (CELL - 6, CELL - 6)), colour)


def dot(cell, colour):
    screen.draw.filled_circle((cell[0] * CELL + 15, cell[1] * CELL + 15), 12, colour)


def field():
    screen.fill("#10261a")
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELL, y * CELL), (CELL, CELL)), "#162b20")


def draw_snake(body):
    for k in range(len(body)):
        if (len(body) - k) % 2 == 0:
            square(body[k], "#6fd39a")
        else:
            square(body[k], "#4fb57e")
    head = body[-1]
    square(head, "#b5f27a")
    screen.draw.filled_circle((head[0] * CELL + 10, head[1] * CELL + 10), 4, "#10261a")
    screen.draw.filled_circle((head[0] * CELL + 20, head[1] * CELL + 10), 4, "#10261a")


def draw():
    field()
    if state == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Choose the speed:", center=(300, 130))
        screen.draw.text("1 slow   2 medium   3 fast", center=(300, 165))
        y = 220
        for name, value in records.items():
            screen.draw.text(f"Record {name}: {value}", center=(300, y))
            y += 30
        return
    dot(apple, "#e53935")
    draw_snake(snake.body)
    screen.draw.text(f"Points: {points}", (10, 10))
    if state == "over":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {level}: {records[level]}", center=(300, 180))
        screen.draw.text("Space for the menu", center=(300, 220))


def on_key_down(key):
    global state
    if state == "menu":
        if key == keys.K_1:
            new_game("slow")
        elif key == keys.K_2:
            new_game("medium")
        elif key == keys.K_3:
            new_game("fast")
    elif state == "over":
        if key == keys.SPACE:
            state = "menu"
    elif key == keys.UP:
        snake.turn(0, -1)
    elif key == keys.DOWN:
        snake.turn(0, 1)
    elif key == keys.LEFT:
        snake.turn(-1, 0)
    elif key == keys.RIGHT:
        snake.turn(1, 0)


def step():
    global apple, points
    new_head = snake.next_cell()
    if crash(new_head, snake.body) != "":
        end_game()
        return
    eats = new_head == apple
    snake.advance(eats)
    if eats:
        points += 1
        apple = new_apple()


pgzrun.go()`,
    hints: ["Which variables of the game become attributes of the object? Where in the game did you use the body or the direction, and which method takes their place?",
      "In __init__ save the body in self.body, then self.dx and self.dy. head gives back the last item of the body; next_cell the head plus self.dx and self.dy; turn changes the two attributes only if they aren't the opposite of the ones now; advance appends the next cell and, if it doesn't grow, removes the first piece. In the game make the snake in new_game and use its methods."],
    check: (o, c) => !pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.en)),
    why: (o, c) => pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, SNK_ARROWS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.en)),
    tests: (c) => snakeClassTests("en")(c).concat(snakeMenuTests("en", "records")(c).slice(2, 3), snakeMenuTests("en", "records")(c).slice(4))
  }
},
{
  id: "final", build: true, part: 9, from: "build6a", needs: "full", teaches: [], file: ["sfida_finale_snake.py", "final_challenge_snake.py"],
  it: {
    title: "Costruisci: Snake, la partita completa",
    theory: [
`<p>Parte 9, la sfida finale: la partita completa. Le mele diventano oggetti di una classe <code>Mela</code>, con una cella, un colore e i punti che valgono: le rosse 1 punto, le dorate 3. I due colori stanno in cima al programma, <code>ROSSA = "#e53935"</code> e <code>DORATA = "#ffd54f"</code>, e ogni mela si disegna con <code>pallino</code> nel suo colore. Nel campo ce ne sono sempre <b>tre</b>, in una lista <code>mele</code>: una squadra di oggetti.</p>
<p><code>nuova_mela()</code> ora restituisce una <code>Mela</code>: la cella a caso come prima, ma libera anche dalle altre mele, e il colore scelto con <code>random.choice([ROSSA, ROSSA, DORATA])</code>, così una mela su tre è dorata. Una funzione <code>occupata(cella)</code> dice se una cella è nel serpente o sotto una mela.</p>
<p>In <code>passo()</code> un <code>for</code> cerca se la nuova testa è su una delle mele: quella mangiata esce dalla lista con <code>remove</code>, i suoi punti si aggiungono e al suo posto ne arriva una nuova. E il gioco accelera: a ogni mela l'intervallo tra i passi, in <code>intervallo</code>, cala di 0.01 secondi, ma mai sotto 0.05 (con <code>max</code>). Per cambiare il ritmo fermi il passo e lo fai ripartire con l'intervallo nuovo.</p>`],
    task: `Scrivi la classe <code>Mela</code> (cella, colore e punti), metti tre mele nella lista <code>mele</code> a ogni partita, disegnale con il loro colore, conta i loro punti e, a ogni mela, accelera il passo di 0.01 secondi, fino a 0.05: l'intervallo di adesso sta in <code>intervallo</code>. Proverò con dei dadi truccati le mele dorate, i punti, il passo che accelera e le mele che non si sovrappongono.`,
    solution: `# Snake, parte 9: la partita completa
import pgzrun
import random

CELLA = 30
larghezza = 20
altezza = 12
ROSSA = "#e53935"
DORATA = "#ffd54f"
WIDTH = larghezza * CELLA
HEIGHT = altezza * CELLA


class Serpente:
    def __init__(self, corpo):
        self.corpo = corpo
        self.dx = 1
        self.dy = 0

    def testa(self):
        return self.corpo[-1]

    def prossima(self):
        t = self.testa()
        return [t[0] + self.dx, t[1] + self.dy]

    def gira(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def avanza(self, cresce):
        self.corpo.append(self.prossima())
        if not cresce:
            self.corpo.remove(self.corpo[0])


class Mela:
    def __init__(self, cella, colore):
        self.cella = cella
        self.colore = colore
        if colore == DORATA:
            self.punti = 3
        else:
            self.punti = 1


velocita = {"lenta": 0.25, "media": 0.15, "veloce": 0.08}
record = {"lenta": 0, "media": 0, "veloce": 0}
livello = "media"
stato = "menu"
serpente = Serpente([[5, 7], [6, 7], [7, 7]])
punti = 0
mele = []
intervallo = 0.15


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


def occupata(cella):
    if cella in serpente.corpo:
        return True
    for m in mele:
        if m.cella == cella:
            return True
    return False


def nuova_mela():
    while True:
        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]
        if not occupata(cella):
            return Mela(cella, random.choice([ROSSA, ROSSA, DORATA]))


def nuova_partita(nome):
    global livello, serpente, punti, mele, intervallo, stato
    livello = nome
    serpente = Serpente([[5, 7], [6, 7], [7, 7]])
    punti = 0
    mele = []
    for i in range(3):
        mele.append(nuova_mela())
    intervallo = velocita[nome]
    stato = "gioco"
    clock.schedule_interval(passo, intervallo)


def fine_partita():
    global stato
    stato = "fine"
    clock.unschedule(passo)
    if punti > record[livello]:
        record[livello] = punti


def quadretto(cella, colore):
    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (CELLA - 6, CELLA - 6)), colore)


def pallino(cella, colore):
    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)


def campo():
    screen.fill("#10261a")
    for x in range(larghezza):
        for y in range(altezza):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELLA, y * CELLA), (CELLA, CELLA)), "#162b20")


def disegna_serpente(corpo):
    for k in range(len(corpo)):
        if (len(corpo) - k) % 2 == 0:
            quadretto(corpo[k], "#6fd39a")
        else:
            quadretto(corpo[k], "#4fb57e")
    testa = corpo[-1]
    quadretto(testa, "#b5f27a")
    screen.draw.filled_circle((testa[0] * CELLA + 10, testa[1] * CELLA + 10), 4, "#10261a")
    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")


def draw():
    campo()
    if stato == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Scegli la velocità:", center=(300, 130))
        screen.draw.text("1 lenta   2 media   3 veloce", center=(300, 165))
        y = 220
        for nome, valore in record.items():
            screen.draw.text(f"Record {nome}: {valore}", center=(300, y))
            y += 30
        return
    for m in mele:
        pallino(m.cella, m.colore)
    disegna_serpente(serpente.corpo)
    screen.draw.text(f"Punti: {punti}", (10, 10))
    if stato == "fine":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {livello}: {record[livello]}", center=(300, 180))
        screen.draw.text("Spazio per tornare al menu", center=(300, 220))


def on_key_down(key):
    global stato
    if stato == "menu":
        if key == keys.K_1:
            nuova_partita("lenta")
        elif key == keys.K_2:
            nuova_partita("media")
        elif key == keys.K_3:
            nuova_partita("veloce")
    elif stato == "fine":
        if key == keys.SPACE:
            stato = "menu"
    elif key == keys.UP:
        serpente.gira(0, -1)
    elif key == keys.DOWN:
        serpente.gira(0, 1)
    elif key == keys.LEFT:
        serpente.gira(-1, 0)
    elif key == keys.RIGHT:
        serpente.gira(1, 0)


def passo():
    global punti, intervallo
    nuova = serpente.prossima()
    if scontro(nuova, serpente.corpo) != "":
        fine_partita()
        return
    mangiata = False
    for m in mele:
        if m.cella == nuova:
            mangiata = True
            punti += m.punti
            mele.remove(m)
            break
    serpente.avanza(mangiata)
    if mangiata:
        mele.append(nuova_mela())
        intervallo = max(0.05, intervallo - 0.01)
        clock.unschedule(passo)
        clock.schedule_interval(passo, intervallo)


pgzrun.go()`,
    hints: ["Cosa deve sapere ogni mela di sé? Quando ne mangi una, quali cose cambiano: la lista, i punti, la velocità?",
      "La classe Mela salva cella e colore, e i punti: 3 se il colore è DORATA, se no 1. In nuova_partita la lista parte vuota e un for ci aggiunge tre mele nuove. In passo() un for sulle mele: se la cella di una mela è la nuova testa, segni che l'hai mangiata, aggiungi i suoi punti, la togli con remove ed esci con break. Dopo avanza, se l'hai mangiata, aggiungi una mela nuova, calcoli il nuovo intervallo con max e rifai partire il passo."],
    check: (o, c) => !pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.it, SNK_APPLES.it)),
    why: (o, c) => pgzWhy(c, "it", [SNK_NOINPUT, SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.it, SNK_APPLES.it)),
    tests: (c) => snakeApplesTests("it", "intervallo")(c).concat(snakeClassTests("it")(c).slice(1, 2), snakeMenuTests("it", "record")(c).slice(0, 1))
  },
  en: {
    title: "Build: Snake, the full game",
    theory: [
`<p>Part 9, the final challenge: the full game. The apples become objects of a class <code>Apple</code>, with a cell, a colour and the points they're worth: the red ones 1 point, the gold ones 3. The two colours are at the top of the program, <code>RED = "#e53935"</code> and <code>GOLD = "#ffd54f"</code>, and every apple is drawn with <code>dot</code> in its colour. There are always <b>three</b> on the field, in a list <code>apples</code>: a team of objects.</p>
<p><code>new_apple()</code> now gives back an <code>Apple</code>: the random cell as before, but free from the other apples too, and the colour chosen with <code>random.choice([RED, RED, GOLD])</code>, so one apple in three is gold. A function <code>taken(cell)</code> says whether a cell is in the snake or under an apple.</p>
<p>In <code>step()</code> a <code>for</code> looks for whether the new head is on one of the apples: the one eaten leaves the list with <code>remove</code>, its points are added and a new one comes in its place. And the game speeds up: with every apple the time between steps, in <code>interval</code>, goes down by 0.01 seconds, but never below 0.05 (with <code>max</code>). To change the pace you stop the step and start it again with the new interval.</p>`],
    task: `Write the class <code>Apple</code> (cell, colour and points), put three apples in the list <code>apples</code> at every game, draw them in their colour, count their points and, with every apple, speed the step up by 0.01 seconds, down to 0.05: the interval now is in <code>interval</code>. With loaded dice I'll test the gold apples, the points, the step speeding up and the apples not overlapping.`,
    solution: `# Snake, part 9: the full game
import pgzrun
import random

CELL = 30
cols = 20
rows = 12
RED = "#e53935"
GOLD = "#ffd54f"
WIDTH = cols * CELL
HEIGHT = rows * CELL


class Snake:
    def __init__(self, body):
        self.body = body
        self.dx = 1
        self.dy = 0

    def head(self):
        return self.body[-1]

    def next_cell(self):
        t = self.head()
        return [t[0] + self.dx, t[1] + self.dy]

    def turn(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def advance(self, grows):
        self.body.append(self.next_cell())
        if not grows:
            self.body.remove(self.body[0])


class Apple:
    def __init__(self, cell, colour):
        self.cell = cell
        self.colour = colour
        if colour == GOLD:
            self.points = 3
        else:
            self.points = 1


speeds = {"slow": 0.25, "medium": 0.15, "fast": 0.08}
records = {"slow": 0, "medium": 0, "fast": 0}
level = "medium"
state = "menu"
snake = Snake([[5, 7], [6, 7], [7, 7]])
points = 0
apples = []
interval = 0.15


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


def taken(cell):
    if cell in snake.body:
        return True
    for m in apples:
        if m.cell == cell:
            return True
    return False


def new_apple():
    while True:
        cell = [random.randint(0, cols - 1), random.randint(0, rows - 1)]
        if not taken(cell):
            return Apple(cell, random.choice([RED, RED, GOLD]))


def new_game(name):
    global level, snake, points, apples, interval, state
    level = name
    snake = Snake([[5, 7], [6, 7], [7, 7]])
    points = 0
    apples = []
    for i in range(3):
        apples.append(new_apple())
    interval = speeds[name]
    state = "game"
    clock.schedule_interval(step, interval)


def end_game():
    global state
    state = "over"
    clock.unschedule(step)
    if points > records[level]:
        records[level] = points


def square(cell, colour):
    screen.draw.filled_rect(Rect((cell[0] * CELL + 3, cell[1] * CELL + 3), (CELL - 6, CELL - 6)), colour)


def dot(cell, colour):
    screen.draw.filled_circle((cell[0] * CELL + 15, cell[1] * CELL + 15), 12, colour)


def field():
    screen.fill("#10261a")
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELL, y * CELL), (CELL, CELL)), "#162b20")


def draw_snake(body):
    for k in range(len(body)):
        if (len(body) - k) % 2 == 0:
            square(body[k], "#6fd39a")
        else:
            square(body[k], "#4fb57e")
    head = body[-1]
    square(head, "#b5f27a")
    screen.draw.filled_circle((head[0] * CELL + 10, head[1] * CELL + 10), 4, "#10261a")
    screen.draw.filled_circle((head[0] * CELL + 20, head[1] * CELL + 10), 4, "#10261a")


def draw():
    field()
    if state == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Choose the speed:", center=(300, 130))
        screen.draw.text("1 slow   2 medium   3 fast", center=(300, 165))
        y = 220
        for name, value in records.items():
            screen.draw.text(f"Record {name}: {value}", center=(300, y))
            y += 30
        return
    for m in apples:
        dot(m.cell, m.colour)
    draw_snake(snake.body)
    screen.draw.text(f"Points: {points}", (10, 10))
    if state == "over":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {level}: {records[level]}", center=(300, 180))
        screen.draw.text("Space for the menu", center=(300, 220))


def on_key_down(key):
    global state
    if state == "menu":
        if key == keys.K_1:
            new_game("slow")
        elif key == keys.K_2:
            new_game("medium")
        elif key == keys.K_3:
            new_game("fast")
    elif state == "over":
        if key == keys.SPACE:
            state = "menu"
    elif key == keys.UP:
        snake.turn(0, -1)
    elif key == keys.DOWN:
        snake.turn(0, 1)
    elif key == keys.LEFT:
        snake.turn(-1, 0)
    elif key == keys.RIGHT:
        snake.turn(1, 0)


def step():
    global points, interval
    new_head = snake.next_cell()
    if crash(new_head, snake.body) != "":
        end_game()
        return
    got_one = False
    for m in apples:
        if m.cell == new_head:
            got_one = True
            points += m.points
            apples.remove(m)
            break
    snake.advance(got_one)
    if got_one:
        apples.append(new_apple())
        interval = max(0.05, interval - 0.01)
        clock.unschedule(step)
        clock.schedule_interval(step, interval)


pgzrun.go()`,
    hints: ["What must every apple know about itself? When you eat one, which things change: the list, the points, the speed?",
      "The Apple class saves cell and colour, and the points: 3 if the colour is GOLD, otherwise 1. In new_game the list starts empty and a for adds three new apples to it. In step() a for over the apples: if an apple's cell is the new head, note that you ate it, add its points, take it out with remove and leave with break. After advance, if you ate it, add a new apple, work out the new interval with max and start the step again."],
    check: (o, c) => !pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.en, SNK_APPLES.en)),
    why: (o, c) => pgzWhy(c, "en", [SNK_NOINPUT, SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_RANDOM, SNK_DICT, SNK_UNSCHEDULE].concat(SNK_CLASS.en, SNK_APPLES.en)),
    tests: (c) => snakeApplesTests("en", "interval")(c).concat(snakeClassTests("en")(c).slice(1, 2), snakeMenuTests("en", "records")(c).slice(0, 1))
  }
},
{
  id: "build7", build: true, part: 10, from: "final", needs: "full", teaches: [], file: ["costruisci_sul_computer.py", "build_for_your_computer.py"],
  it: {
    title: "Costruisci: Snake sul tuo computer",
    theory: [
`<p>Parte 10: Snake è finito, ed è ora di portarlo <b>sul tuo computer</b>. Il codice è lo stesso, cambia solo dove gira:</p>
<ol><li>installa Python da python.org (su Windows, durante l'installazione, spunta «Add Python to PATH»);</li>
<li>nel terminale del computer scrivi <code>pip install pgzero</code>: è la libreria di Pygame Zero, che in Arcode c'è già;</li>
<li>salva il programma in un file, per esempio <code>snake.py</code>, e nel terminale, dalla stessa cartella, scrivi <code>python snake.py</code>.</li></ol>
<p>Sul computer però non ci sono i pulsanti che Arcode mette sopra il gioco, e allora li metti nel gioco. <code>TITLE</code> dà il nome alla finestra, come <code>WIDTH</code> e <code>HEIGHT</code> le danno la misura. Il tasto P mette in pausa e fa ripartire: ferma il passo e lo riavvia, con un nuovo stato, <code>"pausa"</code>, in cui le frecce non contano. La scritta della pausa sta in mezzo al campo, magari proprio sopra il serpente: disegnale sotto un rettangolo dello stesso verde dello sfondo, <code>"#10261a"</code>, perché quello che disegni dopo copre quello che c'era prima. E Esc chiude il gioco con <code>exit()</code>, la funzione che fa finire un programma: controllalo prima di tutto il resto, così funziona in ogni stato.</p>`],
    task: `Prepara Snake per il computer: un titolo per la finestra con <code>TITLE</code>, il tasto P per la pausa (con la scritta <code>PAUSA: P per ripartire</code>, e le frecce che durante la pausa non contano) ed Esc per uscire con <code>exit()</code>. Proverò il titolo, la pausa e l'uscita. Poi, se vuoi, segui i tre passi qui sopra e gioca a Snake sul tuo computer.`,
    solution: `# Snake, parte 10: pronto per il computer
import pgzrun
import random

CELLA = 30
larghezza = 20
altezza = 12
ROSSA = "#e53935"
DORATA = "#ffd54f"
WIDTH = larghezza * CELLA
HEIGHT = altezza * CELLA
TITLE = "Snake di Ada"


class Serpente:
    def __init__(self, corpo):
        self.corpo = corpo
        self.dx = 1
        self.dy = 0

    def testa(self):
        return self.corpo[-1]

    def prossima(self):
        t = self.testa()
        return [t[0] + self.dx, t[1] + self.dy]

    def gira(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def avanza(self, cresce):
        self.corpo.append(self.prossima())
        if not cresce:
            self.corpo.remove(self.corpo[0])


class Mela:
    def __init__(self, cella, colore):
        self.cella = cella
        self.colore = colore
        if colore == DORATA:
            self.punti = 3
        else:
            self.punti = 1


velocita = {"lenta": 0.25, "media": 0.15, "veloce": 0.08}
record = {"lenta": 0, "media": 0, "veloce": 0}
livello = "media"
stato = "menu"
serpente = Serpente([[5, 7], [6, 7], [7, 7]])
punti = 0
mele = []
intervallo = 0.15


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


def occupata(cella):
    if cella in serpente.corpo:
        return True
    for m in mele:
        if m.cella == cella:
            return True
    return False


def nuova_mela():
    while True:
        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]
        if not occupata(cella):
            return Mela(cella, random.choice([ROSSA, ROSSA, DORATA]))


def nuova_partita(nome):
    global livello, serpente, punti, mele, intervallo, stato
    livello = nome
    serpente = Serpente([[5, 7], [6, 7], [7, 7]])
    punti = 0
    mele = []
    for i in range(3):
        mele.append(nuova_mela())
    intervallo = velocita[nome]
    stato = "gioco"
    clock.schedule_interval(passo, intervallo)


def fine_partita():
    global stato
    stato = "fine"
    clock.unschedule(passo)
    if punti > record[livello]:
        record[livello] = punti


def quadretto(cella, colore):
    screen.draw.filled_rect(Rect((cella[0] * CELLA + 3, cella[1] * CELLA + 3), (CELLA - 6, CELLA - 6)), colore)


def pallino(cella, colore):
    screen.draw.filled_circle((cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12, colore)


def campo():
    screen.fill("#10261a")
    for x in range(larghezza):
        for y in range(altezza):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELLA, y * CELLA), (CELLA, CELLA)), "#162b20")


def disegna_serpente(corpo):
    for k in range(len(corpo)):
        if (len(corpo) - k) % 2 == 0:
            quadretto(corpo[k], "#6fd39a")
        else:
            quadretto(corpo[k], "#4fb57e")
    testa = corpo[-1]
    quadretto(testa, "#b5f27a")
    screen.draw.filled_circle((testa[0] * CELLA + 10, testa[1] * CELLA + 10), 4, "#10261a")
    screen.draw.filled_circle((testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4, "#10261a")


def draw():
    campo()
    if stato == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Scegli la velocità:", center=(300, 130))
        screen.draw.text("1 lenta   2 media   3 veloce", center=(300, 165))
        y = 220
        for nome, valore in record.items():
            screen.draw.text(f"Record {nome}: {valore}", center=(300, y))
            y += 30
        return
    for m in mele:
        pallino(m.cella, m.colore)
    disegna_serpente(serpente.corpo)
    screen.draw.text(f"Punti: {punti}", (10, 10))
    if stato == "pausa":
        screen.draw.filled_rect(Rect((150, 160), (300, 40)), "#10261a")
        screen.draw.text("PAUSA: P per ripartire", center=(300, 180))
    if stato == "fine":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {livello}: {record[livello]}", center=(300, 180))
        screen.draw.text("Spazio per tornare al menu", center=(300, 220))


def on_key_down(key):
    global stato
    if key == keys.ESCAPE:
        exit()
    if stato == "gioco" and key == keys.P:
        stato = "pausa"
        clock.unschedule(passo)
    elif stato == "pausa" and key == keys.P:
        stato = "gioco"
        clock.schedule_interval(passo, intervallo)
    elif stato == "menu":
        if key == keys.K_1:
            nuova_partita("lenta")
        elif key == keys.K_2:
            nuova_partita("media")
        elif key == keys.K_3:
            nuova_partita("veloce")
    elif stato == "fine":
        if key == keys.SPACE:
            stato = "menu"
    elif stato == "pausa":
        return
    elif key == keys.UP:
        serpente.gira(0, -1)
    elif key == keys.DOWN:
        serpente.gira(0, 1)
    elif key == keys.LEFT:
        serpente.gira(-1, 0)
    elif key == keys.RIGHT:
        serpente.gira(1, 0)


def passo():
    global punti, intervallo
    nuova = serpente.prossima()
    if scontro(nuova, serpente.corpo) != "":
        fine_partita()
        return
    mangiata = False
    for m in mele:
        if m.cella == nuova:
            mangiata = True
            punti += m.punti
            mele.remove(m)
            break
    serpente.avanza(mangiata)
    if mangiata:
        mele.append(nuova_mela())
        intervallo = max(0.05, intervallo - 0.01)
        clock.unschedule(passo)
        clock.schedule_interval(passo, intervallo)


pgzrun.go()`,
    hints: ["In quali stati conta il tasto P, e cosa deve fare al passo? Perché Esc va controllato prima di tutto il resto?",
      "In cima TITLE con il nome che vuoi. In on_key_down, per primo: se è Esc, exit(). Poi, se lo stato è gioco e il tasto è P, lo stato diventa pausa e fermi il passo; se lo stato è pausa e il tasto è P, torna gioco e il passo riparte con l'intervallo di adesso; durante la pausa gli altri tasti non fanno niente. In draw(), nella pausa, la scritta."],
    check: (o, c) => !pgzWhy(c, "it", [SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_UNSCHEDULE].concat(SNK_COMPUTER.it)),
    why: (o, c) => pgzWhy(c, "it", [SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_UNSCHEDULE].concat(SNK_COMPUTER.it)),
    tests: (c) => snakeComputerTests("it")(c).concat(snakeApplesTests("it", "intervallo")(c).slice(1, 2))
  },
  en: {
    title: "Build: Snake on your computer",
    theory: [
`<p>Part 10: Snake is finished, and it's time to take it <b>to your computer</b>. The code is the same, only where it runs changes:</p>
<ol><li>install Python from python.org (on Windows, while installing, tick «Add Python to PATH»);</li>
<li>in the computer's terminal type <code>pip install pgzero</code>: it's the Pygame Zero library, which Arcode already has;</li>
<li>save the program in a file, for example <code>snake.py</code>, and in the terminal, from the same folder, type <code>python snake.py</code>.</li></ol>
<p>On the computer, though, there are no buttons like the ones Arcode puts above the game, so you put them in the game. <code>TITLE</code> gives the window its name, as <code>WIDTH</code> and <code>HEIGHT</code> give it its size. The P key pauses and starts again: it stops the step and starts it again, with a new state, <code>"paused"</code>, in which the arrows don't count. The pause text sits in the middle of the field, maybe right on top of the snake: draw a rectangle under it in the same green as the background, <code>"#10261a"</code>, because what you draw later covers what was there before. And Esc closes the game with <code>exit()</code>, the function that ends a program: check it before everything else, so it works in every state.</p>`],
    task: `Get Snake ready for the computer: a title for the window with <code>TITLE</code>, the P key for the pause (with the text <code>PAUSED: P to go on</code>, and the arrows not counting during the pause) and Esc to quit with <code>exit()</code>. I'll test the title, the pause and quitting. Then, if you like, follow the three steps above and play Snake on your computer.`,
    solution: `# Snake, part 10: ready for your computer
import pgzrun
import random

CELL = 30
cols = 20
rows = 12
RED = "#e53935"
GOLD = "#ffd54f"
WIDTH = cols * CELL
HEIGHT = rows * CELL
TITLE = "Snake by Ada"


class Snake:
    def __init__(self, body):
        self.body = body
        self.dx = 1
        self.dy = 0

    def head(self):
        return self.body[-1]

    def next_cell(self):
        t = self.head()
        return [t[0] + self.dx, t[1] + self.dy]

    def turn(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def advance(self, grows):
        self.body.append(self.next_cell())
        if not grows:
            self.body.remove(self.body[0])


class Apple:
    def __init__(self, cell, colour):
        self.cell = cell
        self.colour = colour
        if colour == GOLD:
            self.points = 3
        else:
            self.points = 1


speeds = {"slow": 0.25, "medium": 0.15, "fast": 0.08}
records = {"slow": 0, "medium": 0, "fast": 0}
level = "medium"
state = "menu"
snake = Snake([[5, 7], [6, 7], [7, 7]])
points = 0
apples = []
interval = 0.15


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


def taken(cell):
    if cell in snake.body:
        return True
    for m in apples:
        if m.cell == cell:
            return True
    return False


def new_apple():
    while True:
        cell = [random.randint(0, cols - 1), random.randint(0, rows - 1)]
        if not taken(cell):
            return Apple(cell, random.choice([RED, RED, GOLD]))


def new_game(name):
    global level, snake, points, apples, interval, state
    level = name
    snake = Snake([[5, 7], [6, 7], [7, 7]])
    points = 0
    apples = []
    for i in range(3):
        apples.append(new_apple())
    interval = speeds[name]
    state = "game"
    clock.schedule_interval(step, interval)


def end_game():
    global state
    state = "over"
    clock.unschedule(step)
    if points > records[level]:
        records[level] = points


def square(cell, colour):
    screen.draw.filled_rect(Rect((cell[0] * CELL + 3, cell[1] * CELL + 3), (CELL - 6, CELL - 6)), colour)


def dot(cell, colour):
    screen.draw.filled_circle((cell[0] * CELL + 15, cell[1] * CELL + 15), 12, colour)


def field():
    screen.fill("#10261a")
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                screen.draw.filled_rect(Rect((x * CELL, y * CELL), (CELL, CELL)), "#162b20")


def draw_snake(body):
    for k in range(len(body)):
        if (len(body) - k) % 2 == 0:
            square(body[k], "#6fd39a")
        else:
            square(body[k], "#4fb57e")
    head = body[-1]
    square(head, "#b5f27a")
    screen.draw.filled_circle((head[0] * CELL + 10, head[1] * CELL + 10), 4, "#10261a")
    screen.draw.filled_circle((head[0] * CELL + 20, head[1] * CELL + 10), 4, "#10261a")


def draw():
    field()
    if state == "menu":
        screen.draw.text("SNAKE", center=(300, 70), fontsize=48, color="#b5f27a")
        screen.draw.text("Choose the speed:", center=(300, 130))
        screen.draw.text("1 slow   2 medium   3 fast", center=(300, 165))
        y = 220
        for name, value in records.items():
            screen.draw.text(f"Record {name}: {value}", center=(300, y))
            y += 30
        return
    for m in apples:
        dot(m.cell, m.colour)
    draw_snake(snake.body)
    screen.draw.text(f"Points: {points}", (10, 10))
    if state == "paused":
        screen.draw.filled_rect(Rect((150, 160), (300, 40)), "#10261a")
        screen.draw.text("PAUSED: P to go on", center=(300, 180))
    if state == "over":
        screen.draw.text("GAME OVER", center=(300, 140))
        screen.draw.text(f"Record {level}: {records[level]}", center=(300, 180))
        screen.draw.text("Space for the menu", center=(300, 220))


def on_key_down(key):
    global state
    if key == keys.ESCAPE:
        exit()
    if state == "game" and key == keys.P:
        state = "paused"
        clock.unschedule(step)
    elif state == "paused" and key == keys.P:
        state = "game"
        clock.schedule_interval(step, interval)
    elif state == "menu":
        if key == keys.K_1:
            new_game("slow")
        elif key == keys.K_2:
            new_game("medium")
        elif key == keys.K_3:
            new_game("fast")
    elif state == "over":
        if key == keys.SPACE:
            state = "menu"
    elif state == "paused":
        return
    elif key == keys.UP:
        snake.turn(0, -1)
    elif key == keys.DOWN:
        snake.turn(0, 1)
    elif key == keys.LEFT:
        snake.turn(-1, 0)
    elif key == keys.RIGHT:
        snake.turn(1, 0)


def step():
    global points, interval
    new_head = snake.next_cell()
    if crash(new_head, snake.body) != "":
        end_game()
        return
    got_one = False
    for m in apples:
        if m.cell == new_head:
            got_one = True
            points += m.points
            apples.remove(m)
            break
    snake.advance(got_one)
    if got_one:
        apples.append(new_apple())
        interval = max(0.05, interval - 0.01)
        clock.unschedule(step)
        clock.schedule_interval(step, interval)


pgzrun.go()`,
    hints: ["In which states does the P key count, and what must it do to the step? Why must Esc be checked before everything else?",
      "At the top TITLE with the name you like. In on_key_down, first: if it's Esc, exit(). Then, if the state is game and the key is P, the state becomes paused and you stop the step; if the state is paused and the key is P, back to game and the step starts again with the interval now; during the pause the other keys do nothing. In draw(), during the pause, the text."],
    check: (o, c) => !pgzWhy(c, "en", [SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_UNSCHEDULE].concat(SNK_COMPUTER.en)),
    why: (o, c) => pgzWhy(c, "en", [SNK_KEYS, PGZ_GLOBAL, SNK_CLOCK, SNK_UNSCHEDULE].concat(SNK_COMPUTER.en)),
    tests: (c) => snakeComputerTests("en")(c).concat(snakeApplesTests("en", "interval")(c).slice(1, 2))
  }
},
{
  id: "build8", build: true, part: 11, from: "build7", needs: "full", teaches: ["pygame", "None"], file: ["costruisci_con_pygame.py", "build_with_pygame.py"],
  it: {
    title: "Costruisci: Snake con pygame",
    theory: pgTheory("it", { game: "Snake", file: "snake.py", circle: true, numkeys: true, own: [
`<p>In Snake il tempo è tutto: il serpente fa un passo ogni <code>intervallo</code>. Con pygame il tempo lo conti in <b>millisecondi</b>, quelli che restituisce <code>orologio.tick(60)</code>: le velocità diventano <code>{"lenta": 250, "media": 150, "veloce": 80}</code>, e dopo ogni mela <code>intervallo</code> scende di 10, fino a 50. Nel ciclo, solo mentre <code>stato</code> è <code>"gioco"</code>, <code>attesa</code> somma i millisecondi passati: quando arriva a <code>intervallo</code>, togli <code>intervallo</code> da <code>attesa</code> e chiami <code>passo()</code>. Dove Pygame Zero ripartiva da capo con <code>clock.schedule_interval</code> (la partita nuova, la fine della pausa, la mela mangiata) ora rimetti <code>attesa</code> a 0; e dove c'era <code>clock.unschedule(passo)</code> non serve niente, perché fuori dal gioco il ciclo non chiama <code>passo</code>. Il resto non cambia: le classi <code>Serpente</code> e <code>Mela</code>, il menu delle velocità e i record.</p>`] }),
    task: `Riscrivi Snake con pygame, come qui sopra: la finestra con <code>set_mode</code> e il suo titolo con <code>set_caption</code>, i caratteri in <code>CARATTERI</code> con <code>scrivi</code> e <code>scrivi_al_centro</code>, il ciclo del gioco con <code>tick(60)</code> e gli eventi (la X ed Esc lo fanno finire, gli altri tasti vanno a <code>tasto</code>), i passi del serpente contati in millisecondi, il disegno con <code>pygame.draw.rect</code> e <code>pygame.draw.circle</code> e, alla fine di ogni giro, <code>pygame.display.flip()</code>. Proverò di nuovo il gioco, con il menu, le mele, il passo che accelera e la pausa, e la finestra che si chiude con Esc e con la X.`,
    solution: `# Snake, parte 11: con pygame
import pygame
import random

CELLA = 30
larghezza = 20
altezza = 12
ROSSA = "#e53935"
DORATA = "#ffd54f"
WIDTH = larghezza * CELLA
HEIGHT = altezza * CELLA
TITLE = "Snake di Ada"


pygame.init()
schermo = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption(TITLE)
orologio = pygame.time.Clock()
CARATTERI = {}
for grandezza in [24, 48]:
    CARATTERI[grandezza] = pygame.font.Font(None, grandezza)


class Serpente:
    def __init__(self, corpo):
        self.corpo = corpo
        self.dx = 1
        self.dy = 0

    def testa(self):
        return self.corpo[-1]

    def prossima(self):
        t = self.testa()
        return [t[0] + self.dx, t[1] + self.dy]

    def gira(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def avanza(self, cresce):
        self.corpo.append(self.prossima())
        if not cresce:
            self.corpo.remove(self.corpo[0])


class Mela:
    def __init__(self, cella, colore):
        self.cella = cella
        self.colore = colore
        if colore == DORATA:
            self.punti = 3
        else:
            self.punti = 1


velocita = {"lenta": 250, "media": 150, "veloce": 80}
record = {"lenta": 0, "media": 0, "veloce": 0}
livello = "media"
stato = "menu"
serpente = Serpente([[5, 7], [6, 7], [7, 7]])
punti = 0
mele = []
intervallo = 150
attesa = 0


def scontro(cella, corpo):
    if cella[0] < 0 or cella[0] >= larghezza or cella[1] < 0 or cella[1] >= altezza:
        return "bordo"
    if cella in corpo:
        return "coda"
    return ""


def occupata(cella):
    if cella in serpente.corpo:
        return True
    for m in mele:
        if m.cella == cella:
            return True
    return False


def nuova_mela():
    while True:
        cella = [random.randint(0, larghezza - 1), random.randint(0, altezza - 1)]
        if not occupata(cella):
            return Mela(cella, random.choice([ROSSA, ROSSA, DORATA]))


def nuova_partita(nome):
    global livello, serpente, punti, mele, intervallo, stato, attesa
    livello = nome
    serpente = Serpente([[5, 7], [6, 7], [7, 7]])
    punti = 0
    mele = []
    for i in range(3):
        mele.append(nuova_mela())
    intervallo = velocita[nome]
    stato = "gioco"
    attesa = 0


def fine_partita():
    global stato
    stato = "fine"
    if punti > record[livello]:
        record[livello] = punti


def quadretto(cella, colore):
    pygame.draw.rect(schermo, colore, pygame.Rect(cella[0] * CELLA + 3, cella[1] * CELLA + 3, CELLA - 6, CELLA - 6))


def pallino(cella, colore):
    pygame.draw.circle(schermo, colore, (cella[0] * CELLA + 15, cella[1] * CELLA + 15), 12)


def campo():
    schermo.fill("#10261a")
    for x in range(larghezza):
        for y in range(altezza):
            if (x + y) % 2 == 1:
                pygame.draw.rect(schermo, "#162b20", pygame.Rect(x * CELLA, y * CELLA, CELLA, CELLA))


def disegna_serpente(corpo):
    for k in range(len(corpo)):
        if (len(corpo) - k) % 2 == 0:
            quadretto(corpo[k], "#6fd39a")
        else:
            quadretto(corpo[k], "#4fb57e")
    testa = corpo[-1]
    quadretto(testa, "#b5f27a")
    pygame.draw.circle(schermo, "#10261a", (testa[0] * CELLA + 10, testa[1] * CELLA + 10), 4)
    pygame.draw.circle(schermo, "#10261a", (testa[0] * CELLA + 20, testa[1] * CELLA + 10), 4)


def scrivi(testo, dove, grandezza, colore):
    schermo.blit(CARATTERI[grandezza].render(testo, True, colore), dove)


def scrivi_al_centro(testo, centro, grandezza, colore):
    immagine = CARATTERI[grandezza].render(testo, True, colore)
    schermo.blit(immagine, immagine.get_rect(center=centro))


def disegna_tutto():
    campo()
    if stato == "menu":
        scrivi_al_centro("SNAKE", (300, 70), 48, "#b5f27a")
        scrivi_al_centro("Scegli la velocità:", (300, 130), 24, "white")
        scrivi_al_centro("1 lenta   2 media   3 veloce", (300, 165), 24, "white")
        y = 220
        for nome, valore in record.items():
            scrivi_al_centro(f"Record {nome}: {valore}", (300, y), 24, "white")
            y += 30
        return
    for m in mele:
        pallino(m.cella, m.colore)
    disegna_serpente(serpente.corpo)
    scrivi(f"Punti: {punti}", (10, 10), 24, "white")
    if stato == "pausa":
        pygame.draw.rect(schermo, "#10261a", pygame.Rect(150, 160, 300, 40))
        scrivi_al_centro("PAUSA: P per ripartire", (300, 180), 24, "white")
    if stato == "fine":
        scrivi_al_centro("GAME OVER", (300, 140), 24, "white")
        scrivi_al_centro(f"Record {livello}: {record[livello]}", (300, 180), 24, "white")
        scrivi_al_centro("Spazio per tornare al menu", (300, 220), 24, "white")


def tasto(key):
    global stato, attesa
    if stato == "gioco" and key == pygame.K_p:
        stato = "pausa"
    elif stato == "pausa" and key == pygame.K_p:
        stato = "gioco"
        attesa = 0
    elif stato == "menu":
        if key == pygame.K_1:
            nuova_partita("lenta")
        elif key == pygame.K_2:
            nuova_partita("media")
        elif key == pygame.K_3:
            nuova_partita("veloce")
    elif stato == "fine":
        if key == pygame.K_SPACE:
            stato = "menu"
    elif stato == "pausa":
        return
    elif key == pygame.K_UP:
        serpente.gira(0, -1)
    elif key == pygame.K_DOWN:
        serpente.gira(0, 1)
    elif key == pygame.K_LEFT:
        serpente.gira(-1, 0)
    elif key == pygame.K_RIGHT:
        serpente.gira(1, 0)


def passo():
    global punti, intervallo, attesa
    nuova = serpente.prossima()
    if scontro(nuova, serpente.corpo) != "":
        fine_partita()
        return
    mangiata = False
    for m in mele:
        if m.cella == nuova:
            mangiata = True
            punti += m.punti
            mele.remove(m)
            break
    serpente.avanza(mangiata)
    if mangiata:
        mele.append(nuova_mela())
        intervallo = max(50, intervallo - 10)
        attesa = 0


in_corso = True
while in_corso:
    passati = orologio.tick(60)
    for evento in pygame.event.get():
        if evento.type == pygame.QUIT:
            in_corso = False
        elif evento.type == pygame.KEYDOWN:
            if evento.key == pygame.K_ESCAPE:
                in_corso = False
            else:
                tasto(evento.key)
    if stato == "gioco":
        attesa += passati
        if attesa >= intervallo:
            attesa -= intervallo
            passo()

    disegna_tutto()
    pygame.display.flip()
pygame.quit()`,
    hints: ["Cosa faceva da solo Pygame Zero, che adesso deve fare il tuo ciclo? Quando deve ripartire da zero il conto dei millisecondi?",
      "In cima import pygame; dopo le costanti pygame.init(), lo schermo, il titolo, l'orologio e i caratteri. Le velocità e il calo dopo una mela sono in millisecondi. In fondo, al posto di pgzrun.go(), il while: tick(60), il for sugli eventi, poi, solo durante il gioco, attesa che somma i millisecondi e chiama passo quando arriva a intervallo; infine disegna_tutto e flip. Dove c'era schedule_interval rimetti attesa a zero."],
    check: (o, c) => !pgWhy(c, "it", snakePg("it")),
    why: (o, c) => pgWhy(c, "it", snakePg("it")),
    tests: snakePgTests("it")
  },
  en: {
    title: "Build: Snake with pygame",
    theory: pgTheory("en", { game: "Snake", file: "snake.py", circle: true, numkeys: true, own: [
`<p>In Snake time is everything: the snake takes a step every <code>interval</code>. With pygame you count the time in <b>milliseconds</b>, the ones <code>clock.tick(60)</code> gives back: the speeds become <code>{"slow": 250, "medium": 150, "fast": 80}</code>, and after every apple <code>interval</code> goes down by 10, down to 50. In the loop, only while <code>state</code> is <code>"playing"</code>, <code>waited</code> adds up the milliseconds passed: when it gets to <code>interval</code>, take <code>interval</code> away from <code>waited</code> and call <code>step()</code>. Where Pygame Zero started again from scratch with <code>clock.schedule_interval</code> (the new game, the end of the pause, the apple eaten) now put <code>waited</code> back to 0; and where there was <code>clock.unschedule(step)</code> nothing is needed, because outside the game the loop doesn't call <code>step</code>. The rest doesn't change: the classes <code>Snake</code> and <code>Apple</code>, the speed menu and the records.</p>`] }),
    task: `Write Snake again with pygame, as above: the window with <code>set_mode</code> and its title with <code>set_caption</code>, the fonts in <code>FONTS</code> with <code>write</code> and <code>write_centred</code>, the game loop with <code>tick(60)</code> and the events (the X and Esc end it, the other keys go to <code>key_pressed</code>), the snake's steps counted in milliseconds, the drawing with <code>pygame.draw.rect</code> and <code>pygame.draw.circle</code> and, at the end of every time round, <code>pygame.display.flip()</code>. I'll test the game again, with the menu, the apples, the step speeding up and the pause, and the window closing with Esc and with the X.`,
    solution: `# Snake, part 11: with pygame
import pygame
import random

CELL = 30
cols = 20
rows = 12
RED = "#e53935"
GOLD = "#ffd54f"
WIDTH = cols * CELL
HEIGHT = rows * CELL
TITLE = "Snake by Ada"


pygame.init()
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption(TITLE)
clock = pygame.time.Clock()
FONTS = {}
for font_size in [24, 48]:
    FONTS[font_size] = pygame.font.Font(None, font_size)


class Snake:
    def __init__(self, body):
        self.body = body
        self.dx = 1
        self.dy = 0

    def head(self):
        return self.body[-1]

    def next_cell(self):
        t = self.head()
        return [t[0] + self.dx, t[1] + self.dy]

    def turn(self, dx, dy):
        if dx != -self.dx or dy != -self.dy:
            self.dx = dx
            self.dy = dy

    def advance(self, grows):
        self.body.append(self.next_cell())
        if not grows:
            self.body.remove(self.body[0])


class Apple:
    def __init__(self, cell, colour):
        self.cell = cell
        self.colour = colour
        if colour == GOLD:
            self.points = 3
        else:
            self.points = 1


speeds = {"slow": 250, "medium": 150, "fast": 80}
records = {"slow": 0, "medium": 0, "fast": 0}
level = "medium"
state = "menu"
snake = Snake([[5, 7], [6, 7], [7, 7]])
points = 0
apples = []
interval = 150
waited = 0


def crash(cell, body):
    if cell[0] < 0 or cell[0] >= cols or cell[1] < 0 or cell[1] >= rows:
        return "edge"
    if cell in body:
        return "tail"
    return ""


def taken(cell):
    if cell in snake.body:
        return True
    for m in apples:
        if m.cell == cell:
            return True
    return False


def new_apple():
    while True:
        cell = [random.randint(0, cols - 1), random.randint(0, rows - 1)]
        if not taken(cell):
            return Apple(cell, random.choice([RED, RED, GOLD]))


def new_game(name):
    global level, snake, points, apples, interval, state, waited
    level = name
    snake = Snake([[5, 7], [6, 7], [7, 7]])
    points = 0
    apples = []
    for i in range(3):
        apples.append(new_apple())
    interval = speeds[name]
    state = "game"
    waited = 0


def end_game():
    global state
    state = "over"
    if points > records[level]:
        records[level] = points


def square(cell, colour):
    pygame.draw.rect(screen, colour, pygame.Rect(cell[0] * CELL + 3, cell[1] * CELL + 3, CELL - 6, CELL - 6))


def dot(cell, colour):
    pygame.draw.circle(screen, colour, (cell[0] * CELL + 15, cell[1] * CELL + 15), 12)


def field():
    screen.fill("#10261a")
    for x in range(cols):
        for y in range(rows):
            if (x + y) % 2 == 1:
                pygame.draw.rect(screen, "#162b20", pygame.Rect(x * CELL, y * CELL, CELL, CELL))


def draw_snake(body):
    for k in range(len(body)):
        if (len(body) - k) % 2 == 0:
            square(body[k], "#6fd39a")
        else:
            square(body[k], "#4fb57e")
    head = body[-1]
    square(head, "#b5f27a")
    pygame.draw.circle(screen, "#10261a", (head[0] * CELL + 10, head[1] * CELL + 10), 4)
    pygame.draw.circle(screen, "#10261a", (head[0] * CELL + 20, head[1] * CELL + 10), 4)


def write(text, where, font_size, colour):
    screen.blit(FONTS[font_size].render(text, True, colour), where)


def write_centred(text, centre, font_size, colour):
    picture = FONTS[font_size].render(text, True, colour)
    screen.blit(picture, picture.get_rect(center=centre))


def draw_all():
    field()
    if state == "menu":
        write_centred("SNAKE", (300, 70), 48, "#b5f27a")
        write_centred("Choose the speed:", (300, 130), 24, "white")
        write_centred("1 slow   2 medium   3 fast", (300, 165), 24, "white")
        y = 220
        for name, value in records.items():
            write_centred(f"Record {name}: {value}", (300, y), 24, "white")
            y += 30
        return
    for m in apples:
        dot(m.cell, m.colour)
    draw_snake(snake.body)
    write(f"Points: {points}", (10, 10), 24, "white")
    if state == "paused":
        pygame.draw.rect(screen, "#10261a", pygame.Rect(150, 160, 300, 40))
        write_centred("PAUSED: P to go on", (300, 180), 24, "white")
    if state == "over":
        write_centred("GAME OVER", (300, 140), 24, "white")
        write_centred(f"Record {level}: {records[level]}", (300, 180), 24, "white")
        write_centred("Space for the menu", (300, 220), 24, "white")


def key_pressed(key):
    global state, waited
    if state == "game" and key == pygame.K_p:
        state = "paused"
    elif state == "paused" and key == pygame.K_p:
        state = "game"
        waited = 0
    elif state == "menu":
        if key == pygame.K_1:
            new_game("slow")
        elif key == pygame.K_2:
            new_game("medium")
        elif key == pygame.K_3:
            new_game("fast")
    elif state == "over":
        if key == pygame.K_SPACE:
            state = "menu"
    elif state == "paused":
        return
    elif key == pygame.K_UP:
        snake.turn(0, -1)
    elif key == pygame.K_DOWN:
        snake.turn(0, 1)
    elif key == pygame.K_LEFT:
        snake.turn(-1, 0)
    elif key == pygame.K_RIGHT:
        snake.turn(1, 0)


def step():
    global points, interval, waited
    new_head = snake.next_cell()
    if crash(new_head, snake.body) != "":
        end_game()
        return
    got_one = False
    for m in apples:
        if m.cell == new_head:
            got_one = True
            points += m.points
            apples.remove(m)
            break
    snake.advance(got_one)
    if got_one:
        apples.append(new_apple())
        interval = max(50, interval - 10)
        waited = 0


running = True
while running:
    passed = clock.tick(60)
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_ESCAPE:
                running = False
            else:
                key_pressed(event.key)
    if state == "game":
        waited += passed
        if waited >= interval:
            waited -= interval
            step()

    draw_all()
    pygame.display.flip()
pygame.quit()`,
    hints: ["What did Pygame Zero do by itself that your loop has to do now? When does the count of the milliseconds have to start again from zero?",
      "At the top import pygame; after the constants pygame.init(), the screen, the title, the clock and the fonts. The speeds and the drop after an apple are in milliseconds. At the bottom, instead of pgzrun.go(), the while: tick(60), the for over the events, then, only during the game, waited adding up the milliseconds and calling step when it gets to interval; finally draw_all and flip. Where there was schedule_interval put waited back to zero."],
    check: (o, c) => !pgWhy(c, "en", snakePg("en")),
    why: (o, c) => pgWhy(c, "en", snakePg("en")),
    tests: snakePgTests("en")
  }
}
]);
