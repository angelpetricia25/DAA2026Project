const sampleItemsText = `Textbook, 800, 90
Notebook, 500, 60
Calculator, 300, 80
Pencil Box, 200, 30
Geometry Box, 250, 50
Water Bottle, 600, 70`;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function readFormInput() {
  const capacityText = document.getElementById("capacity").value.trim();
  const capacity = Number(capacityText);

  if (!capacityText || !Number.isInteger(capacity)) {
    throw new Error("Bag capacity must be a whole number.");
  }

  const lines = document.getElementById("items").value
    .split(/\r?\n/).map(line => line.trim()).filter(Boolean);

  if (lines.length === 0 || lines.length > 20) {
    throw new Error("Please enter between 1 and 20 college items.");
  }

  const items = lines.map((line, index) => {
    const parts = line.split(",");
    if (parts.length !== 3) {
      throw new Error(`Line ${index + 1}: use Name, Weight, Usefulness format.`);
    }

    const name = parts[0].trim();
    const weightText = parts[1].trim();
    const valueText = parts[2].trim();
    const weight = Number(weightText);
    const value = Number(valueText);

    if (!name || !weightText || !Number.isInteger(weight) || weight <= 0) {
      throw new Error(`Line ${index + 1}: enter a name and positive whole-number weight.`);
    }
    if (!valueText || !Number.isInteger(value) || value < 0) {
      throw new Error(`Line ${index + 1}: usefulness points must be a non-negative whole number.`);
    }
    return { name, weight, value };
  });

  return { capacity, items };
}

