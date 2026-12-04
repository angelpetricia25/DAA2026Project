
/* =========================================
   1. GET HTML ELEMENTS
========================================= */

const form = document.getElementById("packing-form");
const capacityInput = document.getElementById("capacity");
const itemsContainer = document.getElementById("items-container");
const addItemButton = document.getElementById("add-item");
const resetButton = document.getElementById("reset-button");
const errorMessage = document.getElementById("error-message");
const resultOutput = document.getElementById("result-output");
const algorithmDescription = document.getElementById("algorithm-description");
const timeComplexity = document.getElementById("time-complexity");
const spaceComplexity = document.getElementById("space-complexity");
const comparisonBody = document.getElementById("comparison-body");
let performanceChart = null;

/* =========================================
   2. STORE DATA AND RESULTS
========================================= */

window.packingData = null;
window.algorithmResults = {};


/* =========================================
   3. ADD REMOVE BUTTON TO ITEM ROW
========================================= */

function attachRemoveButton(itemRow) {
    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.className = "remove-item";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", function () {
        itemRow.remove();
        updateRemoveButtons();
    });

    itemRow.appendChild(removeButton);
}


/* =========================================
   4. ADD NEW ITEM
========================================= */

function addItem() {
    const itemRow = document.createElement("div");
    itemRow.className = "item-row";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "item-name";
    nameInput.placeholder = "Item name";
    nameInput.required = true;

    const weightInput = document.createElement("input");
    weightInput.type = "number";
    weightInput.className = "item-weight";
    weightInput.placeholder = "Weight (kg)";
    weightInput.min = "0.01";
    weightInput.step = "any";
    weightInput.required = true;

    const valueInput = document.createElement("input");
    valueInput.type = "number";
    valueInput.className = "item-value";
    valueInput.placeholder = "Value";
    valueInput.min = "0.01";
    valueInput.step = "any";
    valueInput.required = true;

    itemRow.appendChild(nameInput);
    itemRow.appendChild(weightInput);
    itemRow.appendChild(valueInput);

    attachRemoveButton(itemRow);
    itemsContainer.appendChild(itemRow);

    updateRemoveButtons();
}


/* =========================================
   5. UPDATE REMOVE BUTTONS
========================================= */

function updateRemoveButtons() {
    const rows = itemsContainer.querySelectorAll(".item-row");
    const buttons = itemsContainer.querySelectorAll(".remove-item");

    buttons.forEach(function (button) {
        button.disabled = rows.length === 1;
    });
}


/* =========================================
   6. GET USER INPUT
========================================= */

function getInputData() {
    const capacity = Number(capacityInput.value);
    const rows = itemsContainer.querySelectorAll(".item-row");
    const items = [];

    rows.forEach(function (row) {
        const name = row.querySelector(".item-name").value.trim();
        const weight = Number(row.querySelector(".item-weight").value);
        const value = Number(row.querySelector(".item-value").value);

        items.push({
            name: name,
            weight: weight,
            value: value
        });
    });

    return {
        capacity: capacity,
        items: items
    };
}


/* =========================================
   7. VALIDATE INPUT
========================================= */

function validateInput(data) {
    if (
        capacityInput.value.trim() === "" ||
        !Number.isFinite(data.capacity) ||
        data.capacity <= 0
    ) {
        return "Please enter a valid bag capacity greater than zero.";
    }

    if (!Number.isInteger(data.capacity)) {
        return "Please enter whole-number capacity for this project.";
    }

    if (data.items.length === 0) {
        return "Please add at least one item.";
    }

    const rows = itemsContainer.querySelectorAll(".item-row");

    for (let i = 0; i < data.items.length; i++) {
        const item = data.items[i];

        const weightValue =
            rows[i].querySelector(".item-weight").value.trim();

        const valueValue =
            rows[i].querySelector(".item-value").value.trim();

        if (item.name === "") {
            return "Please enter a name for Item " + (i + 1);
        }

        if (
            weightValue === "" ||
            !Number.isFinite(item.weight) ||
            item.weight <= 0
        ) {
            return "Please enter a valid positive weight for " + item.name;
        }

        if (!Number.isInteger(item.weight)) {
            return "Please enter whole-number weight for " + item.name;
        }

        if (
            valueValue === "" ||
            !Number.isFinite(item.value) ||
            item.value <= 0
        ) {
            return "Please enter a valid positive value for " + item.name;
        }
    }

    return "";
}


