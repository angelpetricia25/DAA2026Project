
// PACKSMART - SMART BACKPACK OPTIMIZER

let items = [];
let currentCapacity = 0;
let currentAlgorithm = "brute";

// ADD ITEM
function addItem() {
    const nameInput = document.getElementById("itemName");
    const weightInput = document.getElementById("itemWeight");
    const valueInput = document.getElementById("itemValue");

    const name = nameInput.value.trim();
    const weight = Number(weightInput.value);
    const value = Number(valueInput.value);

    if (name === "") {
        showMessage("Please enter an item name.");
        return;
    }

    if (!Number.isSafeInteger(weight) || weight <= 0) {
        showMessage("Weight must be a positive whole number.");
        return;
    }

    if (!Number.isSafeInteger(value) || value <= 0) {
        showMessage("Value must be a positive whole number.");
        return;
    }

    if (items.some(item => item.name.toLowerCase() === name.toLowerCase())) {
        showMessage("This item name already exists.");
        return;
    }

    items.push({
        name: name,
        weight: weight,
        value: value
    });

    nameInput.value = "";
    weightInput.value = "";
    valueInput.value = "";

    showMessage("Item added successfully!", true);
    updateTable();
}

// SHOW MESSAGE
function showMessage(message, success = false) {
    const element = document.getElementById("message");

    element.textContent = message;
    element.style.color = success ? "#5ee5c4" : "#fca5a5";
}

// UPDATE ITEM TABLE
function updateTable() {
    const table = document.getElementById("itemsTable");

    if (items.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="4">No items added yet</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = "";

    items.forEach((item, index) => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const weightCell = document.createElement("td");
        weightCell.textContent = item.weight + " kg";

        const valueCell = document.createElement("td");
        valueCell.textContent = item.value;

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.addEventListener("click", function () {
            removeItem(index);
        });

        actionCell.appendChild(deleteButton);

        row.append(nameCell, weightCell, valueCell, actionCell);
        table.appendChild(row);
    });
}

// REMOVE ITEM
function removeItem(index) {
    items.splice(index, 1);
    updateTable();
    showMessage("Item removed.", true);

    document.getElementById("algorithmResults").innerHTML = "";
}

// BRUTE FORCE
function bruteForce(capacity) {
    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];

    let combinationsChecked = 0;
    const n = items.length;
    const totalCombinations = 2 ** n;

    for (let mask = 0; mask < totalCombinations; mask++) {
        let totalWeight = 0;
        let totalValue = 0;
        let selected = [];

        for (let i = 0; i < n; i++) {
            if ((mask & (2 ** i)) !== 0) {
                totalWeight += items[i].weight;
                totalValue += items[i].value;
                selected.push(items[i]);
            }
        }

        combinationsChecked++;

        if (
            totalWeight <= capacity &&
            totalValue > bestValue
        ) {
            bestValue = totalValue;
            bestWeight = totalWeight;
            bestItems = selected;
        }
    }

    return {
        totalWeight: bestWeight,
        totalValue: bestValue,
        selectedItems: bestItems,
        operations: combinationsChecked
    };
}

// GREEDY
function greedy(capacity) {
    const sortedItems = [...items].sort((a, b) => {
        return (b.value / b.weight) - (a.value / a.weight);
    });

    let totalWeight = 0;
    let totalValue = 0;
    let selectedItems = [];

    for (const item of sortedItems) {
        if (totalWeight + item.weight <= capacity) {
            selectedItems.push(item);
            totalWeight += item.weight;
            totalValue += item.value;
        }
    }

    return {
        totalWeight,
        totalValue,
        selectedItems,
        operations: items.length
    };
}

// DYNAMIC PROGRAMMING
function dynamicProgramming(capacity) {
    const n = items.length;

    const dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
        const item = items[i - 1];

        for (let w = 0; w <= capacity; w++) {
            if (item.weight <= w) {
                dp[i][w] = Math.max(
                    dp[i - 1][w],
                    item.value + dp[i - 1][w - item.weight]
                );
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    let w = capacity;
    let selectedItems = [];
    let totalWeight = 0;

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            const item = items[i - 1];

            selectedItems.push(item);
            totalWeight += item.weight;
            w -= item.weight;
        }
    }

    selectedItems.reverse();

    return {
        totalWeight,
        totalValue: dp[n][capacity],
        selectedItems,
        operations: n * capacity
    };
}

