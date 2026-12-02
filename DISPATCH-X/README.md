# DISPATCH-X — Emergency Assignment Algorithm Explorer

An interactive educational web application comparing **Brute Force, Greedy, Bitmask Dynamic Programming, and Divide and Conquer** on the same minimum-cost assignment problem.

## Project Team

| S. No.  | Student Name     | PRN       |
| 1       | J. Nageswara Rao | 250200037 |
| 2       | K. Mahesh        | 250200391 |

## Project Links

- **Live Application:** 
- **GitHub Repository:** 

---

## Update Notes

This updated version replaces Branch and Bound with **Divide and Conquer**, adds an **animated ambulance-to-emergency route scene** on the Overview page, displays the **Bitmask DP state table**, and adds a **Previous / Next guided execution walkthrough** for every algorithm in the Algorithm Lab. The walkthrough now includes a synchronized visual process strip, highlighted cost-matrix cell/row/incident group, and live assignment/state chips for all four algorithms. The route scene uses an isometric-style map, named emergencies (Road Accident, Cardiac Emergency, Building Fire), animated ambulance icons, and persistent station-to-emergency round trips. Editing the matrix pauses the current dispatch until the algorithms are run again. This is a browser simulation, not live GPS.

## Project Overview

DISPATCH-X is an interactive educational web application that demonstrates and compares four algorithms for solving the minimum-cost assignment problem.

The project uses an emergency ambulance assignment scenario where ambulances must be assigned to incidents while minimizing the total estimated travel time.

Users can enter a cost matrix, execute the algorithms, and compare their assignment results and performance.

## Real-World Problem and Computation

Given `n` ambulances and `n` incidents, with non-negative estimated travel time `C[i][j]`, assign each ambulance to exactly one incident and each incident to exactly one ambulance to minimize the total response time.

Minimize:

**Σᵢ Σⱼ C[i][j] x[i][j]**

Subject to:

- Each ambulance is assigned to exactly one incident.
- Each incident is assigned to exactly one ambulance.
- `x[i][j] ∈ {0,1}`.

This is a static one-to-one minimum-cost assignment model. It does not model live traffic or emergency severity and must not be used for real emergency decisions.

## Algorithms

| Algorithm | Technique | Time | Auxiliary Space | Optimal? |
|---|---|---|---|---|
| Brute Force | Enumerates possible assignments | O(n × n!) | O(n) | Yes |
| Greedy | Selects the cheapest available incident | O(n²) | O(n) | Not always |
| Bitmask DP | Stores minimum cost for incident subsets | O(n × 2ⁿ) | O(2ⁿ) | Yes |
| Divide and Conquer | Recursive row/incident partitioning | O(n² × n!) conservative worst case | O(n²) | Yes |

### Brief Working

- **Brute Force:** Checks all possible assignments and selects the minimum-cost one.
- **Greedy:** Assigns each ambulance to the cheapest available incident. It is fast but may not give the optimal result.
- **Bitmask DP:** Uses bitmasks to track assigned incidents and stores results of subproblems.
- **Divide and Conquer:** Splits ambulance rows into halves, enumerates incident subsets for one half, recursively solves both subproblems, and combines the minimum-cost results.

Brute Force, Bitmask DP, and Divide and Conquer produce optimal solutions. Greedy does not guarantee an optimal solution.

For larger assignment problems, the Hungarian algorithm provides an exact O(n³) solution, but it is not included in this project.

## Important Project Feature

The application compares all four algorithms using the **same cost matrix**. The Overview shows ambulances moving from the station to incidents according to the currently selected algorithm. The Algorithm Lab includes a Previous / Next walkthrough that displays algorithm decisions in order, plus an expandable full trace. Beneath the existing algorithm explanation, the new visual working panel highlights the current matrix decision, the current assignment or DP state, and the algorithm phase (for example, Greedy choice, Brute Force backtrack, DP transition, or D&C partition/combine). The DP state table explains binary masks, decimal mask values, assigned incidents, the next ambulance, the stored minimum cost, and the previous transition. It also shows the full transition arithmetic (previous DP cost + ambulance-to-incident cost = new state cost) and includes a visual decoder for mask 101 (E1 and E3 assigned, E2 available).

The costs returned by the three exact algorithms—Brute Force, Bitmask DP, and Divide and Conquer—are cross-checked to verify that they produce the same optimal result.

Greedy is also compared, but it may return a higher cost because it makes local decisions.

The built-in Greedy Failure example demonstrates this difference:

```text
[[1, 2],
 [2, 100]]
```

Greedy cost: **101**

Optimal cost: **4**

This shows why a locally cheapest choice does not always produce the globally optimal solution.


### Guided Step-by-Step Walkthrough

In Algorithm Lab, select an algorithm and use **Previous**, **Next**, and **Reset** to follow its recorded execution steps. The walkthrough describes:

- **Brute Force:** each complete assignment permutation and its total cost (a readable sample is shown for large inputs, while new best results are always recorded).
- **Greedy:** available incidents checked for each ambulance, the cheapest choice, and the running total.
- **Bitmask DP:** current mask, next ambulance, candidate incident, candidate cost, and whether the DP state is updated.
- **Divide and Conquer:** row groups, incident subsets, recursive left/right costs, combined cost, and best-so-far result.

