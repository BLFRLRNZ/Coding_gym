/* ================= Course: the Python world (content only, no DOM access) =================
   Every level teaches one or two ideas and uses them right away. Each folder has the same rhythm:
   lessons, a "predict" quiz, a review that mixes old and new, a "build" level (one game that grows
   folder after folder) and a boss to debug. Kinds: "code" (default), "quiz", "order" (put the lines
   in order and set the indentation). Hints come in two steps: a question, then the plan in words. */
const COURSE_VER = 8;
/* Levels whose task changed in a version: saved drafts and attempts of these levels are dropped (stars stay) */
const COURSE_CHANGED = { 3: ["build2", "build3", "build4", "build5", "final", "list", "mod", "types"], 4: ["rules", "try", "update"], 5: ["build4", "build5", "final"], 6: ["str"], 7: ["build0"], 8: ["snake:build4", "snake:build5a", "snake:build5", "snake:build6a", "snake:final", "snake:build7", "snake:build8"] };

/* Python's int() accepts spaces around the number, a sign and _ between digits */
const isIntText = (s) => /^\s*[-+]?\d+(_\d+)*\s*$/.test(String(s));
const toInt = (s) => parseInt(String(s).replace(/_/g, ""), 10);
/* The learner's program with another value in place of the first match (null if the match isn't there) */
const swapRe = (c, re, to) => (re.test(c) ? c.replace(re, to) : null);
/* ... with several values, [re, to] each: null if one of them isn't there */
const swapEach = (c, ...pairs) => pairs.reduce((s, [re, to]) => (s == null ? null : swapRe(s, re, to)), c);
/* A hidden test; dropped when the program doesn't contain what the test needs to change */
const tcase = (code, ok, desc, extra) => (code == null ? null : Object.assign({ code, ok, desc }, extra || {}));
const tlist = (...xs) => xs.filter(Boolean);
const lastLines = (o, n) => o.split("\n").slice(-n).join("\n");
/* The tests of the games load fixed dice: random.randint gives a known number */
const RIG = (expr) => `import random\nrandom.randint = lambda a, b: ${expr}\n`;
/* A hidden test of a Pygame Zero game: the learner's program, then lines that play it without a screen through
   _t = pgzrun._tester(): _t.step(n), _t.hold("right", 10), _t.tap("space"), _t.click((x, y)), _t.wait(1), then
   _t.var("x"), _t.texts(), _t.rects("red"), _t.circles(), _t.over... and print what the check looks at.
   What the game itself prints goes to _t.printed, and what the program prints before the game starts is cut
   off at a marker: ok() only sees the check's own lines. */
const GT_MARK = "~~ arcode: il gioco parte ~~";
const GT_PRE = `\nimport pgzrun as _pz\n_t = _pz._tester()\nprint(${JSON.stringify(GT_MARK)})\n`;
const afterMark = (o) => { const i = o.lastIndexOf(GT_MARK); return i < 0 ? "" : o.slice(i + GT_MARK.length).replace(/^\n/, ""); };
const gtcase = (c, script, ok, desc, extra) => tcase(c == null ? null : c.replace(/\s*$/, "\n") + GT_PRE + script,
  (o) => ok(afterMark(o)), desc, Object.assign({ game: true }, extra || {}));
/* A hidden test of a game written with pygame: the same lines as gtcase, after a marker that splits the learner's
   program (whose loop then runs a frame at a time, see pgz.py) from the check's own lines */
const GP_MARK_LINE = "# ~~ arcode: prova ~~";
const GP_PRE = `\n${GP_MARK_LINE}\nimport pygame as _pg\n_t = _pg._tester()\nprint(${JSON.stringify(GT_MARK)})\n`;
const pgcase = (c, script, ok, desc, extra) => tcase(c == null ? null : c.replace(/\s*$/, "\n") + GP_PRE.slice(1) + script,
  (o) => ok(afterMark(o)), desc, Object.assign({ game: true }, extra || {}));
/* The hidden tests of a Pygame Zero part, played on the same game written with pygame */
const asPygame = (tests) => tests.filter(Boolean).map((t) => Object.assign({}, t, { code: t.code.replace(GT_PRE, "\n" + GP_PRE.slice(1)) }));
/* What a game written with pygame needs: the module, the window, its loop with the events, the frame shown and the
   clock; more: the level's own pieces, [regex, Italian, English] */
