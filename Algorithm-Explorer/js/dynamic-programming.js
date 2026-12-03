// Dynamic Programming: dp[i][w] stores the best value using the first i items
// with capacity w. Reconstruct the selected items by walking backward.
function solveDynamicProgramming(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w];
      if (item.weight <= w) {
        dp[i][w] = Math.max(dp[i][w], item.value + dp[i - 1][w - item.weight]);
      }
    }
  }
  let w = capacity;
  const selected = [];
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.push(items[i - 1]);
      w -= items[i - 1].weight;
    }
  }
  selected.reverse();
  const totalWeight = selected.reduce((sum, item) => sum + item.weight, 0);
  return { selected, totalWeight, totalValue: dp[n][capacity] };
}
