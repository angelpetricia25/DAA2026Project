"""Runs algorithm code (active file or user-edited) in a separate process with a time limit."""
import builtins, multiprocessing as mp

def _target(code, fn, cap, items, q):
    try:
        names = "range len max min sum sorted enumerate zip abs int float list dict set tuple round any all reversed bool str isinstance Exception ValueError".split()
        safe = {n: getattr(builtins, n) for n in names}
        def imp(name, *a, **k):
            if name not in ("time", "math"):
                raise ImportError("only 'time' and 'math' can be imported")
            return __import__(name)
        safe["__import__"] = imp
        ns = {"__builtins__": safe}
        exec(code, ns)
        q.put(("ok", ns[fn](items, cap)))
    except BaseException as e:
        q.put(("err", f"{type(e).__name__}: {e}"))

def run_code(code, fn, cap, items, timeout=8):
    q = mp.Queue()
    p = mp.Process(target=_target, args=(code, fn, cap, items, q))
    p.start()
    try:
        status, val = q.get(timeout=timeout)
    except Exception:
        p.terminate()
        return None, f"Timed out after {timeout}s (infinite loop or input too large)."
    p.join()
    return (val, None) if status == "ok" else (None, val)
