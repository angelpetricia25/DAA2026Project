# Coin Change Lab

An interactive, browser-based comparison of four approaches to the minimum coin change problem: Brute Force, Greedy, Dynamic Programming, and Backtracking.

## Run locally

Open `index.html` in a modern web browser. No installation or build step is required.

## Try the example

- Target amount: `6`
- Coin denominations: `1, 3, 4`

The optimal methods use two coins (`3 + 3`), while Greedy uses three (`4 + 1 + 1`). This demonstrates that Greedy does not always find a minimum solution.

## Input limits

- Target amount: 1–250.
- Up to 12 unique positive whole-number denominations.
- Denominations are comma-separated; duplicates are ignored.

The limits keep the recursive approaches responsive for this educational comparison.
