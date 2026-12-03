"use strict";

const MAX_AMOUNT = 250;
const MAX_DENOMINATIONS = 12;

let algorithmResults = {};

const algorithms = {
  brute: {
    name: "Brute Force",
    time: "Exponential worst case",
    space: "O(A) recursion depth",
    steps: [
      "Start with the target amount.",
      "Try each denomination as the next coin.",
      "Recursively explore combinations that do not exceed the target.",
      "Keep the exact combination with the fewest coins."
    ],
    solve: bruteForceCoinChange
  },
  greedy: {
    name: "Greedy",
    time: "O(n log n + k)",
    space: "O(k)",
    steps: [
      "Sort denominations from largest to smallest.",
      "Take as many of the largest coin as possible.",
      "Continue with smaller coins until the amount is reached or no choice remains."
    ],
    solve: greedyCoinChange
  },
  dp: {
    name: "Dynamic Programming",
    time: "O(A × n)",
    space: "O(A)",
    steps: [
      "Let dp[x] store the fewest coins needed to make amount x.",
      "Start with dp[0] = 0.",
      "For every amount, try each denomination and reuse smaller answers.",
      "Trace the recorded choices to reconstruct the coin combination."
    ],
    solve: dynamicProgrammingCoinChange
  },
  backtracking: {
    name: "Backtracking",
    time: "Exponential worst case",
    space: "O(A + n) recursion depth",
    steps: [
      "Sort denominations from largest to smallest.",
      "Choose a coin and recurse on the remaining amount.",
      "Back up when a choice cannot improve the best result.",
      "Return the shortest exact combination found."
    ],
    solve: backtrackingCoinChange
  }
};

const form = document.getElementById("coinForm");
const errorMessage = document.getElementById("errorMessage");
const algorithmSection = document.getElementById("algorithmSection");
const comparisonSection = document.getElementById("comparisonSection");
const algorithmContent = document.getElementById("algorithmContent");

form.addEventListener("submit", function(event) {
  event.preventDefault();
  solveProblem();
});

document.getElementById("sampleButton").addEventListener("click", function() {
  document.getElementById("amount").value = "6";
  document.getElementById("coins").value = "1, 3, 4";
  solveProblem();
});

document.querySelectorAll(".algorithm-button").forEach(function(button) {
  button.addEventListener("click", function() {
    showAlgorithm(button.dataset.algorithm);
  });
});

function solveProblem() {
  errorMessage.textContent = "";

  const amountValue = document.getElementById("amount").value.trim();
  const coinsValue = document.getElementById("coins").value.trim();
  const amount = Number(amountValue);

  if (!Number.isSafeInteger(amount) || amount < 1 || amount > MAX_AMOUNT) {
    errorMessage.textContent =
      "Enter a whole-number target between 1 and " + MAX_AMOUNT + ".";
    return;
  }

  const coinParts = coinsValue.split(",").map(function(value) {
    return value.trim();
  });

  if (coinParts.length === 0 || coinParts.some(function(value) {
    return value === "";
  })) {
    errorMessage.textContent =
      "Enter coin denominations as comma-separated whole numbers, for example: 1, 3, 4.";
    return;
  }

  const parsedCoins = coinParts.map(Number);

  if (parsedCoins.some(function(coin) {
    return !Number.isSafeInteger(coin) || coin < 1;
  })) {
    errorMessage.textContent = "Every denomination must be a positive whole number.";
    return;
  }

  const coins = Array.from(new Set(parsedCoins)).sort(function(a, b) {
    return a - b;
  });

  if (coins.length > MAX_DENOMINATIONS) {
    errorMessage.textContent =
      "Use " + MAX_DENOMINATIONS + " or fewer unique denominations for this comparison.";
    return;
  }

  algorithmResults = {};

  Object.keys(algorithms).forEach(function(type) {
    const start = performance.now();
    const solution = algorithms[type].solve(amount, coins);

    algorithmResults[type] = {
      solution: solution,
      time: performance.now() - start
    };
  });

  document.getElementById("problemSummary").textContent =
    "Target " + amount + " · Coins " + coins.join(", ");
  algorithmSection.classList.remove("hidden");
  comparisonSection.classList.remove("hidden");

  document.querySelectorAll(".algorithm-button").forEach(function(button) {
    button.classList.remove("active");
  });

  showAlgorithm("dp");
  renderComparison();
}

