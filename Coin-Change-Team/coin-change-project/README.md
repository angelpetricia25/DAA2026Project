# Algorithm Explorer — Coin Change

A single-page DAA project that solves the **coin change problem** with four genuinely different algorithms and compares them side by side:

1. **Brute Force**: checks every combination of coin counts
2. **Greedy**: always takes the largest coin that fits
3. **Dynamic Programming**: builds a table of answers for every amount from 0 up to the target
4. **Backtracking**: depth-first search with branch-and-bound pruning

**The problem:** a shopkeeper must give back an exact amount using the **fewest coins**, with an unlimited supply of each coin.

For every algorithm the page shows the coins selected, the total number of coins, whether it is the fewest possible, the execution time in milliseconds, the number of states explored, the number of basic operations, the time and space complexity, and an interactive step-by-step replay of what the algorithm actually did on your input.

---

## Files

```
coin-change-project/
├── index.html                page layout (input, result cards, step player, comparison)
├── css/style.css             styling (dark theme, responsive for laptop/tablet/phone)
├── js/algorithms.js          THE FOUR ALGORITHMS: read this file for the viva
├── js/app.js                 input validation, timing, cards, table, charts, step player
├── tests/algorithms.test.js  automatic tests against an independent reference
├── package.json              lets you run the tests with "npm test"
└── README.md                 this file
```

No libraries and no internet connection are needed. Everything runs in your browser.

---

## How to run it on Windows 11

### Option A: just open the page (easiest)

1. Download the ZIP and **right-click → Extract All… → Extract**.
2. Open the extracted `coin-change-project` folder.
3. **Double-click `index.html`.** It opens in Microsoft Edge or Chrome.
   - If it opens in another program, right-click `index.html` → **Open with** → **Microsoft Edge**.
4. The page opens with an example already solved. Change the amount or coins, or pick an entry from **Example inputs** and press **Load example**.

### Option B: run the automatic tests (needs Node.js, one-time setup)

1. Install Node.js LTS. Either:
   - go to https://nodejs.org, download the **LTS** Windows installer (`.msi`), and click **Next** through the installer, or
   - open **PowerShell** and run: `winget install OpenJS.NodeJS.LTS`
2. **Close and reopen** PowerShell so it can find Node, then check it works:
   ```powershell
   node --version
   ```
   It should print something like `v24.x.x`.
3. Go to the project folder (change the path to wherever you extracted it):
   ```powershell
   cd "$HOME\Desktop\coin-change-project"
   ```
4. Run the tests:
   ```powershell
   node tests\algorithms.test.js
   ```
   (or `npm test`, which runs the same file). It should end with `All 225080 checks passed`.

### Option C: run it as a local website (optional)

Some colleges want the project served from `http://localhost`. If Python is installed:

```powershell
cd "$HOME\Desktop\coin-change-project"
python -m http.server 8000
```

Then open http://localhost:8000 in your browser. Press `Ctrl + C` in PowerShell to stop it.

---

## How each algorithm works (short version for the viva)

Let **A** = amount and **K** = number of coin types.

| Algorithm | Idea | Time | Space | Always fewest coins? |
|---|---|---|---|---|
| Brute Force | Try every combination of counts (0…⌊A/c⌋ of each coin) | O(K · ∏(⌊A/cᵢ⌋+1)), worst O(K·(A+1)^K) | O(K) | Yes |
| Greedy | Take the largest coin that fits, never undo | O(K log K + A) | O(K + A) | **No** |
| Dynamic Programming | best[a] = 1 + min best[a − c] for a = 1…A | O(A · K) | O(A) | Yes |
| Backtracking | DFS over counts, largest coin first, prune hopeless branches | exponential worst case | O(K) | Yes |

**Brute Force.** A combination says how many of each coin to use. Brute force steps through *every* combination like a car odometer, adds up count × value for each, and keeps the exact match with the fewest coins. It skips nothing, so it is always correct, but for amount 88 with coins 1, 2, 5, 10 it checks 648,810 combinations. If an input would need more than 5,000,000 combinations, the page refuses to run it and says so instead of freezing.

