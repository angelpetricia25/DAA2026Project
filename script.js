const sampleAreas = [
  { name: "Hospital", demand: 3000, priority: 10 },
  { name: "Residential", demand: 4000, priority: 9 },
  { name: "School", demand: 1500, priority: 7 },
  { name: "Agriculture", demand: 3500, priority: 5 },
  { name: "Industry", demand: 2500, priority: 3 }
];

const rowsContainer = document.getElementById("area-rows");
const errorMessage = document.getElementById("error-message");
const runButton = document.getElementById("run-algorithms");
let currentInput = null;
let algorithmResults = null;
let activeTab = "brute";

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function addAreaRow(area = { name: "", demand: 1000, priority: 5 }) {
  if (rowsContainer.children.length >= 20) {
    showError("You can add a maximum of 20 areas for this project demonstration.");
    return;
  }
  const row = document.createElement("tr");
  row.innerHTML = `
    <td><input class="area-name" aria-label="Area name" maxlength="40" placeholder="Enter area name" value="${escapeHTML(area.name)}"></td>
    <td><input class="area-demand" aria-label="Water demand in litres" type="number" min="1" step="1" value="${area.demand}"></td>
    <td><input class="area-priority" aria-label="Priority score" type="number" min="1" step="1" value="${area.priority}"></td>
    <td><button class="remove-row" type="button" aria-label="Remove area" title="Remove area">×</button></td>`;
  row.querySelector(".remove-row").addEventListener("click", () => row.remove());
  rowsContainer.appendChild(row);
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}
function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function resetSampleData() {
  rowsContainer.innerHTML = "";
  sampleAreas.forEach(addAreaRow);
  document.getElementById("capacity").value = 10000;
  clearError();
  algorithmResults = null;
  currentInput = null;
  document.getElementById("results").hidden = true;
  document.getElementById("empty-state").hidden = false;
}

