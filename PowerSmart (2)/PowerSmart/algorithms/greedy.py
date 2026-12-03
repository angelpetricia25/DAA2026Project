import time

def greedy(items, capacity):
    """Sort by benefit/energy ratio, take each item that still fits."""
    start = time.perf_counter()
    order = sorted(range(len(items)), key=lambda i: items[i]["benefit"] / items[i]["energy"], reverse=True)
    selected, used, ops = [], 0, 0
    log = []
    for i in order:
        ops += 1
        fits = used + items[i]["energy"] <= capacity
        if fits:
            selected.append(i)
            used += items[i]["energy"]
        log.append({"item": i, "ratio": items[i]["benefit"] / items[i]["energy"], "taken": fits})
    t = (time.perf_counter() - start) * 1000
    return {"selected": sorted(selected), "operations": ops, "log": log, "time_ms": t,
            "time_complexity": "O(n log n)", "space_complexity": "O(n)",
            "explanation": "Greedy picks the best ratio first. It is fast but NOT guaranteed optimal for 0/1 knapsack."}
