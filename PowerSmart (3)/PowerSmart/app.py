import os, re, shutil, time
from flask import Flask, jsonify, request, render_template
from runner import run_code

app = Flask(__name__)
BASE = os.path.dirname(os.path.abspath(__file__))
ALGO_DIR = os.path.join(BASE, "algorithms")
ALGOS = ["brute_force", "divide_conquer", "dynamic_programming", "greedy"]
MAX_CAPACITY, MAX_EXP_ITEMS, MAX_ITEMS = 1000, 20, 40

def path(algo, sub=""):
    return os.path.join(ALGO_DIR, sub, algo + ".py")

def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()

def validate(data):
    try:
        cap = int(data.get("capacity"))
    except (TypeError, ValueError):
        return None, "Capacity must be a whole number."
    if cap < 0 or cap > MAX_CAPACITY:
        return None, f"Capacity must be between 0 and {MAX_CAPACITY} Wh."
    raw, items = data.get("items") or [], []
    if len(raw) > MAX_ITEMS:
        return None, f"At most {MAX_ITEMS} devices."
    for k, d in enumerate(raw, 1):
        name = str(d.get("name", "")).strip()
        try:
            e, b = int(d.get("energy")), int(d.get("benefit"))
        except (TypeError, ValueError):
            return None, f"Device {k}: energy and benefit must be whole numbers."
        if not name:
            return None, f"Device {k}: name is empty."
        if e <= 0 or b < 0:
            return None, f"Device {k} ({name}): energy must be > 0 and benefit >= 0."
        items.append({"name": name, "energy": e, "benefit": b})
    return (cap, items), None

def execute(algo, code, cap, items):
    if algo in ("brute_force", "divide_conquer") and len(items) > MAX_EXP_ITEMS:
        return {"skipped": f"Skipped: exponential algorithm, limit is {MAX_EXP_ITEMS} devices."}
    res, err = run_code(code, algo, cap, items)
    if err:
        return {"error": err}
    sel = res.get("selected") if isinstance(res, dict) else None
    if not isinstance(sel, list) or len(set(sel)) != len(sel) or any(not isinstance(i, int) or i < 0 or i >= len(items) for i in sel):
        return {"error": "Your function must return a dict with 'selected' = list of unique device indexes."}
    energy = sum(items[i]["energy"] for i in sel)
    if energy > cap:
        return {"error": f"Invalid result: selected devices need {energy} Wh but capacity is {cap} Wh."}
    res["selected"] = sorted(sel)
    res.update(energy=energy, benefit=sum(items[i]["benefit"] for i in sel), remaining=cap - energy)
    res.setdefault("operations", 0); res.setdefault("time_ms", 0.0)
    return res

def reference_optimum(items, cap):
    best = [0] * (cap + 1)
    for it in items:
        for w in range(cap, it["energy"] - 1, -1):
            best[w] = max(best[w], best[w - it["energy"]] + it["benefit"])
    return best[cap]

for name, ep in (("index", "/"), ("configure", "/configure"), ("lab", "/lab"), ("dp", "/dp"), ("compare", "/compare"), ("code", "/code")):
    app.add_url_rule(ep, name, (lambda n: lambda: render_template(n + ".html", page=n))(name))

@app.route("/api/solve", methods=["POST"])
def solve():
    parsed, err = validate(request.get_json(force=True, silent=True) or {})
    if err:
        return jsonify(error=err), 400
    cap, items = parsed
    out = {a: execute(a, read(path(a)), cap, items) for a in ALGOS}
    return jsonify(items=items, capacity=cap, optimum=reference_optimum(items, cap), results=out)

@app.route("/api/code/<algo>")
def get_code(algo):
    if algo not in ALGOS: return jsonify(error="unknown"), 404
    return jsonify(code=read(path(algo)))

@app.route("/api/run", methods=["POST"])
def run_user():
    d = request.get_json(force=True, silent=True) or {}
    algo = d.get("algo")
    parsed, err = validate(d)
    if err or algo not in ALGOS:
        return jsonify(error=err or "unknown algorithm"), 400
    cap, items = parsed
    try:
        compile(d.get("code", ""), "<your code>", "exec")
    except SyntaxError as e:
        return jsonify(error=f"SyntaxError line {e.lineno}: {e.msg}"), 400
    r = execute(algo, d["code"], cap, items)
    r["reference_optimum"] = reference_optimum(items, cap)
    r.pop("table", None); r.pop("steps", None)
    return jsonify(r)

@app.route("/api/save", methods=["POST"])
def save():
    d = request.get_json(force=True, silent=True) or {}
    algo, code = d.get("algo"), d.get("code", "")
    if algo not in ALGOS: return jsonify(error="unknown algorithm"), 400
    try:
        compile(code, "<your code>", "exec")
    except SyntaxError as e:
        return jsonify(error=f"SyntaxError line {e.lineno}: {e.msg}"), 400
    os.makedirs(os.path.join(ALGO_DIR, "versions"), exist_ok=True)
    if d.get("activate"):
        shutil.copy(path(algo), os.path.join(ALGO_DIR, "versions", f"{algo}__backup_{int(time.time())}.py"))
        open(path(algo), "w", encoding="utf-8").write(code)
        return jsonify(ok="Saved as the ACTIVE version. All pages now use it.")
    label = re.sub(r"[^a-z0-9_-]", "", str(d.get("label", "v")).lower()) or "v"
    open(os.path.join(ALGO_DIR, "versions", f"{algo}__{label}.py"), "w", encoding="utf-8").write(code)
    return jsonify(ok=f"Saved version '{label}'.")

@app.route("/api/versions/<algo>")
def versions(algo):
    vd = os.path.join(ALGO_DIR, "versions")
    names = [f[len(algo) + 2:-3] for f in sorted(os.listdir(vd)) if f.startswith(algo + "__")] if os.path.isdir(vd) else []
    return jsonify(names=names)

@app.route("/api/version/<algo>/<name>")
def version(algo, name):
    p = os.path.join(ALGO_DIR, "versions", f"{algo}__{os.path.basename(name)}.py")
    return jsonify(code=read(p)) if os.path.exists(p) else (jsonify(error="not found"), 404)

@app.route("/api/reset/<algo>", methods=["POST"])
def reset(algo):
    if algo not in ALGOS: return jsonify(error="unknown"), 404
    shutil.copy(path(algo, "original"), path(algo))
    return jsonify(code=read(path(algo)))

def free_port(start=5055):
    import socket
    for p in range(start, start + 50):
        with socket.socket() as sk:
            if sk.connect_ex(("127.0.0.1", p)) != 0:
                return p
    return start

if __name__ == "__main__":
    port = int(os.environ.setdefault("PS_PORT", str(free_port())))   # first free port from 5055
    if os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        import threading, webbrowser
        print(f"\n  PowerSmart is running at http://127.0.0.1:{port}\n")
        threading.Timer(1.5, lambda: webbrowser.open(f"http://127.0.0.1:{port}")).start()
    app.run(debug=True, port=port)
