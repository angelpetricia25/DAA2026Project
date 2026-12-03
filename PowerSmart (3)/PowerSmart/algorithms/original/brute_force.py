import time

def brute_force(items, capacity):
    """Try every subset of devices; keep the best feasible one."""
    n = len(items)
    best_benefit, best_set = -1, []
    trace = []                      # every time a new best subset is found
    ops = 0
    start = time.perf_counter()
    for mask in range(2 ** n):      # each number is one subset
        energy = benefit = 0
        chosen = []
        for i in range(n):
            if mask & (1 << i):
                energy += items[i]["energy"]
                benefit += items[i]["benefit"]
                chosen.append(i)
            ops += 1
        if energy <= capacity and benefit > best_benefit:
            best_benefit, best_set = benefit, chosen
            if len(trace) < 300:
                trace.append({"subset": chosen, "energy": energy, "benefit": benefit})
    t = (time.perf_counter() - start) * 1000
    return {"selected": best_set, "operations": ops, "combinations": 2 ** n, "trace": trace,
            "time_ms": t, "time_complexity": "O(2^n)", "space_complexity": "O(n)",
            "explanation": "Checks all 2^n subsets and keeps the best one that fits the battery."}
