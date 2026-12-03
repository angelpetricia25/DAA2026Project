
let items = [];

function addItem() {
    const name = document.getElementById("itemName").value.trim();
    const weight = Number(document.getElementById("weight").value);
    const value = Number(document.getElementById("value").value);

    if (!name || document.getElementById("weight").value === "" ||
        document.getElementById("value").value === "" ||
        !Number.isFinite(weight) || !Number.isFinite(value) ||
        weight <= 0 || value < 0) {
        alert("Enter a valid name, positive weight and non-negative value.");
        return;
    }

    items.push({ name, weight, value });

    document.getElementById("itemName").value = "";
    document.getElementById("weight").value = "";
    document.getElementById("value").value = "";

    displayItems();
}

function displayItems() {
    const list = document.getElementById("itemList");

    list.innerHTML = "<h3>Added Items</h3>";

    items.forEach((item, index) => {
        list.innerHTML += `
            <div class="item">
                ${index + 1}. ${item.name} |
                Weight: ${item.weight} kg |
                Value: ${item.value}
            </div>
        `;
    });
}

function clearItems() {
    items = [];
    displayItems();
    document.getElementById("result").innerHTML =
        "<p>Items cleared. Add new items to continue.</p>";
}

function validate() {
    const capacityText = document.getElementById("capacity").value;
    const capacity = Number(capacityText);

    if (capacityText.trim() === "" ||
        !Number.isFinite(capacity) || capacity <= 0) {
        alert("Please enter a valid positive bag capacity.");
        return null;
    }

    if (items.length === 0) {
        alert("Please add at least one item.");
        return null;
    }

    return capacity;
}

// 1. BRUTE FORCE
function bruteForce(capacity) {
    let bestValue = 0;
    let bestItems = [];
    const n = items.length;

    for (let mask = 0; mask < (1 << n); mask++) {
        let weight = 0;
        let value = 0;
        let selected = [];

        for (let i = 0; i < n; i++) {
            if (mask & (1 << i)) {
                weight += items[i].weight;
                value += items[i].value;
                selected.push(items[i].name);
            }
        }

        if (weight <= capacity && value > bestValue) {
            bestValue = value;
            bestItems = selected;
        }
    }

    return {
        value: bestValue,
        selected: bestItems
    };
}

// 2. GREEDY
function greedy(capacity) {
    let sorted = items
        .map(item => ({
            ...item,
            ratio: item.value / item.weight
        }))
        .sort((a, b) => b.ratio - a.ratio);

    let totalWeight = 0;
    let totalValue = 0;
    let selected = [];

    for (let item of sorted) {
        if (totalWeight + item.weight <= capacity) {
            totalWeight += item.weight;
            totalValue += item.value;
            selected.push(item.name);
        }
    }

    return {
        value: totalValue,
        selected: selected
    };
}

// 3. DYNAMIC PROGRAMMING
function dynamicProgramming(capacity) {
    if (!Number.isInteger(capacity) || capacity > 10000) {
        throw new Error("For Dynamic Programming, use a whole-number capacity up to 10000.");
    }

    const n = items.length;
    const dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= capacity; w++) {
            if (items[i - 1].weight <= w) {
                dp[i][w] = Math.max(
                    dp[i - 1][w],
                    items[i - 1].value +
                    dp[i - 1][w - Math.ceil(items[i - 1].weight)]
                );
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    let selected = [];
    let w = capacity;

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selected.push(items[i - 1].name);
            w -= Math.ceil(items[i - 1].weight);
        }
    }

    return {
        value: dp[n][capacity],
        selected: selected
    };
}

// 4. BACKTRACKING
function backtracking(capacity) {
    let bestValue = 0;
    let bestItems = [];

    function search(index, weight, value, selected) {
        if (weight > capacity) return;

        if (value > bestValue) {
            bestValue = value;
            bestItems = [...selected];
        }

        if (index === items.length) return;

        search(index + 1, weight, value, selected);

        selected.push(items[index].name);

        search(
            index + 1,
            weight + items[index].weight,
            value + items[index].value,
            selected
        );

        selected.pop();
    }

    search(0, 0, 0, []);

    return {
        value: bestValue,
        selected: bestItems
    };
}

// DISPLAY RESULTS