function getInput() {
  const capacity = Number(document.getElementById("capacity").value);
  if (!Number.isInteger(capacity) || capacity <= 0 || capacity > 10000) {
    throw new Error("Available water must be a whole number between 1 and 10,000 litres.");
  }
  const areas = [...rowsContainer.querySelectorAll("tr")].map((row, index) => {
    const name = row.querySelector(".area-name").value.trim();
    const demand = Number(row.querySelector(".area-demand").value);
    const priority = Number(row.querySelector(".area-priority").value);
    if (!name) throw new Error(`Area ${index + 1}: please enter an area name.`);
    if (!Number.isInteger(demand) || demand <= 0) throw new Error(`${name}: demand must be a positive whole number.`);
    if (!Number.isInteger(priority) || priority <= 0) throw new Error(`${name}: priority must be a positive whole number.`);
    return { name, demand, priority };
  });
  if (areas.length === 0) throw new Error("Please add at least one distribution area.");
  if (areas.length > 20) throw new Error("Please use 20 areas or fewer.");
  const names = areas.map(a => a.name.toLowerCase());
  if (new Set(names).size !== names.length) throw new Error("Area names must be unique. Please remove duplicate names.");
  return { capacity, areas };
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

// Shared tie-breaking rule: maximize priority score; if tied, use less water.
function isBetter(score, used, bestScore, bestUsed) {
  return score > bestScore || (score === bestScore && used < bestUsed);
}

function makeResult(areas, capacity, selectedIndexes, steps) {
  const selected = selectedIndexes.map(i => areas[i]);
  const allocated = selected.reduce((sum, area) => sum + area.demand, 0);
  const score = selected.reduce((sum, area) => sum + area.priority, 0);
  const totalDemand = areas.reduce((sum, area) => sum + area.demand, 0);
  return {
    selected, allocated, remaining: capacity - allocated,
    unmet: totalDemand - allocated, score, steps
  };
}

function bruteForce(areas, capacity) {
  let bestScore = 0, bestUsed = 0, bestIndexes = [];
  const chosen = [];
  const totalCombinations = 2 ** areas.length;
  let feasibleCount = 0;
  const combinationRows = [];
  let bestCombination = { names: [], used: 0, score: 0 };

  function explore(index, used, score) {
    if (index === areas.length) {
      const indexes = [...chosen];
      const names = indexes.map(i => areas[i].name);
      const feasible = used <= capacity;
      if (feasible) {
        feasibleCount++;
        const row = { mask: combinationRows.length, names, used, score, feasible };
        if (combinationRows.length < 200) combinationRows.push(row);
        if (isBetter(score, used, bestScore, bestUsed)) {
          bestScore = score;
          bestUsed = used;
          bestIndexes = indexes;
          bestCombination = { names, used, score };
        }
      } else if (combinationRows.length < 200) {
        combinationRows.push({ mask: combinationRows.length, names, used, score, feasible });
      }
      return;
    }
    explore(index + 1, used, score);
    const area = areas[index];
    chosen.push(index);
    explore(index + 1, used + area.demand, score + area.priority);
    chosen.pop();
  }
  explore(0, 0, 0);
  return {
    ...makeResult(areas, capacity, bestIndexes, [
      "Generate every include/exclude combination.",
      `Evaluate ${formatNumber(totalCombinations)} total combinations (2^${areas.length}).`,
      `Reject combinations using more than ${formatNumber(capacity)} L; ${formatNumber(feasibleCount)} combinations are feasible.`,
      "Among feasible combinations, maximize priority score; if scores tie, prefer the lower water usage."
    ]),
    workings: { totalCombinations, feasibleCount, combinationRows, bestCombination,
      displayedRows: Math.min(totalCombinations, 200) }
  };
}
function greedy(areas, capacity) {
  const order = areas.map((area, index) => ({
    index, ratio: area.priority / area.demand, priority: area.priority
  })).sort((a, b) => b.ratio - a.ratio || b.priority - a.priority || a.index - b.index);

  let used = 0;
  const selected = [];
  const decisionRows = [];
  const steps = ["Calculate priority ÷ demand for every area.", "Sort areas by descending ratio, then consider them in that order."];
  for (let rank = 0; rank < order.length; rank++) {
    const item = order[rank];
    const area = areas[item.index];
    const before = used;
    const fits = used + area.demand <= capacity;
    if (fits) {
      selected.push(item.index);
      used += area.demand;
      steps.push(`Select ${area.name}: ratio ${item.ratio.toFixed(4)}; ${before} + ${area.demand} = ${used} L, within capacity.`);
    } else {
      steps.push(`Skip ${area.name}: ${before} + ${area.demand} = ${before + area.demand} L, exceeding ${capacity} L.`);
    }
    decisionRows.push({ rank: rank + 1, name: area.name, demand: area.demand,
      priority: area.priority, ratio: item.ratio, before, after: used,
      decision: fits ? "Selected" : "Skipped", reason: fits
        ? `${before} + ${area.demand} ≤ ${capacity}`
        : `${before} + ${area.demand} > ${capacity}` });
  }
  steps.push("This is a local-choice heuristic; it is not guaranteed to produce the global optimum.");
  return { ...makeResult(areas, capacity, selected, steps), workings: { decisionRows } };
}
function dynamicProgramming(areas, capacity) {
  const n = areas.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  const take = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(false));

  for (let i = 1; i <= n; i++) {
    const area = areas[i - 1];
    for (let w = 0; w <= capacity; w++) {
      // First option: leave the current area out.
      dp[i][w] = dp[i - 1][w];
      // Second option: include it if its complete demand fits.
      if (w >= area.demand) {
        const candidate = dp[i - 1][w - area.demand] + area.priority;
        if (candidate > dp[i][w]) {
          dp[i][w] = candidate;
          take[i][w] = true;
        }
      }
    }
  }

  let bestCapacity = 0;
  for (let w = 1; w <= capacity; w++) {
    if (dp[n][w] > dp[n][bestCapacity]) bestCapacity = w;
  }
  const selected = [];
  let w = bestCapacity;
  for (let i = n; i >= 1; i--) {
    if (take[i][w]) {
      selected.push(i - 1);
      w -= areas[i - 1].demand;
    }
  }
  selected.reverse();

  // Remember the traceback path so the table can highlight it.
  const path = [];
  let pathW = bestCapacity;
  for (let i = n; i >= 1; i--) {
    path.push({ i, w: pathW, took: take[i][pathW] });
    if (take[i][pathW]) pathW -= areas[i - 1].demand;
  }

  // Showing every litre would give thousands of columns, so show every `step` litres.
  // All demands are multiples of their GCD, so using it keeps every meaningful value visible.
  const g = areas.reduce((acc, area) => gcd(acc, area.demand), 0);
  const units = Math.floor(capacity / g);
  const step = g * Math.max(1, Math.ceil(units / 24));
  const columns = [];
  for (let w = 0; w <= capacity; w += step) columns.push(w);
  if (columns[columns.length - 1] !== capacity) columns.push(capacity);

  const result = makeResult(areas, capacity, selected, [
    "Create a table that stores the best priority score for each capacity.",
    "Process areas one by one.",
    "For each area and capacity, compare leaving it out with including it.",
    "Trace back through the table to identify the selected areas."
  ]);
  result.dpTable = { dp, take, path, columns, step, bestCapacity,
    cellCount: (n + 1) * (capacity + 1), updateCount: n * (capacity + 1) };
  return result;
}