/* =========================================
   8. BRUTE FORCE ALGORITHM
========================================= */

function bruteForceKnapsack(data) {
    const items = data.items;
    const capacity = data.capacity;

    let maxValue = 0;
    let bestWeight = 0;
    let bestItems = [];
    let combinationsChecked = 0;

    const startTime = performance.now();

    function explore(index, currentWeight, currentValue, selectedItems) {
        if (index === items.length) {
            combinationsChecked++;

            if (
                currentWeight <= capacity &&
                currentValue > maxValue
            ) {
                maxValue = currentValue;
                bestWeight = currentWeight;
                bestItems = [...selectedItems];
            }

            return;
        }

        // Option 1: Exclude current item
        explore(
            index + 1,
            currentWeight,
            currentValue,
            selectedItems
        );

        // Option 2: Include current item
        selectedItems.push(items[index]);

        explore(
            index + 1,
            currentWeight + items[index].weight,
            currentValue + items[index].value,
            selectedItems
        );

        selectedItems.pop();
    }

    explore(0, 0, 0, []);

    const endTime = performance.now();

    return {
        selectedItems: bestItems,
        totalWeight: bestWeight,
        totalValue: maxValue,
        combinationsChecked: combinationsChecked,
        executionTime: endTime - startTime
    };
}


/* =========================================
   9. GREEDY ALGORITHM
========================================= */

function greedyKnapsack(data) {
    const capacity = data.capacity;

    const sortedItems = [...data.items].sort(function (a, b) {
        const ratioA = a.value / a.weight;
        const ratioB = b.value / b.weight;

        return ratioB - ratioA;
    });

    let totalWeight = 0;
    let totalValue = 0;
    const selectedItems = [];

    const startTime = performance.now();

    sortedItems.forEach(function (item) {
        if (totalWeight + item.weight <= capacity) {
            selectedItems.push(item);
            totalWeight += item.weight;
            totalValue += item.value;
        }
    });

    const endTime = performance.now();

    return {
        selectedItems: selectedItems,
        totalWeight: totalWeight,
        totalValue: totalValue,
        executionTime: endTime - startTime
    };
}


/* =========================================
   10. DYNAMIC PROGRAMMING ALGORITHM
========================================= */

function dynamicKnapsack(data) {
    const items = data.items;
    const capacity = data.capacity;
    const n = items.length;

    const startTime = performance.now();

    // Create DP table
    const dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    // Fill the table
    for (let i = 1; i <= n; i++) {
        const item = items[i - 1];

        for (let w = 0; w <= capacity; w++) {

            // Option 1: Exclude the item
            dp[i][w] = dp[i - 1][w];

            // Option 2: Include the item
            if (item.weight <= w) {
                const includeValue =
                    item.value + dp[i - 1][w - item.weight];

                dp[i][w] = Math.max(
                    dp[i][w],
                    includeValue
                );
            }
        }
    }

    // Get maximum value
    const totalValue = dp[n][capacity];

    // Find selected items
    const selectedItems = [];
    let remainingCapacity = capacity;

    for (let i = n; i > 0; i--) {
        if (
            dp[i][remainingCapacity] !==
            dp[i - 1][remainingCapacity]
        ) {
            const item = items[i - 1];

            selectedItems.push(item);
            remainingCapacity -= item.weight;
        }
    }

    selectedItems.reverse();

    const totalWeight = selectedItems.reduce(
        function (sum, item) {
            return sum + item.weight;
        },
        0
    );

    const endTime = performance.now();

    return {
        selectedItems: selectedItems,
        totalWeight: totalWeight,
        totalValue: totalValue,
        executionTime: endTime - startTime
    };
}

