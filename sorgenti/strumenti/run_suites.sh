#!/bin/bash
# Every browser suite, one after the other (each takes a few minutes): prints only what isn't "ok"
cd "$(dirname "$0")/../check"
for t in proj_test.py tetris_test.py breakout_test.py mines_test.py memory_test.py t2048_test.py connect4_test.py maze_test.py snake_test.py core_test.py upd_test.py game_test.py pgz_browser.py pygame_test.py walk_test.py py_new_walk.py sql_smoke.py db_lock_test.py; do
  echo "== $t"
  timeout 1500 python3 $t 2>&1 | grep -v "^ok"
done
echo finished
