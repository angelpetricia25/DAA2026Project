# Minimum Coin Change Problem

def brute_force(coins, amount):
    if amount == 0:
        return 0

    if amount < 0:
        return float('inf')

    minimum = float('inf')

    for coin in coins:
        result = brute_force(coins, amount - coin)
        minimum = min(minimum, result + 1)

    return minimum


# Greedy Algorithm
def greedy(coins, amount):
    coins = sorted(coins, reverse=True)
    count = 0

    for coin in coins:
        while amount >= coin:
            amount -= coin
            count += 1

    if amount != 0:
        return -1

    return count


# Dynamic Programming
def dynamic_programming(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0

    for i in range(1, amount + 1):
        for coin in coins:
            if coin <= i:
                dp[i] = min(dp[i], dp[i - coin] + 1)

    if dp[amount] == float('inf'):
        return -1

    return dp[amount]


# Backtracking
def backtracking(coins, amount):
    minimum = [float('inf')]

    def solve(remaining, count):
        if remaining == 0:
            minimum[0] = min(minimum[0], count)
            return

        if remaining < 0 or count >= minimum[0]:
            return

        for coin in coins:
            solve(remaining - coin, count + 1)

    solve(amount, 0)

    if minimum[0] == float('inf'):
        return -1

    return minimum[0]