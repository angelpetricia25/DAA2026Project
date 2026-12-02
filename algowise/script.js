
// ==========================================
// ALGOWISE - KNAPSACK ALGORITHM EXPLORER
// ==========================================

const capacityInput = document.getElementById("capacity");
const itemsContainer = document.getElementById("itemsContainer");
const addItemBtn = document.getElementById("addItem");
const solveBtn = document.getElementById("solveBtn");
const errorMessage = document.getElementById("errorMessage");

let items = [
    { name: "Laptop", weight: 3, value: 60 },
    { name: "Camera", weight: 2, value: 40 },
    { name: "Books", weight: 4, value: 50 },
    { name: "Headphones", weight: 1, value: 30 },
    { name: "Shoes", weight: 2, value: 35 }
];

let results = {};
let currentAlgorithm = "brute";

// ==========================================
// DISPLAY INPUT ITEMS
// ==========================================

function renderItems() {
    itemsContainer.innerHTML = "";

    items.forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "item-row";

        const name = document.createElement("input");
        name.placeholder = "Item name";
        name.value = item.name;
        name.setAttribute("aria-label", "Item name");

        const weight = document.createElement("input");
        weight.type = "number";
        weight.min = "0.01";
        weight.step = "any";
        weight.placeholder = "Weight";
        weight.value = item.weight;
        weight.setAttribute("aria-label", "Item weight");

        const value = document.createElement("input");
        value.type = "number";
        value.min = "0";
        value.step = "any";
        value.placeholder = "Value";
        value.value = item.value;
        value.setAttribute("aria-label", "Item value");

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "✕";
        remove.type = "button";
        remove.setAttribute("aria-label", "Remove item");

        name.addEventListener("input", () => {
            items[index].name = name.value;
        });

        weight.addEventListener("input", () => {
            items[index].weight = weight.value;
        });

        value.addEventListener("input", () => {
            items[index].value = value.value;
        });

        remove.addEventListener("click", () => {
            items.splice(index, 1);
            renderItems();
        });

        row.append(name, weight, value, remove);
        itemsContainer.appendChild(row);
    });
}

// ==========================================
// ADD NEW ITEM
// ==========================================

addItemBtn.addEventListener("click", () => {
    items.push({
        name: "",
        weight: "",
        value: ""
    });

    renderItems();
});

// ==========================================
// INPUT VALIDATION
// ==========================================

function validateInput() {
    const capacity = Number(capacityInput.value);

    if (
        capacityInput.value.trim() === "" ||
        !Number.isFinite(capacity) ||
        capacity <= 0
    ) {
        return "Please enter a valid positive bag capacity.";
    }

    if (items.length === 0) {
        return "Please add at least one item.";
    }

    for (let i = 0; i < items.length; i++) {
        const item = items[i];

        if (!item.name.trim()) {
            return `Please enter a name for item ${i + 1}.`;
        }

        if (
            item.weight === "" ||
            !Number.isFinite(Number(item.weight)) ||
            Number(item.weight) <= 0
        ) {
            return `Please enter a valid positive weight for ${item.name}.`;
        }

        if (
            item.value === "" ||
            !Number.isFinite(Number(item.value)) ||
            Number(item.value) < 0
        ) {
            return `Please enter a valid non-negative value for ${item.name}.`;
        }
    }

    return "";
}

// ==========================================
// BRUTE FORCE ALGORITHM
// ==========================================

function bruteForce(items, capacity) {
    let bestValue = 0;
    let bestItems = [];

    const n = items.length;

    function search(index, currentWeight, currentValue, selected) {

        // All items have been considered
        if (index === n) {

            if (
                currentWeight <= capacity &&
                currentValue > bestValue
            ) {
                bestValue = currentValue;
                bestItems = [...selected];
            }

            return;
        }

        // Choice 1: Exclude current item
        search(
            index + 1,
            currentWeight,
            currentValue,
            selected
        );

        // Choice 2: Include current item if it fits
        if (
            currentWeight + items[index].weight <= capacity
        ) {
            search(
                index + 1,
                currentWeight + items[index].weight,
                currentValue + items[index].value,
                [...selected, index]
            );
        }
    }

    search(0, 0, 0, []);

    return {
        value: bestValue,
        selected: bestItems
    };
}

// ==========================================
// GREEDY ALGORITHM
// ==========================================

function greedyAlgorithm(items, capacity) {

    // Calculate value per unit weight
    const sorted = items.map((item, index) => ({
        ...item,
        index,
        ratio: item.value / item.weight
    }));

    // Sort by highest value-to-weight ratio
    sorted.sort((a, b) => b.ratio - a.ratio);

    let remainingCapacity = capacity;
    let totalValue = 0;
    let selected = [];

    for (const item of sorted) {

        if (item.weight <= remainingCapacity) {

            selected.push(item.index);

            remainingCapacity -= item.weight;
            totalValue += item.value;
        }
    }

    return {
        value: totalValue,
        selected: selected
    };
}

