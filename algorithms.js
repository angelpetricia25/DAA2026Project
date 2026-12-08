/*
 * Four solutions to the 0/1 Knapsack problem.
 * Input : items = [{ name, weight, value }], capacity (whole number)
 * Output: { chosen: [item indexes], weight, value, work, workLabel }
 */

// Builds the result object from the chosen item indexes.
function makeResult(items, chosen, work, workLabel) {
  let weight = 0;
  let value = 0;
  for (const i of chosen) {
    weight += items[i].weight;
    value += items[i].value;
  }
  chosen.sort((a, b) => a - b);
  return { chosen, weight, value, work, workLabel };
}

// 1. BRUTE FORCE: try every possible subset.
function bruteForce(items, capacity) {
  const n = items.length;
  let bestMask = 0;
  let bestValue = 0;
  const total = 1 << n; // 2^n subsets

  // Each number from 0 to 2^n - 1 is one subset.
  // Bit i is 1 if item i is in that subset.
  for (let mask = 0; mask < total; mask++) {
    let weight = 0;
    let value = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        weight += items[i].weight;
        value += items[i].value;
      }
    }
    if (weight <= capacity && value > bestValue) {
      bestValue = value;
      bestMask = mask;
    }
  }

  const chosen = [];
  for (let i = 0; i < n; i++) {
    if (bestMask & (1 << i)) chosen.push(i);
  }
  return makeResult(items, chosen, total, "subsets checked");
}

// 2. GREEDY: take the best value-per-kg first. Fast, but not always optimal.
function greedy(items, capacity) {
  const order = items.map((_, i) => i);
  order.sort((a, b) =>
    items[b].value / items[b].weight - items[a].value / items[a].weight);

  const chosen = [];
  let remaining = capacity;
  for (const i of order) {
    if (items[i].weight <= remaining) {
      chosen.push(i);
      remaining -= items[i].weight;
    }
  }
  return makeResult(items, chosen, order.length, "packages examined");
}

// 3. DYNAMIC PROGRAMMING: fill a table of answers to smaller problems.
function dynamicProgramming(items, capacity) {
  const n = items.length;

  // table[i][w] = best value using the first i items with capacity w.
  const table = [];
  for (let i = 0; i <= n; i++) {
    table.push(new Array(capacity + 1).fill(0));
  }

  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      table[i][w] = table[i - 1][w]; // option A: skip the item
      if (weight <= w) {
        const take = table[i - 1][w - weight] + value; // option B: take it
        if (take > table[i][w]) table[i][w] = take;
      }
    }
  }

  // Walk backwards to find which items were taken.
  const chosen = [];
  let w = capacity;
  for (let i = n; i > 0; i--) {
    if (table[i][w] !== table[i - 1][w]) {
      chosen.push(i - 1);
      w -= items[i - 1].weight;
    }
  }
  return makeResult(items, chosen, n * (capacity + 1), "table cells filled");
}

// 4. BACKTRACKING: explore choices one by one and cut off useless branches.
function backtracking(items, capacity) {
  const n = items.length;

  // suffix[i] = total value of items i, i+1, ..., n-1
  const suffix = new Array(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    suffix[i] = suffix[i + 1] + items[i].value;
  }

  let bestValue = 0;
  let bestChosen = [];
  const current = [];
  let visited = 0;

  function explore(i, weight, value) {
    visited++;
    if (value > bestValue) {
      bestValue = value;
      bestChosen = [...current];
    }
    if (i === n) return;
    // Prune: even taking everything left cannot beat the best answer.
    if (value + suffix[i] <= bestValue) return;

    // Choice 1: take item i, only if it fits.
    if (weight + items[i].weight <= capacity) {
      current.push(i);
      explore(i + 1, weight + items[i].weight, value + items[i].value);
      current.pop(); // undo the choice (backtrack)
    }
    // Choice 2: skip item i.
    explore(i + 1, weight, value);
  }

  explore(0, 0, 0);
  return makeResult(items, bestChosen, visited, "search tree nodes visited");
}

// Allows testing with Node.js; ignored by the browser.
if (typeof module !== "undefined") {
  module.exports = { bruteForce, greedy, dynamicProgramming, backtracking };
}
