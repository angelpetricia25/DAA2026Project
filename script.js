
let items = [];
let results = {};

// 1. ADD GROCERY ITEM
function addItem() {
    const name = document.getElementById("itemName").value.trim();
    const price = Number(document.getElementById("itemPrice").value);
    const value = Number(document.getElementById("itemValue").value);
    const error = document.getElementById("error");

    error.textContent = "";

    if (
        !name ||
        !Number.isSafeInteger(price) || price <= 0 ||
        !Number.isSafeInteger(value) || value <= 0
    ) {
        error.textContent =
            "Enter a valid name, positive whole-number price and value.";
        return;
    }

    if (items.length >= 20) {
        error.textContent = "Maximum 20 items allowed.";
        return;
    }

    items.push({ name, price, value });

    document.getElementById("itemName").value = "";
    document.getElementById("itemPrice").value = "";
    document.getElementById("itemValue").value = "";

    displayItems();
}

// 2. DISPLAY GROCERY ITEMS
function displayItems() {
    const list = document.getElementById("itemList");
    list.innerHTML = "";

    items.forEach((item, index) => {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent =
            `${item.name} - ₹${item.price} | Value: ${item.value}`;

        const remove = document.createElement("button");
        remove.textContent = "Remove";

        remove.onclick = function () {
            items.splice(index, 1);
            results = {};
            displayItems();
        };

        li.appendChild(span);
        li.appendChild(remove);
        list.appendChild(li);
    });
}

// 3. BRUTE FORCE ALGORITHM
function bruteForce(budget) {
    let best = {
        cost: 0,
        value: 0,
        selected: []
    };

    const n = items.length;

    for (let mask = 0; mask < (1 << n); mask++) {
        let cost = 0;
        let value = 0;
        let selected = [];

        for (let i = 0; i < n; i++) {
            if ((mask & (1 << i)) !== 0) {
                cost += items[i].price;
                value += items[i].value;
                selected.push(items[i].name);
            }
        }

        if (
            cost <= budget &&
            value > best.value
        ) {
            best = { cost, value, selected };
        }
    }

    return best;
}

// 4. GREEDY ALGORITHM
function greedy(budget) {
    const sorted = [...items].sort(
        (a, b) =>
            (b.value / b.price) -
            (a.value / a.price)
    );

    let cost = 0;
    let value = 0;
    let selected = [];

    for (const item of sorted) {
        if (cost + item.price <= budget) {
            cost += item.price;
            value += item.value;
            selected.push(item.name);
        }
    }

    return { cost, value, selected };
}

// 5. DYNAMIC PROGRAMMING ALGORITHM
function dynamicProgramming(budget) {
    const n = items.length;

    const dp = Array.from(
        { length: n + 1 },
        () => Array(budget + 1).fill(0)
    );

    // Build DP table
    for (let i = 1; i <= n; i++) {
        const price = items[i - 1].price;
        const value = items[i - 1].value;

        for (let w = 0; w <= budget; w++) {

            // Exclude current item
            dp[i][w] = dp[i - 1][w];

            // Include current item if affordable
            if (price <= w) {
                dp[i][w] = Math.max(
                    dp[i][w],
                    value + dp[i - 1][w - price]
                );
            }
        }
    }

    // Trace back to find selected items
    let selected = [];
    let cost = 0;
    let w = budget;

    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selected.push(items[i - 1].name);
            cost += items[i - 1].price;
            w -= items[i - 1].price;
        }
    }

    return {
        cost,
        value: dp[n][budget],
        selected
    };
}

// 6. DIVIDE AND CONQUER ALGORITHM
function divideAndConquer(budget) {

    // Generate subsets by dividing the array
    function generateSubsets(arr) {

        // Base case: no items
        if (arr.length === 0) {
            return [{
                cost: 0,
                value: 0,
                selected: []
            }];
        }

        // Base case: one item
        if (arr.length === 1) {
            return [
                {
                    cost: 0,
                    value: 0,
                    selected: []
                },
                {
                    cost: arr[0].price,
                    value: arr[0].value,
                    selected: [arr[0].name]
                }
            ];
        }

        // Divide array into two halves
        const mid = Math.floor(arr.length / 2);

        const left = generateSubsets(arr.slice(0, mid));
        const right = generateSubsets(arr.slice(mid));

        // Combine both halves
        const combined = [];

        for (const a of left) {
            for (const b of right) {

                const cost = a.cost + b.cost;

                if (cost <= budget) {
                    combined.push({
                        cost: cost,
                        value: a.value + b.value,
                        selected: [
                            ...a.selected,
                            ...b.selected
                        ]
                    });
                }
            }
        }

        return combined;
    }

    const subsets = generateSubsets(items);

    let best = {
        cost: 0,
        value: 0,
        selected: []
    };

    // Find the maximum value combination
    for (const subset of subsets) {
        if (subset.value > best.value) {
            best = subset;
        }
    }

    return best;
}

