// Brute Force: examine every possible subset of items.
function solveBruteForce(items, capacity) {
  const n = items.length;
  let bestValue = 0, bestWeight = 0, bestMask = 0;
  const limit = 1 << n;
  for (let mask = 0; mask < limit; mask++) {
    let weight = 0, value = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        weight += items[i].weight;
        value += items[i].value;
      }
    }
    if (weight <= capacity && value > bestValue) {
      bestValue = value;
      bestWeight = weight;
      bestMask = mask;
    }
  }
  const selected = items.filter((_, i) => bestMask & (1 << i));
  return { selected, totalWeight: bestWeight, totalValue: bestValue };
}