// ==========================================
// DYNAMIC PROGRAMMING ALGORITHM
// ==========================================

function dynamicProgramming(items, capacity) {

    // Scale decimal weights into integer units
    const precision = Math.min(
        1000,
        Math.max(
            1,
            ...items.map(item => {
                const decimals = String(item.weight).split(".")[1] || "";
                return Math.pow(10, Math.min(decimals.length, 3));
            }),
            ...String(capacity).split(".").length > 1
                ? [Math.pow(10, Math.min(String(capacity).split(".")[1].length, 3))]
                : [1]
        )
    );

    const C = Math.floor(capacity * precision + 1e-9);

    const weights = items.map(item =>
        Math.round(item.weight * precision)
    );

    const n = items.length;

    // DP table
    const dp = Array.from(
        { length: n + 1 },
        () => Array(C + 1).fill(0)
    );

    // Fill the DP table
    for (let i = 1; i <= n; i++) {

        for (let w = 0; w <= C; w++) {

            if (weights[i - 1] <= w) {

                dp[i][w] = Math.max(
                    dp[i - 1][w],
                    items[i - 1].value +
                    dp[i - 1][w - weights[i - 1]]
                );

            } else {

                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    // Backtrack to find selected items
    let w = C;
    let selected = [];

    for (let i = n; i > 0; i--) {

        if (dp[i][w] !== dp[i - 1][w]) {

            selected.push(i - 1);
            w -= weights[i - 1];
        }
    }

    selected.reverse();

    return {
        value: dp[n][C],
        selected: selected
    };
}

// ==========================================
// BACKTRACKING ALGORITHM
// ==========================================

function backtracking(items, capacity) {

    let bestValue = 0;
    let bestItems = [];

    const n = items.length;

    function explore(index, weight, value, selected) {

        // Stop if capacity is exceeded
        if (weight > capacity) {
            return;
        }

        // Update best solution
        if (value > bestValue) {
            bestValue = value;
            bestItems = [...selected];
        }

        // Stop after considering every item
        if (index === n) {
            return;
        }

        // Explore including current item
        explore(
            index + 1,
            weight + items[index].weight,
            value + items[index].value,
            [...selected, index]
        );

        // Explore excluding current item
        explore(
            index + 1,
            weight,
            value,
            selected
        );
    }

    explore(0, 0, 0, []);

    return {
        value: bestValue,
        selected: bestItems
    };
}

// ==========================================
// ALGORITHM INFORMATION
// ==========================================

const algorithmInfo = {

    brute: {
        title: "Brute Force",
        badge: "Exhaustive Search",
        time: "O(2ⁿ)",
        space: "O(n)",
        description:
            "Brute Force checks every possible combination of items and selects the combination with the highest value without exceeding the capacity.",
        steps: [
            "Start with an empty bag and zero value.",
            "For every item, consider two choices: include it or exclude it.",
            "Continue exploring all possible combinations.",
            "Reject combinations that exceed the capacity.",
            "Compare valid combinations and select the one with the maximum value."
        ]
    },

    greedy: {
        title: "Greedy Algorithm",
        badge: "Local Optimization",
        time: "O(n log n)",
        space: "O(n)",
        description:
            "Greedy sorts items according to their value-to-weight ratio and selects the highest-ratio items that fit. It is not guaranteed to find the optimal 0/1 Knapsack solution.",
        steps: [
            "Calculate the value-to-weight ratio of each item.",
            "Sort all items in descending order of their ratios.",
            "Select the item with the highest ratio if it fits.",
            "Reduce the remaining capacity.",
            "Continue until no more items can be added."
        ]
    },

    dp: {
        title: "Dynamic Programming",
        badge: "Optimal Solution",
        time: "O(n × C)",
        space: "O(n × C)",
        description:
            "Dynamic Programming divides the problem into smaller subproblems and stores their answers in a table to avoid repeating calculations. C represents the scaled integer capacity.",
        steps: [
            "Create a table to store the best value for each item and capacity.",
            "Start with zero items and zero capacity.",
            "For each item, compare including it and excluding it.",
            "Store the maximum of these two choices.",
            "Trace back through the table to identify the selected items."
        ]
    },

    backtracking: {
        title: "Backtracking",
        badge: "Recursive Search",
        time: "O(2ⁿ)",
        space: "O(n)",
        description:
            "Backtracking recursively explores item selections. It stops exploring a branch as soon as its weight exceeds the allowed capacity.",
        steps: [
            "Start with an empty selection.",
            "Consider including the current item.",
            "If the capacity is exceeded, stop exploring that branch.",
            "Consider excluding the current item.",
            "Compare valid selections and save the maximum value."
        ]
    }
};

// ==========================================
// RUN ALL FOUR ALGORITHMS
// ==========================================

function runAllAlgorithms() {

    const error = validateInput();

    if (error) {
        errorMessage.textContent = error;
        return;
    }

    errorMessage.textContent = "";

    const capacity = Number(capacityInput.value);

    const cleanItems = items.map(item => ({
        name: item.name.trim(),
        weight: Number(item.weight),
        value: Number(item.value)
    }));

    // Prevent an excessively large DP table
    const scale = Math.min(
        1000,
        Math.max(
            1,
            ...cleanItems.map(item => {
                const decimals = String(item.weight).split(".")[1] || "";
                return Math.pow(10, Math.min(decimals.length, 3));
            }),
            ...(String(capacity).includes(".")
                ? [Math.pow(10, Math.min(String(capacity).split(".")[1].length, 3))]
                : [1])
        )
    );

    const dpCapacity = Math.floor(capacity * scale + 1e-9);

    if (
        dpCapacity > 50000 ||
        dpCapacity * cleanItems.length > 2000000
    ) {
        errorMessage.textContent =
            "Capacity is too large for the Dynamic Programming table. Please use smaller values.";
        return;
    }

    const algorithms = {
        brute: bruteForce,
        greedy: greedyAlgorithm,
        dp: dynamicProgramming,
        backtracking: backtracking
    };

    for (const key in algorithms) {

        const start = performance.now();

        const answer = algorithms[key](
            cleanItems,
            capacity
        );

        const end = performance.now();

        results[key] = {
            ...answer,
            timeTaken: (end - start).toFixed(4),
            totalWeight: answer.selected.reduce(
                (sum, index) => sum + cleanItems[index].weight,
                0
            )
        };
    }

    window.currentItems = cleanItems;

    // Show the comparison table
    displayComparison();

    // Display the first algorithm
    displayAlgorithm("brute");

    document.getElementById("resultsSection")
        .scrollIntoView({ behavior: "smooth" });
}

// ==========================================
// DISPLAY SELECTED ALGORITHM
// ==========================================

function displayAlgorithm(key) {

    currentAlgorithm = key;

    const info = algorithmInfo[key];
    const result = results[key];

    document.getElementById("algorithmTitle").textContent =
        info.title;

    document.getElementById("algorithmBadge").textContent =
        info.badge;

    document.getElementById("algorithmDescription").textContent =
        info.description;

    document.getElementById("timeComplexity").textContent =
        info.time;

    document.getElementById("spaceComplexity").textContent =
        info.space;

    document.getElementById("executionTime").textContent =
        result.timeTaken + " ms";

    document.getElementById("totalValue").textContent =
        result.value;

    document.getElementById("totalWeight").textContent =
        "Total weight: " + result.totalWeight + " kg";

    const selectedNames = result.selected.map(
        index => window.currentItems[index].name
    );

    document.getElementById("selectedItems").textContent =
        selectedNames.length
            ? "Selected items: " + selectedNames.join(", ")
            : "No items selected.";

    const stepsList = document.getElementById("stepsList");

    stepsList.innerHTML = "";

    info.steps.forEach(step => {
        const li = document.createElement("li");
        li.textContent = step;
        stepsList.appendChild(li);
    });

    document.querySelectorAll(".tab").forEach(tab => {

        tab.classList.toggle(
            "active",
            tab.dataset.algorithm === key
        );

    });
}

// ==========================================
// DISPLAY COMPARISON TABLE
// ==========================================

function displayComparison() {

    const body = document.getElementById("comparisonBody");

    body.innerHTML = "";

    for (const key in algorithmInfo) {

        const info = algorithmInfo[key];
        const result = results[key];

        const row = document.createElement("tr");

        const values = [
            info.title,
            result.value,
            info.time,
            info.space
        ];

        values.forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;

            row.appendChild(cell);

        });

        body.appendChild(row);
    }
}

// ==========================================
// ALGORITHM TAB BUTTONS
// ==========================================

document.querySelectorAll(".tab").forEach(tab => {

    tab.addEventListener("click", () => {

        if (!results[tab.dataset.algorithm]) {
            return;
        }

        displayAlgorithm(tab.dataset.algorithm);

    });

});

// ==========================================
// SOLVE BUTTON
// ==========================================

solveBtn.addEventListener("click", runAllAlgorithms);

// ==========================================
// INITIALIZE WEBSITE
// ==========================================

capacityInput.value = 10;

renderItems();
