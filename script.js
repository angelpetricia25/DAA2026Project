
let results = {};
let items = [];
let capacity = 0;

// Read and validate input
function getInput() {
    let w = document.getElementById("weights")
        .value.split(",").map(Number);

    let v = document.getElementById("values")
        .value.split(",").map(Number);

    let c = Number(document.getElementById("capacity").value);

    if (!w.length || !v.length ||
        w.some(x => !Number.isInteger(x) || x <= 0) ||
        v.some(x => !Number.isInteger(x) || x < 0) ||
        w.length !== v.length ||
        !Number.isInteger(c) || c <= 0) {
        throw new Error("Enter valid positive weights, non-negative values and capacity. Weights and values must have equal lengths.");
    }

    return {
        items: w.map((weight, i) => ({
            id: i + 1,
            weight: weight,
            value: v[i]
        })),
        capacity: c
    };
}

// Brute Force
function bruteForce(items, W) {
    let best = {value: 0, weight: 0, selected: []};

    function solve(i, weight, value, selected) {
        if (weight > W) return;

        if (value > best.value) {
            best = {
                value,
                weight,
                selected: [...selected]
            };
        }

        if (i === items.length) return;

        solve(i + 1, weight, value, selected);

        solve(
            i + 1,
            weight + items[i].weight,
            value + items[i].value,
            [...selected, items[i].id]
        );
    }

    solve(0, 0, 0, []);
    return best;
}

// Greedy Algorithm
function greedy(items, W) {
    let sorted = [...items].sort(
        (a, b) =>
        (b.value / b.weight) - (a.value / a.weight)
    );

    let weight = 0;
    let value = 0;
    let selected = [];

    for (let item of sorted) {
        if (weight + item.weight <= W) {
            weight += item.weight;
            value += item.value;
            selected.push(item.id);
        }
    }

    return {weight, value, selected};
}

// Dynamic Programming
function dynamicProgramming(items, W) {
    let n = items.length;

    let dp = Array.from(
        {length: n + 1},
        () => Array(W + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= W; w++) {
            dp[i][w] = dp[i - 1][w];

            if (items[i - 1].weight <= w) {
                dp[i][w] = Math.max(
                    dp[i][w],
                    items[i - 1].value +
                    dp[i - 1][w - items[i - 1].weight]
                );
            }
        }
    }

    let selected = [];
    let w = W;

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selected.push(items[i - 1].id);
            w -= items[i - 1].weight;
        }
    }

    let weight = selected.reduce(
        (sum, id) =>
        sum + items.find(x => x.id === id).weight, 0
    );

    return {
        value: dp[n][W],
        weight,
        selected
    };
}

// Backtracking with fractional upper-bound pruning
function backtracking(items, W) {
    let sorted = [...items].sort(
        (a, b) =>
        (b.value / b.weight) - (a.value / a.weight)
    );

    let best = {value: 0, weight: 0, selected: []};

    function bound(i, weight, value) {
        if (weight > W) return 0;

        let result = value;
        let remaining = W - weight;

        for (let j = i; j < sorted.length; j++) {
            let item = sorted[j];

            if (item.weight <= remaining) {
                remaining -= item.weight;
                result += item.value;
            } else {
                result += item.value *
                    (remaining / item.weight);
                break;
            }
        }

        return result;
    }

    function search(i, weight, value, selected) {
        if (weight > W) return;

        if (value > best.value) {
            best = {
                value,
                weight,
                selected: [...selected]
            };
        }

        if (i === sorted.length) return;

        if (bound(i, weight, value) <= best.value)
            return;

        let item = sorted[i];

        // Include item
        search(
            i + 1,
            weight + item.weight,
            value + item.value,
            [...selected, item.id]
        );

        // Exclude item
        search(i + 1, weight, value, selected);
    }

    search(0, 0, 0, []);
    return best;
}

// Run all four algorithms
function runAlgorithms() {
    try {
        document.getElementById("error").innerText = "";

        let data = getInput();

        items = data.items;
        capacity = data.capacity;

        results.brute = bruteForce(items, capacity);
        results.greedy = greedy(items, capacity);
        results.dp = dynamicProgramming(items, capacity);
        results.backtracking =
            backtracking(items, capacity);

        showResult("brute");

    } catch (e) {
        document.getElementById("error").innerText =
            e.message;

        document.getElementById("output").innerHTML = "";
    }
}

// Display selected algorithm
function showResult(type) {
    if (!results[type]) {
        document.getElementById("output").innerHTML =
            "<p>Please solve the problem first.</p>";
        return;
    }

    let data = results[type];

    let details = {
        brute: {
            name: "Brute Force",
            explanation:
                "1. Generate all possible item combinations.<br>" +
                "2. Calculate the total weight and value.<br>" +
                "3. Reject combinations exceeding capacity.<br>" +
                "4. Choose the combination with maximum value.",
            complexity: "O(2^n)",
            space: "O(n)"
        },

        greedy: {
            name: "Greedy Algorithm",
            explanation:
                "1. Calculate value/weight ratio for each item.<br>" +
                "2. Sort items by highest ratio.<br>" +
                "3. Select an item if it fits.<br>" +
                "4. Continue until no more items fit.",
            complexity: "O(n log n)",
            space: "O(n)"
        },

        dp: {
            name: "Dynamic Programming",
            explanation:
                "1. Create a table for items and capacities.<br>" +
                "2. Calculate the maximum value at each step.<br>" +
                "3. Store previous results in the table.<br>" +
                "4. Trace back the selected items.",
            complexity: "O(n × W)",
            space: "O(n × W)"
        },

        backtracking: {
            name: "Backtracking",
            explanation:
                "1. Explore including or excluding each item.<br>" +
                "2. Calculate the current weight and value.<br>" +
                "3. Prune branches that cannot improve the best result.<br>" +
                "4. Return the best valid combination.",
            complexity: "O(2^n) worst case",
            space: "O(n)"
        }
    };

    let d = details[type];

    document.getElementById("output").innerHTML = `
        <h3>${d.name}</h3>

        <h4>How it works</h4>
        <p>${d.explanation}</p>

        <h4>Time Complexity</h4>
        <p>${d.complexity}</p>

        <h4>Space Complexity</h4>
        <p>${d.space}</p>

        <h4>Result</h4>
        <p>Maximum Value: <b>${data.value}</b></p>
        <p>Total Weight: <b>${data.weight}</b></p>
        <p>Bag Capacity: <b>${capacity}</b></p>
        <p>Selected Items: <b>${
            data.selected.length
            ? data.selected.map(x => "Item " + x).join(", ")
            : "None"
        }</b></p>
    `;
}