function divideAndConquer(areas, capacity) {
  // Meet-in-the-Middle: enumerate each half, then combine compatible subsets.
  const middle = Math.floor(areas.length / 2);
  const left = areas.slice(0, middle);
  const right = areas.slice(middle);

  function enumerate(part, offset) {
    const combinations = [];
    for (let mask = 0; mask < (1 << part.length); mask++) {
      let used = 0, score = 0;
      const indexes = [];
      for (let bit = 0; bit < part.length; bit++) {
        if (mask & (1 << bit)) {
          used += part[bit].demand;
          score += part[bit].priority;
          indexes.push(offset + bit);
        }
      }
      combinations.push({ used, score, indexes,
        names: indexes.map(i => areas[i].name), feasible: used <= capacity });
    }
    return combinations;
  }

  const leftAll = enumerate(left, 0);
  const rightAll = enumerate(right, middle);
  const leftCombos = leftAll.filter(c => c.feasible);
  const rightCombos = rightAll.filter(c => c.feasible).sort((a, b) => a.used - b.used || b.score - a.score);

  const prefixBest = [];
  let bestRight = { used: 0, score: 0, indexes: [], names: [] };
  for (const combo of rightCombos) {
    if (isBetter(combo.score, combo.used, bestRight.score, bestRight.used)) bestRight = combo;
    prefixBest.push(bestRight);
  }
  const rightDemands = rightCombos.map(combo => combo.used);

  let bestScore = 0, bestUsed = 0, bestIndexes = [];
  const pairRows = [];
  for (const leftCombo of leftCombos) {
    const remaining = capacity - leftCombo.used;
    let low = 0, high = rightDemands.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (rightDemands[mid] <= remaining) low = mid + 1;
      else high = mid;
    }
    const position = low - 1;
    const rightCombo = position >= 0 ? prefixBest[position] : { used: 0, score: 0, indexes: [], names: [] };
    const totalUsed = leftCombo.used + rightCombo.used;
    const totalScore = leftCombo.score + rightCombo.score;
    const improved = isBetter(totalScore, totalUsed, bestScore, bestUsed);
    if (pairRows.length < 200) pairRows.push({
      leftNames: leftCombo.names, leftUsed: leftCombo.used, leftScore: leftCombo.score,
      remaining, rightNames: rightCombo.names, rightUsed: rightCombo.used,
      rightScore: rightCombo.score, totalUsed, totalScore,
      decision: improved ? "New best" : "Not better"
    });
    if (improved) {
      bestScore = totalScore;
      bestUsed = totalUsed;
      bestIndexes = [...leftCombo.indexes, ...rightCombo.indexes];
    }
  }
  const result = makeResult(areas, capacity, bestIndexes, [
    `Split ${areas.length} areas into ${left.length} left-side and ${right.length} right-side areas.`,
    `Generate ${leftAll.length} left subsets and ${rightAll.length} right subsets; ${leftCombos.length} and ${rightCombos.length} respectively fit the capacity.`,
    "Sort feasible right-side subsets by water demand and build a running best-score list.",
    `For each of the ${leftCombos.length} feasible left subsets, calculate remaining capacity and binary-search the best compatible right subset.`,
    "Combine the two halves and keep the highest priority score; on a tie, prefer lower water usage."
  ]);
  result.workings = {
    middle, leftNames: left.map(a => a.name), rightNames: right.map(a => a.name),
    leftAll, rightAll, leftCombosCount: leftCombos.length, rightCombosCount: rightCombos.length,
    pairRows, displayedPairRows: Math.min(pairRows.length, 200)
  };
  return result;
}
const algorithmInfo = {
  brute: { name: "Brute Force", time: "O(2ⁿ)", space: "O(n)", description: "Checks every possible allocation and guarantees an optimal answer." },
  greedy: { name: "Greedy", time: "O(n log n)", space: "O(n)", description: "Selects areas by priority-to-demand ratio. It is fast, but not always optimal." },
  dp: { name: "Dynamic Programming", time: "O(n × W)", space: "O(n × W)", description: "Uses a capacity table to find the maximum priority score. It guarantees an optimal answer." },
  divide: { name: "Divide & Conquer", time: "O(2ⁿᐟ² log 2ⁿᐟ²)", space: "O(2ⁿᐟ²)", description: "Uses Meet-in-the-Middle to solve two halves and combine compatible subsets." }
};

