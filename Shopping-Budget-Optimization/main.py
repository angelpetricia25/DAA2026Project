"""Shopping Budget Optimization: compare four algorithms for 0/1 knapsack."""
from itertools import combinations
from bisect import bisect_right
from time import perf_counter

ITEMS = [
    {"name": "Rice", "price": 300, "value": 60},
    {"name": "Milk", "price": 100, "value": 20},
    {"name": "Fruits", "price": 200, "value": 50},
    {"name": "Bread", "price": 100, "value": 30},
    {"name": "Oil", "price": 250, "value": 40},
    {"name": "Eggs", "price": 150, "value": 45},
]
BUDGET = 1000

def result(items, indexes):
    chosen = [items[i] for i in indexes]
    return {
        "selected": [x["name"] for x in chosen],
        "total_price": sum(x["price"] for x in chosen),
        "total_value": sum(x["value"] for x in chosen),
    }

def brute_force(items, budget):
    """Try every possible subset. Exact, but exponential."""
    best_indexes, best_value = [], -1
    n = len(items)
    for mask in range(1 << n):
        indexes = [i for i in range(n) if mask & (1 << i)]
        price = sum(items[i]["price"] for i in indexes)
        value = sum(items[i]["value"] for i in indexes)
        if price <= budget and value > best_value:
            best_indexes, best_value = indexes, value
    return result(items, best_indexes)

def divide_and_conquer(items, budget):
    """Meet-in-the-middle: enumerate each half, then combine efficiently."""
    middle = len(items) // 2
    left, right = items[:middle], items[middle:]

    def subsets(part, offset):
        out = []
        for mask in range(1 << len(part)):
            indexes = [offset + i for i in range(len(part)) if mask & (1 << i)]
            price = sum(items[i]["price"] for i in indexes)
            value = sum(items[i]["value"] for i in indexes)
            if price <= budget:
                out.append((price, value, indexes))
        return out

    left_sets = subsets(left, 0)
    right_sets = sorted(subsets(right, middle), key=lambda x: x[0])
    costs, best_prefix = [], []
    best = (0, 0, [])
    for entry in right_sets:
        if entry[1] > best[1]:
            best = entry
        costs.append(entry[0])
        best_prefix.append(best)

    best_value, best_indexes = -1, []
    for lprice, lvalue, lidx in left_sets:
        pos = bisect_right(costs, budget - lprice) - 1
        if pos >= 0:
            rprice, rvalue, ridx = best_prefix[pos]
            if lvalue + rvalue > best_value:
                best_value = lvalue + rvalue
                best_indexes = lidx + ridx
    return result(items, best_indexes)

def dynamic_programming(items, budget):
    """Build a DP table: dp[i][b] is best value using first i items."""
    n = len(items)
    dp = [[0] * (budget + 1) for _ in range(n + 1)]
    for i, item in enumerate(items, start=1):
        price, value = item["price"], item["value"]
        for b in range(budget + 1):
            dp[i][b] = dp[i - 1][b]
            if price <= b:
                dp[i][b] = max(dp[i][b], value + dp[i - 1][b - price])
    indexes, b = [], budget
    for i in range(n, 0, -1):
        if dp[i][b] != dp[i - 1][b]:
            indexes.append(i - 1)
            b -= items[i - 1]["price"]
    indexes.reverse()
    return result(items, indexes)

def greedy(items, budget):
    """Take items by highest value/price ratio when they fit. Heuristic."""
    order = sorted(range(len(items)),
                   key=lambda i: items[i]["value"] / items[i]["price"],
                   reverse=True)
    chosen, remaining = [], budget
    for i in order:
        if items[i]["price"] <= remaining:
            chosen.append(i)
            remaining -= items[i]["price"]
    return result(items, chosen)

def run():
    methods = [
        ("Brute Force", brute_force),
        ("Divide and Conquer", divide_and_conquer),
        ("Dynamic Programming", dynamic_programming),
        ("Greedy", greedy),
    ]
    print(f"Shopping Budget Optimization | Budget: Rs.{BUDGET}")
    print("-" * 72)
    print(f"{'Algorithm':24} {'Price':>10} {'Value':>10}  Selected items")
    exact_values = []
    for name, method in methods:
        start = perf_counter()
        answer = method(ITEMS, BUDGET)
        elapsed = (perf_counter() - start) * 1000
        print(f"{name:24} Rs.{answer['total_price']:>7} {answer['total_value']:>10}  "
              f"{', '.join(answer['selected'])}  ({elapsed:.3f} ms)")
        if name != "Greedy":
            exact_values.append(answer["total_value"])
    assert len(set(exact_values)) == 1, "The exact algorithms should agree."
    print("-" * 72)
    print("Brute Force, Divide and Conquer, and Dynamic Programming are exact.")
    print("Greedy is a fast heuristic and is not guaranteed to be optimal.")

if __name__ == "__main__":
    run()