// BACKTRACKING
function backtracking(capacity) {
    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];
    let nodesVisited = 0;

    function search(index, weight, value, selected) {
        nodesVisited++;

        if (weight > capacity) {
            return;
        }

        if (value > bestValue) {
            bestValue = value;
            bestWeight = weight;
            bestItems = [...selected];
        }

        if (index === items.length) {
            return;
        }

        // Include current item
        selected.push(items[index]);

        search(
            index + 1,
            weight + items[index].weight,
            value + items[index].value,
            selected
        );

        selected.pop();

        // Exclude current item
        search(index + 1, weight, value, selected);
    }

    search(0, 0, 0, []);

    return {
        totalWeight: bestWeight,
        totalValue: bestValue,
        selectedItems: bestItems,
        operations: nodesVisited
    };
}

// ALGORITHM INFORMATION
const algorithmDetails = {
    brute: {
        name: "Brute Force",
        complexity: "O(2^n)",
        space: "O(n)",
        optimal: "Yes",
        explanation: "Checks every possible combination of items and chooses the valid combination with the highest value."
    },

    greedy: {
        name: "Greedy",
        complexity: "O(n log n)",
        space: "O(n)",
        optimal: "Not guaranteed",
        explanation: "Sorts items by value-to-weight ratio and selects the items with the highest ratio that fit."
    },

    dp: {
        name: "Dynamic Programming",
        complexity: "O(n × W)",
        space: "O(n × W)",
        optimal: "Yes",
        explanation: "Uses a table to store the best value for different item counts and backpack capacities."
    },

    backtracking: {
        name: "Backtracking",
        complexity: "O(2^n) worst case",
        space: "O(n)",
        optimal: "Yes",
        explanation: "Explores include and exclude choices for each item, stopping branches that exceed the capacity."
    }
};

// START OPTIMIZATION
function startOptimization() {
    const capacityInput = document.getElementById("capacity");
    const capacity = Number(capacityInput.value);

    if (!Number.isSafeInteger(capacity) || capacity <= 0) {
        showMessage("Please enter a positive whole-number capacity.");
        return;
    }

    if (capacity > 10000) {
        showMessage("Please use a capacity of 10000 or less.");
        return;
    }

    if (items.length === 0) {
        showMessage("Please add at least one item.");
        return;
    }

    if (items.length > 20) {
        showMessage("Please use 20 or fewer items for this demonstration.");
        return;
    }

    currentCapacity = capacity;
    showMessage("Optimization completed successfully!", true);

    showAlgorithm("brute");
}

// DISPLAY ALGORITHM
function showAlgorithm(type) {
    currentAlgorithm = type;

    let result;

    if (type === "brute") {
        result = bruteForce(currentCapacity);
    } else if (type === "greedy") {
        result = greedy(currentCapacity);
    } else if (type === "dp") {
        result = dynamicProgramming(currentCapacity);
    } else if (type === "backtracking") {
        result = backtracking(currentCapacity);
    } else {
        return;
    }

    displayAlgorithm(type, result);
}

