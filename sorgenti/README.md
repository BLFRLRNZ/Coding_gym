# Sorgenti di Arcode

Il codice da cui nasce `index.html`, la pagina pubblicata, e le prove automatiche che la controllano.

- `src/`: l'app.
  - `head.html` sono gli stili e `markup.html` la pagina.
  - `app.js` è l'interfaccia e `data.js` contiene testi, mascotte e mondi.
  - `worker.js` e `runner.py` fanno girare Python nel browser con Pyodide.
  - `pgz.py` è Pygame Zero e `sqlrun.py` esegue i file `.sql`.
  - `course/` contiene le lezioni: un file per ogni cartella del corso, messi in ordine di nome.
- `build.py` mette tutto insieme in una pagina sola: dalla cartella del repository, `python3 sorgenti/build.py index.html`.
- `check/` contiene le prove.
  - Quelle per Node controllano le lezioni con Python vero, per esempio `node sorgenti/check/test.js`, `course_test.js`, `variant_test.js`, `audit_all.js` e `sql_test.js`.
  - Quelle in Python aprono l'app in un browser vero con Playwright, con un Pyodide finto che esegue lo stesso runner in CPython. Prima va costruita la loro pagina: `python3 sorgenti/build.py sorgenti/check/index.html`.
- `strumenti/run_suites.sh` lancia tutte le prove nel browser, una dopo l'altra.
- `strumenti/publish.sh` costruisce la pagina, la salva su GitHub insieme ai sorgenti e aspetta che GitHub Pages la pubblichi.
- `gfonts/` contiene Pixelify Sans (licenza OFL), che nelle prove prende il posto di Google Fonts.

Servono Node.js e Python 3, con Playwright e i pacchetti usati dalle lezioni, come numpy e matplotlib.
