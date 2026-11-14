
// =====================================
// LOCAL STORAGE
// =====================================

let playgroundEvents = [];

try {
    playgroundEvents = JSON.parse(
        localStorage.getItem("playgroundEvents")
    ) || [];
} catch (error) {
    playgroundEvents = [];
}

function savePlaygroundEvents() {
    localStorage.setItem(
        "playgroundEvents",
        JSON.stringify(playgroundEvents)
    );
}


// =====================================
// ADD EVENT
// =====================================

function addPlaygroundEvent() {

    const name = document.getElementById("eventName").value.trim();
    const cost = Number(document.getElementById("eventCost").value);
    const benefit = Number(document.getElementById("eventBenefit").value);

    if (
        name === "" ||
        !Number.isSafeInteger(cost) ||
        !Number.isSafeInteger(benefit) ||
        cost <= 0 ||
        benefit <= 0
    ) {
        alert("Please enter valid event details!");
        return;
    }

    const duplicate = playgroundEvents.some(function(event) {
        return event.name.toLowerCase() === name.toLowerCase();
    });

    if (duplicate) {
        alert("This event already exists!");
        return;
    }

    playgroundEvents.push({
        name: name,
        cost: cost,
        benefit: benefit
    });

    savePlaygroundEvents();
    displayPlaygroundEvents();

    document.getElementById("eventName").value = "";
    document.getElementById("eventCost").value = "";
    document.getElementById("eventBenefit").value = "";

    document.getElementById("playgroundResults").innerHTML =
        "<p>Event added successfully. Run an algorithm.</p>";

    document.getElementById("playgroundComparison").innerHTML = "";
}


// =====================================
// DISPLAY EVENTS
// =====================================

function displayPlaygroundEvents() {

    const table = document.getElementById("eventTableBody");

    if (!table) return;

    table.innerHTML = "";

    if (playgroundEvents.length === 0) {

        table.innerHTML =
            "<tr><td colspan='4'>No events added yet.</td></tr>";

        return;
    }

    playgroundEvents.forEach(function(event, index) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = event.name;

        const costCell = document.createElement("td");
        costCell.textContent = "₹" + event.cost;

        const benefitCell = document.createElement("td");
        benefitCell.textContent = event.benefit;

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            deletePlaygroundEvent(index);
        };

        actionCell.appendChild(deleteButton);

        row.append(
            nameCell,
            costCell,
            benefitCell,
            actionCell
        );

        table.appendChild(row);

    });
}


// =====================================
// DELETE EVENT
// =====================================

function deletePlaygroundEvent(index) {

    playgroundEvents.splice(index, 1);

    savePlaygroundEvents();
    displayPlaygroundEvents();

    document.getElementById("playgroundResults").innerHTML =
        "<p>Event deleted. Run an algorithm again.</p>";

    document.getElementById("playgroundComparison").innerHTML = "";
}


// =====================================
// BRUTE FORCE
// =====================================

function bruteForce(events, budget) {

    let bestBenefit = 0;
    let bestCost = 0;
    let bestEvents = [];
    let operations = 0;

    const n = events.length;

    for (let mask = 0; mask < Math.pow(2, n); mask++) {

        let totalCost = 0;
        let totalBenefit = 0;
        let selected = [];

        for (let i = 0; i < n; i++) {

            operations++;

            if (mask & (1 << i)) {

                totalCost += events[i].cost;
                totalBenefit += events[i].benefit;

                selected.push(events[i].name);
            }
        }

        if (
            totalCost <= budget &&
            totalBenefit > bestBenefit
        ) {

            bestBenefit = totalBenefit;
            bestCost = totalCost;
            bestEvents = selected;
        }
    }

    return {
        cost: bestCost,
        benefit: bestBenefit,
        selected: bestEvents,
        operations: operations
    };
}


// =====================================
// DIVIDE AND CONQUER
// MEET IN THE MIDDLE
// =====================================

