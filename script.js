"use strict";

const MAX_TASKS = 16;
const SAMPLE_TASKS = [
  { name: "Submit report", deadline: 2, priority: 8 },
  { name: "Team meeting", deadline: 1, priority: 5 },
  { name: "Review proposal", deadline: 2, priority: 9 },
  { name: "Update website", deadline: 3, priority: 6 },
  { name: "Prepare slides", deadline: 1, priority: 7 },
  { name: "Reply to clients", deadline: 4, priority: 4 }
];

const details = {
  brute: {
    name: "Brute Force",
    complexity: "O(2ⁿ × n log n) time · O(n) space",
    steps: [
      "Enumerate every possible subset of tasks.",
      "Sort each subset by earliest deadline and check that its kth task can finish by day k.",
      "Add priorities for feasible subsets and keep the highest total.",
      "Schedule the selected tasks by earliest deadline first."
    ]
  },
  greedy: {
    name: "Greedy",
    complexity: "O(n log n + n²) time · O(n) space",
    steps: [
      "Sort tasks by decreasing priority (earlier deadline breaks ties).",
      "For each task, scan backwards from its deadline to find the latest free day.",
      "Accept it if a free day exists; otherwise skip it.",
      "The choice is fast and locally attractive; it does not backtrack."
    ]
  },
  dp: {
    name: "Dynamic Programming",
    complexity: "O(n × 2ⁿ) time · O(2ⁿ) space",
    steps: [
      "Represent each selected-task subset as a bitmask.",
      "Begin with the empty subset reachable at day zero.",
      "From a reachable subset, append any unused task whose deadline is at least the next day.",
      "Choose the reachable subset with the greatest sum of priorities and trace its path to recover the schedule."
    ]
  },
  backtracking: {
    name: "Backtracking",
    complexity: "O(2ⁿ × n log n) worst case · O(n) space",
    steps: [
      "Recursively branch on including or skipping each task.",
      "After including a task, check whether the selected set can still meet all deadlines.",
      "Prune infeasible selections because adding more tasks cannot make them feasible.",
      "Also stop exploring when the current score plus every remaining priority cannot beat the best score."
    ]
  }
};

let tasks = [];
const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const formMessage = document.getElementById("form-message");
const runMessage = document.getElementById("run-message");
const results = document.getElementById("results");

function showMessage(element, message, kind) {
  element.textContent = message;
  element.className = `notice${kind ? ` ${kind}` : ""}`;
}

function taskHorizon(taskList) {
  return Math.min(taskList.length, Math.max(0, ...taskList.map(task => task.deadline)));
}

function isFeasible(selected) {
  const ordered = [...selected].sort((a, b) => a.deadline - b.deadline);
  return ordered.every((task, index) => index + 1 <= task.deadline);
}

function makeDeadlineSchedule(selected) {
  const ordered = [...selected].sort((a, b) => a.deadline - b.deadline || a.name.localeCompare(b.name));
  return ordered.map((task, index) => ({ ...task, day: index + 1 }));
}

function scoreOf(selected) {
  return selected.reduce((total, task) => total + task.priority, 0);
}

function bruteForce(input) {
  const n = input.length;
  const limit = 1 << n;
  let bestMask = 0;
  let bestScore = 0;
  let checked = 0;
  for (let mask = 1; mask < limit; mask++) {
    checked++;
    const selected = [];
    let score = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        selected.push(input[i]);
        score += input[i].priority;
      }
    }
    if (score > bestScore && isFeasible(selected)) {
      bestMask = mask;
      bestScore = score;
    }
  }
  return { schedule: makeDeadlineSchedule(input.filter((_, i) => bestMask & (1 << i))), operations: checked };
}

function greedy(input) {
  const sorted = [...input].sort((a, b) => b.priority - a.priority || a.deadline - b.deadline || a.name.localeCompare(b.name));
  const horizon = taskHorizon(input);
  const slots = Array(horizon).fill(null);
  let operations = 0;
  for (const task of sorted) {
    const lastDay = Math.min(task.deadline, horizon);
    for (let day = lastDay - 1; day >= 0; day--) {
      operations++;
      if (slots[day] === null) {
        slots[day] = task;
        break;
      }
    }
  }
  return { schedule: slots.flatMap((task, index) => task ? [{ ...task, day: index + 1 }] : []), operations };
}

