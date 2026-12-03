const itemsEl = document.getElementById('items');
const output = document.getElementById('output');
const errorEl = document.getElementById('error');
const capacityEl = document.getElementById('capacity');
let results = {};
let nextItemId = 6;

const details = {
  brute: {
    name: 'Brute force',
    number: '01',
    complexity: 'O(n × 2ⁿ)',
    steps: [
      'List every possible subset of the items.',
      'Add up the weight and value for each subset.',
      'Discard any subset that exceeds capacity.',
      'Keep the valid subset with the greatest value.'
    ],
    explanation: 'Checks every combination, so it always finds the best answer but gets slow quickly.'
  },
  greedy: {
    name: 'Greedy',
    number: '02',
    complexity: 'O(n log n)',
    steps: [
      'Calculate each item’s value per kilogram.',
      'Sort items from the highest ratio to the lowest.',
      'Take each item that still fits in the remaining space.',
      'Stop when every item has been considered.'
    ],
    explanation: 'Makes the locally best choice at each step. It is fast, but can miss the overall best combination.'
  },
  dp: {
    name: 'Dynamic programming',
    number: '03',
    complexity: 'O(n × W) time · O(n × W) space',
    steps: [
      'Build a table with one row per item and one column per capacity.',
      'For each cell, compare skipping the item with taking it.',
      'Store the larger value from those two choices.',
      'Trace the completed table to find the chosen items.'
    ],
    explanation: 'Reuses answers to smaller capacity problems to guarantee the best result.'
  },
  backtrack: {
    name: 'Backtracking',
    number: '04',
    complexity: 'O(2ⁿ) worst case',
    steps: [
      'Start with an empty backpack and consider the first item.',
      'Explore one branch that includes the item.',
      'Explore another branch that leaves it out.',
      'Stop exploring a branch as soon as its weight is over capacity.'
    ],
    explanation: 'Searches choices like brute force, but abandons overweight branches early.'
  }
};

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function addFieldLabel(row, input, text) {
  const label = makeElement('label', 'visually-hidden', text);
  label.htmlFor = input.id;
  row.append(label, input);
}

function addItem() {
  errorEl.textContent = '';
  if (itemsEl.children.length >= 20) {
    errorEl.textContent = 'You can add up to 20 items.';
    return;
  }

  const id = nextItemId++;
  const number = String(itemsEl.children.length + 1).padStart(2, '0');
  const row = makeElement('div', 'item-row');
  row.append(makeElement('span', 'item-index', number));

  const name = document.createElement('input');
  name.id = `item-name-${id}`;
  name.className = 'item-name';
  name.placeholder = 'Item name';
  name.maxLength = 40;
  name.setAttribute('aria-label', `Item ${number} name`);
  row.append(name);

  const weight = document.createElement('input');
  weight.id = `item-weight-${id}`;
  weight.className = 'item-weight';
  weight.type = 'number';
  weight.placeholder = 'kg';
  weight.min = '1';
  weight.max = '1000';
  weight.step = '1';
  weight.inputMode = 'numeric';
  weight.setAttribute('aria-label', `Item ${number} weight in kilograms`);
  row.append(weight);

  row.append(makeElement('span', 'field-divider', '/'));

  const value = document.createElement('input');
  value.id = `item-value-${id}`;
  value.className = 'item-value';
  value.type = 'number';
  value.placeholder = 'Value';
  value.min = '1';
  value.max = '100000';
  value.step = '1';
  value.inputMode = 'numeric';
  value.setAttribute('aria-label', `Item ${number} value`);
  row.append(value);

  const remove = makeElement('button', 'remove-button', '×');
  remove.type = 'button';
  remove.setAttribute('aria-label', `Remove item ${number}`);
  row.append(remove);
  itemsEl.append(row);
  name.focus();
}

function readData() {
  const capacity = Number(capacityEl.value);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000) {
    throw new Error('Capacity must be a whole number from 1 to 1000 kg.');
  }
  if (itemsEl.children.length < 1 || itemsEl.children.length > 20) {
    throw new Error('Enter between 1 and 20 items.');
  }

  const items = Array.from(itemsEl.children, (row, index) => {
    const name = row.querySelector('.item-name').value.trim();
    const weight = Number(row.querySelector('.item-weight').value);
    const value = Number(row.querySelector('.item-value').value);
    if (!name || !Number.isInteger(weight) || weight < 1 || weight > 1000 ||
        !Number.isInteger(value) || value < 1 || value > 100000) {
      throw new Error(`Item ${index + 1}: enter a name, a whole-number weight (1–1000), and a whole-number value (1–100000).`);
    }
    return { name, weight, value };
  });

  return { capacity, items };
}

function summarize(selected) {
  return {
    selected,
    weight: selected.reduce((total, item) => total + item.weight, 0),
    value: selected.reduce((total, item) => total + item.value, 0)
  };
}

function bruteForce(items, capacity) {
  let best = summarize([]);
  const subsetCount = 1 << items.length;
  for (let mask = 0; mask < subsetCount; mask++) {
    const selected = [];
    let weight = 0;
    let value = 0;
    for (let i = 0; i < items.length; i++) {
      if (mask & (1 << i)) {
        selected.push(items[i]);
        weight += items[i].weight;
        value += items[i].value;
      }
    }
    if (weight <= capacity && value > best.value) {
      best = { selected, weight, value };
    }
  }
  return best;
}

function greedy(items, capacity) {
  const sorted = [...items].sort((a, b) => b.value / b.weight - a.value / a.weight);
  const selected = [];
  let weight = 0;
  for (const item of sorted) {
    if (weight + item.weight <= capacity) {
      selected.push(item);
      weight += item.weight;
    }
  }
  return summarize(selected);
}