**Greedy.** Sort the coins from largest to smallest and keep taking the biggest coin that still fits. It is very fast, but it can be wrong: for 11 with coins 1, 5, 6, 9 it takes 9 + 1 + 1 (3 coins) while 6 + 5 needs only 2. It can even fail completely: for 6 with coins 4, 3 it takes 4, has 2 left, and gives up, even though 3 + 3 works.

**When is greedy optimal?** Only for *canonical* coin systems such as 1, 2, 5, 10 (Indian coins) or 1, 5, 10, 25. In those, a larger coin can always replace several smaller ones without increasing the count, so taking the largest coin first is never a mistake. Whether greedy works depends on the coins, not on greedy itself.

**Dynamic Programming.** best[0] = 0. For every amount a from 1 to A, try each coin c ≤ a and take the smallest best[a − c] + 1. Each smaller answer is computed once and reused. Remembering which coin gave each minimum lets us walk back from A to 0 and list the coins. Memoized recursion (top-down) is the same idea computed on demand.

**Backtracking (branch and bound).** Decide "how many of the largest coin?", then the next coin, and so on, trying the biggest count first and undoing each choice afterwards. Three rules cut branches:
- **Bound rule:** coins so far + ⌈remaining ÷ current coin⌉ is the fewest this branch could ever reach. If that isn't better than the best answer already found, skip the branch.
- **Divisibility rule:** if the remainder isn't a multiple of the GCD of the coins left, it can never be made exactly.
- **Dead end:** some amount is left but there are no coins left to try.

Only branches that provably cannot win are cut, so the answer is still optimal.

### Why do three algorithms often show the same answer?

Brute Force, Dynamic Programming and Backtracking are all **exact** algorithms: each one *guarantees* the fewest coins. When a solution exists they **must** report the same coin count, and the same answer is a sign they are correct, not a bug. They are still very different, and the page shows that through the work each one does:

| Example | Brute force combinations | DP cells | Backtracking nodes | Greedy decisions |
|---|---|---|---|---|
| 11 with 1, 5, 6, 9 | 144 | 11 | 12 | 7 |
| 88 with 1, 2, 5, 10 | 648,810 | 88 | 16 | 15 |
| 60 with 1, 2, 5, 10, 20, 50 | 1,376,648 | 60 | 6 | 5 |

Only Greedy can give a different (worse) answer, and the examples in the drop-down show when it does. Under **What this run shows**, the **Greedy check** runs the real Greedy and DP code for every amount from 1 to 100 with *your* coins and lists the amounts where Greedy uses extra coins or finds no change. Click one to load it. For example, with coins 1, 5, 6, 8, 9 all four agree on 36 (9+9+9+9), but on 30 Greedy uses 6 coins (9+9+9+1+1+1) while the exact methods use 4 (9+8+8+5). When several answers are equally short, the exact methods may list different coins with the same count, because they search in different orders. The page points this out when it happens.

---

## Input rules (validation)

- **Amount:** whole number from 1 to 100.
- **Coins:** 1 to 6 different whole numbers from 1 to 1000, separated by commas.
- Decimals, letters, minus signs, empty entries (`1,,5`), zero, repeats and too many coins are rejected with a message saying exactly what to fix.
- With **Re-run automatically when I edit** ticked, the four algorithms really run again about half a second after you stop typing. Untick it to recalculate only when you press **Calculate results**.

---

## How the numbers are measured

- **States explored** and **basic operations** are counted *inside* each algorithm while it runs, so they are exact and the same every time. Each method counts a different kind of work, and the page labels which:

| Algorithm | State = | Basic operation = |
|---|---|---|
| Brute Force | one combination examined | one count × value addition |
| Greedy | one take / move-on decision | sort comparisons + "does this coin fit?" checks |
| Dynamic Programming | one table cell (amount) solved | one coin transition tried |
| Backtracking | one search-tree node visited | nodes + pruning-rule checks |

