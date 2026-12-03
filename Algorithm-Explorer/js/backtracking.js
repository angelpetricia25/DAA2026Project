// Backtracking: explore include/exclude choices and prune branches
// whose current weight exceeds the capacity.
function solveBacktracking(items, capacity) {
  let bestValue = 0, bestWeight = 0, bestItems = [];
  function search(index, weight, value, chosen) {
    if (weight > capacity) return;
    if (index === items.length) {
      if (value > bestValue) {
        bestValue = value;
        bestWeight = weight;
        bestItems = chosen.slice();
      }
      return;
    }
    search(index + 1, weight, value, chosen);
    chosen.push(items[index]);
    search(index + 1, weight + items[index].weight, value + items[index].value, chosen);
    chosen.pop();
  }
  search(0, 0, 0, []);
  return { selected: bestItems, totalWeight: bestWeight, totalValue: bestValue };
}
