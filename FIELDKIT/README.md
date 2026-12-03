# FIELDKIT — Algorithm Explorer

A browser-based DAA project demonstrating four approaches to the 0/1 Knapsack Problem using an emergency field-supplies scenario.

## Problem
A field team has a backpack with fixed weight capacity and available supplies. Each item has a weight and priority score. Select each item at most once to maximize priority without exceeding capacity.

## Algorithms
- Brute Force: enumerate every subset. Time O(2^n), auxiliary space O(n).
- Greedy: sort by priority/weight and take items that fit. Time O(n log n), space O(n). Not guaranteed optimal for 0/1 knapsack.
- Dynamic Programming: recurrence over item index and capacity. Time O(nW), space O(nW). Weights are scaled to 0.1 kg.
- Backtracking: recursively include/exclude items and prune overweight branches. Worst-case time O(2^n), recursion space O(n).

## Run locally
Open index.html in a browser, or run python -m http.server 8000 and visit http://localhost:8000.

## Features
Editable inventory and capacity, input validation, four algorithm tabs, step-by-step methodology, selected items, total weight and priority, time/space complexity, execution time and DP table visualization. All computation runs locally in the browser.

## Deployment
GitHub repository → Settings → Pages → Deploy from a branch → main → /(root). GitHub will display the public URL after publishing.

Educational demonstration using non-weapon emergency field supplies. Not an operational equipment-planning system.
