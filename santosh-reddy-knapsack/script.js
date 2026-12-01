
// ==========================================
// 0/1 KNAPSACK ALGORITHM EXPLORER
// ==========================================

let items = [];
let capacity = 0;
let algorithmResults = {};
let selectedAlgorithm = "brute";

// ==========================================
// ALGORITHM INFORMATION
// ==========================================

const algorithmDetails = {
    brute: {
        title: "Brute Force Algorithm",
        time: "O(n × 2^n)",
        space: "O(n)",
        explanation: `
            <ol>
                <li>Generate all possible combinations of items.</li>
                <li>Calculate the total weight and value.</li>
                <li>Ignore combinations exceeding capacity.</li>
                <li>Select the combination with maximum value.</li>
            </ol>
        `
    },

    greedy: {
        title: "Greedy Algorithm",
        time: "O(n log n)",
        space: "O(n)",
        explanation: `
            <ol>
                <li>Calculate the value-to-weight ratio.</li>
                <li>Sort items by their ratio.</li>
                <li>Select the highest-ratio item if it fits.</li>
                <li>Continue until no more items fit.</li>
            </ol>
            <p><b>Note:</b> Greedy does not always give the optimal
            solution for 0/1 Knapsack.</p>
        `
    },

    dp: {
        title: "Dynamic Programming",
        time: "O(n × W)",
        space: "O(n × W)",
        explanation: `
            <ol>
                <li>Create a DP table.</li>
                <li>Process items one by one.</li>
                <li>Compare including and excluding each item.</li>
                <li>Store the maximum achievable value.</li>
                <li>Trace the table to find selected items.</li>
            </ol>
        `
    },

    backtracking: {
        title: "Backtracking Algorithm",
        time: "O(2^n)",
        space: "O(n)",
        explanation: `
            <ol>
                <li>Start with an empty bag.</li>
                <li>Explore including the current item.</li>
                <li>Explore excluding the current item.</li>
                <li>Stop a branch if capacity is exceeded.</li>
                <li>Keep the best valid solution.</li>
            </ol>
        `
    }
};

// ==========================================
// BRUTE FORCE ALGORITHM
// ==========================================

function bruteForce() {
    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];

    let totalCombinations = 2 ** items.length;

    for (let mask = 0; mask < totalCombinations; mask++) {
        let totalWeight = 0;
        let totalValue = 0;
        let selected = [];

        for (let i = 0; i < items.length; i++) {
            if ((mask & (1 << i)) !== 0) {
                totalWeight += items[i].weight;
                totalValue += items[i].value;
                selected.push(items[i]);
            }
        }

        if (totalWeight <= capacity && totalValue > bestValue) {
            bestValue = totalValue;
            bestWeight = totalWeight;
            bestItems = selected;
        }
    }

    return {
        value: bestValue,
        weight: bestWeight,
        selected: bestItems
    };
}

// ==========================================
// GREEDY ALGORITHM
// ==========================================

function greedyAlgorithm() {
    let sortedItems = items.map(item => ({
        ...item,
        ratio: item.value / item.weight
    }));

    sortedItems.sort((a, b) => b.ratio - a.ratio);

    let totalWeight = 0;
    let totalValue = 0;
    let selected = [];

    for (let item of sortedItems) {
        if (totalWeight + item.weight <= capacity) {
            totalWeight += item.weight;
            totalValue += item.value;
            selected.push(item);
        }
    }

    return {
        value: totalValue,
        weight: totalWeight,
        selected: selected
    };
}

// ==========================================
// DYNAMIC PROGRAMMING ALGORITHM
// ==========================================

function dynamicProgramming() {
    let n = items.length;

    let dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
        let weight = items[i - 1].weight;
        let value = items[i - 1].value;

        for (let w = 0; w <= capacity; w++) {
            dp[i][w] = dp[i - 1][w];

            if (weight <= w) {
                dp[i][w] = Math.max(
                    dp[i][w],
                    value + dp[i - 1][w - weight]
                );
            }
        }
    }

    let selected = [];
    let totalWeight = 0;
    let w = capacity;

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selected.push(items[i - 1]);
            totalWeight += items[i - 1].weight;
            w -= items[i - 1].weight;
        }
    }

    selected.reverse();

    return {
        value: dp[n][capacity],
        weight: totalWeight,
        selected: selected
    };
}

// ==========================================
// BACKTRACKING ALGORITHM
// ==========================================