### Bitmask in Simple Words

Each incident is represented by one bit: `1` means assigned and `0` means not assigned. The rightmost bit represents E1. For three incidents, `101` means E1 and E3 are assigned while E2 remains available. The number of set bits gives how many ambulances have already been assigned, so the next ambulance index is `number of 1-bits + 1`. There are `2^n` masks for `n` incidents. Storing one best cost per mask avoids recalculating the same assigned-incident set.

## Input Validation

- Square matrix only.
- Core algorithm module supports sizes from 1 to 12; UI limits to 10.
- Each cell must contain a finite non-negative number.
- Blank or nonnumeric cells are rejected.
- Full four-way comparison is limited to 9 × 9 for browser responsiveness.
- Greedy processes ambulances in order A1 to An; ties are resolved by the lowest incident index.

## Built-in Demos

- **3×3 Demo:** `[[4,2,8],[2,5,7],[3,1,6]]` — optimum 10.
- **Greedy Failure:** `[[1,2],[2,100]]` — Greedy 101, optimum 4.
- **Equal Costs:** 3×3 matrix of fives — optimum 15.
- **5×5 Test:** Used for larger correctness and performance comparison.

Runtime values are measured in the browser as single-run measurements, not rigorous benchmarks. For a report, run multiple trials and calculate median runtimes.

## Features

- Interactive cost matrix input.
- Built-in sample matrices.
- Input validation.
- Four algorithm implementations, including recursive Divide and Conquer.
- Animated route visualization showing assigned ambulances traveling to emergency incidents.
- Highlighted DP-selected ambulance-to-incident assignments.
- Visible Bitmask DP state table with masks, assigned incidents, state level, minimum cost, and parent state.
- Assignment and total cost results.
- Algorithm comparison and execution traces.
- CSV export.
- Responsive dark/light theme.

## Technology Stack

- HTML5
- CSS3
- JavaScript ES Modules
- Node.js for testing
- GitHub for source code
- Netlify for deployment

No external dependencies or API keys are required.

## Professor Demo: Follow the Actual Algorithm Run

1. Open **Overview**, choose the **Greedy Failure** sample, and click **Run All Four Algorithms**.
2. Open **Algorithm Lab** and choose each algorithm tab.
3. Use **Previous / Next / Reset** to follow the recorded decisions for that exact input. The expandable trace shows the full recorded sample.
4. For **Greedy**, point out the available costs, selected incident, and running total for each ambulance.
5. For **Brute Force**, point out partial choices, complete permutation costs, and backtracking.
6. For **Divide and Conquer**, point out each row split, incident subset, recursive base-case choice, and combined cost.
7. For **Dynamic Programming**, explain the mask before reading the table. In mask `101`, E1 and E3 are assigned and E2 is free. The table shows each state's minimum cost and the arithmetic used to reach it.
8. Open **Performance Lab** to compare all four assignments, total costs, optimality gap, measured runtime, and complexity.

## Project Structure

```text
DISPATCH-X/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── algorithms.js
│   ├── visualizer.js
│   └── app.js
│
├── assets/
│   └── ambulance-illustration.png
│
├── tests/
│   └── test.mjs
│
├── package.json
│
└── README.md
```

### File Description

| File | Description |
|---|---|
| `index.html` | Main dashboard and educational content |
| `css/style.css` | Responsive dark/light theme |
| `js/algorithms.js` | Four algorithm implementations |
| `js/app.js` | Validation, result views, visual walkthrough rendering and CSV export |
| `js/visualizer.js` | Converts algorithm trace steps into synchronized matrix/assignment visual states |
| `assets/ambulance-illustration.png` | Ambulance illustration |
| `tests/test.mjs` | Algorithm correctness, DP transitions, and all four visual-state tests |
| `package.json` | Project configuration and ES module support |
| `README.md` | Project documentation |

## Run Locally

JavaScript ES modules require a local web server.

Run from the project directory:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

No dependencies or API keys are required.

## Testing

Run the algorithm tests using:

```bash
node tests/test.mjs
```

Use Node.js 18+; `package.json` declares ES module support.

## Deployment

The project is deployed using Netlify.

- **Live Application:** 
- **GitHub Repository:** 

## Design References

The visual direction is inspired by the four user-provided reference screenshots:

- Dark incident command center.
- Fleet logistics dashboard.
- Clean analytics layout.
- Medical operations dashboard.

The layout and code are original and do not embed the reference images.

## Submission Checklist

- [ ] Test all four algorithms with built-in samples.
- [ ] Verify the mathematical objective and constraints.
- [ ] Review complexity and the Greedy counterexample.
- [ ] Run the automated tests.
- [ ] Push source code to GitHub.
- [ ] Verify the live Netlify URL.
- [ ] Submit both the live application and repository URLs.

## Conclusion

DISPATCH-X demonstrates how different algorithm design techniques solve the same minimum-cost assignment problem.

By comparing Brute Force, Greedy, Bitmask Dynamic Programming, and Divide and Conquer, the project helps students understand algorithm efficiency, optimality, and practical applications of DAA concepts.