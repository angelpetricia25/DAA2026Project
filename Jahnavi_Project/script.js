
// Store all backpack items
let items = [];

// Function to add an item
function addItem() {

    // Get values from input fields
    let name = document.getElementById("itemName").value;
    let weight = Number(document.getElementById("itemWeight").value);
    let value = Number(document.getElementById("itemValue").value);

    // Check input validation
    if (name.trim() === "" || 
        document.getElementById("itemWeight").value === "" ||
        document.getElementById("itemValue").value === "" ||
        weight <= 0 || value <= 0) {

        document.getElementById("message").innerText =
            "Please enter a valid item name, weight and value.";

        return;
    }

    // Create an item object
    let item = {
        name: name,
        weight: weight,
        value: value
    };

    // Add item to array
    items.push(item);

    // Display updated item list
    displayItems();

    // Clear input fields
    document.getElementById("itemName").value = "";
    document.getElementById("itemWeight").value = "";
    document.getElementById("itemValue").value = "";

    document.getElementById("message").innerText =
        "Item added successfully!";
}

// Function to display items
function displayItems() {

    let list = document.getElementById("itemList");

    list.innerHTML = "<h3>Your Items</h3>";

    items.forEach(function(item, index) {

        list.innerHTML += `
            <p>
                ${index + 1}. ${item.name}
                | Weight: ${item.weight} kg
                | Value: ${item.value}
            </p>
        `;

    });
}


function solveProblem() {

    
let capacity = Number(
    document.getElementById("capacity").value
);

if (
    document.getElementById("capacity").value === "" ||
    capacity <= 0 ||
    items.length === 0
) {
    document.getElementById("message").innerText =
        "Please enter a valid capacity and add items.";
    return;
}

// ADD THIS LINE HERE
let startTime = performance.now();

let bestValue = 0;
let bestWeight = 0;
let bestItems = [];


    // Check every possible combination
    for (let i = 0; i < (1 << items.length); i++) {

        let totalWeight = 0;
        let totalValue = 0;
        let selectedItems = [];

        for (let j = 0; j < items.length; j++) {

            if (i & (1 << j)) {

                totalWeight += items[j].weight;
                totalValue += items[j].value;

                selectedItems.push(items[j].name);
            }
        }

        // Check whether capacity is exceeded
        if (
            totalWeight <= capacity &&
            totalValue > bestValue
        ) {
            bestValue = totalValue;
            bestWeight = totalWeight;
            bestItems = selectedItems;
        }
    }

    document.getElementById("message").innerHTML =
        "<h3>Brute Force Result</h3>" +
        "<p>Selected Items: " + bestItems.join(", ") + "</p>" +
        "<p>Total Weight: " + bestWeight + " kg</p>" +
        "<p>Maximum Value: " + bestValue + "</p>";
        updateComparison("brute", startTime, bestValue);
}

// GREEDY ALGORITHM
function solveGreedy() {

    let capacity = Number(
        document.getElementById("capacity").value
    );

    if (
        document.getElementById("capacity").value === "" ||
        capacity <= 0 ||
        items.length === 0
    ) {
        document.getElementById("message").innerText =
            "Please enter a valid capacity and add items.";
        return;
    }let startTime = performance.now();

    // Calculate value-to-weight ratio
    let sortedItems = items.map(function(item) {
        return {
            ...item,
            ratio: item.value / item.weight
        };
    });

    // Sort items by highest ratio
    sortedItems.sort(function(a, b) {
        return b.ratio - a.ratio;
    });

    let totalWeight = 0;
    let totalValue = 0;
    let selectedItems = [];

    // Select items greedily
    for (let item of sortedItems) {

        if (totalWeight + item.weight <= capacity) {

            totalWeight += item.weight;
            totalValue += item.value;

            selectedItems.push(item.name);
        }
    }

    // Display result
    document.getElementById("message").innerHTML =
        "<h3>Greedy Algorithm Result</h3>" +
        "<p>Selected Items: " + selectedItems.join(", ") + "</p>" +
        "<p>Total Weight: " + totalWeight + " kg</p>" +
        "<p>Maximum Value: " + totalValue + "</p>";
        updateComparison("greedy", startTime, totalValue);
}