// 7. SOLVE USING ALL FOUR ALGORITHMS
function solveAll() {
    const budget = Number(
        document.getElementById("budget").value
    );

    const error = document.getElementById("error");

    error.textContent = "";
    results = {};

    // Validate budget
    if (
        !Number.isSafeInteger(budget) ||
        budget <= 0 ||
        budget > 100000
    ) {
        error.textContent =
            "Enter a valid whole-number budget from ₹1 to ₹100000.";
        return;
    }

    // Validate grocery items
    if (items.length === 0) {
        error.textContent =
            "Please add at least one grocery item.";
        return;
    }

    // All four algorithms
    const algorithms = {
        brute: bruteForce,
        greedy: greedy,
        dp: dynamicProgramming,
        divide: divideAndConquer
    };

    // Calculate result and execution time
    for (const key in algorithms) {
        const start = performance.now();

        const answer = algorithms[key](budget);

        const end = performance.now();

        results[key] = {
            ...answer,
            time: (end - start).toFixed(4)
        };
    }

    // Show first algorithm
    showAlgorithm("brute");
}

// 8. ALGORITHM EXPLANATIONS
const information = {
    brute: {
        name: "Brute Force",
        explanation:
            "Step 1: Generate all possible combinations. " +
            "Step 2: Calculate the total price and value. " +
            "Step 3: Ignore combinations exceeding the budget. " +
            "Step 4: Select the combination with maximum value.",
        complexity: "O(2^n)"
    },

    greedy: {
        name: "Greedy",
        explanation:
            "Step 1: Calculate the value-to-price ratio. " +
            "Step 2: Sort items from highest ratio to lowest. " +
            "Step 3: Select items that fit the remaining budget. " +
            "Step 4: Display the selected items.",
        complexity: "O(n log n)"
    },

    dp: {
        name: "Dynamic Programming",
        explanation:
            "Step 1: Create a DP table. " +
            "Step 2: Check whether to include or exclude each item. " +
            "Step 3: Store the maximum possible value. " +
            "Step 4: Trace back the table to find selected items.",
        complexity: "O(n × B)"
    },

    divide: {
        name: "Divide and Conquer",
        explanation:
            "Step 1: Divide grocery items into smaller groups. " +
            "Step 2: Generate possible subsets recursively. " +
            "Step 3: Combine subsets from both groups. " +
            "Step 4: Select the combination with maximum value.",
        complexity: "O(2^n) time and O(2^n) space"
    }
};

// 9. SHOW SELECTED ALGORITHM
function showAlgorithm(type) {
    const resultBox = document.getElementById("result");

    if (!results[type]) {
        resultBox.innerHTML =
            "<h3>Please enter grocery details and click Compare Algorithms.</h3>";
        return;
    }

    const info = information[type];
    const result = results[type];

    // Safely display selected item names
    const selectedHTML = result.selected.length > 0
        ? result.selected.map(name =>
            `<li>${escapeHTML(name)}</li>`
          ).join("")
        : "<li>No items selected</li>";

    resultBox.innerHTML = `
        <h3>${info.name}</h3>

        <p><strong>How it works:</strong></p>

        <p>${info.explanation}</p>

        <p class="complexity">
            Time Complexity: ${info.complexity}
        </p>

        <p><strong>Selected Grocery Items:</strong></p>

        <ul>${selectedHTML}</ul>

        <p class="total">
            Total Cost: ₹${result.cost}
        </p>

        <p class="total">
            Total Value: ${result.value}
        </p>

        <p>
            <strong>Execution Time:</strong>
            ${result.time} ms
        </p>
    `;

    // Highlight active algorithm button
    document.querySelectorAll(".tabs button").forEach(button => {
        button.classList.remove("active");
    });

    const buttons = document.querySelectorAll(".tabs button");

    const index = [
        "brute",
        "greedy",
        "dp",
        "divide"
    ].indexOf(type);

    if (index !== -1) {
        buttons[index].classList.add("active");
    }
}

// 10. ESCAPE HTML SPECIAL CHARACTERS
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
