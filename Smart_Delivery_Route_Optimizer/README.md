# RouteWise — Smart Delivery Route Optimizer

## Project title
**Smart Delivery Route Optimizer using Brute Force, Divide and Conquer, Dynamic Programming and Greedy Approaches**

## 1. Real-world problem statement
A delivery driver starts from a central depot, must visit every assigned delivery destination exactly once, and return to the depot. The objective is to minimize the total travel distance.

This is a version of the **Travelling Salesperson Problem (TSP)**.

The website uses 2D illustrative coordinates and straight-line (Euclidean) distance:
`distance(A, B) = sqrt((Ax - Bx)^2 + (Ay - By)^2)`

This is a teaching simulation. It does not use live maps, road networks, traffic, or GPS.

## 2. Files included
- `index.html` — page structure and explanations
- `style.css` — responsive interface styling
- `script.js` — location management, four algorithms, distance calculations, route visualizations
- `README.md` — project and viva guide

## 3. How to run
1. Download and extract the ZIP.
2. Open the extracted `Smart_Delivery_Route_Optimizer` folder.
3. Double-click `index.html` to open it in Chrome, Edge, or Firefox.
4. Use the six sample destinations or add/remove destinations.
5. Click **Run all algorithms**.
6. Compare distances, execution times, and route sequences.
7. Use the route dropdown to view each algorithm's route.

No installation, server, database, API key, or build step is required. Internet access is only used for optional Google Fonts; the site still works without it.

## 4. Algorithms implemented

### A. Brute Force
- Generates all possible permutations of the destinations.
- Calculates the route distance from depot through the permutation and back to depot.
- Retains the shortest route.
- Exact, but factorial time.

Time: O(n! · n) for a straightforward permutation-and-cost formulation.  
Space: O(n) recursion and permutation storage.  
Implementation note: safe branch-and-bound pruning skips a partial route once its accumulated cost is already at least the best complete tour found.

### B. Divide and Conquer (clustering heuristic)
- Sorts destinations by X coordinate.
- Recursively divides the sorted locations into smaller clusters until each cluster has at most two points.
- Visits points within each cluster using a nearest-neighbour choice, then concatenates clusters from left to right.
- This is a **divide-and-conquer heuristic**, not an exact solution to general TSP. It may not find the globally shortest route.

Approximate time: O(n log² n) for the implemented sorting/splitting plus cluster route construction.  
Space: O(n log n) in the recursive cluster representation (implementation/runtime dependent).

### C. Dynamic Programming — Held–Karp
- Uses bitmasks to represent which destinations have already been visited.
- `dp[mask][j]` stores the minimum distance from the depot through the set represented by `mask`, ending at destination `j`.
- Tries each possible previous destination and stores the best cost.
- Reconstructs the exact optimal route using a parent table.

Recurrence:
`dp[mask][j] = min(dp[mask without j][i] + distance(i, j))`

Time: O(n² · 2ⁿ).  
Space: O(n · 2ⁿ), including parent information.

### D. Greedy — Nearest Neighbour
- Starts at the depot.
- Repeatedly visits the closest unvisited destination.
- Returns to the depot after visiting all destinations.
- Fast and simple, but a locally best choice does not guarantee the globally shortest tour.

Time: O(n²).  
Space: O(n).

## 5. Important comparison
- Brute Force and Held–Karp DP guarantee an optimal tour for the supported input size.
- Greedy and the divide-and-conquer clustering heuristic do not guarantee an optimal tour.
- Execution times depend on browser, device, and system load. They are useful for demonstration, not formal benchmarking.
- The site limits input to 10 destinations because brute force is factorial and Held–Karp DP is exponential.

## 6. Sample data
The page starts with:
- Market Street (3, 7)
- Lake View (8, 6)
- City Hospital (10, 1)
- Green Park (5, -3)
- North Avenue (-2, 5)
- River Side (-5, -2)

Depot: (0, 0)

## 7. Suggested presentation / viva sequence
1. Explain the delivery problem and why route distance matters.
2. Explain the TSP model: one depot, every destination once, return to depot.
3. Explain Euclidean distance and why these are simulated map coordinates.
4. Run Brute Force and explain permutations and factorial growth.
5. Explain the divide-and-conquer clustering heuristic and clearly mention it is not guaranteed optimal.
6. Explain Held–Karp DP, bitmask, state, recurrence, and parent-based route reconstruction.
7. Explain Greedy nearest neighbour and why a local choice may not be globally best.
8. Compare route distances, execution time, and optimality guarantees.
9. Add or remove a destination and run the algorithms again.

## 8. Limitations and possible future improvements
- Straight-line distance is used instead of real road distance.
- No traffic, delivery time windows, vehicle capacity, or multiple drivers are modelled.
- The divide-and-conquer method is a heuristic and does not guarantee the optimal TSP tour.
- Future work could use a real road-distance matrix, time windows, vehicle capacity constraints, and multiple delivery vehicles.
