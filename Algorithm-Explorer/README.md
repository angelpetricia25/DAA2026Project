# Algorithm Explorer – Knapsack Problem Solver

**Developed by:** B. Teja Naik (PRN: 250200211) & M. Hemanth (PRN: 250200208)

An interactive front-end project that solves the 0/1 Knapsack Problem using four algorithmic approaches:

1. **Brute Force** – checks every subset (`O(2^n)`).
2. **Greedy** – sorts by value-to-weight ratio (`O(n log n)`). This is a heuristic and is not guaranteed to be optimal for 0/1 Knapsack.
3. **Dynamic Programming** – fills a capacity table (`O(nW)`).
4. **Backtracking** – explores include/exclude choices with pruning (`O(2^n)` worst case).

## Features

- Add, edit, and remove items.
- Set the bag capacity.
- Validate input and display helpful error messages.
- Switch between four algorithm result tabs.
- See selected items, total weight, total value, runtime, steps, and time complexity.
- Responsive layout for desktop and mobile.

## Run locally

No installation is required.

1. Download and extract the ZIP.
2. Open the `Algorithm-Explorer` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.

## Deploy with GitHub Pages

1. Create a new public repository on GitHub, for example `algorithm-explorer`.
2. Upload the contents of this folder (the `index.html`, `css`, `js`, and `README.md`).
3. Open the repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site. The public URL will look like:
   `https://YOUR-USERNAME.github.io/algorithm-explorer/`

Replace `YOUR-USERNAME` with your GitHub username.

## Sample input

Capacity: `6`

| Item | Weight | Value |
|---|---:|---:|
| Laptop | 4 | 8 |
| Mobile | 2 | 5 |
| Headphones | 1 | 3 |
| Tablet | 3 | 6 |

Brute Force, Dynamic Programming, and Backtracking find the optimal value of **13** for this sample. Greedy may produce a different result because it is a heuristic for the 0/1 version.

## Complexity note

- `n` = number of items.
- `W` = bag capacity.
- Dynamic Programming uses `O(nW)` time and `O(nW)` space.
- Brute Force and Backtracking have exponential worst-case time.
- Greedy sorting takes `O(n log n)` time.

The app limits the input to 20 items so exhaustive approaches remain responsive in a browser.
