const rowsContainer = document.getElementById("donationRows");
const capacityInput = document.getElementById("capacity");
const errorMessage = document.getElementById("errorMessage");
const results = {};
let currentAlgorithm = "brute";

const sampleDonations = [
  { name: "Fresh vegetables", weight: 8, meals: 32 },
  { name: "Bread boxes", weight: 5, meals: 18 },
  { name: "Rice bags", weight: 10, meals: 45 },
  { name: "Fruit crates", weight: 6, meals: 28 },
  { name: "Canned food", weight: 7, meals: 24 },
  { name: "Dairy packs", weight: 4, meals: 16 }
];

function addDonationRow(donation = { name: "", weight: "", meals: "" }) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td><input class="name-input" type="text" maxlength="35" placeholder="e.g. Rice bags" aria-label="Donation name"></td>
    <td><input type="number" min="1" max="10000" step="1" placeholder="kg" aria-label="Weight in kilograms"></td>
    <td><input type="number" min="1" max="100000" step="1" placeholder="Meals" aria-label="Number of meals"></td>
    <td><button type="button" class="remove-row" aria-label="Remove donation">×</button></td>`;
  const inputs = tr.querySelectorAll("input");
  inputs[0].value = donation.name;
  inputs[1].value = donation.weight;
  inputs[2].value = donation.meals;
  tr.querySelector(".remove-row").addEventListener("click", () => {
    if (rowsContainer.children.length > 1) tr.remove();
    else {
      inputs.forEach(input => input.value = "");
    }
  });
  rowsContainer.appendChild(tr);
}

function loadSample() {
  rowsContainer.innerHTML = "";
  sampleDonations.forEach(addDonationRow);
  capacityInput.value = 30;
  errorMessage.textContent = "";
  document.getElementById("resultContent").hidden = true;
  document.getElementById("emptyState").hidden = false;
}

function readAndValidateInput() {
  const capacity = Number(capacityInput.value);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000) {
    throw new Error("Vehicle capacity must be a whole number between 1 and 10,000 kg.");
  }
  const donations = [];
  for (const [index, row] of [...rowsContainer.querySelectorAll("tr")].entries()) {
    const inputs = row.querySelectorAll("input");
    const name = inputs[0].value.trim();
    const weight = Number(inputs[1].value);
    const meals = Number(inputs[2].value);
    if (!name || !Number.isInteger(weight) || weight < 1 || weight > 10000 ||
        !Number.isInteger(meals) || meals < 1 || meals > 100000) {
      throw new Error(`Please enter a name, whole-number weight (1–10,000 kg) and meals (1–100,000) for donation row ${index + 1}.`);
    }
    donations.push({ name, weight, meals, id: index });
  }
  if (donations.length < 1) throw new Error("Add at least one donation batch.");
  if (donations.length > 20) throw new Error("For this beginner demo, please use 20 or fewer donation batches.");
  if (new Set(donations.map(d => d.name.toLowerCase())).size !== donations.length) {
    throw new Error("Donation names must be unique so the selected batches are easy to identify.");
  }
  return { capacity, donations };
}

function makeResult(selected, donations, capacity, operations) {
  const chosen = selected.map(i => donations[i]);
  return {
    selected: chosen,
    weight: chosen.reduce((sum, d) => sum + d.weight, 0),
    meals: chosen.reduce((sum, d) => sum + d.meals, 0),
    operations
  };
}

// 1. Brute force: inspect every possible subset of donation batches.
function bruteForce(donations, capacity) {
  let best = [], bestMeals = 0, operations = 0;
  const n = donations.length;
  for (let mask = 0; mask < (1 << n); mask++) {
    operations++;
    let weight = 0, meals = 0, chosen = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        weight += donations[i].weight;
        meals += donations[i].meals;
        chosen.push(i);
      }
    }
    if (weight <= capacity && meals > bestMeals) {
      bestMeals = meals;
      best = chosen;
    }
  }
  return makeResult(best, donations, capacity, operations);
}

// 2. Greedy: choose the currently available batch with the best meals/kg ratio.
function greedy(donations, capacity) {
  const sorted = donations.map((d, i) => ({ ...d, originalIndex: i, ratio: d.meals / d.weight }))
    .sort((a, b) => b.ratio - a.ratio || b.meals - a.meals);
  let weight = 0, chosen = [], operations = 0;
  for (const d of sorted) {
    operations++;
    if (weight + d.weight <= capacity) {
      weight += d.weight;
      chosen.push(d.originalIndex);
    }
  }
  return makeResult(chosen, donations, capacity, operations);
}

// 3. Dynamic programming: dp[c] stores the maximum meals possible at capacity c.
function dynamicProgramming(donations, capacity) {
  const dp = Array(capacity + 1).fill(0);
  const take = Array.from({ length: donations.length }, () => Array(capacity + 1).fill(false));
  let operations = 0;
  for (let i = 0; i < donations.length; i++) {
    const d = donations[i];
    for (let c = capacity; c >= d.weight; c--) {
      operations++;
      const candidate = dp[c - d.weight] + d.meals;
      if (candidate > dp[c]) {
        dp[c] = candidate;
        take[i][c] = true;
      }
    }
  }
  let c = capacity, chosen = [];
  for (let i = donations.length - 1; i >= 0; i--) {
    if (take[i][c]) {
      chosen.push(i);
      c -= donations[i].weight;
    }
  }
  return makeResult(chosen, donations, capacity, operations);
}

// 4. Divide and conquer (meet-in-the-middle):
// Split the donations in half, enumerate each half, then combine the best pair.
function divideAndConquer(donations, capacity) {
  const middle = Math.floor(donations.length / 2);
  const leftItems = donations.slice(0, middle);
  const rightItems = donations.slice(middle);
  let operations = 0;

  function enumerate(items, offset) {
    const subsets = [];
    const total = 1 << items.length;
    for (let mask = 0; mask < total; mask++) {
      let weight = 0, meals = 0, indices = [];
      for (let i = 0; i < items.length; i++) {
        operations++;
        if (mask & (1 << i)) {
          weight += items[i].weight;
          meals += items[i].meals;
          indices.push(offset + i);
        }
      }
      if (weight <= capacity) subsets.push({ weight, meals, indices });
    }
    return subsets;
  }

  const left = enumerate(leftItems, 0);
  const right = enumerate(rightItems, middle).sort((a, b) => a.weight - b.weight);

  // Prefix best: at each sorted position, remember the most meals seen so far.
  const prefixBest = [];
  let bestSoFar = null;
  for (const subset of right) {
    operations++;
    if (!bestSoFar || subset.meals > bestSoFar.meals) bestSoFar = subset;
    prefixBest.push(bestSoFar);
  }

  function findLastFit(maxWeight) {
    let low = 0, high = right.length - 1, answer = -1;
    while (low <= high) {
      operations++;
      const mid = Math.floor((low + high) / 2);
      if (right[mid].weight <= maxWeight) {
        answer = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return answer;
  }

  let bestMeals = 0, bestIndices = [];
  for (const leftSubset of left) {
    operations++;
    const remaining = capacity - leftSubset.weight;
    const position = findLastFit(remaining);
    const rightBest = position >= 0 ? prefixBest[position] : { meals: 0, indices: [] };
    const meals = leftSubset.meals + rightBest.meals;
    if (meals > bestMeals) {
      bestMeals = meals;
      bestIndices = [...leftSubset.indices, ...rightBest.indices];
    }
  }
  return makeResult(bestIndices, donations, capacity, operations);
}

const algorithmInfo = {
  brute: {
    name: "Brute force", complexity: "O(2ⁿ × n)",
    subtitle: "Checks every possible combination. This is exact, but becomes slow as the number of batches grows.",
    steps: ["Generate every possible include/exclude combination of donation batches.", "Calculate the total weight and meals for each combination.", "Ignore combinations that exceed vehicle capacity.", "Keep the valid combination with the highest meal total."]
  },
  greedy: {
    name: "Greedy algorithm", complexity: "O(n log n)",
    subtitle: "Makes a locally best choice at each step. It is fast, but may miss the global optimum.",
    steps: ["Calculate the meals-per-kilogram ratio for every donation.", "Sort donations from highest ratio to lowest ratio.", "Go through the sorted list and take a batch if it fits.", "Stop after checking all batches. The selected set is the greedy result."]
  },
  dp: {
    name: "Dynamic programming", complexity: "O(n × C)",
    subtitle: "Builds the best answer for each smaller capacity. This implementation uses whole-kilogram capacity values.",
    steps: ["Create a table where each capacity starts with zero meals.", "Process donations one at a time.", "For each donation, compare skipping it with taking it, if it fits.", "Trace the recorded choices backwards to find the selected batches."]
  },
  divide: {
    name: "Divide and conquer", complexity: "O(n × 2ⁿᐟ²)",
    subtitle: "Uses a meet-in-the-middle strategy: split the batches into two halves, solve each half's combinations, then combine the best compatible pair.",
    steps: ["Divide the donation list into a left half and a right half.", "Generate all possible subsets for each half, recording weight and meals.", "Sort the right-half subsets by weight and build a running best-meals list.", "For each left subset, use binary search to find the best right subset that fits the remaining capacity.", "Combine the two selected subsets and keep the combination with the most meals."]
  }
};

function renderAlgorithm(key) {
  currentAlgorithm = key;
  document.querySelectorAll(".algo-tab").forEach(tab => {
    const active = tab.dataset.algo === key;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  const result = results[key];
  const info = algorithmInfo[key];
  const chips = result.selected.length
    ? result.selected.map(d => `<span class="chosen-chip">${escapeHtml(d.name)} · ${d.weight} kg</span>`).join("")
    : '<span class="chosen-chip none">No batches selected</span>';
  document.getElementById("algorithmDetails").innerHTML = `
    <div class="algo-heading"><div><h3>${info.name}</h3><p class="algo-subtitle">${info.subtitle}</p></div><span class="complexity">${info.complexity}</span></div>
    <div class="detail-label">How it works</div>
    <ol class="steps">${info.steps.map(step => `<li>${step}</li>`).join("")}</ol>
    <div class="detail-label">Selected donation batches</div>
    <div class="chosen-list">${chips}</div>
    <div class="detail-label">This algorithm's result</div>
    <div class="metrics">
      <div class="metric"><strong>${result.meals.toLocaleString()}</strong><span>Meals delivered</span></div>
      <div class="metric"><strong>${result.weight} kg</strong><span>Vehicle load</span></div>
      <div class="metric"><strong>${result.operations.toLocaleString()}</strong><span>Counted steps</span></div>
    </div>
    <p class="result-note">${result.weight} kg used out of ${capacityInput.value} kg capacity. ${Number(capacityInput.value) - result.weight} kg capacity remains. Step count is an illustrative count of key algorithm iterations, not a measured runtime.</p>`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[ch]));
}

function runComparison() {
  errorMessage.textContent = "";
  try {
    const { capacity, donations } = readAndValidateInput();
    results.brute = bruteForce(donations, capacity);
    results.greedy = greedy(donations, capacity);
    results.dp = dynamicProgramming(donations, capacity);
    results.divide = divideAndConquer(donations, capacity);
    const bestMeals = Math.max(...Object.values(results).map(r => r.meals));
    document.getElementById("bestMeals").textContent = `${bestMeals.toLocaleString()} meals`;
    document.getElementById("capacityUsed").textContent = `${capacity} kg`;
    document.getElementById("emptyState").hidden = true;
    document.getElementById("resultContent").hidden = false;
    renderAlgorithm("brute");
  } catch (error) {
    errorMessage.textContent = error.message;
  }
}

document.getElementById("addDonation").addEventListener("click", () => {
  if (rowsContainer.children.length >= 20) {
    errorMessage.textContent = "You can add up to 20 donation batches in this demo.";
    return;
  }
  errorMessage.textContent = "";
  addDonationRow();
});
document.getElementById("loadSample").addEventListener("click", loadSample);
document.getElementById("runAll").addEventListener("click", runComparison);
document.querySelectorAll(".algo-tab").forEach(tab => {
  tab.addEventListener("click", () => renderAlgorithm(tab.dataset.algo));
});
loadSample();
