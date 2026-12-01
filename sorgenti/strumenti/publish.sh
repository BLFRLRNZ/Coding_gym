#!/bin/bash
# Builds index.html from sorgenti/, commits the page together with the sources with the message in $1 (a file),
# pushes, and waits until GitHub Pages has deployed this commit
set -e
cd "$(dirname "$0")/../.."
REPO="$(pwd)"
python3 sorgenti/build.py "$REPO/index.html" | tail -1
git add -A README.md index.html version.json sorgenti
git commit -q -F "$1"
git push -q origin HEAD 2>&1 | grep -v "moved\|new location\|^remote: *$" || true
git log --oneline -1
python3 - "$REPO" <<'PY'
import json, subprocess, sys, time
repo = sys.argv[1]
head = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, cwd=repo).stdout.strip()
t0 = time.time()
while time.time() - t0 < 540:
    dep = subprocess.run(["gh", "api", "repos/BLFRLRNZ/Coding_gym/deployments?per_page=1", "--jq", ".[0].sha"], capture_output=True, text=True).stdout.strip()
    runs = json.loads(subprocess.run(["gh", "run", "list", "--repo", "BLFRLRNZ/Coding_gym", "--limit", "3", "--json", "status,conclusion,headSha"], capture_output=True, text=True).stdout or "[]")
    mine = [r for r in runs if r["headSha"] == head]
    if dep == head and mine and all(r["status"] == "completed" for r in mine):
        print("deployed", head[:7], [r["conclusion"] for r in mine]); break
    time.sleep(15)
else:
    print("NOT DEPLOYED YET: last deployment", dep[:7], "head", head[:7])
PY
