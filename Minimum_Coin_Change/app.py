
from flask import Flask, render_template, request
from algorithms import (
    brute_force,
    greedy,
    dynamic_programming,
    backtracking
)

app = Flask(__name__)

algorithm_info = {
    "Brute Force": {
        "explanation": "Tries different coin combinations and selects the one using the fewest coins.",
        "time": "O(k^A) - Exponential",
        "space": "O(A) - Recursion stack"
    },
    "Greedy": {
        "explanation": "Selects the largest available coin that does not exceed the remaining amount.",
        "time": "O(k log k + A)",
        "space": "O(k)"
    },
    "Dynamic Programming": {
        "explanation": "Stores the minimum coins needed for smaller amounts and uses them to solve larger amounts.",
        "time": "O(A × k)",
        "space": "O(A)"
    },
    "Backtracking": {
        "explanation": "Explores different coin choices, goes back when a path cannot improve the best answer, and keeps the minimum.",
        "time": "O(k^A) - Worst case",
        "space": "O(A) - Recursion stack"
    }
}


def get_optimal_combination(coins, amount):
    dp = [float("inf")] * (amount + 1)
    chosen = [None] * (amount + 1)
    dp[0] = 0

    for value in range(1, amount + 1):
        for coin in coins:
            if coin <= value and dp[value - coin] + 1 < dp[value]:
                dp[value] = dp[value - coin] + 1
                chosen[value] = coin

    if dp[amount] == float("inf"):
        return []

    combination = []
    remaining = amount

    while remaining > 0:
        coin = chosen[remaining]
        combination.append(coin)
        remaining -= coin

    return combination


def get_greedy_combination(coins, amount):
    combination = []
    remaining = amount

    for coin in sorted(coins, reverse=True):
        while remaining >= coin:
            combination.append(coin)
            remaining -= coin

    return combination


@app.route("/", methods=["GET", "POST"])
def home():
    results = None
    error = None

    if request.method == "POST":
        try:
            amount = int(request.form["amount"])
            coins = [
                int(x.strip())
                for x in request.form["coins"].split(",")
            ]
            coins = sorted(set(coins), reverse=True)

            if amount < 0 or not coins or any(c <= 0 for c in coins):
                raise ValueError

            algorithms = {
                "Brute Force": brute_force,
                "Greedy": greedy,
                "Dynamic Programming": dynamic_programming,
                "Backtracking": backtracking
            }

            results = {}

            for name, function in algorithms.items():
                answer = function(coins, amount)

                if answer == -1:
                    combination = []
                    steps = ["The target amount cannot be formed with these coins."]
                elif name == "Greedy":
                    combination = get_greedy_combination(coins, amount)
                    steps = [
                        f"Choose coin {coin}. Remaining amount: {amount - sum(combination[:i + 1])}"
                        for i, coin in enumerate(combination)
                    ]
                else:
                    combination = get_optimal_combination(coins, amount)
                    steps = [
                        f"Use coin {coin}. Remaining amount: {amount - sum(combination[:i + 1])}"
                        for i, coin in enumerate(combination)
                    ]

                results[name] = {
                    "answer": answer,
                    "combination": combination,
                    "steps": steps,
                    "explanation": algorithm_info[name]["explanation"],
                    "time": algorithm_info[name]["time"],
                    "space": algorithm_info[name]["space"]
                }

        except (ValueError, RecursionError):
            error = "Please enter a valid amount and positive coin denominations. Try a smaller amount if it is very large."

    return render_template(
        "index.html",
        results=results,
        error=error
    )


if __name__ == "__main__":
    app.run(debug=True)
