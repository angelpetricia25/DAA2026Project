# Shopping Budget Optimization

## Problem
Choose each shopping item at most once to maximize total value without exceeding a fixed budget. This is the **0/1 Knapsack** problem.

## Run
1. Install Python 3.
2. Open a terminal in this folder.
3. Run `python main.py` (Windows may use `py main.py`).

Only Python's standard library is required.

## Algorithms
- **Brute Force:** checks every subset; exact, exponential time.
- **Divide and Conquer:** meet-in-the-middle; enumerates subsets of two halves and combines them; exact.
- **Dynamic Programming:** fills a table of best values for each item prefix and budget; exact.
- **Greedy:** chooses the highest value-to-price ratio that fits; fast, but not always optimal.

The program prints the chosen items, total price, total value, and measured run time.
