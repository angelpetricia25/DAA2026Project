# SmartCart — 0/1 Knapsack Algorithm Demonstration
# Run: python knapsack_demo.py

from itertools import combinations

PRODUCTS = [
    (1800, 80, "Headphones"),
    (1200, 60, "Backpack"),
    (1500, 60, "Keyboard"),
    (2500, 90, "Smart Watch"),
    (700, 35, "Mouse"),
]
BUDGET = 4500


def brute_force(items, budget):
    best = ([], 0, 0)
    for size in range(len(items) + 1):
        for subset in combinations(items, size):
            price = sum(item[0] for item in subset)
            value = sum(item[1] for item in subset)
            if price <= budget and value > best[2]:
                best = ([item[2] for item in subset], price, value)
    return best


def greedy(items, budget):
    ordered = sorted(items, key=lambda item: item[1] / item[0], reverse=True)
    chosen, total_price, total_value = [], 0, 0
    for price, value, name in ordered:
        if total_price + price <= budget:
            chosen.append(name)
            total_price += price
            total_value += value
    return chosen, total_price, total_value


def dynamic_programming(items, budget):
    # dp[b] = maximum value achievable using budget b
    dp = [0] * (budget + 1)
    for price, value, _name in items:
        # Reverse loop prevents using the same item more than once
        for b in range(budget, price - 1, -1):
            dp[b] = max(dp[b], value + dp[b - price])

    # Recover which products were chosen
    table = [[0] * (budget + 1) for _ in range(len(items) + 1)]
    for i, (price, value, _name) in enumerate(items, 1):
        for b in range(budget + 1):
            table[i][b] = table[i - 1][b]
            if price <= b:
                table[i][b] = max(table[i][b], value + table[i - 1][b - price])
    chosen, b = [], budget
    for i in range(len(items), 0, -1):
        if table[i][b] != table[i - 1][b]:
            price, _value, name = items[i - 1]
            chosen.append(name)
            b -= price
    chosen.reverse()
    price_total = sum(next(x[0] for x in items if x[2] == name) for name in chosen)
    return chosen, price_total, table[len(items)][budget]


def backtracking(items, budget):
    best = ([], 0, 0)
    def search(i, price, value, chosen):
        nonlocal best
        if price > budget:
            return
        if value > best[2]:
            best = (chosen[:], price, value)
        if i == len(items):
            return
        # Try including this product
        search(i + 1, price + items[i][0], value + items[i][1], chosen + [items[i][2]])
        # Try leaving it out
        search(i + 1, price, value, chosen)
    search(0, 0, 0, [])
    return best


def main():
    methods = [
        ("Brute Force", brute_force),
        ("Greedy", greedy),
        ("Dynamic Programming", dynamic_programming),
        ("Backtracking", backtracking),
    ]
    print("=" * 58)
    print(" SMARTCART — 0/1 KNAPSACK DEMO")
    print(f" Budget: Rs. {BUDGET}")
    print("=" * 58)
    for label, method in methods:
        names, total_price, total_value = method(PRODUCTS, BUDGET)
        print(f"\n{label}")
        print("-" * 32)
        print("Chosen products:", ", ".join(names) if names else "None")
        print(f"Total price: Rs. {total_price}")
        print(f"Total value: {total_value}")
        print(f"Budget remaining: Rs. {BUDGET - total_price}")


if __name__ == "__main__":
    main()