function bruteForceCoinChange(amount, coins) {
  const orderedCoins = [...coins].sort(function(a, b) {
    return b - a;
  });
  let bestSolution = null;
  const selectedCoins = [];

  function search(remaining) {
    if (remaining === 0) {
      if (bestSolution === null || selectedCoins.length < bestSolution.length) {
        bestSolution = [...selectedCoins];
      }
      return;
    }

    if (bestSolution !== null && selectedCoins.length >= bestSolution.length) {
      return;
    }

    if (bestSolution !== null) {
      const minimumAdditionalCoins = Math.ceil(remaining / orderedCoins[0]);
      if (selectedCoins.length + minimumAdditionalCoins >= bestSolution.length) {
        return;
      }
    }

    for (const coin of orderedCoins) {
      if (coin <= remaining) {
        selectedCoins.push(coin);
        search(remaining - coin);
        selectedCoins.pop();
      }
    }
  }

  search(amount);
  return bestSolution;
}

function greedyCoinChange(amount, coins) {
  let remaining = amount;
  const selectedCoins = [];
  const orderedCoins = [...coins].sort(function(a, b) {
    return b - a;
  });

  for (const coin of orderedCoins) {
    while (remaining >= coin) {
      remaining -= coin;
      selectedCoins.push(coin);
    }
  }

  return remaining === 0 ? selectedCoins : null;
}

function dynamicProgrammingCoinChange(amount, coins) {
  const minimumCoins = new Array(amount + 1).fill(Infinity);
  const previousCoin = new Array(amount + 1).fill(-1);
  minimumCoins[0] = 0;

  for (let currentAmount = 1; currentAmount <= amount; currentAmount++) {
    for (const coin of coins) {
      if (
        coin <= currentAmount &&
        minimumCoins[currentAmount - coin] + 1 < minimumCoins[currentAmount]
      ) {
        minimumCoins[currentAmount] = minimumCoins[currentAmount - coin] + 1;
        previousCoin[currentAmount] = coin;
      }
    }
  }

  if (minimumCoins[amount] === Infinity) {
    return null;
  }

  const solution = [];
  for (let currentAmount = amount; currentAmount > 0;) {
    const coin = previousCoin[currentAmount];
    solution.push(coin);
    currentAmount -= coin;
  }

  return solution;
}

function backtrackingCoinChange(amount, coins) {
  const orderedCoins = [...coins].sort(function(a, b) {
    return b - a;
  });
  let bestSolution = null;
  const selectedCoins = [];

  function search(remaining, index) {
    if (remaining === 0) {
      if (bestSolution === null || selectedCoins.length < bestSolution.length) {
        bestSolution = [...selectedCoins];
      }
      return;
    }

    if (
      remaining < 0 ||
      index >= orderedCoins.length ||
      (bestSolution !== null && selectedCoins.length >= bestSolution.length)
    ) {
      return;
    }

    const coin = orderedCoins[index];
    const maximumCount = Math.floor(remaining / coin);

    for (let count = maximumCount; count >= 0; count--) {
      if (
        bestSolution !== null &&
        selectedCoins.length + count >= bestSolution.length
      ) {
        continue;
      }

      for (let i = 0; i < count; i++) {
        selectedCoins.push(coin);
      }

      search(remaining - count * coin, index + 1);

      selectedCoins.length -= count;
    }
  }

  search(amount, 0);
  return bestSolution;
}