function runAllAlgorithms() {
  clearError();
  try {
    currentInput = getInput();
  } catch (error) {
    showError(error.message);
    return;
  }

  runButton.disabled = true;
  runButton.innerHTML = "Running algorithms…";
  // Yield briefly so the button state is visible before computation.
  setTimeout(() => {
    const { areas, capacity } = currentInput;
    const methods = {
      brute: bruteForce,
      greedy: greedy,
      dp: dynamicProgramming,
      divide: divideAndConquer
    };
    algorithmResults = {};
    for (const [key, method] of Object.entries(methods)) {
      const start = performance.now();
      const result = method(areas, capacity);
      result.runtime = performance.now() - start;
      algorithmResults[key] = result;
    }
    document.getElementById("empty-state").hidden = true;
    document.getElementById("results").hidden = false;
    document.getElementById("overview-capacity").textContent = capacity.toLocaleString("en-IN");
    document.getElementById("overview-demand").textContent = areas.reduce((sum, a) => sum + a.demand, 0).toLocaleString("en-IN");
    document.getElementById("overview-score").textContent = Math.max(...Object.values(algorithmResults).map(r => r.score)).toLocaleString("en-IN");
    activeTab = "brute";
    renderTab();
    runButton.disabled = false;
    runButton.innerHTML = 'Run all algorithms <span>→</span>';
    document.getElementById("results-section").scrollIntoView({ behavior: "smooth", block: "start" });
  }, 30);
}

function formatNumber(value) {
  return value.toLocaleString("en-IN");
}

function renderDPTable(result) {
  const { dp, take, path, columns, step, bestCapacity } = result.dpTable;
  const areas = currentInput.areas;
  const capacity = currentInput.capacity;
  const pathKeys = new Map(path.map(cell => [`${cell.i}-${cell.w}`, cell]));
  const fullCells = (areas.length + 1) * (capacity + 1);

  const head = columns.map(w => `<th class="${w === bestCapacity ? "dp-best-col" : ""}">${formatNumber(w)}</th>`).join("");
  const bodyRows = dp.map((row, i) => {
    const label = i === 0
      ? `<span class="dp-row-main">i = 0</span><span class="dp-row-sub">No areas</span>`
      : `<span class="dp-row-main">i = ${i} · ${escapeHTML(areas[i - 1].name)}</span><span class="dp-row-sub">${formatNumber(areas[i - 1].demand)} L · priority ${formatNumber(areas[i - 1].priority)}</span>`;
    const cells = columns.map(w => {
      const onPath = pathKeys.get(`${i}-${w}`);
      const classes = [];
      if (onPath) classes.push(onPath.took ? "dp-took" : "dp-path");
      if (i === areas.length && w === bestCapacity) classes.push("dp-answer");
      const tip = `dp[${i}][${formatNumber(w)}] = ${row[w]}` + (i > 0 && take[i][w] ? " (area included)" : "");
      return `<td class="${classes.join(" ")}" title="${tip}">${formatNumber(row[w])}</td>`;
    }).join("");
    return `<tr><th scope="row" class="dp-row-label">${label}</th>${cells}</tr>`;
  }).join("");

  const sampled = columns.length < capacity + 1;
  const extra = capacity % step !== 0 ? " (plus the final supply value)" : "";
  return `<h4 class="output-subtitle">Dynamic programming table</h4>
    <p class="table-caption">Each cell shows the best total priority score using the first <strong>i</strong> areas with at most <strong>w</strong> litres of water.
    ${sampled ? `The full table has ${formatNumber(fullCells)} cells, so columns are shown every ${formatNumber(step)} L${extra}.` : ""}</p>
    <div class="dp-wrap">
      <table class="dp-table">
        <thead><tr><th class="dp-corner">Area ↓ &nbsp; Water (L) →</th>${head}</tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>
    </div>
    <div class="dp-legend">
      <span><i class="lg lg-took"></i> Area included (traceback)</span>
      <span><i class="lg lg-path"></i> Area skipped (traceback)</span>
      <span><i class="lg lg-answer"></i> Final answer: ${formatNumber(dp[areas.length][bestCapacity])} points</span>
    </div>`;
}