function dynamicProgramming(input) {
  const n = input.length;
  const stateCount = 1 << n;
  const reachable = new Uint8Array(stateCount);
  const previousTask = new Int8Array(stateCount);
  previousTask.fill(-1);
  reachable[0] = 1;
  let operations = 0;
  let bestMask = 0;
  let bestScore = 0;

  for (let mask = 0; mask < stateCount; mask++) {
    if (!reachable[mask]) continue;
    const day = popcount(mask);
    if (day < n) {
      for (let i = 0; i < n; i++) {
        operations++;
        if ((mask & (1 << i)) || input[i].deadline < day + 1) continue;
        const nextMask = mask | (1 << i);
        if (!reachable[nextMask]) {
          reachable[nextMask] = 1;
          previousTask[nextMask] = i;
        }
      }
    }
    if (reachable[mask]) {
      const score = scoreOf(input.filter((_, i) => mask & (1 << i)));
      if (score > bestScore) {
        bestScore = score;
        bestMask = mask;
      }
    }
  }

  const chosen = [];
  for (let mask = bestMask; mask !== 0;) {
    const index = previousTask[mask];
    if (index < 0) throw new Error("Could not reconstruct the dynamic-programming schedule.");
    chosen.push(input[index]);
    mask ^= 1 << index;
  }
  chosen.reverse();
  return { schedule: chosen.map((task, index) => ({ ...task, day: index + 1 })), operations };
}

function popcount(value) {
  let bits = 0;
  for (let n = value; n; n &= n - 1) bits++;
  return bits;
}

function backtracking(input) {
  const ordered = [...input].sort((a, b) => b.priority - a.priority || a.deadline - b.deadline);
  const remaining = Array(ordered.length + 1).fill(0);
  for (let i = ordered.length - 1; i >= 0; i--) {
    remaining[i] = remaining[i + 1] + ordered[i].priority;
  }
  let best = [];
  let bestScore = 0;
  let operations = 0;
  const selected = [];

  function search(index, score) {
    operations++;
    if (score + remaining[index] <= bestScore) return;
    if (index === ordered.length) {
      best = [...selected];
      bestScore = score;
      return;
    }
    const task = ordered[index];
    selected.push(task);
    if (isFeasible(selected)) search(index + 1, score + task.priority);
    selected.pop();
    search(index + 1, score);
  }

  search(0, 0);
  return { schedule: makeDeadlineSchedule(best), operations };
}

const algorithms = { brute: bruteForce, greedy, dp: dynamicProgramming, backtracking };