function divideConquer(events, budget) {

    const middle = Math.floor(events.length / 2);

    const left = events.slice(0, middle);
    const right = events.slice(middle);

    let operations = 0;

    function generateSubsets(arr) {

        let subsets = [];

        for (let mask = 0; mask < Math.pow(2, arr.length); mask++) {

            let cost = 0;
            let benefit = 0;
            let selected = [];

            for (let i = 0; i < arr.length; i++) {

                operations++;

                if (mask & (1 << i)) {

                    cost += arr[i].cost;
                    benefit += arr[i].benefit;

                    selected.push(arr[i].name);
                }
            }

            if (cost <= budget) {

                subsets.push({
                    cost: cost,
                    benefit: benefit,
                    selected: selected
                });
            }
        }

        return subsets;
    }

    const leftSubsets = generateSubsets(left);
    const rightSubsets = generateSubsets(right);

    rightSubsets.sort(function(a, b) {
        return a.cost - b.cost;
    });

    let bestRight = [];
    let currentBest = null;

    for (const item of rightSubsets) {

        operations++;

        if (!currentBest || item.benefit > currentBest.benefit) {
            currentBest = item;
        }

        bestRight.push(currentBest);
    }

    let bestCost = 0;
    let bestBenefit = 0;
    let bestEvents = [];

    for (const leftItem of leftSubsets) {

        const remaining = budget - leftItem.cost;

        let low = 0;
        let high = rightSubsets.length - 1;
        let answer = -1;

        while (low <= high) {

            operations++;

            const mid = Math.floor((low + high) / 2);

            if (rightSubsets[mid].cost <= remaining) {

                answer = mid;
                low = mid + 1;

            } else {

                high = mid - 1;
            }
        }

        let rightItem;

        if (answer >= 0) {
            rightItem = bestRight[answer];
        } else {
            rightItem = {
                cost: 0,
                benefit: 0,
                selected: []
            };
        }

        const totalCost = leftItem.cost + rightItem.cost;
        const totalBenefit = leftItem.benefit + rightItem.benefit;

        if (totalBenefit > bestBenefit) {

            bestBenefit = totalBenefit;
            bestCost = totalCost;

            bestEvents = leftItem.selected.concat(rightItem.selected);
        }
    }

    return {
        cost: bestCost,
        benefit: bestBenefit,
        selected: bestEvents,
        operations: operations
    };
}


// =====================================
// DYNAMIC PROGRAMMING
// =====================================