function renderSubsetTable(title, subsets, limit = 100) {
  const shown = subsets.slice(0, limit);
  const rows = shown.map((combo, index) => `<tr>
    <td>${index + 1}</td><td>${combo.names.length ? combo.names.map(escapeHTML).join(", ") : "None"}</td>
    <td>${formatNumber(combo.used)} L</td><td>${formatNumber(combo.score)}</td>
    <td><span class="pick ${combo.feasible ? "pick-yes" : "pick-no"}">${combo.feasible ? "Feasible" : "Over capacity"}</span></td>
  </tr>`).join("");
  return `<h5 class="workings-subtitle">${title}</h5>
    <div class="comparison-wrap"><table class="comparison-table workings-table">
      <thead><tr><th>#</th><th>Selected areas</th><th>Water used</th><th>Priority score</th><th>Capacity check</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    ${subsets.length > limit ? `<p class="table-caption">Showing the first ${limit} of ${formatNumber(subsets.length)} subsets to keep the page manageable. All subsets are still processed by the algorithm.</p>` : ""}`;
}

function renderBruteWorkings(result) {
  const w = result.workings;
  const rows = w.combinationRows.map((c, i) => `<tr class="${c.feasible ? "" : "row-differs"}">
    <td>${i + 1}</td><td>${c.names.length ? c.names.map(escapeHTML).join(", ") : "None"}</td>
    <td>${formatNumber(c.used)} L</td><td>${formatNumber(c.score)}</td>
    <td>${c.feasible ? '<span class="pick pick-yes">Feasible</span>' : '<span class="pick pick-no">Rejected</span>'}</td>
    <td>${w.bestCombination && c.feasible && c.score === w.bestCombination.score && c.used === w.bestCombination.used && c.names.join("|") === w.bestCombination.names.join("|") ? '<strong class="best-score">Best</strong>' : "—"}</td>
  </tr>`).join("");
  return `<section class="workings-panel">
    <h4 class="output-subtitle">Brute Force: combination-by-combination working</h4>
    <div class="workings-stats">
      <div><span>Total combinations (2ⁿ)</span><strong>${formatNumber(w.totalCombinations)}</strong></div>
      <div><span>Feasible combinations</span><strong>${formatNumber(w.feasibleCount)}</strong></div>
      <div><span>Rejected combinations</span><strong>${formatNumber(w.totalCombinations - w.feasibleCount)}</strong></div>
    </div>
    <p class="table-caption">Each area has two choices: 0 = not selected, 1 = selected. The algorithm evaluates every combination, rejects those whose total demand exceeds ${formatNumber(currentInput.capacity)} L, and chooses the feasible combination with the highest score.</p>
    <div class="comparison-wrap"><table class="comparison-table workings-table">
      <thead><tr><th>#</th><th>Combination</th><th>Water used</th><th>Priority</th><th>Feasibility</th><th>Best?</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    ${w.totalCombinations > w.combinationRows.length ? `<p class="table-caption">Showing ${w.combinationRows.length} combinations. All ${formatNumber(w.totalCombinations)} combinations were evaluated; the display is capped to prevent an excessively long page.</p>` : ""}
    <div class="winner-note"><strong>Selected best combination:</strong> ${w.bestCombination.names.length ? w.bestCombination.names.map(escapeHTML).join(" + ") : "No areas"} · ${formatNumber(w.bestCombination.used)} L · ${formatNumber(w.bestCombination.score)} priority points.</div>
  </section>`;
}

