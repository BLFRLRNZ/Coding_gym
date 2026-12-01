"""Runs a batch of SQL jobs for sql_test.js with the app's own SQL module (src/sqlrun.py): JSON in, JSON out.
job: {"op": "run", "setup", "src"} -> {"err", "tables"} | {"op": "compare", "dbs", "src", "solution", "opts"} -> result"""
import sys, json, importlib.util, os, io, contextlib
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("_pp_sql", os.path.join(HERE, "..", "src", "sqlrun.py"))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
sys.modules["_pp_sql"] = m
out = []
for job in json.load(sys.stdin):
    try:
        if job["op"] == "run":
            con = m.connect(job.get("setup"))
            try:
                res = m.results(con, job["src"])
                out.append({"err": None, "tables": [{"cols": r["cols"], "rows": [m._plain(x) for x in r["rows"]]} for r in res]})
            except m.SqlError as e:
                out.append({"err": e.msg, "line": e.line})
        elif job["op"] == "state":
            con = m.connect(job.get("setup"))
            m.results(con, job["src"])
            m.finish(con)
            st = m.state(con, job["tables"])
            out.append({"have": {t: st.get(t) is not None for t in job["tables"]}})
        elif job["op"] == "compare":
            out.append(m.compare(job["dbs"], job["src"], job["solution"], job.get("opts") or {}))
    except Exception as e:
        out.append({"crash": f"{type(e).__name__}: {e}"})
json.dump(out, sys.stdout)
