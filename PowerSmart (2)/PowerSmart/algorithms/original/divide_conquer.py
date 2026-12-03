import time

def divide_conquer(items, capacity):
    """Recursive Include/Exclude decomposition, no memoization."""
    calls = [0]
    trace = []

    def solve(i, remaining, chosen):
        calls[0] += 1
        if i == len(items) or remaining <= 0:
            return 0, []
        if len(trace) < 150:
            trace.append({"item": i, "remaining": remaining, "chosen": list(chosen)})
        ex_val, ex_set = solve(i + 1, remaining, chosen)             # branch 1: exclude
        if items[i]["energy"] > remaining:                           # include impossible
            return ex_val, ex_set
        inc_val, inc_set = solve(i + 1, remaining - items[i]["energy"], chosen + [i])
        inc_val += items[i]["benefit"]                               # branch 2: include
        if inc_val > ex_val:
            return inc_val, [i] + inc_set
        return ex_val, ex_set

    start = time.perf_counter()
    val, sel = solve(0, capacity, [])
    t = (time.perf_counter() - start) * 1000
    return {"selected": sel, "operations": calls[0], "recursive_calls": calls[0], "trace": trace,
            "time_ms": t, "time_complexity": "O(2^n)", "space_complexity": "O(n) recursion depth",
            "explanation": "Every call splits into Include and Exclude. Without memoization it repeats work, so it is exponential, like brute force."}
