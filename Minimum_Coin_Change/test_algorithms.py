from algorithms import brute_force, greedy, dynamic_programming, backtracking

coins = [1, 3, 4]
amount = 6

print("Brute Force:", brute_force(coins, amount))
print("Greedy:", greedy(coins, amount))
print("Dynamic Programming:", dynamic_programming(coins, amount))
print("Backtracking:", backtracking(coins, amount))