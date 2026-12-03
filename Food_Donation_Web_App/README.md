# Online Food Donation System – Algorithm Explorer

A beginner-friendly browser project that demonstrates four algorithms on a food donation vehicle-loading problem.

## 1. Problem statement

Food donors may have multiple batches available for collection. A delivery vehicle has a maximum weight capacity. The system chooses whole batches (each batch is either taken or left behind) to maximize the number of meals delivered without exceeding the vehicle capacity.

This is a version of the **0/1 Knapsack Problem**:
- Weight = batch weight in kilograms
- Value = meals provided by the batch
- Capacity = vehicle's maximum load in kilograms

## 2. Four approaches

| Algorithm | Strategy | Time complexity |
|---|---|---|
| Brute force | Tests every subset | O(2^n × n) |
| Greedy | Sorts by meals per kg and takes batches that fit | O(n log n) |
| Dynamic programming | Builds best values for capacities from 0 to C | O(n × C) |
| Divide and conquer | Splits the list in half and combines subset results using meet-in-the-middle | O(n × 2^(n/2)) |

`n` is the number of donation batches. `C` is the vehicle capacity in whole kilograms.

**Important:** Greedy is a heuristic for this 0/1 problem. It is fast, but it is not guaranteed to find the optimal result. Brute force, dynamic programming and the divide-and-conquer meet-in-the-middle method find an optimal result for the given inputs.

## 3. Files

- `index.html` – page structure and content
- `style.css` – responsive design
- `script.js` – input validation, four algorithms and result display
- `DEPLOYMENT.md` – publish the website using GitHub Pages

## 4. Run on your computer

1. Download and extract the ZIP file.
2. Open the extracted folder in VS Code.
3. Open `index.html` in a browser. You can also use the VS Code **Live Server** extension and choose **Open with Live Server**.
4. Click **Load sample data**, then **Compare all 4 algorithms**.
5. Switch between the four algorithm tabs to read the explanation and compare results.

No Python, Node.js, database, API key or package installation is needed.

## 5. Try your own data

Each donation row needs:
- A unique donation name
- A positive whole-number weight in kilograms
- A positive whole-number meal count

Vehicle capacity must be a positive whole number. This demo accepts up to 20 donation batches. Dynamic programming uses one table column per whole kilogram of capacity, so keep the capacity reasonably small (for example, below a few hundred kg) for a quick browser response.

## 6. Learning notes

The project models batch selection, not a complete production donation platform. It does not currently include user accounts, donor registration, NGO verification, live inventory, maps, delivery tracking or a backend database. Those can be added as future extensions.

The “counted steps” shown are simple algorithm-specific operation counters for learning. They are not benchmark timings and should not be compared as exact performance measurements across different implementations.