function showAlgorithm(type) {
  const algorithm = algorithms[type];
  const result = algorithmResults[type];
  if (!algorithm || !result) {
    return;
  }

  document.querySelectorAll(".algorithm-button").forEach(function(button) {
    button.classList.toggle("active", button.dataset.algorithm === type);
  });

  const panel = document.createElement("div");
  panel.className = "result-content";

  const heading = document.createElement("div");
  heading.className = "result-heading";

  const title = document.createElement("h3");
  title.textContent = algorithm.name;

  const runtime = document.createElement("span");
  runtime.className = "runtime";
  runtime.textContent = result.time.toFixed(3) + " ms";
  heading.append(title, runtime);

  const metrics = document.createElement("div");
  metrics.className = "metrics";
  const coinCount = result.solution === null ? "—" : result.solution.length;
  metrics.append(
    createMetric("Coins needed", coinCount),
    createMetric("Time complexity", algorithm.time),
    createMetric("Space complexity", algorithm.space)
  );

  const explanationTitle = document.createElement("h4");
  explanationTitle.textContent = "How it works";

  const steps = document.createElement("ol");
  steps.className = "steps";
  algorithm.steps.forEach(function(step) {
    const item = document.createElement("li");
    item.textContent = step;
    steps.appendChild(item);
  });

  const solution = document.createElement("div");
  solution.className = "solution";

  const solutionTitle = document.createElement("h4");
  solutionTitle.textContent = "Result";
  solution.appendChild(solutionTitle);

  if (result.solution === null) {
    const empty = document.createElement("p");
    empty.className = "no-solution";
    empty.textContent = "No exact combination is possible with these denominations.";
    solution.appendChild(empty);
  } else {
    const coinList = document.createElement("div");
    coinList.className = "coin-list";
    result.solution.forEach(function(coin) {
      const chip = document.createElement("span");
      chip.className = "coin-chip";
      chip.textContent = coin;
      coinList.appendChild(chip);
    });

    const total = document.createElement("p");
    total.className = "solution-total";
    total.textContent =
      result.solution.join(" + ") + " = " +
      result.solution.reduce(function(sum, coin) {
        return sum + coin;
      }, 0);
    solution.append(coinList, total);
  }

  panel.append(heading, metrics, explanationTitle, steps, solution);
  algorithmContent.replaceChildren(panel);
}

function createMetric(label, value) {
  const metric = document.createElement("div");
  metric.className = "metric";
  const metricLabel = document.createElement("span");
  metricLabel.className = "metric-label";
  metricLabel.textContent = label;
  const metricValue = document.createElement("strong");
  metricValue.textContent = value;
  metric.append(metricLabel, metricValue);
  return metric;
}

function renderComparison() {
  const comparison = document.getElementById("comparison");
  const exactResults = ["brute", "dp", "backtracking"]
    .map(function(type) {
      return algorithmResults[type].solution;
    })
    .filter(function(solution) {
      return solution !== null;
    });
  const optimalCount = exactResults.length === 0
    ? null
    : Math.min(...exactResults.map(function(solution) {
      return solution.length;
    }));

  comparison.replaceChildren();

  Object.keys(algorithms).forEach(function(type) {
    const algorithm = algorithms[type];
    const result = algorithmResults[type];
    const card = document.createElement("article");
    const isGreedySuboptimal = type === "greedy" &&
      result.solution !== null &&
      optimalCount !== null &&
      result.solution.length > optimalCount;

    card.className = "comparison-card" +
      (isGreedySuboptimal ? " comparison-card-warning" : "");

    const title = document.createElement("h3");
    title.textContent = algorithm.name;

    const count = document.createElement("strong");
    count.className = "comparison-count";
    count.textContent = result.solution === null
      ? "No solution"
      : result.solution.length + " " +
        (result.solution.length === 1 ? "coin" : "coins");

    const details = document.createElement("p");
    details.textContent = result.solution === null
      ? "The amount cannot be made exactly."
      : result.solution.join(" + ");

    const timing = document.createElement("span");
    timing.className = "comparison-time";
    timing.textContent = result.time.toFixed(3) + " ms";

    const badge = document.createElement("span");
    badge.className = "comparison-badge";
    badge.textContent = isGreedySuboptimal
      ? "Not minimum"
      : result.solution === null
        ? "No exact change"
        : "Minimum found";

    card.append(title, count, details, timing, badge);
    comparison.appendChild(card);
  });
}