function renderGreedyWorkings(result) {
  const rows = result.workings.decisionRows.map(r => `<tr>
    <td>${r.rank}</td><td>${escapeHTML(r.name)}</td><td>${formatNumber(r.demand)} L</td>
    <td>${formatNumber(r.priority)}</td><td>${r.ratio.toFixed(4)}</td>
    <td>${formatNumber(r.before)} L</td><td>${formatNumber(r.after)} L</td>
    <td><span class="pick ${r.decision === "Selected" ? "pick-yes" : "pick-no"}">${r.decision}</span></td>
    <td>${escapeHTML(r.reason)}</td>
  </tr>`).join("");
  return `<section class="workings-panel">
    <h4 class="output-subtitle">Greedy: ratio calculation and selection order</h4>
    <p class="table-caption">For each area, calculate priority ÷ demand. Sort from highest ratio to lowest, then consider each area once using the remaining water.</p>
    <div class="formula-strip"><strong>Ratio = Priority score ÷ Water demand</strong><span>Accept an area only when current allocated water + its demand ≤ total capacity.</span></div>
    <div class="comparison-wrap"><table class="comparison-table workings-table">
      <thead><tr><th>Order</th><th>Area</th><th>Demand</th><th>Priority</th><th>Ratio</th><th>Water before</th><th>Water after</th><th>Decision</th><th>Reason</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    <p class="table-caption">The table is already in the exact order used by Greedy. A skipped area is not reconsidered later.</p>
  </section>`;
}

function renderDPWorkings(result) {
  const t = result.dpTable;
  return `<section class="workings-panel">
    <h4 class="output-subtitle">Dynamic Programming: table construction details</h4>
    <div class="workings-stats">
      <div><span>Table dimensions</span><strong>${currentInput.areas.length + 1} × ${currentInput.capacity + 1}</strong></div>
      <div><span>DP cells calculated</span><strong>${formatNumber(t.updateCount)}</strong></div>
      <div><span>Stored table cells</span><strong>${formatNumber(t.cellCount)}</strong></div>
    </div>
    <div class="formula-strip">
      <strong>If w &lt; demand: DP[i][w] = DP[i−1][w]</strong>
      <strong>If it fits: DP[i][w] = max(DP[i−1][w], DP[i−1][w−demand] + priority)</strong>
      <span>Rows represent how many areas have been considered; columns represent available water capacity. Every cell compares excluding and including the current area.</span>
    </div>
    ${renderDPTable(result)}
    <p class="table-caption">The highlighted traceback cells show how the final selection is recovered. When the table is very wide, only selected capacity columns are displayed; all capacities are calculated internally.</p>
  </section>`;
}

function renderDivideWorkings(result) {
  const w = result.workings;
  const leftShown = w.leftAll.slice(0, 100);
  const rightShown = w.rightAll.slice(0, 100);
  const pairRows = w.pairRows.map((r, i) => `<tr>
    <td>${i + 1}</td><td>${r.leftNames.length ? r.leftNames.map(escapeHTML).join(", ") : "None"}</td>
    <td>${r.leftUsed} L</td><td>${r.leftScore}</td><td>${r.remaining} L</td>
    <td>${r.rightNames.length ? r.rightNames.map(escapeHTML).join(", ") : "None"}</td>
    <td>${r.rightUsed} L</td><td>${r.rightScore}</td><td>${r.totalUsed} L</td><td>${r.totalScore}</td>
    <td><span class="pick ${r.decision === "New best" ? "pick-yes" : "pick-no"}">${r.decision}</span></td>
  </tr>`).join("");
  return `<section class="workings-panel">
    <h4 class="output-subtitle">Divide & Conquer: Meet-in-the-Middle working</h4>
    <div class="workings-stats">
      <div><span>Left-side areas</span><strong>${w.leftNames.length}</strong></div>
      <div><span>Right-side areas</span><strong>${w.rightNames.length}</strong></div>
      <div><span>All subsets generated</span><strong>${formatNumber(w.leftAll.length + w.rightAll.length)}</strong></div>
      <div><span>Feasible left / right</span><strong>${w.leftCombosCount} / ${w.rightCombosCount}</strong></div>
    </div>
    <p class="table-caption"><strong>Split:</strong> Left = ${w.leftNames.length ? w.leftNames.map(escapeHTML).join(", ") : "None"}; Right = ${w.rightNames.length ? w.rightNames.map(escapeHTML).join(", ") : "None"}. Each half generates 2ᵏ subsets, including the empty subset.</p>
    ${renderSubsetTable("All left-half subsets", w.leftAll, 100)}
    ${renderSubsetTable("All right-half subsets", w.rightAll, 100)}
    <h5 class="workings-subtitle">Combining compatible halves</h5>
    <p class="table-caption">For each feasible left subset, remaining capacity = total capacity − left water. Binary search finds the best right subset that fits. Then the two scores and water amounts are added.</p>
    <div class="comparison-wrap"><table class="comparison-table workings-table">
      <thead><tr><th>#</th><th>Left areas</th><th>Left L</th><th>Left score</th><th>Remaining</th><th>Chosen right areas</th><th>Right L</th><th>Right score</th><th>Total L</th><th>Total score</th><th>Update</th></tr></thead>
      <tbody>${pairRows}</tbody></table></div>
    ${w.leftCombosCount > w.pairRows.length ? `<p class="table-caption">Showing first ${w.pairRows.length} left/right pair checks. The algorithm processes all ${w.leftCombosCount} feasible left subsets.</p>` : ""}
  </section>`;
}