// DYNAMIC PROGRAMMING ALGORITHM
function solveDP() {

    let capacity = Number(
        document.getElementById("capacity").value
    );

    // Validate input
    if (
        document.getElementById("capacity").value === "" ||
        capacity <= 0 ||
        !Number.isInteger(capacity) ||
        items.length === 0 ||
        items.some(item => !Number.isInteger(item.weight))
    ) {
        document.getElementById("message").innerText =
            "Please enter a positive whole-number capacity and whole-number item weights.";
        return;
    }
    let startTime = performance.now();

    let n = items.length;

    // Create DP table
    let dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    // Fill the DP table
    for (let i = 1; i <= n; i++) {

        for (let w = 0; w <= capacity; w++) {

            let weight = items[i - 1].weight;
            let value = items[i - 1].value;

            // If item is too heavy, exclude it
            if (weight > w) {

                dp[i][w] = dp[i - 1][w];

            } else {

                // Compare include and exclude choices
                dp[i][w] = Math.max(
                    dp[i - 1][w],
                    value + dp[i - 1][w - weight]
                );
            }
        }
    }

    // Find selected items
    let selectedItems = [];
    let totalWeight = 0;
    let w = capacity;

    for (let i = n; i > 0; i--) {

        if (dp[i][w] !== dp[i - 1][w]) {

            selectedItems.push(items[i - 1].name);

            totalWeight += items[i - 1].weight;

            w -= items[i - 1].weight;
        }
    }

    selectedItems.reverse();

    let totalValue = dp[n][capacity];

    // Display result
    document.getElementById("message").innerHTML =
        "<h3>Dynamic Programming Result</h3>" +
        "<p>Selected Items: " +
        selectedItems.join(", ") + "</p>" +
        "<p>Total Weight: " +
        totalWeight + " kg</p>" +
        "<p>Maximum Value: " +
        totalValue + "</p>";
        updateComparison("dp", startTime, totalValue);
}
function solveBacktracking() {
    let capacity = Number(document.getElementById("capacity").value);

    if (
        document.getElementById("capacity").value === "" ||
        capacity <= 0 ||
        !Number.isInteger(capacity) ||
        items.length === 0 ||
        items.some(item => !Number.isInteger(item.weight))
    ) {
        document.getElementById("message").innerText =
            "Please enter a positive whole-number capacity and whole-number item weights.";
        return;
    }
    let startTime = performance.now();

    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];

    function search(index, currentWeight, currentValue, selectedItems) {

        if (currentWeight > capacity) {
            return;
        }

        if (index === items.length) {
            if (currentValue > bestValue) {
                bestValue = currentValue;
                bestWeight = currentWeight;
                bestItems = [...selectedItems];
            }
            return;
        }

        let item = items[index];

        // Include the current item if it fits
        if (currentWeight + item.weight <= capacity) {
            search(
                index + 1,
                currentWeight + item.weight,
                currentValue + item.value,
                [...selectedItems, item.name]
            );
        }

        // Exclude the current item
        search(
            index + 1,
            currentWeight,
            currentValue,
            selectedItems
        );
    }

    search(0, 0, 0, []);

    document.getElementById("message").innerHTML =
        "<h3>Backtracking Result</h3>" +
        "<p>Selected Items: " + bestItems.join(", ") + "</p>" +
        "<p>Total Weight: " + bestWeight + " kg</p>" +
        "<p>Maximum Value: " + bestValue + "</p>";
    updateComparison("backtracking", startTime, bestValue);
}

function showTab(algorithm) {
    let content = document.getElementById("tabContent");

    if (algorithm === "brute") {
        content.innerHTML = "<h3>Brute Force</h3><p>Checks all possible combinations.</p>";
    }
    else if (algorithm === "greedy") {
        content.innerHTML = "<h3>Greedy Algorithm</h3><p>Selects items based on value-to-weight ratio.</p>";
    }
    else if (algorithm === "dp") {
        content.innerHTML = "<h3>Dynamic Programming</h3><p>Uses a table to find the optimal solution.</p>";
    }
    else if (algorithm === "backtracking") {
        content.innerHTML = "<h3>Backtracking</h3><p>Explores possible solutions and prunes invalid paths.</p>";
    }
}

// Update the algorithm comparison table
function updateComparison(name, startTime, totalValue) {

    let endTime = performance.now();
    let executionTime = (endTime - startTime).toFixed(4);

    document.getElementById(name + "Time").innerText =
        executionTime + " ms";

    document.getElementById(name + "Value").innerText =
        totalValue;
}

let performanceChart = null;

let algorithmTimes = {
    brute: 0,
    greedy: 0,
    dp: 0,
    backtracking: 0
};

function updateComparison(name, startTime, totalValue) {

    let endTime = performance.now();
    let executionTime = endTime - startTime;

    algorithmTimes[name] = executionTime;

    document.getElementById(name + "Time").innerText =
        executionTime.toFixed(4) + " ms";

    document.getElementById(name + "Value").innerText =
        totalValue;

    updatePerformanceChart();
}

function updatePerformanceChart() {

    let canvas = document.getElementById("performanceChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    let labels = [
        "Brute Force",
        "Greedy",
        "Dynamic Programming",
        "Backtracking"
    ];

    let values = [
        algorithmTimes.brute,
        algorithmTimes.greedy,
        algorithmTimes.dp,
        algorithmTimes.backtracking
    ];

    if (performanceChart) {
        performanceChart.destroy();
    }

    performanceChart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: labels,
            datasets: [{
                label: "Execution Time (ms)",
                data: values,
                backgroundColor: [
                    "#6366f1",
                    "#22c55e",
                    "#f59e0b",
                    "#ec4899"
                ],
                borderRadius: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,

            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Execution Time (ms)"
                    }
                }
            }
        }
    });
}
function clearAll() {
    location.reload();
}
