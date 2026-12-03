// Greedy: select items in descending value-to-weight ratio.
// This is a heuristic for 0/1 Knapsack and is not always optimal.
function solveGreedy(items, capacity) {
  const sorted = items.map((item, index) => ({ ...item, index, ratio: item.value / item.weight }))
    .sort((a, b) => b.ratio - a.ratio || a.index - b.index);
  const selected = [];
  let totalWeight = 0, totalValue = 0;
  for (const item of sorted) {
    if (totalWeight + item.weight <= capacity) {
      selected.push(item);
      totalWeight += item.weight;
      totalValue += item.value;
    }
  }
  return { selected: selected.map(({ name, weight, value }) => ({ name, weight, value })), totalWeight, totalValue };
}