function backtrackingKnapsack(data) {
    const items = data.items;
    const capacity = data.capacity;

    const startTime = performance.now();

    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];

    function solve(index, currentWeight, currentValue, selectedItems) {

        // Stop if capacity is exceeded
        if (currentWeight > capacity) {
            return;
        }

        // Check whether all items have been considered
        if (index === items.length) {

            if (currentValue > bestValue) {
                bestValue = currentValue;
                bestWeight = currentWeight;
                bestItems = [...selectedItems];
            }

            return;
        }

        const item = items[index];

        // Choice 1: Include the current item
        selectedItems.push(item);

        solve(
            index + 1,
            currentWeight + item.weight,
            currentValue + item.value,
            selectedItems
        );

        // Backtrack: remove the current item
        selectedItems.pop();

        // Choice 2: Exclude the current item
        solve(
            index + 1,
            currentWeight,
            currentValue,
            selectedItems
        );
    }

    solve(0, 0, 0, []);

    const endTime = performance.now();

    return {
        selectedItems: bestItems,
        totalWeight: bestWeight,
        totalValue: bestValue,
        executionTime: endTime - startTime
    };
}


/* =========================================
   11. DISPLAY RESULT
========================================= */

function displayResult(result, algorithmName) {
    resultOutput.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = algorithmName + " Result";
    resultOutput.appendChild(heading);

    const weight = document.createElement("p");
    weight.textContent = "Total Weight: " + result.totalWeight + " kg";
    resultOutput.appendChild(weight);

    const value = document.createElement("p");
    value.textContent = "Total Value: " + result.totalValue;
    resultOutput.appendChild(value);

    if (result.combinationsChecked !== undefined) {
        const count = document.createElement("p");

        count.textContent =
            "Combinations Checked: " + result.combinationsChecked;

        resultOutput.appendChild(count);
    }

    const execution = document.createElement("p");

    execution.textContent =
        "Execution Time: " + result.executionTime.toFixed(4) + " ms";

    resultOutput.appendChild(execution);

    const itemHeading = document.createElement("h3");
    itemHeading.textContent = "Selected Items";
    resultOutput.appendChild(itemHeading);

    if (result.selectedItems.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No items selected.";
        resultOutput.appendChild(message);
    } else {
        const list = document.createElement("ul");

        result.selectedItems.forEach(function (item) {
            const listItem = document.createElement("li");

            listItem.textContent =
                item.name + " - " +
                item.weight + " kg, Value: " + item.value;

            list.appendChild(listItem);
        });

        resultOutput.appendChild(list);
    }
}


/* =========================================
   12. DISPLAY ALGORITHM EXPLANATION
========================================= */

