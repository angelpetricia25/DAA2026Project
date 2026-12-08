// Page logic: form, validation, tabs and showing results.

const LIMITS = { items: 20, capacity: 10000, weight: 10000, value: 100000 };

const INFO = {
  bruteForce: {
    name: "Brute Force",
    solve: bruteForce,
    time: "O(n · 2ⁿ): there are 2ⁿ subsets and each takes up to n steps to add up.",
    space: "O(n): only the current and best subset are needed.",
    steps: [
      "List every possible group of packages. With n packages there are 2ⁿ groups.",
      "Represent each group as a binary number: bit i = 1 means package i is loaded.",
      "For each group, add up its total weight and value.",
      "Ignore groups heavier than the truck's capacity.",
      "Keep the group with the highest value. The answer is always optimal."
    ]
  },
  greedy: {
    name: "Greedy",
    solve: greedy,
    time: "O(n log n): sorting takes the most time.",
    space: "O(n): for the sorted order and the chosen list.",
    steps: [
      "Compute value ÷ weight for every package.",
      "Sort packages from the highest ratio to the lowest.",
      "Go through the list once. Load a package if it still fits.",
      "Never undo a choice.",
      "This is fast, but it can miss the best answer for the 0/1 knapsack problem."
    ]
  },
  dynamicProgramming: {
    name: "Dynamic Programming",
    solve: dynamicProgramming,
    time: "O(n · W): n packages times capacity W (pseudo-polynomial).",
    space: "O(n · W): the table has (n+1) × (W+1) cells.",
    steps: [
      "Make a table where cell [i][w] is the best value using the first i packages with capacity w.",
      "With 0 packages, every value is 0.",
      "For each cell, option A is to skip package i: copy the value from the row above.",
      "Option B, if it fits, is to take it: its value plus cell [i−1][w − its weight].",
      "Store the larger option. The last cell holds the best total value.",
      "Walk back up the table: if a value changed from the row above, that package was taken."
    ]
  },
  backtracking: {
    name: "Backtracking",
    solve: backtracking,
    time: "O(n · 2ⁿ) worst case (up to 2ⁿ⁺¹ nodes, plus copying the best list). Pruning usually makes it much faster.",
    space: "O(n): recursion depth, current list, best list and remaining-value totals.",
    steps: [
      "Look at packages one at a time, building a decision tree.",
      "First try loading the package, but only if it fits.",
      "Then undo that choice and try skipping the package.",
      "Remember the best value seen so far.",
      "Stop exploring a branch if even all remaining packages cannot beat the best value."
    ]
  }
};

const EXAMPLE = {
  capacity: 50,
  items: [
    ["Medicine box", 10, 60],
    ["Food kits", 20, 100],
    ["Water cans", 30, 120],
    ["Blankets", 25, 50],
    ["Torches", 15, 30]
  ]
};

const $ = (id) => document.getElementById(id);
const rows = $("item-rows");
let results = null;          // answers for the last valid input
let solvedItems = [];
let activeAlgo = "bruteForce";

// Creates an element with text. textContent keeps user input safe.
function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function addRow(name = "", weight = "", value = "") {
  const tr = el("tr");
  const fields = [
    ["name", "text", name, "Package name"],
    ["weight", "number", weight, "Weight in kg"],
    ["value", "number", value, "Priority value"]
  ];
  for (const [cls, type, val, label] of fields) {
    const input = el("input");
    input.className = cls;
    input.type = type;
    input.value = val;
    input.setAttribute("aria-label", label);
    const td = el("td");
    td.appendChild(input);
    tr.appendChild(td);
  }
  const remove = el("button", "✕");
  remove.type = "button";
  remove.className = "secondary";
  remove.setAttribute("aria-label", "Remove package");
  remove.addEventListener("click", () => { tr.remove(); clearResults(); });
  const td = el("td");
  td.appendChild(remove);
  tr.appendChild(td);
  rows.appendChild(tr);
}

// Returns true if text is a whole number between 1 and max.
function isValidNumber(text, max) {
  const n = Number(text);
  return text.trim() !== "" && Number.isInteger(n) && n >= 1 && n <= max;
}

