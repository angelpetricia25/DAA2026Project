# Relief Truck Packer

Algorithm Explorer project: the 0/1 Knapsack problem solved with brute force,
greedy, dynamic programming and backtracking.

**Live site:** add your URL here

## Run locally
Open `index.html` in a browser. No installation or build step is needed.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure and problem description |
| `style.css` | Appearance |
| `algorithms.js` | The four algorithms |
| `app.js` | Form, validation, tabs, results |

## Complexity (n = packages, W = capacity)
| Approach | Time | Space | Optimal? |
|---|---|---|---|
| Brute force | O(n · 2ⁿ) | O(n) | Yes |
| Greedy | O(n log n) | O(n) | Not always |
| Dynamic programming | O(n · W) | O(n · W) | Yes |
| Backtracking | O(n · 2ⁿ) worst case | O(n) | Yes |
