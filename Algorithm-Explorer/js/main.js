const sampleItems = [
  { name: "Laptop", weight: 4, value: 8 },
  { name: "Mobile", weight: 2, value: 5 },
  { name: "Headphones", weight: 1, value: 3 },
  { name: "Tablet", weight: 3, value: 6 }
];

const algorithmInfo = {
  brute: {
    title: "Brute Force",
    complexity: "O(2ⁿ)",
    summary: "Checks every possible combination of items and keeps the valid combination with the highest value.",
    steps: ["Start with an empty selection.", "Generate each possible subset of items.", "Calculate the total weight and value of each subset.", "Ignore subsets that exceed capacity and keep the highest-value valid subset."]
  },
  greedy: {
    title: "Greedy",
    complexity: "O(n log n)",
    summary: "Ranks items by their value-to-weight ratio, then takes each item that still fits.",
    steps: ["Calculate value ÷ weight for every item.", "Sort items from the highest ratio to the lowest.", "Visit items in that order and select an item if it fits.", "Stop after every item has been considered. This is a fast heuristic, but it may not find the optimal 0/1 solution."]
  },
  dp: {
    title: "Dynamic Programming",
    complexity: "O(nW)",
    summary: "Builds a table of best values for smaller groups of items and smaller capacities, then reconstructs the best selection.",
    steps: ["Create a table for item prefixes and capacities from 0 to W.", "For each item, compare leaving it out with including it when it fits.", "Store the larger value in the table.", "Trace backward through the table to identify the selected items."]
  },
  backtracking: {
    title: "Backtracking",
    complexity: "O(2ⁿ) worst case",
    summary: "Explores the two choices for each item (include or exclude), and prunes a branch as soon as its weight exceeds capacity.",
    steps: ["Begin with no items selected.", "For the current item, explore the exclude choice.", "Explore the include choice if it stays within capacity.", "At a complete selection, update the best value found."]
  }
};

let items = sampleItems.map(item => ({ ...item }));
let results = {};
let activeAlgorithm = "brute";

const itemsBody = document.getElementById("itemsBody");
const capacityInput = document.getElementById("capacity");
const validationMessage = document.getElementById("validationMessage");

function renderItems() {
  itemsBody.innerHTML = "";
  items.forEach((item, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><input aria-label="Item ${index + 1} name" type="text" maxlength="24" data-index="${index}" data-field="name" value="${escapeHtml(item.name)}"></td>
      <td><input aria-label="Item ${index + 1} weight" type="number" min="1" step="1" data-index="${index}" data-field="weight" value="${item.weight}"></td>
      <td><input aria-label="Item ${index + 1} value" type="number" min="1" step="1" data-index="${index}" data-field="value" value="${item.value}"></td>
      <td><button class="remove-btn" type="button" data-remove="${index}" aria-label="Remove ${escapeHtml(item.name)}">×</button></td>`;
    itemsBody.appendChild(row);
  });
  document.getElementById("itemCount").textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function readInputs() {
  const capacity = Number(capacityInput.value);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000) {
    throw new Error("Capacity must be a whole number between 1 and 10,000.");
  }
  if (items.length < 1 || items.length > 20) {
    throw new Error("Please enter between 1 and 20 items. This keeps exhaustive algorithms responsive.");
  }
  const cleanItems = items.map((item, index) => {
    const name = String(item.name).trim();
    if (!name) throw new Error(`Please enter a name for item ${index + 1}.`);
    if (!Number.isInteger(Number(item.weight)) || Number(item.weight) <= 0) throw new Error(`Weight for ${name} must be a positive whole number.`);
    if (!Number.isInteger(Number(item.value)) || Number(item.value) <= 0) throw new Error(`Value for ${name} must be a positive whole number.`);
    return { name, weight: Number(item.weight), value: Number(item.value) };
  });
  if (cleanItems.some(item => item.weight > 10000 || item.value > 1000000)) {
    throw new Error("Item weights must be at most 10,000 and values at most 1,000,000.");
  }
  return { capacity, items: cleanItems };
}

function runAll() {
  try {
    const input = readInputs();
    validationMessage.textContent = "";
    const algorithms = {
      brute: solveBruteForce,
      greedy: solveGreedy,
      dp: solveDynamicProgramming,
      backtracking: solveBacktracking
    };
    results = {};
    for (const [key, solve] of Object.entries(algorithms)) {
      const start = performance.now();
      const result = solve(input.items, input.capacity);
      result.runtime = (performance.now() - start).toFixed(3);
      results[key] = result;
    }
    renderResult(activeAlgorithm);
  } catch (error) {
    validationMessage.textContent = error.message;
  }
}

function renderResult(key) {
  activeAlgorithm = key;
  document.querySelectorAll(".tab").forEach(tab => {
    const selected = tab.dataset.algorithm === key;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  const result = results[key];
  if (!result) return;
  const info = algorithmInfo[key];
  const content = document.getElementById("algorithmContent");
  const selectedItems = result.selected.length
    ? `<div class="chips">${result.selected.map(item => `<span class="chip">${escapeHtml(item.name)}</span>`).join("")}</div>`
    : `<span class="no-items">No items selected.</span>`;
  content.innerHTML = `
    <h3 class="algorithm-title">${info.title}</h3>
    <p class="algorithm-summary">${info.summary}</p>
    <span class="complexity">Time complexity: ${info.complexity}</span>
    <div class="metrics">
      <div class="metric"><span>Total value</span><strong>${result.totalValue}</strong></div>
      <div class="metric"><span>Total weight</span><strong>${result.totalWeight}</strong></div>
      <div class="metric"><span>Runtime</span><strong>${result.runtime}<small style="font-size:10px"> ms</small></strong></div>
    </div>
    <div class="result-items"><h4>Selected items</h4>${selectedItems}</div>
    <div class="steps"><h4>How it works — step by step</h4><ol>${info.steps.map(step => `<li>${step}</li>`).join("")}</ol></div>`;
}

document.getElementById("sampleBtn").addEventListener("click", () => {
  items = sampleItems.map(item => ({ ...item }));
  capacityInput.value = 6;
  validationMessage.textContent = "";
  renderItems();
  runAll();
});

document.getElementById("addItemBtn").addEventListener("click", () => {
  if (items.length >= 20) {
    validationMessage.textContent = "You can add up to 20 items.";
    return;
  }
  items.push({ name: `Item ${items.length + 1}`, weight: 1, value: 1 });
  validationMessage.textContent = "";
  renderItems();
});

document.getElementById("runAllBtn").addEventListener("click", runAll);

itemsBody.addEventListener("input", event => {
  const input = event.target;
  if (!input.dataset.field) return;
  const index = Number(input.dataset.index);
  items[index][input.dataset.field] = input.dataset.field === "name" ? input.value : input.value === "" ? "" : Number(input.value);
});

itemsBody.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  items.splice(Number(button.dataset.remove), 1);
  renderItems();
});

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    if (!Object.keys(results).length) {
      validationMessage.textContent = "Run the algorithms first to view their results.";
      return;
    }
    validationMessage.textContent = "";
    renderResult(tab.dataset.algorithm);
  });
});

renderItems();