// Reads the form. Returns { errors, capacity, items }.
function readInput() {
  const errors = [];
  document.querySelectorAll(".invalid").forEach((e) => e.classList.remove("invalid"));

  function check(input, max, label) {
    if (!isValidNumber(input.value, max)) {
      errors.push(`${label} must be a whole number from 1 to ${max}.`);
      input.classList.add("invalid");
    }
    return Number(input.value);
  }

  const capacity = check($("capacity"), LIMITS.capacity, "Truck capacity");
  const trs = [...rows.children];
  if (trs.length === 0) errors.push("Add at least one package.");
  if (trs.length > LIMITS.items) {
    errors.push(`Use at most ${LIMITS.items} packages.`);
  }

  const items = trs.map((tr, i) => {
    const nameInput = tr.querySelector(".name");
    const name = nameInput.value.trim();
    if (name === "") {
      errors.push(`Package ${i + 1}: name is required.`);
      nameInput.classList.add("invalid");
    }
    return {
      name,
      weight: check(tr.querySelector(".weight"), LIMITS.weight, `Package ${i + 1}: weight`),
      value: check(tr.querySelector(".value"), LIMITS.value, `Package ${i + 1}: value`)
    };
  });

  return { errors, capacity, items };
}

function showErrors(errors) {
  const box = $("error");
  box.replaceChildren();
  box.hidden = errors.length === 0;
  if (errors.length === 0) return;
  box.appendChild(el("strong", "Please fix the following:"));
  const ul = el("ul");
  errors.forEach((message) => ul.appendChild(el("li", message)));
  box.appendChild(ul);
}

// Old results are removed as soon as the input changes.
function clearResults() {
  results = null;
  renderResult();
}

function solveAll(capacity, items) {
  solvedItems = items;
  results = {};
  for (const key in INFO) {
    const start = performance.now();
    results[key] = INFO[key].solve(items, capacity);
    results[key].ms = performance.now() - start;
    results[key].capacity = capacity;
  }
  renderResult();
}

function renderTab() {
  const info = INFO[activeAlgo];
  document.querySelectorAll("[role=tab]").forEach((tab) => {
    tab.setAttribute("aria-selected", tab.dataset.algo === activeAlgo);
  });
  $("algo-name").textContent = info.name;
  $("algo-steps").replaceChildren(...info.steps.map((s) => el("li", s)));
  $("algo-time").textContent = info.time;
  $("algo-space").textContent = info.space;
  renderResult();
}

function renderResult() {
  const box = $("result");
  box.replaceChildren();
  if (!results) {
    box.appendChild(el("p", "Enter valid data and press Solve to see the result."));
    return;
  }

  const r = results[activeAlgo];
  const best = results.dynamicProgramming.value; // DP is always optimal

  box.appendChild(el("p",
    `Total value: ${r.value} | Total weight: ${r.weight} of ${r.capacity} kg`));

  if (r.chosen.length === 0) {
    box.appendChild(el("p", "No package fits in the truck."));
  } else {
    const ul = el("ul");
    for (const i of r.chosen) {
      const item = solvedItems[i];
      ul.appendChild(el("li", `${item.name} (${item.weight} kg, value ${item.value})`));
    }
    box.appendChild(ul);
  }

  const verdict = el("p", r.value === best
    ? "✓ This is an optimal answer."
    : `✗ Not optimal: ${best - r.value} less than the best value of ${best}.`);
  verdict.className = r.value === best ? "good" : "bad";
  box.appendChild(verdict);
  box.appendChild(el("p",
    `Work done: ${r.work.toLocaleString()} ${r.workLabel}. Time: ${r.ms.toFixed(2)} ms.`));

  // Side-by-side comparison of all four.
  const table = el("table");
  const head = el("tr");
  ["Approach", "Value", "Weight", "Work done"].forEach((h) => head.appendChild(el("th", h)));
  table.appendChild(head);
  for (const key in INFO) {
    const x = results[key];
    const tr = el("tr");
    [INFO[key].name, x.value, x.weight, x.work.toLocaleString()]
      .forEach((c) => tr.appendChild(el("td", c)));
    table.appendChild(tr);
  }
  const wrap = el("div");
  wrap.className = "table-wrap";
  wrap.appendChild(table);
  box.append(el("h4", "All four compared"), wrap);
}

function loadExample() {
  $("capacity").value = EXAMPLE.capacity;
  rows.replaceChildren();
  EXAMPLE.items.forEach((item) => addRow(...item));
  showErrors([]);
  clearResults();
}

$("add-row").addEventListener("click", () => {
  if (rows.children.length >= LIMITS.items) {
    showErrors([`Use at most ${LIMITS.items} packages.`]);
    return;
  }
  addRow();
  clearResults();
});
$("load-example").addEventListener("click", loadExample);
$("input-form").addEventListener("input", clearResults);
$("input-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const { errors, capacity, items } = readInput();
  showErrors(errors);
  if (errors.length > 0) clearResults();
  else solveAll(capacity, items);
});
document.querySelectorAll("[role=tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeAlgo = tab.dataset.algo;
    renderTab();
  });
});

loadExample();
renderTab();
