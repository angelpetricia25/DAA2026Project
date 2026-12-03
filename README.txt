# AquaGuard – Static Website

This version uses only HTML, CSS and JavaScript. It does not require Python, Flask, Node.js, a database, or any installation.

## Files
- `index.html` – website structure and content
- `style.css` – layout, colours and responsive design
- `script.js` – input validation, four algorithms and result tabs

## Run the website
1. Extract the `AquaGuard_Static_Website` folder.
2. Open the folder.
3. Double-click `index.html`, or open it with a browser.
4. Enter the water supply and area details.
5. Click **Run all algorithms** and use the tabs to view each result.

## Algorithms
1. Brute Force – enumerates all feasible subsets.
2. Greedy – sorts by priority divided by demand.
3. Dynamic Programming – solves the 0/1 allocation problem using a capacity table.
4. Divide & Conquer – uses Meet-in-the-Middle to enumerate two halves and combine them.

## Result tables
- **Dynamic Programming tab** – shows the full DP table (rows = areas, columns = water in litres). Each cell is the best priority score for the first i areas and w litres. The traceback path is highlighted (dark = area included, grey = area skipped) and the final answer cell is marked. For large supplies, columns are shown at a fixed litre step (the GCD of the demands, or a larger step if needed) so the table stays readable.
- **Compare all tab** – includes an "Areas chosen by each algorithm" table showing which areas each of the four algorithms selected, with totals, and highlights rows where the algorithms disagree.

## Demo input
- Available supply: 10,000 litres
- Hospital: 3,000 litres, priority 10
- Residential: 4,000 litres, priority 9
- School: 1,500 litres, priority 7
- Agriculture: 3,500 litres, priority 5
- Industry: 2,500 litres, priority 3

## Demo limits
- Whole-number litres and positive whole-number priority scores.
- Maximum 20 areas to keep the exponential algorithms manageable.
- Maximum supply: 10,000 litres for the DP table.
- Priority scores are illustrative planning weights. This is an academic simulation, not a live water distribution controller.

## Publish online
You can upload these three website files to a static hosting service such as GitHub Pages. No backend server is needed.


UPDATED VERSION - DETAILED ALGORITHM WORKINGS
---------------------------------------------
After entering the water capacity and area details, click "Run all algorithms".
Each algorithm tab now includes its own working details:

1. Brute Force:
   - Total number of combinations (2^n)
   - Feasible and rejected combination counts
   - Combination table with selected areas, water used, score and best result
   - The display shows up to 200 combinations; all combinations are evaluated.

2. Greedy:
   - Priority-to-demand ratio for each area
   - Sorted selection order
   - Water before/after each decision and the reason for selecting/skipping

3. Dynamic Programming:
   - DP table dimensions and number of calculated cells
   - Include/exclude recurrence formulas
   - DP table and traceback highlighting

4. Divide & Conquer (Meet-in-the-Middle):
   - Left/right split and subset counts
   - Subset tables for both halves
   - Pairing table showing remaining capacity, selected right subset, combined water and score
   - Large tables are capped visually to keep the page manageable; all algorithm calculations are still performed.

Open index.html in a modern browser to run the project. No build step is required.

Team Members:
1. G. Saicharan - PRN: 250200198
2. M . Yashwanth Sai - PRN: 250200419
