import time

def dynamic_programming(items, capacity):
    """Bottom-up 2D DP table: dp[i][w] = best benefit using first i items with capacity w."""
    n = len(items)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    steps = []   # one entry per cell, for animation: [i, w, exclude, include, decision]
    ops = 0
    start = time.perf_counter()
    for i in range(1, n + 1):
        e, b = items[i - 1]["energy"], items[i - 1]["benefit"]
        for w in range(capacity + 1):
            ops += 1
            exclude = dp[i - 1][w]
            if e > w:
                dp[i][w] = exclude
                steps.append([i, w, exclude, None, "exclude"])
            else:
                include = b + dp[i - 1][w - e]
                dp[i][w] = max(exclude, include)
                steps.append([i, w, exclude, include, "include" if include > exclude else "exclude"])
    selected, w = [], capacity          # reconstruct from the table
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            selected.append(i - 1)
            w -= items[i - 1]["energy"]
    selected.reverse()
    t = (time.perf_counter() - start) * 1000
    return {"selected": selected, "operations": ops, "table": dp, "steps": steps, "time_ms": t,
            "time_complexity": "O(n x W)", "space_complexity": "O(n x W)",
            "explanation": "n = number of devices, W = battery capacity in Wh. Each cell reuses stored subproblem answers."}