function renderAlgorithmWorkings(key, result) {
  if (key === "brute") return renderBruteWorkings(result);
  if (key === "greedy") return renderGreedyWorkings(result);
  if (key === "dp") return renderDPWorkings(result);
  if (key === "divide") return renderDivideWorkings(result);
  return "";
}

function renderAlgorithm(key) {
  const result = algorithmResults[key];
  const info = algorithmInfo[key];
  const selectedNames = new Set(result.selected.map(area => area.name));
  const maxDemand = Math.max(...currentInput.areas.map(area => area.demand), 1);
  const allocationRows = currentInput.areas.map(area => {
    const selected = selectedNames.has(area.name);
    const barWidth = selected ? Math.max(3, area.demand / maxDemand * 100) : 0;
    return `<div class="allocation-row ${selected ? "" : "not-selected"}">
      <span class="area-name">${escapeHTML(area.name)}</span>
      <div class="bar"><div class="bar-fill" style="width:${barWidth}%"></div></div>
      <span class="allocation-value">${selected ? formatNumber(area.demand) + " L" : "Not selected"}</span>
    </div>`;
  }).join("");

  return `<article class="output-card">
    <div class="output-heading">
      <div><h3>${info.name}</h3><p>${info.description}</p></div>
      <span class="runtime">${result.runtime.toFixed(4)} ms</span>
    </div>
    <div class="metrics">
      <div class="metric"><span>PRIORITY SCORE</span><strong class="score">${formatNumber(result.score)}</strong></div>
      <div class="metric"><span>WATER ALLOCATED</span><strong>${formatNumber(result.allocated)} <small>L</small></strong></div>
      <div class="metric"><span>WATER REMAINING</span><strong>${formatNumber(result.remaining)} <small>L</small></strong></div>
      <div class="metric"><span>UNMET DEMAND</span><strong>${formatNumber(result.unmet)} <small>L</small></strong></div>
    </div>
    <h4 class="output-subtitle">Allocation breakdown</h4>
    <div class="allocation-list">${allocationRows}</div>
    ${renderAlgorithmWorkings(key, result)}
    <div class="complexities">
      <div class="complexity"><span>TIME COMPLEXITY</span><strong>${info.time}</strong></div>
      <div class="complexity"><span>SPACE COMPLEXITY</span><strong>${info.space}</strong></div>
    </div>
    <h4 class="output-subtitle">How the algorithm works</h4>
    <ol class="steps">${result.steps.map(step => `<li>${escapeHTML(step)}</li>`).join("")}</ol>
    ${key === "greedy" ? '<div class="algorithm-note">Note: Greedy may not give the maximum possible priority score for every input. This is expected because it makes local choices.</div>' : ""}
  </article>`;
}