// DISPLAY RESULT
function displayAlgorithm(type, result) {
    const info = algorithmDetails[type];
    const container = document.getElementById("algorithmResults");

    const selectedHTML = result.selectedItems.length > 0
        ? result.selectedItems.map(item =>
            `<li>${escapeHTML(item.name)} — ${item.weight} kg, value ${item.value}</li>`
          ).join("")
        : "<li>No items selected.</li>";

    container.innerHTML = `
        <div class="algorithm-buttons">
            <button type="button" class="${type === "brute" ? "active" : ""}"
                onclick="showAlgorithm('brute')">Brute Force</button>

            <button type="button" class="${type === "greedy" ? "active" : ""}"
                onclick="showAlgorithm('greedy')">Greedy</button>

            <button type="button" class="${type === "dp" ? "active" : ""}"
                onclick="showAlgorithm('dp')">Dynamic Programming</button>

            <button type="button" class="${type === "backtracking" ? "active" : ""}"
                onclick="showAlgorithm('backtracking')">Backtracking</button>
        </div>

        <div class="result-card">
            <h2>${info.name} Result</h2>

            <div class="result-stats">
                <div class="stat">
                    <small>Total Value</small>
                    <h3>${result.totalValue}</h3>
                </div>

                <div class="stat">
                    <small>Total Weight</small>
                    <h3>${result.totalWeight} kg</h3>
                </div>

                <div class="stat">
                    <small>Capacity</small>
                    <h3>${currentCapacity} kg</h3>
                </div>
            </div>

            <h3>Selected Items</h3>
            <ul class="selected-items">${selectedHTML}</ul>

            <div class="explanation">
                <h3>How This Algorithm Works</h3>
                <p>${info.explanation}</p>
                <p><strong>Time Complexity:</strong> ${info.complexity}</p>
                <p><strong>Space Complexity:</strong> ${info.space}</p>
                <p><strong>Guarantees Optimal Result:</strong> ${info.optimal}</p>
                <p><strong>Operations / Nodes:</strong> ${result.operations}</p>
            </div>

            <button type="button" class="compare-btn"
                onclick="compareAllAlgorithms()">
                Compare All Four Algorithms
            </button>
        </div>
    `;
}

// PREVENT ITEM NAMES FROM BEING TREATED AS HTML
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// COMPARE ALL FOUR ALGORITHMS
function compareAllAlgorithms() {
    const results = [
        {
            name: "Brute Force",
            result: bruteForce(currentCapacity),
            complexity: "O(2^n)",
            optimal: "Yes"
        },
        {
            name: "Greedy",
            result: greedy(currentCapacity),
            complexity: "O(n log n)",
            optimal: "Not guaranteed"
        },
        {
            name: "Dynamic Programming",
            result: dynamicProgramming(currentCapacity),
            complexity: "O(n × W)",
            optimal: "Yes"
        },
        {
            name: "Backtracking",
            result: backtracking(currentCapacity),
            complexity: "O(2^n) worst case",
            optimal: "Yes"
        }
    ];

    const rows = results.map(algorithm => {
        const names = algorithm.result.selectedItems.length
            ? algorithm.result.selectedItems.map(item => escapeHTML(item.name)).join(", ")
            : "None";

        return `
            <tr>
                <td>${algorithm.name}</td>
                <td>${algorithm.result.totalWeight} kg</td>
                <td>${algorithm.result.totalValue}</td>
                <td>${algorithm.complexity}</td>
                <td>${algorithm.optimal}</td>
                <td>${names}</td>
            </tr>
        `;
    }).join("");

    const bestValue = Math.max(
        ...results.map(algorithm => algorithm.result.totalValue)
    );

    document.getElementById("algorithmResults").innerHTML = `
        <div class="result-card">
            <h2>Algorithm Comparison</h2>

            <p>Backpack Capacity: <strong>${currentCapacity} kg</strong></p>
            <p>Number of Items: <strong>${items.length}</strong></p>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Algorithm</th>
                            <th>Weight</th>
                            <th>Value</th>
                            <th>Time Complexity</th>
                            <th>Optimal</th>
                            <th>Selected Items</th>
                        </tr>
                    </thead>

                    <tbody>${rows}</tbody>
                </table>
            </div>

            <div class="explanation">
                <h3>Comparison Summary</h3>
                <p>Highest value obtained: <strong>${bestValue}</strong></p>
                <p>Brute Force, Dynamic Programming and Backtracking
                guarantee an optimal result.</p>
                <p>Greedy is efficient, but it does not guarantee
                the optimal solution for every 0/1 Knapsack input.</p>
            </div>

            <button type="button" class="compare-btn"
                onclick="showAlgorithm('brute')">
                Back to Algorithm Results
            </button>
        </div>
    `;
}
