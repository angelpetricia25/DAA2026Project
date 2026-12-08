# Algorithm Explorer

An interactive web-based visualizer for solving the **0/1 Knapsack Problem** through four algorithmic approaches. The project models a real-world cargo-packing scenario in which packages have a weight and monetary value, and a delivery truck has a fixed weight capacity.

## Overview

Algorithm Explorer helps users understand how different algorithms approach the same optimization problem. You can configure the truck capacity, add or remove packages, run all four approaches, inspect their logic, and compare their results.

## Algorithms Implemented

| Algorithm | Approach | Time Complexity |
|---|---|---|
| Brute Force | Exhaustive search of possible package combinations | O(2ⁿ) |
| Greedy Heuristic | Selects packages using value-to-weight ratio | O(n log n) |
| Dynamic Programming | Bottom-up tabulation for the 0/1 Knapsack Problem | O(n × W) |
| Branch and Bound | Backtracking with upper-bound pruning | Worst case O(2ⁿ) |

Here, `n` is the number of packages and `W` is the truck capacity.

**Note:** The greedy heuristic is a useful fast approach, but it does not always produce the optimal solution for the 0/1 Knapsack Problem. Dynamic Programming and exhaustive search can find an optimal solution for supported input sizes; Branch and Bound uses pruning to reduce the search in many cases.

## Features

- Set the maximum truck capacity.
- Add packages with a name, weight, and value.
- Remove packages from the input list.
- Load preset scenarios:
  - E-Commerce Delivery
  - The Greedy Trap
  - Heavy Logistics
- Run all four algorithms on the same input.
- Switch between algorithm panels to inspect their explanations and execution details.
- Compare total value, weight used, operation count, execution time, and optimality status.
- Validate inputs before running the algorithms.
- Responsive interface for desktop and mobile screens.

## Technologies Used

- **HTML5** – page structure
- **Tailwind CSS (CDN)** – styling and responsive layout
- **Vanilla JavaScript** – input handling, algorithm implementations, and interactive results
- **Google Fonts** – Inter and JetBrains Mono typography

The project is implemented as a single `index.html` file. No framework or package installation is required.

## Getting Started

### Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/jeswith10/algorithm-explorer.git
   ```

2. Open the project folder:

   ```bash
   cd algorithm-explorer
   ```

3. Open `index.html` in your web browser.

You can also download the repository as a ZIP file from GitHub and open `index.html`.

> Tailwind CSS and Google Fonts are loaded from CDNs, so an internet connection is required for the complete styling and fonts.

## How to Use

1. Open **Algorithm Explorer** in your browser.
2. Set the maximum truck capacity in kilograms.
3. Use a preset scenario or enter package details (name, weight, and value).
4. Add or remove packages as needed.
5. Click **Run All 4 Algorithms**.
6. Select an algorithm tab to explore its approach and execution details.
7. Review the comparison table to compare the results.

## Problem Statement: 0/1 Knapsack

Given a collection of packages, each package has:
- A weight in kilograms.
- A value in Indian Rupees (₹).

Choose a subset of packages that maximizes the total value without exceeding the truck's maximum weight capacity. Each package must either be selected completely or not selected at all.

## Project Structure

```text
algorithm-explorer/
├── index.html
└── README.md
```

## Live Demo

Open the repository and use GitHub Pages (if enabled) to access the deployed website:

https://jeswith10.github.io/algorithm-explorer/

## Author

**Jeswith Venkata Sai Palagiri**

GitHub: [@jeswith10](https://github.com/jeswith10)

## License

No license is currently specified. Unless a license is added to the repository, the default copyright rules apply.