function renderSelectionMatrix(entries) {
  const areas = currentInput.areas;
  const order = entries.map(([key]) => key);
  const selectedSets = Object.fromEntries(entries.map(([key, result]) => [key, new Set(result.selected.map(a => a.name))]));
  const head = order.map(key => `<th>${algorithmInfo[key].name.toUpperCase()}</th>`).join("");
  const rows = areas.map(area => {
    const picks = order.map(key => selectedSets[key].has(area.name));
    const differs = picks.some(p => p !== picks[0]);
    const cells = picks.map(p => `<td><span class="pick ${p ? "pick-yes" : "pick-no"}">${p ? "✓ Selected" : "✕ Not selected"}</span></td>`).join("");
    return `<tr class="${differs ? "row-differs" : ""}">
      <td><strong>${escapeHTML(area.name)}</strong>${differs ? '<span class="differs-tag">algorithms differ</span>' : ""}</td>
      <td>${formatNumber(area.demand)} L</td>
      <td>${formatNumber(area.priority)}</td>${cells}</tr>`;
  }).join("");
  const totals = (label, pick) => `<tr class="matrix-total"><td colspan="3">${label}</td>${order.map(key => `<td>${pick(entries.find(([k]) => k === key)[1])}</td>`).join("")}</tr>`;
  const allSame = areas.every(area => { const p = order.map(key => selectedSets[key].has(area.name)); return p.every(v => v === p[0]); });
  return `<h4 class="output-subtitle">Areas chosen by each algorithm</h4>
    <div class="comparison-wrap">
      <table class="comparison-table selection-table">
        <thead><tr><th>AREA</th><th>DEMAND</th><th>PRIORITY</th>${head}</tr></thead>
        <tbody>${rows}
          ${totals("Total water allocated", r => formatNumber(r.allocated) + " L")}
          ${totals("Total priority score", r => formatNumber(r.score))}
        </tbody>
      </table>
    </div>
    <div class="algorithm-note">${allSame
      ? "All four algorithms selected the same set of areas for this input."
      : "Highlighted rows show areas where the algorithms made different choices. A lower score for Greedy means its local choices missed the best combination; equal scores with different areas mean there is a tie between optimal answers."}</div>`;
}

function renderComparison() {
  const entries = Object.entries(algorithmResults);
  const bestScore = Math.max(...entries.map(([, result]) => result.score));
  const fastest = Math.min(...entries.map(([, result]) => result.runtime));
  const rows = entries.map(([key, result]) => `
    <tr>
      <td><strong>${algorithmInfo[key].name}</strong></td>
      <td class="${result.score === bestScore ? "best-score" : ""}">${formatNumber(result.score)}</td>
      <td>${formatNumber(result.allocated)} L</td>
      <td>${result.runtime.toFixed(4)} ms</td>
      <td>${algorithmInfo[key].time}</td>
    </tr>`).join("");
  const bestNames = entries.filter(([, result]) => result.score === bestScore).map(([key]) => algorithmInfo[key].name).join(", ");
  return `<article class="output-card">
    <div class="output-heading"><div><h3>Compare all four algorithms</h3><p>Compare the result quality, allocated water and measured execution time.</p></div></div>
    <div class="comparison-wrap">
      <table class="comparison-table">
        <thead><tr><th>ALGORITHM</th><th>PRIORITY SCORE</th><th>ALLOCATED WATER</th><th>RUNTIME</th><th>TIME COMPLEXITY</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    ${renderSelectionMatrix(entries)}
    <div class="winner-note"><strong>Highest priority score:</strong> ${escapeHTML(bestNames)} (${formatNumber(bestScore)} points).<br>
    <strong>Fastest measured run:</strong> ${escapeHTML(algorithmInfo[entries.find(([key, result]) => result.runtime === fastest)[0]].name)}. Runtime can vary between runs and devices.</div>
    <div class="algorithm-note">Brute Force, Dynamic Programming and Meet-in-the-Middle are exact methods. Greedy is a heuristic and may produce a lower score on some inputs. For small inputs, runtime differences are not a reliable benchmark.</div>
  </article>`;
}

function renderTab() {
  document.querySelectorAll(".tab").forEach(tab => {
    const active = tab.dataset.tab === activeTab;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.getElementById("tab-content").innerHTML =
    activeTab === "compare" ? renderComparison() : renderAlgorithm(activeTab);
}

document.getElementById("add-area").addEventListener("click", () => addAreaRow());
document.getElementById("run-algorithms").addEventListener("click", runAllAlgorithms);
document.getElementById("reset-data").addEventListener("click", resetSampleData);
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    if (!algorithmResults) return;
    activeTab = tab.dataset.tab;
    renderTab();
  });
});

resetSampleData();
