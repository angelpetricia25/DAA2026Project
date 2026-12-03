# Algorithm Explorer: Packing Problem

A small website that solves the **packing (0/1 knapsack) problem** with four different algorithms and lets you compare them.

**Name:** Dasari Sanjay Bhargav  
**PRN:** 250200509  
**Section:** 7

## The problem
A bag can carry a limited weight. Each item has a weight and a value and can be taken once or left behind. Choose the items with the highest total value that still fit. The same idea appears in loading delivery vans, picking cargo and spending a fixed budget.

## Algorithms
| Approach | Technique | Time | Space |
|---|---|---|---|
| Brute force | try every subset | O(2^n * n) | O(n) |
| Greedy | best value per weight first | O(n log n) | O(n) |
| Dynamic programming | table of subproblems | O(n * W) | O(n * W) |
| Divide and conquer | meet in the middle | O(2^(n/2) * n) | O(2^(n/2)) |

## Features
- Intro section, input form with validation and clear error messages
- Four tabs: step-by-step explanation, complexity, Python code, result for the user's input
- Side-by-side comparison table with work done and run time
- Cold light glass theme with an animated background

## Files
- `index.html` - the whole website (HTML, CSS, JavaScript in one file)
- `algorithms.py` - the same four algorithms in Python (run `python algorithms.py`)

## Run locally
Open `index.html` in a browser. For the Python demo: `python algorithms.py`.

## Deploy (GitHub Pages)
Settings -> Pages -> Deploy from a branch -> `main` / root.