- **Time** is measured with `performance.now()`. Because a single fast run is shorter than the browser's clock resolution, each algorithm is repeated until at least 15 ms have passed, and the average is shown with the number of runs. Times vary slightly from run to run and between computers.

---

## Testing (what was actually run)

`tests/algorithms.test.js` checks every algorithm against an **independent reference**: a breadth-first search over amounts, which is a different method from all four. For greedy it checks against a separate textbook greedy that uses division.

It covers:
- the examples from the original README (11 → 2 coins with greedy 3; 7 with 2, 4 → no solution; 12 → 2 coins)
- boundary cases: amount 1, amount equal to a coin, every coin bigger than the amount, only coin 1 (100 coins), odd amount with even coins, unreachable amounts like 13 with 7, 11, and an input too large for brute force
- **every** amount from 1 to 30 with **every** set of 1–3 coins from 1 to 12 (8,940 inputs)
- 3,000 random inputs (fixed seed, so the results are repeatable)
- speed at the largest allowed inputs

It also checks that every returned coin list really adds up to the amount, that brute force examined every combination, and that DP did exactly A × K transitions. Result on the final code: **All 225,080 checks passed**. To check that the tests can catch mistakes, bugs were planted on purpose in backtracking, DP and brute force, and the tests failed every time (244, 9,297 and 5,534 failures).

---

## Bugs found in the original version and what was fixed

| # | Problem in the original | Fix |
|---|---|---|
| 1 | **"Brute Force" was not brute force.** It used memoized recursion, which is top-down dynamic programming. So two of the four "different" methods were really the same algorithm. | Replaced it with a real exhaustive search that examines every combination of coin counts. |
| 2 | The answers looked identical with no explanation of why. | The page now explains, for every run, why the exact methods must agree, when Greedy differs, and how much work each method did. |
| 3 | Times came from **one run** printed to 3 decimals, so they often showed 0.000–0.100 ms (below the browser timer's resolution). | Each method is repeated for at least 15 ms and averaged. The number of runs is shown. |
| 4 | No operation counts, so the comparison only had coin count and time. | Each algorithm now counts its states and basic operations while it runs, with clear labels. |
| 5 | "How it works" was fixed text, not what happened on your input. | Added an interactive step player (First / Back / Play / Next / Last, speed, clickable step list) that replays steps recorded during the real run. DP also shows its table filling up. |
| 6 | Backtracking only pruned when the count was already too big. | Added a proper lower bound (⌈remaining ÷ coin⌉) and a divisibility (GCD) rule. Still exact, verified by the tests. |
| 7 | When the input became invalid, the old coin count, time and steps stayed on screen, which looked like a result. | All results are cleared and replaced with a clear "fix the input" message. |
| 8 | Greedy failing was shown as "No solution", the same wording as when no solution exists. | It now says "No — found no change" when a solution exists, and shows what greedy got stuck with. |
| 9 | Error messages were general (e.g. "Enter 1 to 6 positive integer denominations"). | Each message names the exact problem (empty entry, repeated coin, zero, too many coins, decimal amount, …). |
| 10 | Editing the inputs did nothing until you pressed the button, with no reminder. | Auto re-run (can be switched off), or an "input changed" reminder when it is off. |
| 11 | Tabs had no proper accessibility roles; the comparison table had only 3 columns. | Tabs have ARIA roles and arrow-key support. The comparison now has coins, count, optimality, states, operations, time and both complexities, plus three bar charts. |
| 12 | All code was inside one HTML file, so the algorithms could not be tested automatically. | Split into `index.html`, `css/`, `js/algorithms.js`, `js/app.js` and `tests/`, with the same look and the same features. |

---

## Deploy to GitHub Pages (optional)

1. Sign in to GitHub and create a **public** repository (e.g. `algorithm-explorer`).
2. Click **uploading an existing file** and drag in **everything** inside `coin-change-project` (`index.html`, `README.md`, `package.json`, and the `css`, `js` and `tests` folders). Click **Commit changes**.
3. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/(root)**, and save.
4. After a minute, copy the live URL shown by GitHub Pages and the repository URL, and submit both.