function solve(algorithm) {
    const capacity = validate();

    if (capacity === null) return;

    const resultBox = document.getElementById("result");

    if (!Number.isInteger(capacity) ||
        items.some(item => !Number.isInteger(item.weight))) {
        alert("Please use whole numbers for capacity and item weights.");
        return;
    }

    try {
        let result;
        let explanation = "";
        let steps = [];
        let time = "";
        let space = "";

        if (algorithm === "brute") {
            result = bruteForce(capacity);

            explanation = "Brute Force checks all possible combinations.";

            steps = [
                "Start with an empty selection.",
                "Generate every possible combination of items.",
                "Calculate the total weight and value.",
                "Reject combinations exceeding bag capacity.",
                "Choose the valid combination with maximum value."
            ];

            time = "O(2^n)";
            space = "O(n)";
        }

        else if (algorithm === "greedy") {
            result = greedy(capacity);

            explanation = "Greedy selects items according to their value-to-weight ratio.";

            steps = [
                "Calculate the value-to-weight ratio of every item.",
                "Sort items in descending order of ratio.",
                "Select the next item if it fits in the bag.",
                "Continue until no more items fit.",
                "Display the total value."
            ];

            time = "O(n log n)";
            space = "O(n)";
        }

        else if (algorithm === "dp") {
            result = dynamicProgramming(capacity);

            explanation = "Dynamic Programming stores solutions to smaller subproblems.";

            steps = [
                "Create a DP table for items and capacities.",
                "Consider each item one by one.",
                "Compare including and excluding the item.",
                "Store the maximum possible value.",
                "Trace the table to identify selected items."
            ];

            time = "O(n × W)";
            space = "O(n × W)";
        }

        else if (algorithm === "backtracking") {
            result = backtracking(capacity);

            explanation = "Backtracking explores possible selections and stops invalid branches.";

            steps = [
                "Start with no selected items.",
                "Explore the choice of excluding the current item.",
                "Explore the choice of including the current item.",
                "Stop a branch if its weight exceeds capacity.",
                "Keep the best valid selection found."
            ];

            time = "O(2^n)";
            space = "O(n)";
        }

        const totalWeight = result.selected.reduce(
            (sum, name) => sum + items.find(item => item.name === name).weight,
            0
        );

        resultBox.innerHTML = `
            <h3>${algorithm.toUpperCase()} Algorithm</h3>

            <p><b>Explanation:</b> ${explanation}</p>

            <h3>Step-by-Step Working</h3>

            <ol>
                ${steps.map(step => `<li>${step}</li>`).join("")}
            </ol>

            <h3>Selected Items</h3>

            <ul>
                ${result.selected.length
                    ? result.selected.map(name => `<li>${name}</li>`).join("")
                    : "<li>No items selected</li>"}
            </ul>

            <p><b>Total Weight:</b> ${totalWeight} kg</p>
            <p><b>Bag Capacity:</b> ${capacity} kg</p>
            <p><b>Maximum Value:</b> ${result.value}</p>

            <h3>Complexity Analysis</h3>
            <p><b>Time Complexity:</b> ${time}</p>
            <p><b>Space Complexity:</b> ${space}</p>
        `;

    } catch (error) {
        resultBox.innerHTML = `<p>${error.message}</p>`;
    }
}

function compareAll() {
    const capacity = validate();

    if (capacity === null) return;

    if (!Number.isInteger(capacity) ||
        items.some(item => !Number.isInteger(item.weight))) {
        alert("Please use whole-number capacity and item weights.");
        return;
    }

    try {
        const results = [
            {
                name: "Brute Force",
                result: bruteForce(capacity),
                time: "O(n × 2^n)",
                space: "O(n)"
            },
            {
                name: "Greedy",
                result: greedy(capacity),
                time: "O(n log n)",
                space: "O(n)"
            },
            {
                name: "Dynamic Programming",
                result: dynamicProgramming(capacity),
                time: "O(n × W)",
                space: "O(n × W)"
            },
            {
                name: "Backtracking",
                result: backtracking(capacity),
                time: "O(2^n)",
                space: "O(n)"
            }
        ];

        let html = `
            <table class="comparison-table">
                <tr>
                    <th>Algorithm</th>
                    <th>Maximum Value</th>
                    <th>Time Complexity</th>
                    <th>Space Complexity</th>
                </tr>
        `;

        results.forEach(item => {
            html += `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.result.value}</td>
                    <td>${item.time}</td>
                    <td>${item.space}</td>
                </tr>
            `;
        });

        html += "</table>";

        document.getElementById("comparison").innerHTML = html;

    } catch (error) {
        document.getElementById("comparison").innerHTML =
            `<p>${error.message}</p>`;
    }
}
