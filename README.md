# Algorithm Explorer — 0/1 Knapsack

A responsive, client-side educational website comparing four approaches to the 0/1 Knapsack Problem:
1. Brute force
2. Greedy by value-to-weight ratio
3. Dynamic programming
4. Backtracking

## Run locally
No build tools or dependencies are required.
- Download or clone this folder.
- Open `index.html` in a modern browser.
- For a local server, run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Input limits
- Capacity: integer from 1 to 2,000.
- Items: 1 to 12.
- Each item weight: integer from 1 to 2,000.
- Each item value: integer from 1 to 100,000.

The 12-item limit keeps the exponential brute-force and backtracking demonstrations responsive in a browser.

## Algorithm notes for your viva

### 1. Brute force
Enumerates every subset. There are `2^n` subsets because each of `n` items has two choices: include or exclude. It checks each subset's weight and value and retains the best valid one.
- Time: `O(n · 2^n)` (each subset can inspect up to n items).
- Auxiliary space: `O(n)` for the current/best selection.

### 2. Greedy
Computes `value / weight`, sorts items in descending ratio, then takes each item if it fits.
- Time: `O(n log n)` for sorting, plus `O(n)` selection.
- Auxiliary space: `O(n)` for the sorted item list.
- Important: this is **not guaranteed optimal** for 0/1 knapsack. Greedy is optimal for the fractional variant, where partial items are allowed, but this project does not allow partial items.

### 3. Dynamic programming
Let `DP[i][w]` be the maximum value using the first `i` items with capacity `w`.
- If item `i` is too heavy: `DP[i][w] = DP[i-1][w]`.
- Otherwise: `DP[i][w] = max(DP[i-1][w], value[i] + DP[i-1][w-weight[i]])`.
- Time: `O(nW)`.
- Space: `O(nW)` for the 2D table.
- It guarantees the optimal answer for integer weights and capacity.

### 4. Backtracking
Builds a decision tree. At each item it explores include and exclude branches. If current weight exceeds capacity, that branch is pruned immediately.
- Worst-case time: `O(2^n)`.
- Auxiliary recursion/selection space: `O(n)`.
- It guarantees an optimal answer because it explores all feasible branches; pruning only removes impossible overweight branches.

## A viva-friendly sample where greedy fails
Use capacity `50` and these items:

| Item | Weight | Value | Value/Weight |
|---|---:|---:|---:|
| 1 | 10 | 60 | 6.00 |
| 2 | 20 | 100 | 5.00 |
| 3 | 30 | 120 | 4.00 |

Greedy takes item 1 first, then item 2. The total is weight `30`, value `160`; item 3 no longer fits. The optimal solution takes items 2 and 3: weight `50`, value `220`. This is a clear demonstration that a locally best ratio choice is not always globally optimal in 0/1 knapsack.

## Deploy on GitHub Pages
You must sign in to your own GitHub account and push the source; this project cannot publish into your account without your authorization.

1. Fork `https://github.com/angelpetricia25/DAA2026Project`.
2. Clone your fork, then create your team branch:
   ```bash
   git clone https://github.com/YOUR-USERNAME/DAA2026Project.git
   cd DAA2026Project
   git checkout -b feature/teamname
   ```
3. Copy `index.html`, `styles.css`, `app.js`, and `README.md` from this project folder into the repository root (or into the folder your team agrees to use).
4. Commit and push:
   ```bash
   git add .
   git commit -m "PRN1 PRN2 PRN3 PRN4 - Algorithm Explorer"
   git push origin feature/teamname
   ```
5. Open your fork on GitHub, select your branch, and create a Pull Request to the original repository as your assignment instructs.
6. To publish a public demo from your fork: open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select your branch (or `main` after merging) and `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. Your URL will look like:
   `https://YOUR-USERNAME.github.io/DAA2026Project/`

If the assignment repository maintainers control Pages settings, publish from your own fork or ask your instructor which repository should host the public visualization.

## Suggested team division (up to four)
- Member 1: Brute force + test cases.
- Member 2: Greedy + proof of why it can fail.
- Member 3: Dynamic programming + recurrence/table explanation.
- Member 4: Backtracking + pruning explanation.
Everyone should understand the shared input model, validation, and comparison UI.