function dynamicProgramming(events, budget) {

    const n = events.length;

    const dp = Array.from(
        { length: n + 1 },
        function() {
            return new Array(budget + 1).fill(0);
        }
    );

    let operations = 0;

    // BUILD DP TABLE

    for (let i = 1; i <= n; i++) {

        const event = events[i - 1];

        for (let w = 0; w <= budget; w++) {

            operations++;

            if (event.cost <= w) {

                dp[i][w] = Math.max(
                    dp[i - 1][w],
                    event.benefit + dp[i - 1][w - event.cost]
                );

            } else {

                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    // FIND SELECTED EVENTS

    let selected = [];
    let totalCost = 0;
    let w = budget;

    for (let i = n; i > 0; i--) {

        if (dp[i][w] !== dp[i - 1][w]) {

            const event = events[i - 1];

            selected.push(event.name);

            totalCost += event.cost;

            w -= event.cost;
        }
    }

    selected.reverse();

    return {
        cost: totalCost,
        benefit: dp[n][budget],
        selected: selected,
        operations: operations
    };
}


// =====================================
// GREEDY
// =====================================

function greedy(events, budget) {

    const sortedEvents = [...events].sort(function(a, b) {

        return (b.benefit / b.cost) -
            (a.benefit / a.cost);

    });

    let totalCost = 0;
    let totalBenefit = 0;
    let selected = [];
    let operations = 0;

    for (const event of sortedEvents) {

        operations++;

        if (totalCost + event.cost <= budget) {

            totalCost += event.cost;
            totalBenefit += event.benefit;

            selected.push(event.name);
        }
    }

    return {
        cost: totalCost,
        benefit: totalBenefit,
        selected: selected,
        operations: operations
    };
}


// =====================================
// VALIDATE BUDGET
// =====================================

function getValidBudget() {

    const budget = Number(document.getElementById("budget").value);

    if (
        !Number.isSafeInteger(budget) ||
        budget <= 0
    ) {

        alert("Please enter a valid whole-number budget!");

        return null;
    }

    if (playgroundEvents.length === 0) {

        alert("Please add at least one event!");

        return null;
    }

    return budget;
}


// =====================================
// RUN SELECTED ALGORITHM
// =====================================

function runPlaygroundAlgorithm() {

    const budget = getValidBudget();

    if (budget === null) return;

    const algorithm = document.getElementById("algorithmSelect").value;

    if (
        (algorithm === "brute" || algorithm === "divide") &&
        playgroundEvents.length > 20
    ) {

        alert("Use 20 or fewer events for these algorithms.");

        return;
    }

    if (algorithm === "dp" && budget > 100000) {

        alert("For DP, use a budget up to 100000.");

        return;
    }

    const startTime = performance.now();

    let result;
    let algorithmName;

    if (algorithm === "brute") {

        result = bruteForce(playgroundEvents, budget);
        algorithmName = "Brute Force";

    } else if (algorithm === "divide") {

        result = divideConquer(playgroundEvents, budget);
        algorithmName = "Divide and Conquer";

    } else if (algorithm === "dp") {

        result = dynamicProgramming(playgroundEvents, budget);
        algorithmName = "Dynamic Programming";

    } else {

        result = greedy(playgroundEvents, budget);
        algorithmName = "Greedy";
    }

    const endTime = performance.now();

    const executionTime = (endTime - startTime).toFixed(4);

    displayPlaygroundResults(
        algorithmName,
        result,
        budget,
        executionTime
    );
}


// =====================================
// DISPLAY RESULTS
// =====================================

function displayPlaygroundResults(name, result, budget, time) {

    const output = document.getElementById("playgroundResults");

    output.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = name + " Result";

    const details = [
        "Total Cost: ₹" + result.cost,
        "Total Benefit: " + result.benefit,
        "Remaining Budget: ₹" + (budget - result.cost),
        "Operations: " + result.operations,
        "Execution Time: " + time + " ms"
    ];

    output.appendChild(title);

    details.forEach(function(detail) {

        const p = document.createElement("p");
        p.textContent = detail;

        output.appendChild(p);
    });

    const selectedTitle = document.createElement("h4");
    selectedTitle.textContent = "Selected Events:";

    output.appendChild(selectedTitle);

    const list = document.createElement("ul");

    if (result.selected.length === 0) {

        const item = document.createElement("li");
        item.textContent = "No events selected.";

        list.appendChild(item);

    } else {

        result.selected.forEach(function(event) {

            const item = document.createElement("li");
            item.textContent = event;

            list.appendChild(item);
        });
    }

    output.appendChild(list);
}


// =====================================
// COMPARE ALL ALGORITHMS
// =====================================

function comparePlaygroundAlgorithms() {

    const budget = getValidBudget();

    if (budget === null) return;

    if (playgroundEvents.length > 20) {

        alert("Use 20 or fewer events for comparison.");

        return;
    }

    if (budget > 100000) {

        alert("Please enter a budget up to 100000.");

        return;
    }

    const algorithms = [

        {
            name: "Brute Force",
            fn: bruteForce
        },

        {
            name: "Divide and Conquer",
            fn: divideConquer
        },

        {
            name: "Dynamic Programming",
            fn: dynamicProgramming
        },

        {
            name: "Greedy",
            fn: greedy
        }

    ];

    let results = [];

    algorithms.forEach(function(algorithm) {

        const startTime = performance.now();

        const result = algorithm.fn(playgroundEvents, budget);

        const endTime = performance.now();

        results.push({

            name: algorithm.name,
            cost: result.cost,
            benefit: result.benefit,
            operations: result.operations,
            time: (endTime - startTime).toFixed(4),
            selected: result.selected

        });

    });

    displayPlaygroundComparison(results, budget);
}


// =====================================
// DISPLAY COMPARISON TABLE
// =====================================

function displayPlaygroundComparison(results, budget) {

    const output = document.getElementById("playgroundComparison");

    let html = "";

    html += "<h3>Algorithm Comparison</h3>";

    html += "<div class='table-wrapper'>";
    html += "<table>";

    html += "<thead>";
    html += "<tr>";
    html += "<th>Algorithm</th>";
    html += "<th>Total Cost</th>";
    html += "<th>Benefit</th>";
    html += "<th>Remaining Budget</th>";
    html += "<th>Operations</th>";
    html += "<th>Time (ms)</th>";
    html += "</tr>";
    html += "</thead>";

    html += "<tbody>";

    results.forEach(function(result) {

        html += "<tr>";

        html += "<td>" + result.name + "</td>";
        html += "<td>₹" + result.cost + "</td>";
        html += "<td>" + result.benefit + "</td>";
        html += "<td>₹" + (budget - result.cost) + "</td>";
        html += "<td>" + result.operations + "</td>";
        html += "<td>" + result.time + "</td>";

        html += "</tr>";

    });

    html += "</tbody>";
    html += "</table>";
    html += "</div>";

    html += "<h3>Selected Events</h3>";

    results.forEach(function(result) {

        html += "<p>";
        html += "<strong>" + result.name + ":</strong> ";

        if (result.selected.length > 0) {

            html += result.selected.join(", ");

        } else {

            html += "No events selected";
        }

        html += "</p>";

    });

    html += "<p>";
    html += "<strong>Note:</strong> ";
    html += "Greedy is a heuristic algorithm and may not always produce the optimal result.";
    html += "</p>";

    output.innerHTML = html;
}


// =====================================
// CLEAR ALL
// =====================================

function clearPlayground() {

    playgroundEvents = [];

    savePlaygroundEvents();

    document.getElementById("budget").value = "";
    document.getElementById("eventName").value = "";
    document.getElementById("eventCost").value = "";
    document.getElementById("eventBenefit").value = "";

    document.getElementById("algorithmSelect").value = "brute";

    document.getElementById("playgroundResults").innerHTML =
        "<p>Your algorithm results will appear here.</p>";

    document.getElementById("playgroundComparison").innerHTML = "";

    displayPlaygroundEvents();
}


// =====================================
// INITIAL DISPLAY
// =====================================

displayPlaygroundEvents();


// =====================================
// MAKE FUNCTIONS AVAILABLE TO HTML
// =====================================

window.addPlaygroundEvent = addPlaygroundEvent;
window.deletePlaygroundEvent = deletePlaygroundEvent;
window.runPlaygroundAlgorithm = runPlaygroundAlgorithm;
window.clearPlayground = clearPlayground;
window.comparePlaygroundAlgorithms = comparePlaygroundAlgorithms;
// =====================================
// LOAD SAMPLE EVENTS
// =====================================

function loadSampleEvents() {

    playgroundEvents = [
        {
            name: "Hackathon",
            cost: 10000,
            benefit: 90
        },
        {
            name: "DJ Night",
            cost: 15000,
            benefit: 100
        },
        {
            name: "Gaming",
            cost: 5000,
            benefit: 60
        },
        {
            name: "Workshop",
            cost: 8000,
            benefit: 80
        },
        {
            name: "Treasure Hunt",
            cost: 4000,
            benefit: 50
        }
    ];

    savePlaygroundEvents();

    displayPlaygroundEvents();

    document.getElementById("budget").value = 25000;

    document.getElementById("playgroundResults").innerHTML =
        "<p>Sample events loaded successfully!</p>";

    document.getElementById("playgroundComparison").innerHTML = "";
}

window.loadSampleEvents = loadSampleEvents;