function setStatus(message, isError = false) {
  const status = document.getElementById("status");
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function metricsHTML(result, capacity) {
  const selected = result.selected.length
    ? result.selected.map(item =>
        `<p>✓ <strong>${escapeHTML(item.name)}</strong> — ${item.weight} g, ${item.value} points</p>`
      ).join("")
    : "<p>No items selected.</p>";

  return `<div class="metric-grid">
      <div class="metric"><small>Total usefulness</small><strong>${result.value} pts</strong></div>
      <div class="metric"><small>Total bag weight</small><strong>${result.weight} g</strong></div>
      <div class="metric"><small>Items selected</small><strong>${result.selected.length}</strong></div>
    </div>
    <h4>Selected College Items</h4>${selected}
    <p><small>Bag capacity: ${capacity} g | Remaining: ${capacity - result.weight} g</small></p>`;
}

function showResult(title, subtitle, html) {
  setStatus("Experiment completed successfully.");
  document.getElementById("resultTitle").textContent = title;
  document.getElementById("resultSubtitle").textContent = subtitle;
  document.getElementById("resultContent").innerHTML = html;
  const results = document.getElementById("results");
  results.hidden = false;
  results.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function callPython(algorithm) {
  try {
    const input = readFormInput();
    setStatus("Python is calculating the result...");
    document.getElementById("results").hidden = true;

    const response = await fetch(`/api/run?algorithm=${algorithm}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input)
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to calculate the result.");

    if (algorithm === "brute") displayBrute(data);
    if (algorithm === "greedy") displayGreedy(data);
    if (algorithm === "dp") displayDP(data);
    if (algorithm === "compare") displayComparison(data);
  } catch (error) {
    setStatus(error.message, true);
    document.getElementById("results").hidden = true;
  }
}

function displayBrute(data) {
  const result = data.result;
  const rows = result.combinations.map(row => `
    <tr><td>${row.binary}</td>
    <td>${row.selected.length ? row.selected.map(escapeHTML).join(", ") : "None"}</td>
    <td>${row.weight}</td><td>${row.value}</td><td>${row.fits ? "Yes" : "No"}</td></tr>`
  ).join("");

  showResult("Brute Force Algorithm", "Python checked every possible combination.",
    metricsHTML(result, data.capacity) +
    `<h4>How it works</h4><ol class="steps">
      <li>Generate all possible combinations of items.</li>
      <li>Calculate the weight and usefulness of each combination.</li>
      <li>Ignore combinations that exceed the bag capacity.</li>
      <li>Choose the valid combination with the highest usefulness score.</li>
    </ol><span class="complexity">Time Complexity: O(n × 2ⁿ)</span>
    <h4>Combination Details (${result.combinations.length} combinations)</h4>
    <div class="result-scroll"><table class="result-table">
      <tr><th>Binary choice</th><th>Selected items</th><th>Weight (g)</th><th>Points</th><th>Fits?</th></tr>
      ${rows}</table></div>`);
}

function displayGreedy(data) {
  const result = data.result;
  const ratioRows = result.sorted.map(item => `
    <tr><td>${escapeHTML(item.name)}</td><td>${item.weight}</td>
    <td>${item.value}</td><td>${(item.value / item.weight).toFixed(3)}</td></tr>`
  ).join("");
  const decisions = result.decisions.map(step =>
    `<li>${step.selected ? "Selected" : "Skipped"} <strong>${escapeHTML(step.name)}</strong>:
    ratio ${step.ratio}. ${escapeHTML(step.reason)}</li>`
  ).join("");

  showResult("Greedy Algorithm", "Python selected items by usefulness per gram.",
    metricsHTML(result, data.capacity) +
    `<h4>How it works</h4><ol class="steps">
      <li>Calculate usefulness points divided by weight.</li>
      <li>Sort items from highest ratio to lowest ratio.</li>
      <li>Select an item if it fits in the remaining capacity.</li>
      <li>Continue until every item has been checked.</li>
    </ol><span class="complexity">Time Complexity: O(n log n)</span>
    <h4>Usefulness-to-Weight Ratios</h4>
    <div class="result-scroll"><table class="result-table">
      <tr><th>Item</th><th>Weight (g)</th><th>Points</th><th>Points per gram</th></tr>
      ${ratioRows}</table></div>
    <h4>Selection Steps</h4><ol class="steps">${decisions}</ol>
    <div class="note">Greedy is fast, but it does not guarantee the optimal solution for every 0/1 Knapsack input.</div>`);
}

function displayDP(data) {
  const result = data.result;
  const header = Array.from({ length: data.capacity + 1 }, (_, i) => `<th>${i}</th>`).join("");
  const body = result.table.map((row, i) => {
    const label = i === 0 ? "No items" : escapeHTML(document.getElementById("items").value
      .split(/\r?\n/).filter(Boolean)[i - 1].split(",")[0].trim());
    return `<tr><th>${label}</th>${row.map(value => `<td>${value}</td>`).join("")}</tr>`;
  }).join("");

  showResult("Dynamic Programming Algorithm", "Python built a table of smaller problems.",
    metricsHTML(result, data.capacity) +
    `<h4>How it works</h4><ol class="steps">
      <li>Create a table for each item and possible bag capacity.</li>
      <li>Compare including an item with excluding it.</li>
      <li>Store the better usefulness score in the table.</li>
      <li>Trace back through the table to identify selected items.</li>
    </ol><span class="complexity">Time Complexity: O(n × W)</span>
    <h4>Dynamic Programming Table</h4>
    <p><small>Rows represent items considered. Columns represent bag capacity in grams.</small></p>
    <div class="result-scroll"><table class="result-table">
      <tr><th>Item / Capacity</th>${header}</tr>${body}
    </table></div>`);
}

function displayComparison(data) {
  const r = data.results;
  const rows = [
    ["Brute Force", r.brute.value, r.brute.weight, "O(n × 2ⁿ)", "Yes"],
    ["Greedy", r.greedy.value, r.greedy.weight, "O(n log n)", "Not guaranteed"],
    ["Dynamic Programming", r.dp.value, r.dp.weight, "O(n × W)", "Yes"]
  ].map(row => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]} g</td><td>${row[3]}</td><td>${row[4]}</td></tr>`).join("");

  showResult("Comparison of All Three Algorithms", "The same input was processed by all three Python algorithms.",
    `<div class="metric-grid">
      <div class="metric"><small>Brute Force</small><strong>${r.brute.value} pts</strong></div>
      <div class="metric"><small>Greedy</small><strong>${r.greedy.value} pts</strong></div>
      <div class="metric"><small>Dynamic Programming</small><strong>${r.dp.value} pts</strong></div>
    </div>
    <h4>Comparison Table</h4><div class="result-scroll"><table class="result-table">
      <tr><th>Algorithm</th><th>Usefulness</th><th>Weight</th><th>Time Complexity</th><th>Optimal?</th></tr>
      ${rows}</table></div>
    <h4>What do we learn?</h4><ol class="steps">
      <li><strong>Brute Force:</strong> checks every combination and guarantees the optimal answer, but becomes slow as the number of items grows.</li>
      <li><strong>Greedy:</strong> makes quick choices using the usefulness-to-weight ratio, but may miss the best overall combination.</li>
      <li><strong>Dynamic Programming:</strong> stores solutions to smaller problems and guarantees an optimal answer.</li>
    </ol>
    <div class="note">Brute Force and Dynamic Programming should produce the same maximum usefulness score. Greedy may produce a lower score for some inputs.</div>`);
}

async function loadSample() {
  try {
    const response = await fetch("/api/sample");
    const data = await response.json();
    document.getElementById("capacity").value = data.capacity;
    document.getElementById("items").value = data.items
      .map(item => `${item.name}, ${item.weight}, ${item.value}`).join("\n");
    setStatus("Sample college bag items loaded. Choose an algorithm to begin.");
    document.getElementById("results").hidden = true;
  } catch {
    // The same sample is available locally if the sample endpoint cannot be reached.
    document.getElementById("capacity").value = 2000;
    document.getElementById("items").value = sampleItemsText;
    setStatus("Sample items loaded.");
    document.getElementById("results").hidden = true;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("sampleBtn").addEventListener("click", loadSample);
  document.getElementById("bruteBtn").addEventListener("click", () => callPython("brute"));
  document.getElementById("greedyBtn").addEventListener("click", () => callPython("greedy"));
  document.getElementById("dpBtn").addEventListener("click", () => callPython("dp"));
  document.getElementById("compareBtn").addEventListener("click", () => callPython("compare"));
});