function dynamicProgramming(items, capacity) {
  const table = Array.from({ length: items.length + 1 }, () => Array(capacity + 1).fill(0));
  for (let i = 1; i <= items.length; i++) {
    const item = items[i - 1];
    for (let limit = 0; limit <= capacity; limit++) {
      table[i][limit] = table[i - 1][limit];
      if (item.weight <= limit) {
        table[i][limit] = Math.max(table[i][limit], item.value + table[i - 1][limit - item.weight]);
      }
    }
  }

  const selected = [];
  let remaining = capacity;
  for (let i = items.length; i > 0; i--) {
    if (table[i][remaining] !== table[i - 1][remaining]) {
      selected.push(items[i - 1]);
      remaining -= items[i - 1].weight;
    }
  }
  return summarize(selected.reverse());
}

function backtracking(items, capacity) {
  let best = summarize([]);
  function explore(index, weight, value, selected) {
    if (weight > capacity) return;
    if (value > best.value) best = { selected, weight, value };
    if (index === items.length) return;

    const item = items[index];
    explore(index + 1, weight + item.weight, value + item.value, [...selected, item]);
    explore(index + 1, weight, value, selected);
  }
  explore(0, 0, 0, []);
  return best;
}

function makeResultView(key, result) {
  const info = details[key];
  const section = document.createDocumentFragment();
  const title = makeElement('h4', 'algorithm-title');
  title.append(makeElement('span', 'algorithm-number', info.number), document.createTextNode(info.name));
  section.append(title);

  const complexity = makeElement('p', 'complexity-line');
  complexity.append(document.createTextNode('Time complexity: '), makeElement('code', '', info.complexity));
  section.append(complexity, makeElement('p', 'steps-heading', 'HOW IT WORKS'));

  const steps = makeElement('ol', 'steps-list');
  for (const step of info.steps) steps.append(makeElement('li', '', step));
  section.append(steps);

  const card = makeElement('div', 'result-card');
  const resultTop = makeElement('div', 'result-top');
  const resultSummary = document.createElement('div');
  resultSummary.append(makeElement('p', 'result-label', 'BEST VALUE FOUND'));
  const resultValue = makeElement('p', 'result-value');
  resultValue.append(document.createTextNode(String(result.value) + ' '), makeElement('small', '', 'points'));
  resultSummary.append(resultValue);
  resultTop.append(resultSummary, makeElement('span', 'result-chip', info.explanation));

  const itemNames = result.selected.length
    ? result.selected.map(item => item.name).join(', ')
    : 'No items selected';
  const selected = makeElement('p', 'selected-items');
  selected.append(makeElement('strong', '', 'Selected: '), document.createTextNode(itemNames));
  const meta = makeElement('div', 'result-meta');
  const weight = makeElement('span');
  weight.append(document.createTextNode('WEIGHT '), makeElement('strong', '', `${result.weight} kg`));
  const elapsed = makeElement('span');
  elapsed.append(document.createTextNode('RUNTIME '), makeElement('strong', '', `${result.elapsed} ms`));
  meta.append(weight, elapsed);
  card.append(resultTop, selected, meta);
  section.append(card);
  return section;
}

function showResult(key) {
  document.querySelectorAll('.tab-button').forEach(button => {
    const active = button.dataset.tab === key;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  output.setAttribute('aria-labelledby', `tab-${key}`);
  output.replaceChildren();

  if (!results[key]) {
    const empty = makeElement('div', 'empty-state');
    empty.append(
      makeElement('span', 'empty-icon', '↳'),
      makeElement('h4', '', 'Ready when you are.'),
      makeElement('p', '', 'Set your backpack and items, then compare all four approaches.')
    );
    output.append(empty);
    return;
  }
  output.append(makeResultView(key, results[key]));
}

function solve() {
  errorEl.textContent = '';
  try {
    const { capacity, items } = readData();
    const methods = { brute: bruteForce, greedy, dp: dynamicProgramming, backtrack: backtracking };
    const nextResults = {};
    for (const [key, method] of Object.entries(methods)) {
      const start = performance.now();
      const result = method(items, capacity);
      result.elapsed = (performance.now() - start).toFixed(3);
      nextResults[key] = result;
    }
    results = nextResults;
    const activeTab = document.querySelector('.tab-button.active');
    showResult(activeTab ? activeTab.dataset.tab : 'brute');
  } catch (error) {
    results = {};
    showResult(document.querySelector('.tab-button.active').dataset.tab);
    errorEl.textContent = error.message;
  }
}

itemsEl.addEventListener('click', event => {
  const button = event.target.closest('.remove-button');
  if (!button) return;
  errorEl.textContent = '';
  if (itemsEl.children.length === 1) {
    errorEl.textContent = 'Keep at least one item in the list.';
    return;
  }
  button.closest('.item-row').remove();
  Array.from(itemsEl.children).forEach((row, index) => {
    const number = String(index + 1).padStart(2, '0');
    row.querySelector('.item-index').textContent = number;
    row.querySelector('.remove-button').setAttribute('aria-label', `Remove item ${number}`);
  });
});

document.getElementById('add').addEventListener('click', addItem);
document.getElementById('solve').addEventListener('click', solve);
document.querySelectorAll('.tab-button').forEach(button => {
  button.addEventListener('click', () => showResult(button.dataset.tab));
  button.addEventListener('keydown', event => {
    const tabs = Array.from(document.querySelectorAll('.tab-button'));
    const index = tabs.indexOf(button);
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[nextIndex].focus();
    showResult(tabs[nextIndex].dataset.tab);
  });
});