function displayExplanation(algorithm) {
    algorithmDescription.innerHTML = "";

    const explanation = document.createElement("p");
    const steps = document.createElement("ol");

    let descriptions = [];

    if (algorithm === "brute-force") {

        explanation.textContent =
            "Brute Force checks every possible combination of items " +
            "to find the combination with maximum value.";

        descriptions = [
            "Start with the first item.",
            "Consider excluding the current item.",
            "Consider including the current item.",
            "Calculate the total weight and value.",
            "Reject combinations exceeding the capacity.",
            "Select the valid combination with the highest value."
        ];

        timeComplexity.textContent = "O(2^n) - Exponential time.";

        spaceComplexity.textContent =
            "O(n) - Recursion stack and selected item storage.";
    }
    if (algorithm === "backtracking") {
        explanation.textContent =
            "Backtracking explores different combinations of items " +
            "by including or excluding each item. It stops exploring " +
            "a path when the capacity is exceeded.";

        descriptions = [
            "Start with the first item.",
            "Try including the current item.",
            "Check whether the total weight exceeds capacity.",
            "If capacity is exceeded, stop exploring that path.",
            "Backtrack by removing the current item.",
            "Try excluding the current item.",
            "Choose the valid combination with the highest value."
        ];

        timeComplexity.textContent =
            "O(2^n) - Exponential time in the worst case.";

        spaceComplexity.textContent =
            "O(n) - Recursion stack and selected item storage.";
    }

    if (algorithm === "greedy") {
        explanation.textContent =
            "Greedy calculates each item's value-to-weight ratio, " +
            "sorts items from highest to lowest ratio, and selects " +
            "each whole item if it fits.";

        descriptions = [
            "Calculate value divided by weight for every item.",
            "Sort items by highest ratio first.",
            "Check the first item in the sorted list.",
            "Select it if it fits in the remaining capacity.",
            "Skip it if it does not fit.",
            "Continue until every item has been checked."
        ];

        timeComplexity.textContent =
            "O(n log n) - Sorting the items by their ratio.";

        spaceComplexity.textContent =
            "O(n) - Stores a sorted copy of the items and selected items.";
    }

    if (algorithm === "dynamic") {
        explanation.textContent =
            "Dynamic Programming creates a table of smaller " +
            "subproblems and stores the best value for each " +
            "item and capacity combination.";

        descriptions = [
            "Create a DP table with rows for items and columns for capacity.",
            "Start by filling the table with zeros.",
            "Consider excluding the current item.",
            "Consider including the current item if it fits.",
            "Store the maximum of these two choices.",
            "Trace backwards through the table to find selected items."
        ];

        timeComplexity.textContent =
            "O(n × W) - Depends on the number of items and capacity.";

        spaceComplexity.textContent =
            "O(n × W) - Stores the DP table.";
    }

    algorithmDescription.appendChild(explanation);

    descriptions.forEach(function (description) {
        const li = document.createElement("li");
        li.textContent = description;
        steps.appendChild(li);
    });

    algorithmDescription.appendChild(steps);
}


/* =========================================
   13. UPDATE COMPARISON TABLE
========================================= */

function updateComparison() {
    comparisonBody.innerHTML = "";

    const algorithms = [
        {
            key: "brute-force",
            name: "Brute Force",
            time: "O(2^n)",
            space: "O(n)"
        },
        {
            key: "greedy",
            name: "Greedy",
            time: "O(n log n)",
            space: "O(n)"
        },
        {
            key: "dynamic",
            name: "Dynamic Programming",
            time: "O(n × W)",
            space: "O(n × W)"
        },
        {
            key: "backtracking",
            name: "Backtracking",
            time: "O(2^n)",
            space: "O(n)"
        }
    ];

    algorithms.forEach(function (algorithm) {
        const result = window.algorithmResults[algorithm.key];

        if (!result) {
            return;
        }

        const row = document.createElement("tr");

        const values = [
            algorithm.name,
            algorithm.time,
            algorithm.space,
            result.totalValue,
            result.executionTime.toFixed(4)
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        comparisonBody.appendChild(row);
    });
    updatePerformanceChart();
}

/* =========================================
   PERFORMANCE COMPARISON CHART
========================================= */

function updatePerformanceChart() {

    const canvas = document.getElementById("performanceChart");

    const algorithms = [
        {
            key: "brute-force",
            name: "Brute Force"
        },
        {
            key: "greedy",
            name: "Greedy"
        },
        {
            key: "dynamic",
            name: "Dynamic Programming"
        },
        {
            key: "backtracking",
            name: "Backtracking"
        }
    ];

    const availableResults = algorithms.filter(function (algorithm) {
        return window.algorithmResults[algorithm.key] !== undefined;
    });

    const labels = availableResults.map(function (algorithm) {
        return algorithm.name;
    });

    const executionTimes = availableResults.map(function (algorithm) {
        return window.algorithmResults[algorithm.key].executionTime;
    });

    if (performanceChart !== null) {
        performanceChart.destroy();
    }

    performanceChart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: labels,

            datasets: [{
                label: "Execution Time (ms)",
                data: executionTimes,
                backgroundColor: [
                    "#3498db",
                    "#2ecc71",
                    "#f39c12",
                    "#9b59b6"
                ],
                borderWidth: 1
            }]
        },

        options: {
            responsive: true,

            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Execution Time (ms)"
                    }
                },

                x: {
                    title: {
                        display: true,
                        text: "Algorithms"
                    }
                }
            }
        }
    });
}



