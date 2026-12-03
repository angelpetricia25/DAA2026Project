let items = [
    {name: "Food", weight: 2, value: 30},
    {name: "Water", weight: 3, value: 40},
    {name: "Medicine", weight: 4, value: 50},
    {name: "Blankets", weight: 5, value: 60}
];


// Display supplies

function displayItems() {

    let table = document.getElementById("inputTable");

    table.innerHTML = `
        <tr>
            <th>Supply Name</th>
            <th>Weight (kg)</th>
            <th>Priority Value</th>
        </tr>
    `;

    items.forEach((item, index) => {

        table.innerHTML += `
            <tr>
                <td>
                    <input type="text" id="name${index}" value="${item.name}">
                </td>

                <td>
                    <input type="number" id="weight${index}" value="${item.weight}" min="1">
                </td>

                <td>
                    <input type="number" id="value${index}" value="${item.value}" min="1">
                </td>
            </tr>
        `;

    });
}


// Add supply

function addItem() {

    if(items.length >= 20) {
        alert("Maximum 20 supplies allowed.");
        return;
    }

    items.push({
        name: "New Supply",
        weight: 1,
        value: 10
    });

    displayItems();
}


// Validate inputs

function getInput() {

    let capacity = Number(document.getElementById("capacity").value);

    if(!Number.isInteger(capacity) || capacity <= 0 || capacity > 10000) {
        throw new Error("Enter a valid capacity between 1 and 10000.");
    }

    let data = [];

    for(let i = 0; i < items.length; i++) {

        let name = document.getElementById("name" + i).value.trim();
        let weight = Number(document.getElementById("weight" + i).value);
        let value = Number(document.getElementById("value" + i).value);

        if(
            name === "" ||
            !Number.isInteger(weight) ||
            weight <= 0 ||
            !Number.isInteger(value) ||
            value <= 0
        ) {
            throw new Error("Enter valid names, positive integer weights and values.");
        }

        data.push({
            name: name,
            weight: weight,
            value: value
        });
    }

    return {data, capacity};
}


// 1. BRUTE FORCE

function bruteForce(items, capacity) {

    let bestValue = 0;
    let bestItems = [];

    let n = items.length;

    for(let mask = 0; mask < (1 << n); mask++) {

        let weight = 0;
        let value = 0;
        let selected = [];

        for(let i = 0; i < n; i++) {

            if(mask & (1 << i)) {

                weight += items[i].weight;
                value += items[i].value;

                selected.push(items[i].name);
            }
        }

        if(weight <= capacity && value > bestValue) {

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

function greedy(items, capacity) {

    let sorted = [...items].sort((a, b) => {

        return (b.value / b.weight) - (a.value / a.weight);

    });

    let totalWeight = 0;
    let totalValue = 0;
    let selected = [];

    for(let item of sorted) {

        if(totalWeight + item.weight <= capacity) {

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

function dynamicProgramming(items, capacity) {

    let n = items.length;

    let dp = Array.from(
        {length: n + 1},
        () => Array(capacity + 1).fill(0)
    );

    for(let i = 1; i <= n; i++) {

        for(let w = 0; w <= capacity; w++) {

            if(items[i-1].weight <= w) {

                dp[i][w] = Math.max(
                    dp[i-1][w],
                    items[i-1].value + dp[i-1][w - items[i-1].weight]
                );

            } else {

                dp[i][w] = dp[i-1][w];
            }
        }
    }

    let selected = [];
    let w = capacity;

    for(let i = n; i > 0; i--) {

        if(dp[i][w] !== dp[i-1][w]) {

            selected.push(items[i-1].name);
            w -= items[i-1].weight;
        }
    }

    return {
        value: dp[n][capacity],
        selected: selected
    };
}


// 4. DIVIDE AND CONQUER

function divideAndConquer(items, capacity) {

    function solve(start, end, remaining) {

        if(start === end || remaining === 0) {
            return {
                value: 0,
                selected: []
            };
        }

        let item = items[start];

        // Exclude current item

        let exclude = solve(start + 1, end, remaining);

        // Include current item

        let include = {
            value: -1,
            selected: []
        };

        if(item.weight <= remaining) {

            let result = solve(
                start + 1,
                end,
                remaining - item.weight
            );

            include = {
                value: item.value + result.value,
                selected: [item.name, ...result.selected]
            };
        }

        return include.value > exclude.value ? include : exclude;
    }

    return solve(0, items.length, capacity);
}


// Display results

function showResult(title, explanation, result, complexity) {

    let selected = result.selected.length
        ? result.selected.join(", ")
        : "No supplies selected";

    let weight = items
        .filter(item => result.selected.includes(item.name))
        .reduce((sum, item) => sum + item.weight, 0);

    document.getElementById("result").innerHTML = `

        <h2>${title}</h2>

        <h3>How it works:</h3>

        <p>${explanation}</p>

        <h3>Selected Supplies:</h3>

        <p class="highlight">${selected}</p>

        <p><b>Total Weight:</b> ${weight} kg</p>

        <p><b>Total Priority Value:</b> ${result.value}</p>

        <p><b>Time Complexity:</b> ${complexity}</p>
    `;
}


// Run selected algorithm

function runAlgorithm(type) {

    try {

        document.getElementById("error").innerText = "";

        let input = getInput();

        items = input.data;

        let capacity = input.capacity;

        let result;

        if(type === "brute") {

            result = bruteForce(items, capacity);

            showResult(
                "Brute Force Algorithm",
                "Step 1: Generate all possible combinations.<br>" +
                "Step 2: Calculate weight and value.<br>" +
                "Step 3: Reject combinations exceeding capacity.<br>" +
                "Step 4: Choose the combination with maximum value.",
                result,
                "O(2ⁿ)"
            );
        }

        else if(type === "greedy") {

            result = greedy(items, capacity);

            showResult(
                "Greedy Algorithm",
                "Step 1: Calculate value/weight ratio.<br>" +
                "Step 2: Sort supplies by ratio.<br>" +
                "Step 3: Select the highest ratio supply that fits.<br>" +
                "Step 4: Continue until no more supplies fit.",
                result,
                "O(n log n)"
            );
        }

        else if(type === "dp") {

            result = dynamicProgramming(items, capacity);

            showResult(
                "Dynamic Programming",
                "Step 1: Create a DP table.<br>" +
                "Step 2: Check include and exclude choices.<br>" +
                "Step 3: Store maximum values.<br>" +
                "Step 4: Trace the table to find selected supplies.",
                result,
                "O(n × W)"
            );
        }

        else if(type === "divide") {

            result = divideAndConquer(items, capacity);

            showResult(
                "Divide and Conquer",
                "Step 1: Divide into include and exclude choices.<br>" +
                "Step 2: Solve smaller problems recursively.<br>" +
                "Step 3: Compare both results.<br>" +
                "Step 4: Combine by selecting the better result.",
                result,
                "O(2ⁿ)"
            );
        }

    }

    catch(error) {

        document.getElementById("error").innerText = error.message;

        document.getElementById("result").innerHTML =
            "Please correct the input and try again.";
    }
}


// Solve problem

function solve() {
    runAlgorithm("brute");
}


// Initial display

displayItems();