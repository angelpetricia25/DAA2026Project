# Project Report: Shopping Budget Optimization

## 1. Introduction
Shopping with a fixed budget requires selecting a useful combination of products without spending more than the available amount.

## 2. Problem formulation
Each product has a price (cost) and a value. Each product can be selected zero or one time. The goal is to maximize the sum of values while keeping the sum of prices less than or equal to the budget. This is the 0/1 Knapsack problem.

## 3. Sample data
| Product | Price (Rs.) | Value |
|---|---:|---:|
| Rice | 300 | 60 |
| Milk | 100 | 20 |
| Fruits | 200 | 50 |
| Bread | 100 | 30 |
| Oil | 250 | 40 |
| Eggs | 150 | 45 |
Budget: Rs. 1,000.

## 4. Algorithms compared
### Brute Force
Generates every subset and checks its price and value. It guarantees an optimal answer, but takes exponential time: O(n * 2^n).

### Divide and Conquer (Meet-in-the-Middle)
Splits the products into two halves, generates feasible subsets of each half, sorts one half by price, and combines compatible subsets. It is exact and reduces the subset enumeration from 2^n to roughly 2^(n/2) per half.

### Dynamic Programming
Uses dp[i][b] to store the maximum value achievable using the first i products with budget b. It takes O(nB) time and O(nB) space for n items and integer budget B.

### Greedy
Sorts products by value/price ratio and takes each product if it fits. It is fast (O(n log n)) but is a heuristic and is not guaranteed to find the optimal 0/1 knapsack solution.

## 5. Expected result
The three exact algorithms should return the same optimal total value. Greedy may return a different value. The included Python program computes the results and verifies that the exact algorithms agree.

## 6. Conclusion
The comparison demonstrates the trade-off between exhaustive search, meet-in-the-middle, dynamic programming, and a fast greedy heuristic. The best method depends on the number of items and the budget size.