function renderTasks() {
  document.getElementById("task-count").textContent = String(tasks.length);
  taskList.replaceChildren();
  if (tasks.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty-row";
    cell.textContent = "No tasks yet. Add one above or load the sample tasks.";
    row.appendChild(cell);
    taskList.appendChild(row);
    return;
  }

  for (const [index, task] of tasks.entries()) {
    const row = document.createElement("tr");
    const name = document.createElement("td");
    name.className = "task-name";
    name.textContent = task.name;
    const deadline = document.createElement("td");
    deadline.textContent = `Day ${task.deadline}`;
    const priority = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "priority-chip";
    chip.textContent = String(task.priority);
    priority.appendChild(chip);
    const action = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${task.name}`);
    remove.addEventListener("click", () => {
      tasks.splice(index, 1);
      renderTasks();
      clearResults();
      showMessage(formMessage, "Task removed.", "success");
    });
    action.appendChild(remove);
    row.append(name, deadline, priority, action);
    taskList.appendChild(row);
  }
}

function clearResults() {
  results.replaceChildren();
  showMessage(runMessage, "", "");
}

function addTask(task) {
  if (tasks.length >= MAX_TASKS) {
    showMessage(formMessage, `The limit is ${MAX_TASKS} tasks so all four algorithms stay responsive.`, "error");
    return false;
  }
  if (tasks.some(item => item.name.toLocaleLowerCase() === task.name.toLocaleLowerCase())) {
    showMessage(formMessage, "Task names must be unique.", "error");
    return false;
  }
  tasks.push(task);
  renderTasks();
  clearResults();
  showMessage(formMessage, "Task added.", "success");
  return true;
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("task-name").value.trim();
  const deadlineInput = document.getElementById("task-deadline").value;
  const priorityInput = document.getElementById("task-priority").value;
  const deadline = Number(deadlineInput);
  const priority = Number(priorityInput);
  if (!name || name.length > 50) {
    showMessage(formMessage, "Enter a task name between 1 and 50 characters.", "error");
    return;
  }
  if (!Number.isSafeInteger(deadline) || deadline < 1 || deadline > 1000000) {
    showMessage(formMessage, "Deadline must be a whole number from 1 to 1,000,000.", "error");
    return;
  }
  if (!Number.isInteger(priority) || priority < 1 || priority > 10) {
    showMessage(formMessage, "Priority must be a whole number from 1 to 10.", "error");
    return;
  }
  if (addTask({ name, deadline, priority })) taskForm.reset();
});

document.getElementById("clear-button").addEventListener("click", () => {
  tasks = [];
  renderTasks();
  clearResults();
  showMessage(formMessage, "All tasks cleared.", "success");
});

document.getElementById("sample-button").addEventListener("click", () => {
  tasks = SAMPLE_TASKS.map(task => ({ ...task }));
  renderTasks();
  clearResults();
  showMessage(formMessage, "Sample tasks loaded.", "success");
});

function appendText(parent, tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function renderAlgorithmCard(key, result, executionTime) {
  const info = details[key];
  const card = document.createElement("article");
  card.className = "algorithm-card";
  const head = document.createElement("div");
  head.className = "algorithm-head";
  const heading = document.createElement("div");
  appendText(heading, "h3", "", info.name);
  appendText(heading, "p", "", info.complexity);
  head.appendChild(heading);
  appendText(head, "span", "score", `Score ${scoreOf(result.schedule)}`);
  card.appendChild(head);

  const slots = document.createElement("div");
  slots.className = "schedule";
  const horizon = taskHorizon(tasks);
  for (let day = 1; day <= horizon; day++) {
    const slot = document.createElement("div");
    slot.className = "day-slot";
    appendText(slot, "span", "day-label", `Day ${day}`);
    const task = result.schedule.find(item => item.day === day);
    appendText(slot, "span", task ? "day-task" : "day-empty", task ? task.name : "Free");
    slots.appendChild(slot);
  }
  if (horizon === 0) appendText(slots, "p", "day-empty", "No schedulable days.");
  card.appendChild(slots);

  const meta = document.createElement("div");
  meta.className = "algorithm-meta";
  appendText(meta, "span", "meta-chip", `${result.schedule.length} task${result.schedule.length === 1 ? "" : "s"} scheduled`);
  appendText(meta, "span", "meta-chip", `${executionTime.toFixed(3)} ms measured`);
  appendText(meta, "span", "meta-chip", `${result.operations.toLocaleString()} algorithm steps counted`);
  card.appendChild(meta);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "method-toggle";
  toggle.textContent = "Show calculation steps";
  toggle.setAttribute("aria-expanded", "false");
  const steps = document.createElement("ol");
  steps.className = "method-steps";
  steps.hidden = true;
  for (const step of info.steps) appendText(steps, "li", "", step);
  toggle.addEventListener("click", () => {
    steps.hidden = !steps.hidden;
    toggle.setAttribute("aria-expanded", String(!steps.hidden));
    toggle.textContent = steps.hidden ? "Show calculation steps" : "Hide calculation steps";
  });
  card.append(toggle, steps);
  return card;
}

function runComparison() {
  clearResults();
  if (tasks.length === 0) {
    showMessage(runMessage, "Add at least one task before running the algorithms.", "error");
    return;
  }

  const computed = {};
  for (const [key, algorithm] of Object.entries(algorithms)) {
    const start = performance.now();
    const result = algorithm(tasks);
    const executionTime = performance.now() - start;
    computed[key] = { ...result, executionTime };
  }

  const scores = Object.values(computed).map(result => scoreOf(result.schedule));
  const optimalScore = Math.max(...scores);
  const summary = document.createElement("p");
  summary.className = "result-summary";
  summary.textContent = `Best score: ${optimalScore}. ${scores.every(score => score === optimalScore) ? "All four approaches found a schedule with this score." : "The approaches produced different scores; inspect the decision steps to compare their choices."}`;
  results.appendChild(summary);
  const grid = document.createElement("div");
  grid.className = "algorithm-grid";
  for (const key of Object.keys(algorithms)) {
    grid.appendChild(renderAlgorithmCard(key, computed[key], computed[key].executionTime));
  }
  results.appendChild(grid);
  showMessage(runMessage, "Comparison complete. Expand a card to review its calculations.", "success");
}

document.getElementById("compare-button").addEventListener("click", runComparison);
renderTasks();