const PG_NEEDS = [
  [/^(?![\s\S]*\bpgzrun\b)/, "Questa parte è senza Pygame Zero: togli import pgzrun e pgzrun.go(), il ciclo lo scrivi tu.", "This part is without Pygame Zero: take away import pgzrun and pgzrun.go(), you write the loop yourself."],
  [/^import\s+pygame\s*$/m, "In cima ci vuole import pygame.", "import pygame is needed at the top."],
  [/^(?![\s\S]*\bscreen\.draw\.)/, "screen.draw è di Pygame Zero: in pygame si disegna con pygame.draw.rect(schermo, colore, rettangolo), e il testo si scrive con render e blit.", "screen.draw belongs to Pygame Zero: in pygame you draw with pygame.draw.rect(screen, colour, rectangle), and text is written with render and blit."],
  [/^(?![\s\S]*\bkeys\.[A-Z])/, "keys.LEFT e gli altri tasti sono di Pygame Zero: in pygame si chiamano pygame.K_LEFT, pygame.K_SPACE, pygame.K_p...", "keys.LEFT and the other keys belong to Pygame Zero: in pygame they're called pygame.K_LEFT, pygame.K_SPACE, pygame.K_p..."],
  [/^(?![\s\S]*\bkeyboard\.\w)/, "keyboard è di Pygame Zero: in pygame i tasti tenuti premuti si leggono con pygame.key.get_pressed().", "keyboard belongs to Pygame Zero: in pygame the keys held down are read with pygame.key.get_pressed()."],
  [/^(?![\s\S]*\bclock\.(schedule|schedule_interval|schedule_unique|unschedule)\s*\()/, "L'orologio di pygame non chiama le funzioni da solo, come clock.schedule_interval: il tempo lo conti tu, con i millisecondi che restituisce tick(60).", "pygame's clock doesn't call functions by itself, like clock.schedule_interval: you count the time yourself, with the milliseconds tick(60) gives back."],
  [/^pygame\.init\s*\(\s*\)/m, "Subito dopo, pygame.init() prepara pygame.", "Straight after, pygame.init() gets pygame ready."],
  [/=\s*pygame\.display\.set_mode\s*\(\s*\(/, "La finestra si apre con pygame.display.set_mode((larghezza, altezza)), e quello che restituisce è lo schermo su cui disegni.", "The window opens with pygame.display.set_mode((width, height)), and what it gives back is the screen you draw on."],
  [/^while\s+[^\n]*:/m, "Il ciclo del gioco è un while, scritto nel programma senza rientro, non dentro una funzione.", "The game's loop is a while, written in the program without indentation, not inside a function."],
  [/\bfor\s+\w+\s+in\s+pygame\.event\.get\s*\(\s*\)\s*:/, "A ogni giro il ciclo legge gli eventi: for evento in pygame.event.get():", "Every time round, the loop reads the events: for event in pygame.event.get():"],
  [/\bpygame\.QUIT\b/, "Quando la finestra si chiude arriva l'evento pygame.QUIT: lì il ciclo deve finire.", "When the window is closed the pygame.QUIT event comes: there the loop has to end."],
  [/\bpygame\.display\.(flip|update)\s*\(\s*\)/, "Alla fine di ogni giro pygame.display.flip() mostra quello che hai disegnato.", "At the end of every time round pygame.display.flip() shows what you drew."],
  [/\.tick\s*\(\s*60\s*\)/, "L'orologio di pygame tiene il ritmo: orologio.tick(60), a ogni giro, perché il ciclo giri 60 volte al secondo come in Pygame Zero.", "pygame's clock keeps the pace: clock.tick(60), every time round, so the loop goes round 60 times a second as in Pygame Zero."],
  [/^pygame\.quit\s*\(\s*\)/m, "Dopo il ciclo, senza rientro, pygame.quit() chiude la finestra.", "After the loop, without indentation, pygame.quit() closes the window."]
];
/* What every game's pygame part needs besides PG_NEEDS: the keys as events, Esc, the drawing and the text */
const PG_GAME = [
  [/\bpygame\.KEYDOWN\b/, "I tasti arrivano come eventi pygame.KEYDOWN, con il tasto in evento.key.", "The keys come as pygame.KEYDOWN events, with the key in event.key."],
  [/\bpygame\.K_ESCAPE\b/, "Esc è pygame.K_ESCAPE, e fa finire il ciclo del gioco.", "Esc is pygame.K_ESCAPE, and it ends the game's loop."],
  [/\bpygame\.draw\.rect\s*\(/, "I rettangoli si disegnano con pygame.draw.rect(schermo, colore, pygame.Rect(x, y, larghezza, altezza)).", "Rectangles are drawn with pygame.draw.rect(screen, colour, pygame.Rect(x, y, width, height))."],
  [/\bpygame\.font\.Font\s*\(\s*None\s*,/, "Le scritte hanno bisogno dei caratteri, creati una volta sola in cima con pygame.font.Font(None, grandezza).", "The text needs fonts, made just once at the top with pygame.font.Font(None, size)."],
  [/\.render\s*\(/, "Il testo diventa un'immagine con il render del carattere.", "Text becomes a picture with the font's render."],
  [/\.blit\s*\(/, "L'immagine del testo si incolla sullo schermo con blit.", "The text's picture is stuck on the screen with blit."]
];
/* ... and a game played with the mouse: the clicks as events */
const PG_MOUSE = [/\bpygame\.MOUSEBUTTONDOWN\b/, "I clic arrivano come eventi pygame.MOUSEBUTTONDOWN, con il punto in evento.pos.", "The clicks come as pygame.MOUSEBUTTONDOWN events, with the point in event.pos."];
/* The hidden tests of every game written with pygame: its size and a title of its own, then the loop that ends
   with Esc and with the window's X */
const pgBaseTests = (lang, w, h) => (c) => {
  const it = lang === "it";
  return [
    pgcase(c, "print(type(_t.title) == str and len(_t.title) > 0 and _t.title not in ('Pygame Zero', 'pygame window'), _t.size)", (o) => o === `True (${w}, ${h})`,
      it ? `la finestra è grande ${w} × ${h} e ha un titolo tuo, con pygame.display.set_caption` : `the window is ${w} × ${h} and has a title of yours, with pygame.display.set_caption`),
    pgcase(c, "_t.step(3)\n_t.tap('escape')\nprint(_t.over)", (o) => o === "True",
      it ? "Esc fa finire il ciclo del gioco, e la finestra si chiude" : "Esc ends the game's loop, and the window closes"),
    pgcase(c, "_t.step(3)\n_t.quit()\n_t.step()\nprint(_t.over)", (o) => o === "True",
      it ? "chiudendo la finestra con la X arriva l'evento pygame.QUIT: il ciclo finisce e il gioco si chiude" : "closing the window with its X sends the pygame.QUIT event: the loop ends and the game closes")
  ];
};
/* The explanation every game's pygame part shares: what Pygame Zero did by itself, a whole little program, the loop
   line by line, then how the game translates. o.game: the game's name; o.file: its file; o.own: the game's own
   paragraphs (the time above all); what the game uses: o.circle, o.anchors (midtop= and the others), o.numkeys
   (keys.K_1), o.mouse ("pos" or "pos, button"), o.update */
const PG_EXAMPLE = {
  it: `import pygame

pygame.init()
finestra = pygame.display.set_mode((400, 300))
pygame.display.set_caption("Il quadrato")
tempo = pygame.time.Clock()
scritta = pygame.font.Font(None, 30)
x = 180
aperta = True
while aperta:
    tempo.tick(60)
    for e in pygame.event.get():
        if e.type == pygame.QUIT:
            aperta = False
        elif e.type == pygame.KEYDOWN and e.key == pygame.K_RIGHT:
            x += 20
    finestra.fill("navy")
    pygame.draw.rect(finestra, "orange", pygame.Rect(x, 130, 40, 40))
    finestra.blit(scritta.render(f"x: {x}", True, "white"), (10, 10))
    pygame.display.flip()
pygame.quit()`,
  en: `import pygame

pygame.init()
window = pygame.display.set_mode((400, 300))
pygame.display.set_caption("The square")
timer = pygame.time.Clock()
label = pygame.font.Font(None, 30)
x = 180
going = True
while going:
    timer.tick(60)
    for e in pygame.event.get():
        if e.type == pygame.QUIT:
            going = False
        elif e.type == pygame.KEYDOWN and e.key == pygame.K_RIGHT:
            x += 20
    window.fill("navy")
    pygame.draw.rect(window, "orange", pygame.Rect(x, 130, 40, 40))
    window.blit(label.render(f"x: {x}", True, "white"), (10, 10))
    pygame.display.flip()
pygame.quit()`
};
const pgTheory = (lang, o) => {
  const it = lang === "it";
  const intro = it ? [
`<p>${o.lead || `Parte 11: ${o.game} con <b>pygame</b>, la libreria su cui è costruito Pygame Zero.`} Pygame Zero faceva molte cose da solo: apriva la finestra, teneva l'orologio, chiamava <code>draw()</code> e <code>on_key_down</code> al momento giusto. Con pygame queste cose le scrivi tu, a cominciare dal <b>ciclo del gioco</b>: un <code>while</code> che a ogni giro legge i tasti, fa andare avanti il gioco e lo ridisegna, 60 volte al secondo. Quasi tutti i giochi sono fatti così, e da qui puoi andare avanti da solo con la documentazione di pygame.</p>
<p>In cima, dopo <code>import pygame</code>, <code>pygame.init()</code> prepara la libreria. <code>pygame.display.set_mode((WIDTH, HEIGHT))</code> apre la finestra della misura che le passi, qui con le variabili <code>WIDTH</code> e <code>HEIGHT</code>, e restituisce lo <b>schermo</b>, l'immagine su cui disegni. Allo stesso modo <code>pygame.display.set_caption(TITLE)</code> dà il titolo alla finestra, e <code>pygame.time.Clock()</code> crea un orologio. Ecco un programma intero, con un quadrato che va a destra con la freccia:</p>`,
{ code: PG_EXAMPLE.it },
`<p>A ogni giro del <code>while</code>:</p>
<ul><li><code>tempo.tick(60)</code> aspetta quanto basta perché il ciclo giri 60 volte al secondo, e restituisce i millisecondi passati dal giro prima;</li>
<li><code>pygame.event.get()</code> dà la lista degli <b>eventi</b> arrivati nel frattempo, e il <code>for</code> li guarda uno per uno. Il loro <code>type</code> dice cosa è successo: <code>pygame.QUIT</code> quando si chiude la finestra con la X, e lì il ciclo deve finire; <code>pygame.KEYDOWN</code> quando si preme un tasto, che è in <code>e.key</code>; <code>pygame.MOUSEBUTTONDOWN</code> per un clic, con il punto in <code>e.pos</code> e il pulsante in <code>e.button</code>;</li>
<li>poi si ridisegna tutto da capo: <code>fill</code> colora lo schermo, <code>pygame.draw.rect(schermo, colore, pygame.Rect(x, y, larghezza, altezza))</code> disegna un rettangolo pieno e <code>pygame.draw.circle(schermo, colore, (x, y), raggio)</code> un cerchio;</li>
<li>il testo si scrive in due passi. Un <b>carattere</b>, creato una volta sola in cima con <code>pygame.font.Font(None, 30)</code>, dove <code>None</code> vuol dire «nessun file», cioè il carattere normale di pygame, grande 30: il suo <code>render(testo, True, colore)</code> trasforma il testo in un'immagine, e <code>blit(immagine, (x, y))</code> la incolla sullo schermo con l'angolo in alto a sinistra in <code>(x, y)</code>. Per centrarla, <code>immagine.get_rect(center=(x, y))</code> dà il posto giusto, da passare a <code>blit</code> al posto di <code>(x, y)</code>;</li>
<li>infine <code>pygame.display.flip()</code> mostra nella finestra quello che hai disegnato: senza, non si vede niente.</li></ul>
<p>Dopo il ciclo, <code>pygame.quit()</code> chiude la finestra. Esc non usa più <code>exit()</code>: fa finire il ciclo, come la X.</p>`,
`<p>Il tuo gioco si traduce quasi riga per riga:</p>
<ul><li><code>screen.fill(colore)</code> diventa <code>schermo.fill(colore)</code>, e <code>screen.draw.filled_rect(Rect((x, y), (larghezza, altezza)), colore)</code> diventa <code>pygame.draw.rect(schermo, colore, pygame.Rect(x, y, larghezza, altezza))</code>${o.circle ? "; <code>screen.draw.filled_circle((x, y), raggio, colore)</code> diventa <code>pygame.draw.circle(schermo, colore, (x, y), raggio)</code>" : ""};</li>
<li>per le scritte, in cima un dizionario <code>CARATTERI</code> tiene un carattere per ogni grandezza che usi, creati con un <code>for</code>. Poi una funzione <code>scrivi(testo, dove, grandezza, colore)</code> fa <code>render</code> e <code>blit</code> con il carattere giusto${o.center === false ? "" : ", e <code>scrivi_al_centro(testo, centro, grandezza, colore)</code> fa lo stesso con <code>get_rect(center=centro)</code>"}. Così <code>screen.draw.text(testo, (x, y), fontsize=28, color=colore)</code> diventa <code>scrivi(testo, (x, y), 28, colore)</code>${o.center === false ? "" : ", e quella con <code>center=</code> diventa <code>scrivi_al_centro</code>"}${o.anchors ? ". <code>get_rect</code> accetta anche gli altri punti di Pygame Zero: per <code>midtop=(x, y)</code> l'immagine va in <code>immagine.get_rect(midtop=(x, y))</code>, e così per <code>topright</code> e <code>midbottom</code>" : ""}. Senza grandezza e colore, Pygame Zero scriveva grande 24 e in bianco, <code>"white"</code>;</li>
<li>i tasti cambiano nome: <code>keys.LEFT</code> diventa <code>pygame.K_LEFT</code>, <code>keys.SPACE</code> diventa <code>pygame.K_SPACE</code>, e le lettere sono minuscole: <code>keys.P</code> diventa <code>pygame.K_p</code>${o.numkeys ? ", mentre <code>keys.K_1</code> diventa <code>pygame.K_1</code>" : ""};</li>
<li><code>draw()</code> diventa <code>disegna_tutto()</code>${o.update ? ", <code>update()</code> diventa <code>aggiorna()</code>" : ""}${o.mouse ? `, <code>on_mouse_down(${o.mouse})</code> diventa <code>clic(${o.mouse})</code>` : ""} e <code>on_key_down(key)</code> diventa <code>tasto(key)</code>: nessuno le chiama più da solo, le chiama il tuo ciclo. Per ogni evento <code>pygame.KEYDOWN</code> chiama <code>tasto(evento.key)</code>, tranne Esc, che fa finire il ciclo${o.mouse ? `; per ogni <code>pygame.MOUSEBUTTONDOWN</code> chiama <code>clic(${o.mouse === "pos" ? "evento.pos" : "evento.pos, evento.button"})</code>` : ""}. Poi${o.update ? " chiama <code>aggiorna()</code>, e" : ""} alla fine del giro <code>disegna_tutto()</code> e <code>pygame.display.flip()</code>.</li></ul>`] : [
`<p>${o.lead || `Part 11: ${o.game} with <b>pygame</b>, the library Pygame Zero is built on.`} Pygame Zero did lots of things by itself: it opened the window, kept the clock, called <code>draw()</code> and <code>on_key_down</code> at the right moment. With pygame you write these things yourself, starting with the <b>game loop</b>: a <code>while</code> that every time round reads the keys, moves the game on and draws it again, 60 times a second. Almost every game is made like this, and from here you can go on by yourself with pygame's documentation.</p>
<p>At the top, after <code>import pygame</code>, <code>pygame.init()</code> gets the library ready. <code>pygame.display.set_mode((WIDTH, HEIGHT))</code> opens a window of the size you pass it, here with the variables <code>WIDTH</code> and <code>HEIGHT</code>, and gives back the <b>screen</b>, the picture you draw on. In the same way <code>pygame.display.set_caption(TITLE)</code> gives the window its title, and <code>pygame.time.Clock()</code> makes a clock. Here's a whole program, with a square that goes right with the arrow:</p>`,
{ code: PG_EXAMPLE.en },
`<p>Every time round the <code>while</code>:</p>
<ul><li><code>timer.tick(60)</code> waits just enough for the loop to go round 60 times a second, and gives back the milliseconds passed since the time before;</li>
<li><code>pygame.event.get()</code> gives the list of the <b>events</b> that came in the meantime, and the <code>for</code> looks at them one by one. Their <code>type</code> says what happened: <code>pygame.QUIT</code> when the window is closed with its X, and there the loop has to end; <code>pygame.KEYDOWN</code> when a key is pressed, which is in <code>e.key</code>; <code>pygame.MOUSEBUTTONDOWN</code> for a click, with the point in <code>e.pos</code> and the button in <code>e.button</code>;</li>
<li>then everything is drawn again from scratch: <code>fill</code> colours the screen, <code>pygame.draw.rect(screen, colour, pygame.Rect(x, y, width, height))</code> draws a filled rectangle and <code>pygame.draw.circle(screen, colour, (x, y), radius)</code> a circle;</li>
<li>text is written in two steps. A <b>font</b>, made just once at the top with <code>pygame.font.Font(None, 30)</code>, where <code>None</code> means “no file”, that is pygame's normal font, size 30: its <code>render(text, True, colour)</code> turns the text into a picture, and <code>blit(picture, (x, y))</code> sticks it on the screen with its top left corner at <code>(x, y)</code>. To centre it, <code>picture.get_rect(center=(x, y))</code> gives the right place, to pass to <code>blit</code> instead of <code>(x, y)</code>;</li>
<li>finally <code>pygame.display.flip()</code> shows in the window what you drew: without it, nothing shows.</li></ul>
<p>After the loop, <code>pygame.quit()</code> closes the window. Esc doesn't use <code>exit()</code> any more: it ends the loop, like the X.</p>`,
`<p>Your game translates almost line by line:</p>
<ul><li><code>screen.fill(colour)</code> stays <code>screen.fill(colour)</code>, now on the screen <code>set_mode</code> gave back, and <code>screen.draw.filled_rect(Rect((x, y), (width, height)), colour)</code> becomes <code>pygame.draw.rect(screen, colour, pygame.Rect(x, y, width, height))</code>${o.circle ? "; <code>screen.draw.filled_circle((x, y), radius, colour)</code> becomes <code>pygame.draw.circle(screen, colour, (x, y), radius)</code>" : ""};</li>
<li>for the text, at the top a dictionary <code>FONTS</code> keeps a font for every size you use, made with a <code>for</code>. Then a function <code>write(text, where, font_size, colour)</code> does <code>render</code> and <code>blit</code> with the right font${o.center === false ? "" : ", and <code>write_centred(text, centre, font_size, colour)</code> does the same with <code>get_rect(center=centre)</code>"}. So <code>screen.draw.text(text, (x, y), fontsize=28, color=colour)</code> becomes <code>write(text, (x, y), 28, colour)</code>${o.center === false ? "" : ", and the one with <code>center=</code> becomes <code>write_centred</code>"}${o.anchors ? ". <code>get_rect</code> takes Pygame Zero's other points too: for <code>midtop=(x, y)</code> the picture goes at <code>picture.get_rect(midtop=(x, y))</code>, and the same for <code>topright</code> and <code>midbottom</code>" : ""}. Without a size and a colour, Pygame Zero wrote size 24 and in white, <code>"white"</code>;</li>
<li>the keys change name: <code>keys.LEFT</code> becomes <code>pygame.K_LEFT</code>, <code>keys.SPACE</code> becomes <code>pygame.K_SPACE</code>, and letters are small: <code>keys.P</code> becomes <code>pygame.K_p</code>${o.numkeys ? ", while <code>keys.K_1</code> becomes <code>pygame.K_1</code>" : ""};</li>
<li><code>draw()</code> becomes <code>draw_all()</code>${o.update ? ", <code>update()</code> becomes <code>update_game()</code>" : ""}${o.mouse ? `, <code>on_mouse_down(${o.mouse})</code> becomes <code>clicked(${o.mouse})</code>` : ""} and <code>on_key_down(key)</code> becomes <code>key_pressed(key)</code>: nobody calls them by themselves any more, your loop calls them. For every <code>pygame.KEYDOWN</code> event call <code>key_pressed(event.key)</code>, except Esc, which ends the loop${o.mouse ? `; for every <code>pygame.MOUSEBUTTONDOWN</code> call <code>clicked(${o.mouse === "pos" ? "event.pos" : "event.pos, event.button"})</code>` : ""}. Then${o.update ? " call <code>update_game()</code>, and" : ""} at the end of the time round <code>draw_all()</code> and <code>pygame.display.flip()</code>.</li></ul>`];
  if (o.translate === false) intro.pop();
  const end = it ? `<p>Sul tuo computer pygame c'è già, se hai installato pgzero, che la usa; se no, <code>pip install pygame</code>. Poi <code>python ${o.file}</code>, come prima. Qui in Arcode il tuo ciclo lo fa girare l'app, un giro alla volta: il gioco parte con ▶ come sempre.</p>`
    : `<p>On your computer pygame is already there, if you installed pgzero, which uses it; if not, <code>pip install pygame</code>. Then <code>python ${o.file}</code>, as before. Here in Arcode the app runs your loop, one time round after another: the game starts with ▶ as always.</p>`;
  return intro.concat(o.own, [end]);
};
const pgWhy = (c, lang, more) => {
  for (const [re, it, en] of PG_NEEDS.concat(more || [])) if (!re.test(c)) return lang === "en" ? en : it;
  return null;
};
/* Why a Pygame Zero program isn't a game yet: the first piece missing, in words (null when nothing is missing).
   more: the level's own pieces, [regex, Italian, English] */
const PGZ_NEEDS = [
  [/^[ \t]*import\s+pgzrun\b/m, "In cima manca import pgzrun: senza, Python non conosce Pygame Zero.", "import pgzrun is missing at the top: without it, Python doesn't know Pygame Zero."],
  [/^def\s+draw\s*\(\s*\)\s*:/m, "Il disegno va dentro def draw():, la funzione che Pygame Zero chiama da solo per disegnare.", "The drawing goes inside def draw():, the function Pygame Zero calls by itself to draw."],
  [/^pgzrun\.go\s*\(\s*\)/m, "Manca pgzrun.go() nell'ultima riga, senza rientro: è la riga che fa partire il gioco.", "pgzrun.go() is missing on the last line, without indentation: it's the line that starts the game."]
];
const pgzWhy = (c, lang, more) => {
  for (const [re, it, en] of PGZ_NEEDS.concat(more || [])) if (!re.test(c)) return lang === "en" ? en : it;
  return null;
};
/* The colour a piece of text comes out in, read from the ANSI codes in the raw output (rich writes them): "red",
   "green"... (bright ones count as the same colour), null for the normal colour, undefined if the text isn't there */
const ANSI_NAMES = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
function colourOf(raw, text) {
  raw = String(raw || "");
  const at = raw.replace(/\x1b\[[0-9;]*m/g, (m) => "\0".repeat(m.length)).indexOf(text);
  if (at < 0) return undefined;
  let fg = null, m;
  const re = /\x1b\[([0-9;]*)m/g;
  while ((m = re.exec(raw)) && m.index < at) {
    const ps = m[1] === "" ? [0] : m[1].split(";").map(Number);
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      if (p === 0 || p === 39) fg = null;
      else if (p >= 30 && p <= 37) fg = ANSI_NAMES[p - 30];
      else if (p >= 90 && p <= 97) fg = ANSI_NAMES[p - 90];
      else if (p === 38 || p === 48) { if (p === 38) fg = "other"; i += ps[i + 1] === 5 ? 2 : 4; }
    }
  }
  return fg;
}

/* ---------- "Indovina il numero": one game that grows over nine parts, a small step each ----------
   1 one guess, distance and points · 2 a verdict, out of range gives 0 points · 3 up to 5 attempts in a loop,
   points from the attempts · 4 verdict and points become functions · 5 the game itself becomes a function
   (4 and 5 print exactly what 3 prints) · 6 a random secret, non-numbers asked again · 7 levels · 8 a player
   object with the record · 9 more games in a row.
   runGame says what a part prints for a list of answers (prompts excluded, like the app's output). */
const GAME_PART = {
  3: {}, 4: {}, 5: {},
  6: { random: true, nan: true },
  7: { random: true, nan: true, levels: true },
  8: { random: true, nan: true, levels: true, record: true },
  9: { random: true, nan: true, levels: true, record: true, replay: true },
  /* part 10 (07): the same game, with the verdicts in colour (rich) */
  10: { random: true, nan: true, levels: true, record: true, replay: true }
};
const GAME_MAX = 5;
const gamePoints = (t) => 10 * (GAME_MAX + 1 - t);
const GAME = {
  it: {
    hello10: (n) => `Ciao ${n}! Ho un numero segreto da 1 a 10.`, hello: (n) => `Ciao ${n}!`, range: (m) => `Ho un numero segreto da 1 a ${m}.`,
    out: (m) => `Fuori dal campo: scegli da 1 a ${m}!`, win: "Indovinato!", low: "Troppo basso!", high: "Troppo alto!", nan: "Scrivi un numero!",
    reveal: (n, s) => `Hai scelto ${n}, il segreto era ${s}.`, dist: (d, p) => `Distanza: ${d}, punti: ${p}`,
    won: (t, p) => `Ce l'hai fatta! Tentativi: ${t}, punti: ${p}`, lost: (s) => `Tentativi finiti! Il segreto era ${s}. Punti: 0`,
    record: "Nuovo record!", yes: "si", summary: (n, g, r) => `${n}, partite giocate: ${g}. Record: ${r} punti`,
    levels: { facile: 10, medio: 50, difficile: 100 }
  },
  en: {
    hello10: (n) => `Hi ${n}! I have a secret number from 1 to 10.`, hello: (n) => `Hi ${n}!`, range: (m) => `I have a secret number from 1 to ${m}.`,
    out: (m) => `Out of range: pick from 1 to ${m}!`, win: "You got it!", low: "Too low!", high: "Too high!", nan: "Type a number!",
    reveal: (n, s) => `You chose ${n}, the secret was ${s}.`, dist: (d, p) => `Distance: ${d}, points: ${p}`,
    won: (t, p) => `You made it! Attempts: ${t}, points: ${p}`, lost: (s) => `Out of attempts! The secret was ${s}. Points: 0`,
    record: "New record!", yes: "yes", summary: (n, g, r) => `${n}, games played: ${g}. Record: ${r} points`,
    levels: { easy: 10, medium: 50, hard: 100 }
  }
};
/* end: "done" (the program finished), "more" (it would ask for more answers), "extra" (it finished, but the
   answers were more: the program asked too many questions), "crash" (int() of a non-number before part 6),
   "bad" (secret out of range), "cut" (stopped after maxGames games) */
function runGame(lang, part, ins, secretFor, maxGames) {
  const T = GAME[lang], lines = [], res = (end) => ({ lines, end });
  if (!ins.length) return res("more");
  const name = ins[0];
  if (part <= 2) {
    if (ins.length < 2) return res("more");
    if (!isIntText(ins[1])) return res("crash");
    const n = toInt(ins[1]), d = Math.abs(7 - n);
    let p = 10 - d;
    lines.push(T.hello10(name));
    if (part === 2) {
      if (n < 1 || n > 10) { lines.push(T.out(10)); p = 0; }
      else lines.push(n === 7 ? T.win : n < 7 ? T.low : T.high);
    }
    lines.push(T.reveal(n, 7), T.dist(d, p));
    return res(ins.length === 2 ? "done" : "extra");
  }
  const P = GAME_PART[part];
  lines.push(P.levels ? T.hello(name) : T.hello10(name));
  let i = 1, games = 0, record = 0;
  for (;;) {
    let top = 10;
    if (P.levels) {
      if (i >= ins.length) return res("more");
      const lv = ins[i++];
      top = Object.prototype.hasOwnProperty.call(T.levels, lv) ? T.levels[lv] : 10;
      lines.push(T.range(top));
    }
    const secret = secretFor(games, top);
    if (!(secret >= 1 && secret <= top)) return res("bad");
    let t = 0, won = false;
    while (t < GAME_MAX) {
      if (i >= ins.length) return res("more");
      const x = ins[i++];
      if (!isIntText(x)) { if (!P.nan) return res("crash"); lines.push(T.nan); continue; }
      const n = toInt(x);
      t++;
      if (n < 1 || n > top) lines.push(T.out(top));
      else if (n === secret) { lines.push(T.win); won = true; break; }
      else lines.push(n < secret ? T.low : T.high);
    }
    const points = won ? gamePoints(t) : 0;
    lines.push(won ? T.won(t, points) : T.lost(secret));
    games++;
    if (!P.record) return res(i === ins.length ? "done" : "extra");
    if (points > record) { record = points; lines.push(T.record); }
    if (!P.replay) break;
    if (i >= ins.length) return res("more");
    if (ins[i++] !== T.yes) break;
    if (maxGames && games >= maxGames) return res("cut");
  }
  lines.push(T.summary(name, games, record));
  return res(i === ins.length ? "done" : "extra");
}
/* What the program should have printed. Up to part 5 the secret is 7; from part 6 it's random, so for each
   game it takes the secret that fits the output best (the right one, when the program works). */
function gameExpect(lang, part, ins, out) {
  if (!(GAME_PART[part] || {}).random) { const r = runGame(lang, part, ins || [], () => 7); return r.end === "done" ? r.lines.join("\n") : null; }
  const want = String(out || "").split("\n"), chosen = [];
  for (let k = 0; k < 40; k++) {
    let best = null;
    for (let s = 1; s <= 100; s++) {
      const r = runGame(lang, part, ins || [], (j) => (j < k ? chosen[j] : s), k + 1);
      if (r.end !== "done" && r.end !== "cut") continue;
      let same = 0;
      while (same < r.lines.length && r.lines[same] === want[same]) same++;
      if (!best || same > best.same) best = { s, same, r };
      if (same === r.lines.length) break;
    }
    if (!best) return null;
    chosen.push(best.s);
    if (best.r.end === "done") return best.r.lines.join("\n");
  }
  return null;
}
/* The output with the loaded dice of the tests: random.randint(1, top) gives top // 2 */
const gameRigged = (lang, part, ins) => { const r = runGame(lang, part, ins, (k, top) => Math.floor(top / 2)); return r.end === "done" ? r.lines.join("\n") : null; };
const gameCheck = (lang, part, needs) => (o, c, x) => needs.every((re) => re.test(c)) && o === gameExpect(lang, part, x.inputs, o);
/* Hidden tests: whole games with other answers (with loaded dice from part 6) */
const gameTests = (lang, part, games) => (c) => games.map((ins) => {
  const rand = !!(GAME_PART[part] || {}).random;
  const want = rand ? gameRigged(lang, part, ins) : gameExpect(lang, part, ins);
  const end = want.split("\n").pop();
  return tcase(rand ? RIG("b // 2") + c : c, (o) => o === want,
    lang === "it" ? `con le risposte ${ins.join(", ")} doveva finire con ${end}` : `with the answers ${ins.join(", ")} it had to end with ${end}`,
    rand ? { inputs: ins, rand: true } : { inputs: ins });
});
