let results = {};

// Read and validate user input
function getInput() {
    const capacity = Number(document.getElementById("capacity").value);
    const text = document.getElementById("packages").value.trim();

    if (!Number.isInteger(capacity) || capacity <= 0 || capacity > 2000) {
        throw new Error("Capacity must be an integer between 1 and 2000.");
    }

    if (!text) {
        throw new Error("Please enter package details.");
    }

    const items = text.split("\n").map((line, index) => {
        const parts = line.split(",").map(x => x.trim());

        if (parts.length !== 3 ||
            !parts[0] ||
            parts[1] === "" ||
            parts[2] === "") {
            throw new Error("Invalid package format on line " + (index + 1));
        }

        const weight = Number(parts[1]);
        const value = Number(parts[2]);

        if (!Number.isInteger(weight) || weight <= 0 ||
            !Number.isFinite(value) || value < 0) {
            throw new Error("Invalid weight or value on line " + (index + 1));
        }

        return {
            name: parts[0],
            weight: weight,
            value: value
        };
    });

    if (items.length > 20) {
        throw new Error("Maximum 20 packages allowed.");
    }

    return { capacity, items };
}

// Calculate the result of selected packages
function makeResult(items, selected, time, method) {
    const chosen = selected.map(i => items[i]);

    return {
        method,
        chosen,
        weight: chosen.reduce((sum, x) => sum + x.weight, 0),
        value: chosen.reduce((sum, x) => sum + x.value, 0),
        time
    };
}

// 1. BRUTE FORCE
function bruteForce(items, capacity) {
    const start = performance.now();

    let bestValue = -Infinity;
    let best = [];

    const n = items.length;

    for (let mask = 0; mask < (1 << n); mask++) {
        let weight = 0;
        let value = 0;
        let selected = [];

        for (let i = 0; i < n; i++) {
            if (mask & (1 << i)) {
                weight += items[i].weight;
                value += items[i].value;
                selected.push(i);
            }
        }

        if (weight <= capacity && value > bestValue) {
            bestValue = value;
            best = selected;
        }
    }

    return makeResult(
        items, best, performance.now() - start, "Brute Force"
    );
}

// 2. GREEDY
function greedy(items, capacity) {
    const start = performance.now();

    const sorted = items.map((item, index) => ({
        ...item,
        index,
        ratio: item.value / item.weight
    })).sort((a, b) => b.ratio - a.ratio);

    let weight = 0;
    let selected = [];

    for (const item of sorted) {
        if (weight + item.weight <= capacity) {
            weight += item.weight;
            selected.push(item.index);
        }
    }

    return makeResult(
        items, selected, performance.now() - start, "Greedy"
    );
}

// 3. DYNAMIC PROGRAMMING
function dynamicProgramming(items, capacity) {
    const start = performance.now();
    const n = items.length;

    const dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
        const { weight, value } = items[i - 1];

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

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selected.push(i - 1);
            w -= items[i - 1].weight;
        }
    }

    selected.reverse();

    return makeResult(
        items, selected, performance.now() - start,
        "Dynamic Programming"
    );
}

// 4. BACKTRACKING
function backtracking(items, capacity) {
    const start = performance.now();

    let bestValue = 0;
    let best = [];

    function search(index, weight, value, selected) {
        if (weight > capacity) {
            return;
        }

        if (value > bestValue) {
            bestValue = value;
            best = [...selected];
        }

        if (index === items.length) {
            return;
        }

        // Include current package
        selected.push(index);

        search(
            index + 1,
            weight + items[index].weight,
            value + items[index].value,
            selected
        );

        selected.pop();

        // Exclude current package
        search(index + 1, weight, value, selected);
    }

    search(0, 0, 0, []);

    return makeResult(
        items, best, performance.now() - start, "Backtracking"
    );
}

// Run all algorithms
function runAll() {
    try {
        const { capacity, items } = getInput();

        document.getElementById("error").textContent = "";

        results.brute = bruteForce(items, capacity);
        results.greedy = greedy(items, capacity);
        results.dp = dynamicProgramming(items, capacity);
        results.backtracking = backtracking(items, capacity);

        showResult("brute");
    } catch (error) {
        document.getElementById("error").textContent = error.message;
        document.getElementById("result").innerHTML =
            "<h3>Please correct your input.</h3>";
        results = {};
    }
}

// Display algorithm explanation and result
function showResult(type) {
    if (!results[type]) {
        document.getElementById("error").textContent =
            "Please solve the problem first.";
        return;
    }

    const details = {
        brute: {
            name: "Brute Force",
            steps: "1. Generate every possible package combination.<br>" +
                   "2. Calculate the total weight and value.<br>" +
                   "3. Reject combinations exceeding capacity.<br>" +
                   "4. Select the combination with maximum value.",
            time: "O(2^n × n)",
            space: "O(n)"
        },
        greedy: {
            name: "Greedy",
            steps: "1. Calculate value divided by weight for each package.<br>" +
                   "2. Sort packages by this ratio in descending order.<br>" +
                   "3. Select each package if it fits.<br>" +
                   "4. Stop when no remaining package fits.",
            time: "O(n log n)",
            space: "O(n)"
        },
        dp: {
            name: "Dynamic Programming",
            steps: "1. Create a table for packages and capacities.<br>" +
                   "2. Calculate the best value without the current package.<br>" +
                   "3. Calculate the value if the package is included.<br>" +
                   "4. Store the maximum of both choices.<br>" +
                   "5. Trace the table to find selected packages.",
            time: "O(n × W)",
            space: "O(n × W)"
        },
        backtracking: {
            name: "Backtracking",
            steps: "1. Start with no packages selected.<br>" +
                   "2. Try including the current package.<br>" +
                   "3. Reject a branch if its weight exceeds capacity.<br>" +
                   "4. Try excluding the current package.<br>" +
                   "5. Keep the selection with maximum value.",
            time: "O(2^n)",
            space: "O(n)"
        }
    };

    const info = details[type];
    const result = results[type];

    const packageList = result.chosen.length
        ? result.chosen.map(item =>
            `<li>${item.name} — ${item.weight} kg — Value: ${item.value}</li>`
          ).join("")
        : "<li>No packages selected</li>";

    document.getElementById("result").innerHTML = `
        <h3>${info.name}</h3>

        <h4>How it works</h4>
        <p>${info.steps}</p>

        <h4>Time Complexity</h4>
        <p>${info.time}</p>

        <h4>Space Complexity</h4>
        <p>${info.space}</p>

        <h4>Selected Packages</h4>
        <ul>${packageList}</ul>

        <h4>Final Result</h4>
        <p>Total Weight: <b>${result.weight} kg</b></p>
        <p>Total Value: <b>${result.value}</b></p>
        <p>Execution Time: <b>${result.time.toFixed(4)} ms</b></p>
    `;
}