function backtracking() {
    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];
    let selected = [];

    function search(index, currentWeight, currentValue) {
        if (currentWeight > capacity) {
            return;
        }

        if (currentValue > bestValue) {
            bestValue = currentValue;
            bestWeight = currentWeight;
            bestItems = [...selected];
        }

        if (index === items.length) {
            return;
        }

        // Include current item
        selected.push(items[index]);

        search(
            index + 1,
            currentWeight + items[index].weight,
            currentValue + items[index].value
        );

        selected.pop();

        // Exclude current item
        search(index + 1, currentWeight, currentValue);
    }

    search(0, 0, 0);

    return {
        value: bestValue,
        weight: bestWeight,
        selected: bestItems
    };
}

// ==========================================
// HTML ESCAPING
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ==========================================
// DISPLAY ITEMS TABLE
// ==========================================

function displayItems() {
    const table = document.getElementById("itemsTable");

    if (!table) return;

    const rows = items.map((item, index) => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>${item.weight}</td>
            <td>${item.value}</td>
            <td>
                <button type="button"
                    class="remove-item-btn"
                    data-index="${index}">
                    Remove
                </button>
            </td>
        </tr>
    `).join("");

    table.innerHTML = `
        <thead>
            <tr>
                <th>Item Name</th>
                <th>Weight</th>
                <th>Value</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody>
            ${rows || `
                <tr>
                    <td colspan="4">No items added yet.</td>
                </tr>
            `}
        </tbody>
    `;
}

// ==========================================
// ADD ITEM
// ==========================================

function addItem() {
    const nameInput = document.getElementById("itemName");
    const weightInput = document.getElementById("itemWeight");
    const valueInput = document.getElementById("itemValue");
    const message = document.getElementById("validationResult");

    if (!nameInput || !weightInput || !valueInput) return;

    const name = nameInput.value.trim();
    const weight = Number(weightInput.value);
    const value = Number(valueInput.value);

    if (!name || weightInput.value.trim() === "" ||
        valueInput.value.trim() === "") {
        message.textContent = "Please enter all item details.";
        return;
    }

    if (!Number.isSafeInteger(weight) || weight <= 0) {
        message.textContent = "Weight must be a positive whole number.";
        return;
    }

    if (!Number.isSafeInteger(value) || value < 0) {
        message.textContent = "Value must be a non-negative whole number.";
        return;
    }

    if (items.length >= 20) {
        message.textContent = "Maximum 20 items are allowed.";
        return;
    }

    items.push({ name, weight, value });

    nameInput.value = "";
    weightInput.value = "";
    valueInput.value = "";

    message.textContent = "Item added successfully!";

    displayItems();
    resetResults();
}

// ==========================================
// REMOVE ITEM
// ==========================================

function removeItem(index) {
    items.splice(index, 1);
    displayItems();
    resetResults();
}

// ==========================================
// VALIDATE INPUTS
// ==========================================

function validateInputs() {
    const capacityInput = document.getElementById("capacity");
    const message = document.getElementById("validationResult");

    if (!capacityInput || !message) return false;

    const input = capacityInput.value.trim();

    if (input === "") {
        message.textContent = "Please enter bag capacity.";
        return false;
    }

    const newCapacity = Number(input);

    if (!Number.isSafeInteger(newCapacity) ||
        newCapacity <= 0 || newCapacity > 10000) {
        message.textContent =
            "Capacity must be a whole number between 1 and 10000.";
        return false;
    }

    if (items.length === 0) {
        message.textContent = "Please add at least one item.";
        return false;
    }

    capacity = newCapacity;

    message.textContent = "Input validation successful!";
    return true;
}

// ==========================================
// DISPLAY ALGORITHM RESULT
// ==========================================

function displayResult(type) {
    const answer = algorithmResults[type];
    const details = algorithmDetails[type];

    const output = document.getElementById("algorithmResult");

    if (!output || !answer || !details) return;

    const selectedHTML = answer.selected.length > 0
        ? answer.selected.map(item => `
            <li>
                ${escapeHTML(item.name)}
                — Weight: ${item.weight},
                Value: ${item.value}
            </li>
        `).join("")
        : "<li>No items selected.</li>";

    output.innerHTML = `
        <h3>${details.title}</h3>

        <h4>How it works</h4>
        ${details.explanation}

        <p><b>Time Complexity:</b> ${details.time}</p>
        <p><b>Space Complexity:</b> ${details.space}</p>

        <hr>

        <h3>Result</h3>

        <p><b>Maximum Total Value:</b> ${answer.value}</p>
        <p><b>Total Weight:</b> ${answer.weight}</p>
        <p><b>Bag Capacity:</b> ${capacity}</p>

        <h4>Selected Items</h4>
        <ul>${selectedHTML}</ul>
    `;
}

// ==========================================
// DISPLAY COMPARISON TABLE
// ==========================================

function displayComparison() {
    const table = document.getElementById("comparisonTable");

    if (!table) return;

    const types = ["brute", "greedy", "dp", "backtracking"];

    table.innerHTML = `
        <thead>
            <tr>
                <th>Algorithm</th>
                <th>Maximum Value</th>
                <th>Total Weight</th>
                <th>Time Complexity</th>
            </tr>
        </thead>
        <tbody>
            ${types.map(type => `
                <tr>
                    <td>${algorithmDetails[type].title}</td>
                    <td>${algorithmResults[type].value}</td>
                    <td>${algorithmResults[type].weight}</td>
                    <td>${algorithmDetails[type].time}</td>
                </tr>
            `).join("")}
        </tbody>
    `;
}

// ==========================================
// RUN ALL FOUR ALGORITHMS
// ==========================================

function runAllAlgorithms() {
    const message = document.getElementById("runMessage");

    if (!validateInputs()) {
        return;
    }

    algorithmResults.brute = bruteForce();
    algorithmResults.greedy = greedyAlgorithm();
    algorithmResults.dp = dynamicProgramming();
    algorithmResults.backtracking = backtracking();

    selectedAlgorithm = "brute";

    displayResult(selectedAlgorithm);
    displayComparison();

    const resultsSection = document.getElementById("resultsSection");

    if (resultsSection) {
        resultsSection.hidden = false;
    }

    if (message) {
        message.textContent = "All four algorithms executed successfully!";
    }

    updateActiveTab();
}

// ==========================================
// SWITCH BETWEEN ALGORITHMS
// ==========================================

function showAlgorithm(type) {
    if (!algorithmDetails[type]) return;

    selectedAlgorithm = type;

    if (algorithmResults[type]) {
        displayResult(type);
    }

    updateActiveTab();
}

// ==========================================
// UPDATE ACTIVE TAB
// ==========================================

function updateActiveTab() {
    document.querySelectorAll("[data-algorithm]").forEach(tab => {
        const active = tab.dataset.algorithm === selectedAlgorithm;

        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
    });
}

// ==========================================
// RESET RESULTS
// ==========================================

function resetResults() {
    algorithmResults = {};

    const resultsSection = document.getElementById("resultsSection");
    const output = document.getElementById("algorithmResult");
    const comparison = document.getElementById("comparisonTable");
    const runMessage = document.getElementById("runMessage");

    if (resultsSection) resultsSection.hidden = true;
    if (output) output.innerHTML = "";
    if (comparison) comparison.innerHTML = "";
    if (runMessage) runMessage.textContent = "";
}

// ==========================================
// CLEAR ALL INPUTS
// ==========================================

function clearAll() {
    items = [];
    capacity = 0;
    algorithmResults = {};

    const ids = [
        "capacity",
        "itemName",
        "itemWeight",
        "itemValue"
    ];

    ids.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = "";
    });

    const validation = document.getElementById("validationResult");

    if (validation) validation.textContent = "";

    displayItems();
    resetResults();

    const message = document.getElementById("runMessage");

    if (message) {
        message.textContent = "All inputs cleared.";
    }
}

// ==========================================
// CONNECT BUTTONS AND EVENTS
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const addButton = document.getElementById("addItemBtn");
    const validateButton = document.getElementById("validateBtn");
    const clearButton = document.getElementById("clearBtn");
    const runButton = document.getElementById("runAllBtn");
    const table = document.getElementById("itemsTable");

    if (addButton) {
        addButton.addEventListener("click", addItem);
    }

    if (validateButton) {
        validateButton.addEventListener("click", validateInputs);
    }

    if (clearButton) {
        clearButton.addEventListener("click", clearAll);
    }

    if (runButton) {
        runButton.addEventListener("click", runAllAlgorithms);
    }

    if (table) {
        table.addEventListener("click", function (event) {
            const button = event.target.closest(".remove-item-btn");

            if (button) {
                removeItem(Number(button.dataset.index));
            }
        });
    }

    document.querySelectorAll("[data-algorithm]").forEach(tab => {
        tab.addEventListener("click", function () {
            showAlgorithm(this.dataset.algorithm);
        });
    });

    displayItems();
});

