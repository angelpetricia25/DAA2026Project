# Shopping Budget Optimizer Website

## Run it
1. Extract this ZIP file.
2. Open the `Shopping_Budget_Website` folder.
3. Double-click `index.html` (or right-click it and choose a browser).
4. Change the budget or item list, then click **Compare all algorithms**.

No Python, Flask, internet connection, or extra installation is required.

## Files
- `index.html` — page structure
- `style.css` — page design
- `script.js` — browser implementations of the four algorithms

## Important project note
This website runs the algorithms in JavaScript in your browser so it is easy to demonstrate. Your separate `main.py` remains the Python implementation for the programming assignment. The algorithms are:
- Brute Force: checks every subset (exact).
- Divide and Conquer: meet-in-the-middle (exact).
- Dynamic Programming: 0/1 knapsack table (exact).
- Greedy: sorts by value/price ratio (fast, but not always optimal).

The Brute Force demo is limited to 22 items to keep the browser responsive.