/* =========================================
   14. FORM SUBMISSION
========================================= */

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const data = getInputData();
    const error = validateInput(data);

    if (error !== "") {
        errorMessage.textContent = error;
        resultOutput.textContent = "Please correct your input.";

        window.packingData = null;
        window.algorithmResults = {};

        updateComparison();

        return;
    }

    errorMessage.textContent = "";
    window.packingData = data;
    window.algorithmResults = {};

    resultOutput.textContent =
        "Input validated successfully! Now select an algorithm.";

    algorithmDescription.textContent =
        "Choose an algorithm to see how it solves the problem.";

    timeComplexity.textContent = "Not calculated yet.";
    spaceComplexity.textContent = "Not calculated yet.";

    updateComparison();
});


/* =========================================
   15. ADD ITEM BUTTON
========================================= */

addItemButton.addEventListener("click", function () {
    addItem();
});
/* =========================================
   RESET BUTTON
========================================= */

resetButton.addEventListener("click", function () {

    form.reset();

    // Keep only the first item row
    const rows = itemsContainer.querySelectorAll(".item-row");

    rows.forEach(function (row, index) {
        if (index > 0) {
            row.remove();
        }
    });

    // Clear stored results
    window.packingData = null;
    window.algorithmResults = {};

    // Clear messages
    errorMessage.textContent = "";

    resultOutput.innerHTML =
        "<p>Your algorithm results will appear here.</p>";

    algorithmDescription.innerHTML =
        "<p>Select an algorithm to view its explanation and working steps.</p>";

    timeComplexity.textContent =
        "Select an algorithm to view time complexity.";

    spaceComplexity.textContent =
        "Select an algorithm to view space complexity.";

    // Reset comparison table
    comparisonBody.innerHTML =
        '<tr><td colspan="5">Results will appear after execution.</td></tr>';

    // Clear chart
    if (performanceChart !== null) {
        performanceChart.destroy();
        performanceChart = null;
    }

    updateRemoveButtons();

});


/* =========================================
   16. ALGORITHM BUTTONS
========================================= */

const algorithmButtons =
    document.querySelectorAll("[data-algorithm]");

algorithmButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        if (window.packingData === null) {
            errorMessage.textContent =
                "Please enter valid packing details and click Solve Problem first.";
            return;
        }

        errorMessage.textContent = "";

        const algorithm = button.dataset.algorithm;

        try {
            if (algorithm === "brute-force") {
                const result =
                    bruteForceKnapsack(window.packingData);

                window.algorithmResults["brute-force"] = result;

                displayExplanation("brute-force");
                displayResult(result, "Brute Force");
                updateComparison();

            } else if (algorithm === "greedy") {
                const result =
                    greedyKnapsack(window.packingData);

                window.algorithmResults["greedy"] = result;

                displayExplanation("greedy");
                displayResult(result, "Greedy");
                updateComparison();


            } else if (algorithm === "dynamic") {
                const result =
                    dynamicKnapsack(window.packingData);

                window.algorithmResults["dynamic"] = result;

                displayExplanation("dynamic");
                displayResult(result, "Dynamic Programming");
                updateComparison();

            } else if (algorithm === "backtracking") {
                const result =
                    backtrackingKnapsack(window.packingData);

                window.algorithmResults["backtracking"] = result;

                displayExplanation("backtracking");
                displayResult(result, "Backtracking");
                updateComparison();

            } else {
                resultOutput.textContent =
                    "This algorithm will be implemented in a later step.";
            }


        } catch (error) {
            errorMessage.textContent = error.message;
        }
    });
});


/* =========================================
   17. INITIALIZE WEBSITE
========================================= */

const firstRow = itemsContainer.querySelector(".item-row");

attachRemoveButton(firstRow);
updateRemoveButtons();

console.log("Brute Force, Greedy and Dynamic Programming Ready!");
