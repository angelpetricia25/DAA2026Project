
let items = [];
let capacity = 0;
let algorithmResults = {};

const algorithmDetails = {
    brute: {
        title: "1. Brute Force Algorithm",
        explanation: `
            <p><b>How it works:</b></p>
            <ol>
                <li>Generate every possible combination of items.</li>
                <li>Calculate the total weight and value of each combination.</li>
                <li>Ignore combinations exceeding the bag capacity.</li>
                <li>Choose the valid combination with maximum value.</li>
            </ol>
        `,
        time: "O(2^n × n)",
        space: "O(n)"
    },

    greedy: {
        title: "2. Greedy Algorithm",
        explanation: `
            <p><b>How it works:</b></p>
            <ol>
                <li>Calculate the value-to-weight ratio of every item.</li>
                <li>Sort items in descending order of their ratio.</li>
                <li>Select the highest-ratio item if it fits.</li>
                <li>Continue until no more items can be added.</li>
            </ol>
            <p>Note: Greedy is a heuristic for 0/1 Knapsack.
            It does not always produce the optimal answer.</p>
        `,
        time: "O(n log n)",
        space: "O(n)"
    },

    dp: {
        title: "3. Dynamic Programming",
        explanation: `
            <p><b>How it works:</b></p>
            <ol>
                <li>Create a table to store the best value for each capacity.</li>
                <li>Process items one by one.</li>
                <li>For each item, decide whether to include or exclude it.</li>
                <li>Store the maximum possible value in the table.</li>
                <li>Trace the table to find the selected items.</li>
            </ol>
        `,
        time: "O(n × W)",
        space: "O(n × W)"
    },

    backtracking: {
        title: "4. Backtracking Algorithm",
        explanation: `
            <p><b>How it works:</b></p>
            <ol>
                <li>Start with an empty bag.</li>
                <li>Consider including the current item.</li>
                <li>Explore the branch where the item is excluded.</li>
                <li>Stop exploring a branch if its weight exceeds capacity.</li>
                <li>Keep the best valid combination found.</li>
            </ol>
        `,
        time: "O(2^n)",
        space: "O(n)"
    }
};


// BRUTE FORCE ALGORITHM
function bruteForce() {
    let n = items.length;
    let bestValue = 0;
    let bestWeight = 0;
    let bestItems = [];

    let combinations = 2 ** n;

    for (let mask = 0; mask < combinations; mask++) {
        let totalWeight = 0;
        let totalValue = 0;
        let selected = [];

        for (let i = 0; i < n; i++) {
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


// GREEDY ALGORITHM
function greedyAlgorithm() {
    let sortedItems = items.map((item, index) => ({
        ...item,
        originalIndex: index,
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


// DYNAMIC PROGRAMMING ALGORITHM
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
    let w = capacity;
    let totalWeight = 0;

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


// BACKTRACKING ALGORITHM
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


// INPUT VALIDATION
function readInput() {
    let capacityInput = document.getElementById("capacity").value;
    let itemsInput = document.getElementById("items").value;

    let error = document.getElementById("error");
    error.textContent = "";

    if (capacityInput.trim() === "" ||
        itemsInput.trim() === "") {
        error.textContent = "Please enter bag capacity and items.";
        return false;
    }

    let newCapacity = Number(capacityInput);

    if (!Number.isSafeInteger(newCapacity) || newCapacity <= 0) {
        error.textContent =
            "Capacity must be a positive whole number.";
        return false;
    }

    if (newCapacity > 10000) {
        error.textContent =
            "Capacity must not exceed 10000.";
        return false;
    }

    let lines = itemsInput.trim().split("\n");
    let newItems = [];

    if (lines.length > 20) {
        error.textContent =
            "Please enter a maximum of 20 items.";
        return false;
    }

    for (let i = 0; i < lines.length; i++) {
        let parts = lines[i].split(",");

        if (parts.length !== 3) {
            error.textContent =
                "Invalid format on line " + (i + 1) +
                ". Use: Name, Weight, Value.";
            return false;
        }

        let name = parts[0].trim();
        let weight = Number(parts[1].trim());
        let value = Number(parts[2].trim());

        if (name === "" ||
            !Number.isSafeInteger(weight) ||
            !Number.isSafeInteger(value) ||
            weight <= 0 ||
            value < 0) {

            error.textContent =
                "Invalid item on line " + (i + 1) +
                ". Enter a name, positive whole weight and non-negative whole value.";

            return false;
        }

        newItems.push({
            name: name,
            weight: weight,
            value: value
        });
    }

    capacity = newCapacity;
    items = newItems;

    return true;
}


// SOLVE ALL FOUR ALGORITHMS
function solveProblem() {
    if (!readInput()) {
        return;
    }

    algorithmResults.brute = bruteForce();
    algorithmResults.greedy = greedyAlgorithm();
    algorithmResults.dp = dynamicProgramming();
    algorithmResults.backtracking = backtracking();

    showAlgorithm("brute");
}


// DISPLAY SELECTED ALGORITHM
function showAlgorithm(type) {
    let info = document.getElementById("algorithmInfo");
    let result = document.getElementById("result");

    let details = algorithmDetails[type];

    if (!details) return;

    info.innerHTML = `
        <h3>${details.title}</h3>
        ${details.explanation}
        <p><b>Time Complexity:</b> ${details.time}</p>
        <p><b>Space Complexity:</b> ${details.space}</p>
    `;

    if (!algorithmResults[type]) {
        result.innerHTML =
            "<p>Enter your items and click Solve Problem to see the result.</p>";
        return;
    }

    displayResult(algorithmResults[type]);
}


// DISPLAY RESULT
function displayResult(answer) {
    let result = document.getElementById("result");

    let selectedHTML = answer.selected.length > 0
        ? answer.selected.map(item =>
            `<li>${escapeHTML(item.name)} -
            Weight: ${item.weight},
            Value: ${item.value}</li>`
          ).join("")
        : "<li>No items selected</li>";

    result.innerHTML = `
        <h3>Algorithm Result</h3>

        <p><b>Maximum Total Value:</b> ${answer.value}</p>

        <p><b>Total Weight:</b> ${answer.weight}</p>

        <p><b>Bag Capacity:</b> ${capacity}</p>

        <h4>Selected Items:</h4>

        <ul>${selectedHTML}</ul>
    `;
}


// PREVENT HTML INJECTION FROM ITEM NAMES
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}
