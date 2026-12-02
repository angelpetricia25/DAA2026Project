// ======================================================
// SMARTBITE - COMPLETE JAVASCRIPT
// Four Route Optimization Algorithms
// ======================================================


// ======================================================
// COMMON HELPER FUNCTIONS
// ======================================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


function getRestaurantName() {

    return document.getElementById("restaurantName").value.trim()
        || "Restaurant";

}


function getRouteNames(route) {

    const restaurantName = getRestaurantName();

    return route.map(index => {

        if (index === 0) {
            return restaurantName;
        }

        return "Customer " + String.fromCharCode(64 + index);

    });

}


function calculateRouteDistance(route, matrix) {

    let distance = 0;

    for (let i = 0; i < route.length - 1; i++) {

        distance += matrix[route[i]][route[i + 1]];

    }

    return distance;

}


// ======================================================
// GENERATE DISTANCE MATRIX
// ======================================================

function generateInputs() {

    const countInput = document.getElementById("customerCount");
    const count = Number(countInput.value);

    if (
        countInput.value.trim() === "" ||
        !Number.isInteger(count) ||
        count < 2 ||
        count > 9
    ) {

        alert("Please enter a whole number between 2 and 9.");
        return;

    }

    const names = [getRestaurantName()];

    for (let i = 0; i < count; i++) {

        names.push("Customer " + String.fromCharCode(65 + i));

    }

    let html = `

        <h3>Distance Matrix (KM)</h3>

        <p class="section-description">
            Enter the distance between every pair of locations.
            Distances must be equal in both directions.
        </p>

        <table class="distance-table">

            <tr>
                <th>Location</th>

    `;

    names.forEach(name => {

        html += `<th>${escapeHTML(name)}</th>`;

    });

    html += `</tr>`;

    for (let i = 0; i <= count; i++) {

        html += `<tr>`;

        html += `<th>${escapeHTML(names[i])}</th>`;

        for (let j = 0; j <= count; j++) {

            if (i === j) {

                html += `

                    <td>
                        <input type="number" value="0" disabled>
                    </td>

                `;

            } else {

                html += `

                    <td>

                        <input
                            type="number"
                            id="d${i}_${j}"
                            min="0"
                            step="any"
                            placeholder="KM"
                            required
                        >

                    </td>

                `;

            }

        }

        html += `</tr>`;

    }

    html += `</table>`;

    document.getElementById("matrixArea").innerHTML = html;

    document.getElementById("result").innerHTML = "";

    const visualization =
        document.getElementById("routeVisualization");

    if (visualization) {

        visualization.innerHTML =
            "<p>Run an algorithm to view the delivery route.</p>";

    }

}


// ======================================================
// GET DISTANCE MATRIX
// ======================================================

function getDistanceMatrix(count) {

    let matrix = [];

    for (let i = 0; i <= count; i++) {

        matrix[i] = [];

        for (let j = 0; j <= count; j++) {

            if (i === j) {

                matrix[i][j] = 0;

            } else {

                const input = document.getElementById(`d${i}_${j}`);

                if (!input || input.value.trim() === "") {

                    throw new Error(
                        "Please enter all distances in the matrix."
                    );

                }

                const value = Number(input.value);

                if (!Number.isFinite(value) || value < 0) {

                    throw new Error(
                        "Distances must be valid non-negative numbers."
                    );

                }

                matrix[i][j] = value;

            }

        }

    }

    // Check symmetric distances

    for (let i = 0; i <= count; i++) {

        for (let j = i + 1; j <= count; j++) {

            if (
                Math.abs(matrix[i][j] - matrix[j][i]) > 0.000001
            ) {

                throw new Error(
                    "Distance from one location to another must equal the reverse distance."
                );

            }

        }

    }

    return matrix;

}

// ======================================================
// ALGORITHM 1: BRUTE FORCE
// ======================================================

function bruteForce(matrix) {

    const startTime = performance.now();

    const n = matrix.length - 1;

    const customers = [];

    for (let i = 1; i <= n; i++) {
        customers.push(i);
    }

    let bestDistance = Infinity;
    let bestRoute = [];

    let steps = [];

    const displayLimit = 100;

    let routesChecked = 0;

    function permute(arr, start) {

        if (start === arr.length) {

            const route = [0, ...arr, 0];

            const distance = calculateRouteDistance(
                route,
                matrix
            );

            routesChecked++;

            // Check whether this is a new best route
            const isNewBest = distance < bestDistance;

            // Check whether this route has the same best distance
            const isEqualBest = !isNewBest &&
                Math.abs(distance - bestDistance) < 0.000001;

            if (isNewBest) {

                bestDistance = distance;
                bestRoute = [...route];

            }

            if (steps.length < displayLimit) {

                steps.push({

                    route: [...route],

                    distance: distance,

                    calculation:
                        "Total distance = " +
                        route.slice(0, -1).map((node, index) =>
                            matrix[node][route[index + 1]]
                        ).join(" + ") +
                        " = " + distance.toFixed(2) + " KM",

                    status: isNewBest
                        ? "New Best Route"
                        : isEqualBest
                            ? "Equal Best Route"
                            : "Route Checked",

                    isNewBest: isNewBest

                });

            }

            return;

        }

        for (let i = start; i < arr.length; i++) {

            [arr[start], arr[i]] = [arr[i], arr[start]];

            permute(arr, start + 1);

            [arr[start], arr[i]] = [arr[i], arr[start]];

        }

    }

    permute(customers, 0);

    const endTime = performance.now();

    return {

        route: bestRoute,

        distance: bestDistance,

        time: endTime - startTime,

        timeComplexity: "O(n!)",

        spaceComplexity: "O(n)",

        steps: steps,

        routesChecked: routesChecked

    };

}

// ======================================================
// ALGORITHM 2: GREEDY NEAREST NEIGHBOUR
// ======================================================

function greedy(matrix) {

    const startTime = performance.now();

    const n = matrix.length - 1;

    let current = 0;

    let visited = new Array(n + 1).fill(false);

    visited[0] = true;

    let route = [0];

    let distance = 0;

    let steps = [];

    while (route.length <= n) {

        let nearest = -1;

        let minimumDistance = Infinity;

        let comparisons = [];

        for (let i = 1; i <= n; i++) {

            if (!visited[i]) {

                const currentDistance = matrix[current][i];

                comparisons.push(
                    getRouteNames([i])[0] +
                    ": " + currentDistance.toFixed(2) + " KM"
                );

                if (currentDistance < minimumDistance) {

                    minimumDistance = currentDistance;
                    nearest = i;

                }

            }

        }

        if (nearest === -1) {
            break;
        }

        distance += minimumDistance;

        visited[nearest] = true;

        route.push(nearest);

        steps.push({

            route: [...route],

            distance: distance,

            calculation:
                "Available Customers: " +
                comparisons.join(" | ") +
                " | Selected: " +
                getRouteNames([nearest])[0] +
                " (" + minimumDistance.toFixed(2) + " KM)" +
                " | Cumulative Distance: " +
                distance.toFixed(2) + " KM",

            status: "Nearest Customer Selected"

        });

        current = nearest;

    }

    // Return to restaurant

    const returnDistance = matrix[current][0];

    distance += returnDistance;

    route.push(0);

    steps.push({

        route: [...route],

        distance: distance,

        calculation:
            "Return to Restaurant: " +
            returnDistance.toFixed(2) +
            " KM | Final Distance: " +
            distance.toFixed(2) + " KM",

        status: "Delivery Completed"

    });

    const endTime = performance.now();

    return {

        route: route,

        distance: distance,

        time: endTime - startTime,

        timeComplexity: "O(n²)",

        spaceComplexity: "O(n)",

        steps: steps

    };

}

// ======================================================
// ALGORITHM 3: DYNAMIC PROGRAMMING
// HELD-KARP BITMASK APPROACH
// With Correct Intermediate Route Reconstruction
// ======================================================

function dynamicProgramming(matrix) {

    const startTime = performance.now();

    const n = matrix.length - 1;

    const totalMasks = 1 << n;

    const dp = new Map();
    const parent = new Map();

    const steps = [];
    const dpTable = [];
    const finalCalculations = [];

    function getKey(mask, last) {
        return mask + "_" + last;
    }

    // ======================================
    // BASE CASES
    // ======================================

    for (let i = 1; i <= n; i++) {

        const mask = 1 << (i - 1);
        const key = getKey(mask, i);

        dp.set(key, matrix[0][i]);
        parent.set(key, 0);

        const customerName = getRouteNames([i])[0];

        dpTable.push({

            subset: "{" + customerName + "}",
            current: i,
            previous: 0,

            calculation:
                "Restaurant → " +
                customerName +
                " = " + matrix[0][i].toFixed(2),

            cost: matrix[0][i],
            status: "Base Case"

        });

        steps.push({

            route: [0, i],
            distance: matrix[0][i],

            calculation:
                matrix[0][i].toFixed(2),

            status: "Base Case"

        });

    }

    // ======================================
    // CALCULATE ALL DP STATES
    // ======================================

    for (let mask = 1; mask < totalMasks; mask++) {

        for (let last = 1; last <= n; last++) {

            const lastBit = 1 << (last - 1);

            if (!(mask & lastBit)) {
                continue;
            }

            const previousMask = mask ^ lastBit;

            if (previousMask === 0) {
                continue;
            }

            let minimumCost = Infinity;
            let bestPrevious = -1;
            let calculation = "";

            // Try all possible previous customers
            for (let previous = 1; previous <= n; previous++) {

                const previousBit = 1 << (previous - 1);

                if (!(previousMask & previousBit)) {
                    continue;
                }

                const previousCost = dp.get(
                    getKey(previousMask, previous)
                );

                const candidate =
                    previousCost + matrix[previous][last];

                if (candidate < minimumCost) {

                    minimumCost = candidate;
                    bestPrevious = previous;

                    calculation =
                        previousCost.toFixed(2) +
                        " + " +
                        matrix[previous][last].toFixed(2) +
                        " = " +
                        candidate.toFixed(2);

                }

            }

            const key = getKey(mask, last);

            dp.set(key, minimumCost);
            parent.set(key, bestPrevious);

            // ======================================
            // GET SUBSET CUSTOMER NAMES
            // ======================================

            const subsetNames = [];

            for (let i = 1; i <= n; i++) {

                if (mask & (1 << (i - 1))) {

                    subsetNames.push(
                        getRouteNames([i])[0]
                    );

                }

            }

            // ======================================
            // RECONSTRUCT ACTUAL PARTIAL ROUTE
            // ======================================

            let partialRoute = [];

            let tempMask = mask;
            let tempLast = last;

            while (tempLast !== 0 && tempLast !== -1) {

                partialRoute.push(tempLast);

                const previous = parent.get(
                    getKey(tempMask, tempLast)
                );

                tempMask ^= 1 << (tempLast - 1);

                tempLast = previous;

            }

            partialRoute.reverse();
            partialRoute.unshift(0);

            // ======================================
            // STORE DP TABLE
            // ======================================

            dpTable.push({

                subset: "{" + subsetNames.join(", ") + "}",

                current: last,

                previous: bestPrevious,

                calculation: calculation,

                cost: minimumCost,

                status: "State Calculated"

            });

            // ======================================
            // STORE INTERMEDIATE RESULT
            // ======================================

            if (steps.length < 100) {

                steps.push({

                    route: [...partialRoute],

                    distance: minimumCost,

                    calculation:
                        "Subset " +
                        subsetNames.join(", ") +
                        " | " + calculation,

                    status: "DP State Calculated"

                });

            }

        }

    }

    // ======================================
    // FIND FINAL MINIMUM ROUTE COST
    // ======================================

    const fullMask = totalMasks - 1;

    let bestDistance = Infinity;
    let bestLast = -1;

    for (let last = 1; last <= n; last++) {

        const currentCost = dp.get(
            getKey(fullMask, last)
        );

        const totalCost =
            currentCost + matrix[last][0];

        finalCalculations.push({

            lastNode: last,

            calculation:
                currentCost.toFixed(2) +
                " + " +
                matrix[last][0].toFixed(2) +
                " = " +
                totalCost.toFixed(2),

            distance: totalCost

        });

        if (totalCost < bestDistance) {

            bestDistance = totalCost;
            bestLast = last;

        }

    }

    // ======================================
    // RECONSTRUCT FINAL OPTIMAL ROUTE
    // ======================================

    let route = [];

    let mask = fullMask;
    let last = bestLast;

    while (last !== 0 && last !== -1) {

        route.push(last);

        const previous = parent.get(
            getKey(mask, last)
        );

        mask ^= 1 << (last - 1);

        last = previous;

    }

    route.reverse();

    route = [0, ...route, 0];

    // ======================================
    // FINAL ROUTE CALCULATION
    // ======================================

    const finalCalculation = route
        .slice(0, -1)
        .map((node, index) =>
            matrix[node][route[index + 1]].toFixed(2)
        )
        .join(" + ");

    steps.push({

        route: [...route],

        distance: bestDistance,

        calculation:
            finalCalculation +
            " = " +
            bestDistance.toFixed(2),

        status: "Optimal Route 🏆"

    });

    const endTime = performance.now();

    return {

        route: route,

        distance: bestDistance,

        time: endTime - startTime,

        timeComplexity: "O(n² × 2ⁿ)",

        spaceComplexity: "O(n × 2ⁿ)",

        steps: steps,

        dpTable: dpTable,

        finalCalculations: finalCalculations

    };

}


// ======================================
// HELPER: GET CUSTOMER NUMBER
// ======================================

function getCustomerNumber(name) {

    if (name === "Restaurant") {
        return 0;
    }

    const letter = name.slice(-1);

    return letter.charCodeAt(0) - 64;

}

// ======================================================
// ALGORITHM 4: DIVIDE AND CONQUER
// HEURISTIC APPROACH
// ======================================================

function divideConquer(matrix) {

    const startTime = performance.now();

    const n = matrix.length - 1;

    const customers = [];

    for (let i = 1; i <= n; i++) {
        customers.push(i);
    }

    let steps = [];

    // Calculate distance between consecutive customers
    function openPathDistance(route) {

        let total = 0;

        for (let i = 0; i < route.length - 1; i++) {
            total += matrix[route[i]][route[i + 1]];
        }

        return total;
    }

    // Divide and combine customer groups
    function divide(arr) {

        if (arr.length <= 1) {
            return [...arr];
        }

        const middle = Math.floor(arr.length / 2);

        // Divide into two smaller groups
        const left = divide(arr.slice(0, middle));

        const right = divide(arr.slice(middle));

        // Generate possible combinations
        // Consider both group orders and their reversals

        const leftForward = [...left];
        const leftReverse = [...left].reverse();

        const rightForward = [...right];
        const rightReverse = [...right].reverse();

        const candidates = [

            [...leftForward, ...rightForward],
            [...leftForward, ...rightReverse],
            [...leftReverse, ...rightForward],
            [...leftReverse, ...rightReverse],

            [...rightForward, ...leftForward],
            [...rightForward, ...leftReverse],
            [...rightReverse, ...leftForward],
            [...rightReverse, ...leftReverse]

        ];

        // Remove duplicate combinations
        const uniqueCandidates = [
            ...new Map(
                candidates.map(candidate => [
                    candidate.join(","),
                    candidate
                ])
            ).values()
        ];

        let bestRoute = uniqueCandidates[0];

        let bestCost = Infinity;

        let candidateResults = [];

        // Evaluate each unique combination
        uniqueCandidates.forEach(candidate => {

            const cost = openPathDistance(candidate);

            candidateResults.push({

                route: [...candidate],

                distance: cost,

                calculation:
                    candidate.join(" → ") +
                    " | Internal distance = " +
                    cost.toFixed(2) + " KM",

                status: "Combination Evaluated"

            });

            if (cost < bestCost) {

                bestCost = cost;

                bestRoute = [...candidate];

            }

        });

        // Identify the best combination
        const bestIndex = candidateResults.findIndex(
            result =>
                result.route.join(",") === bestRoute.join(",")
        );

        candidateResults.forEach((result, index) => {

            if (index === bestIndex) {
                result.status = "Best Combination Selected";
            }

            steps.push(result);

        });

        return bestRoute;

    }

    // Apply divide and conquer
    const customerRoute = divide(customers);

    // Add restaurant at the beginning and end
    const route = [0, ...customerRoute, 0];

    // Calculate complete delivery distance
    let distance = 0;

    for (let i = 0; i < route.length - 1; i++) {

        distance += matrix[route[i]][route[i + 1]];

    }

    // Add final result
    steps.push({

        route: [...route],

        distance: distance,

        calculation:
            "Complete route including restaurant start and return = " +
            distance.toFixed(2) + " KM",

        status: "Final Route Selected"

    });

    const endTime = performance.now();

    return {

        route: route,

        distance: distance,

        time: endTime - startTime,

        timeComplexity: "O(n log n)",

        spaceComplexity: "O(n log n)",

        steps: steps

    };

}

// ======================================================
// ALGORITHM EXPLANATIONS
// ======================================================

const algorithmDetails = {

    brute: {

        name: "Brute Force",

        description:
            "Brute Force checks every possible delivery route and selects the route with the minimum total distance.",

        steps: [

            "Start from the restaurant.",

            "Generate all possible arrangements of customers.",

            "Calculate the total distance of each route.",

            "Compare the distances of all possible routes.",

            "Select the route with the minimum distance.",

            "Return to the restaurant."

        ],

        time: "O(n!)",

        space: "O(n)"

    },

    greedy: {

        name: "Greedy Algorithm",

        description:
            "Greedy selects the nearest unvisited customer at every step to construct a delivery route.",

        steps: [

            "Start from the restaurant.",

            "Find the nearest unvisited customer.",

            "Travel to that customer.",

            "Mark the customer as visited.",

            "Repeat until all customers are visited.",

            "Return to the restaurant."

        ],

        time: "O(n²)",

        space: "O(n)"

    },

    dp: {

        name: "Dynamic Programming",

        description:
            "Dynamic Programming uses previously calculated subproblem results to find the optimal delivery route using bitmasks.",

        steps: [

            "Start from the restaurant.",

            "Represent visited customers using bitmasks.",

            "Calculate the minimum distance for smaller subproblems.",

            "Store calculated results in a DP table.",

            "Reuse previously calculated results.",

            "Find the minimum total delivery distance.",

            "Reconstruct the optimal route and return to the restaurant."

        ],

        time: "O(n² × 2ⁿ)",

        space: "O(n × 2ⁿ)"

    },

    divide: {

        name: "Divide and Conquer",

        description:
            "Divide and Conquer divides customers into smaller groups, solves each group recursively and combines their routes using a heuristic. It does not guarantee the globally optimal route.",

        steps: [

            "Start with all customers.",

            "Divide the customers into two smaller groups.",

            "Recursively find a route for each group.",

            "Combine the smaller routes in different orders.",

            "Compare the possible combined routes.",

            "Select the best combination based on distance.",

            "Return the final delivery route."

        ],

        time: "O(n log n)",

        space: "O(n log n)"

    }

};


// ======================================================
// DISPLAY ALGORITHM EXPLANATION
// ======================================================

function displayAlgorithmExplanation(algorithm) {

    const container = document.getElementById(
        "algorithmExplanation"
    );

    if (!container) return;

    if (algorithm === "all") {

        let html = "";

        Object.keys(algorithmDetails).forEach(key => {

            html += createExplanationCard(
                algorithmDetails[key]
            );

        });

        container.innerHTML = html;

        return;

    }

    const details = algorithmDetails[algorithm];

    if (!details) {

        container.innerHTML =
            "<p>Select an algorithm to view its explanation.</p>";

        return;

    }

    container.innerHTML = createExplanationCard(details);

}


// ======================================================
// CREATE EXPLANATION CARD
// ======================================================

function createExplanationCard(details) {

    let stepsHTML = "";

    details.steps.forEach((step, index) => {

        stepsHTML += `

            <li>
                <strong>Step ${index + 1}:</strong>
                ${escapeHTML(step)}
            </li>

        `;

    });

    return `

        <div class="algorithm-explanation-card">

            <h3>${escapeHTML(details.name)}</h3>

            <p>${escapeHTML(details.description)}</p>

            <h4>Working Steps</h4>

            <ol>${stepsHTML}</ol>

            <h4>Complexity Analysis</h4>

            <div class="complexity-container">

                <div class="complexity-box">
                    <strong>Time Complexity</strong>
                    <p>${details.time}</p>
                </div>

                <div class="complexity-box">
                    <strong>Space Complexity</strong>
                    <p>${details.space}</p>
                </div>

            </div>

        </div>

    `;

}


// ======================================================
// UPDATE EXPLANATION WHEN ALGORITHM CHANGES
// ======================================================

document.addEventListener("DOMContentLoaded", function() {

    const algorithmSelect = document.getElementById("algorithm");

    if (algorithmSelect) {

        displayAlgorithmExplanation(algorithmSelect.value);

        algorithmSelect.addEventListener("change", function() {

            displayAlgorithmExplanation(this.value);

        });

    }

});


// ======================================================
// OPTIMIZE ROUTE
// ======================================================

function optimizeRoute() {

    try {

        const countInput =
            document.getElementById("customerCount");

        const count = Number(countInput.value);

        if (
            countInput.value.trim() === "" ||
            !Number.isInteger(count) ||
            count < 2 ||
            count > 9
        ) {

            throw new Error(
                "Generate a matrix for 2 to 9 customers first."
            );

        }

        const matrix = getDistanceMatrix(count);

        const algorithmSelect =
            document.getElementById("algorithm");

        const selectedAlgorithm = algorithmSelect.value;

        displayAlgorithmExplanation(selectedAlgorithm);

        let results = [];

        if (
            selectedAlgorithm === "brute" ||
            selectedAlgorithm === "all"
        ) {

            results.push({

                name: "Brute Force",

                result: bruteForce(matrix),

                complexity: "O(n!)",

                space: "O(n)"

            });

        }

        if (
            selectedAlgorithm === "greedy" ||
            selectedAlgorithm === "all"
        ) {

            results.push({

                name: "Greedy",

                result: greedy(matrix),

                complexity: "O(n²)",

                space: "O(n)"

            });

        }

        if (
            selectedAlgorithm === "dp" ||
            selectedAlgorithm === "all"
        ) {

            results.push({

                name: "Dynamic Programming",

                result: dynamicProgramming(matrix),

                complexity: "O(n² × 2ⁿ)",

                space: "O(n × 2ⁿ)"

            });

        }

        if (
            selectedAlgorithm === "divide" ||
            selectedAlgorithm === "all"
        ) {

            results.push({

                name: "Divide and Conquer",

                result: divideConquer(matrix),

                complexity: "O(n log n)",

                space: "O(n log n)"

            });

        }

        if (results.length === 0) {

            throw new Error("Please select a valid algorithm.");

        }

        displayResults(results, matrix);

    }

    catch (error) {

        alert(error.message);

    }

}


// ======================================================
// DISPLAY RESULTS
// WITH OVERALL BEST DISTANCE BANNER
// ======================================================

function displayResults(results, matrix) {

    const comparingAll = results.length === 4;

    const bestDistance = Math.min(
        ...results.map(item => item.result.distance)
    );

    const bestAlgorithms = results.filter(item =>

        Math.abs(item.result.distance - bestDistance) < 0.000001

    );

    let html = "";

    // Overall best distance banner

    if (comparingAll) {

        html += `

            <div class="overall-best-banner">

                <h2>🏆 Overall Best Distance</h2>

                <div class="best-distance-value">
                    ${bestDistance.toFixed(2)} KM
                </div>

                <p>Best performing algorithm(s):</p>

                <div class="best-algorithm-list">

                    ${bestAlgorithms.map(item => `

                        <span class="best-algorithm-tag">
                            ${escapeHTML(item.name)}
                        </span>

                    `).join("")}

                </div>

            </div>

        `;

    }

    // Result cards

    html += `<div class="comparison-container">`;

    results.forEach(item => {

        const routeNames = getRouteNames(item.result.route);

        html += `

            <div class="comparison-card">

                <h3>${escapeHTML(item.name)}</h3>

                <p><strong>Delivery Route:</strong></p>

                <p class="route-text">
                    ${routeNames.map(escapeHTML).join(" → ")}
                </p>

                <p>
                    <strong>Total Distance:</strong>
                    ${item.result.distance.toFixed(2)} KM
                </p>

                <p>
                    <strong>Execution Time:</strong>
                    ${item.result.time.toFixed(4)} ms
                </p>

                <p>
                    <strong>Time Complexity:</strong>
                    ${item.complexity}
                </p>

                <p>
                    <strong>Space Complexity:</strong>
                    ${item.space}
                </p>

            </div>

        `;

    });

    html += `</div>`;

    // Intermediate results

    results.forEach(item => {

        if (item.result.steps && item.result.steps.length > 0) {

            html += createIntermediateResultsHTML(item);

        }

    });

    // Distance comparison chart

    html += `

        <h2 style="margin-top:50px;">
            Algorithm Distance Comparison
        </h2>

        <div class="chart-container">

    `;

    const maxDistance = Math.max(
        ...results.map(item => item.result.distance),
        0.000001
    );

    results.forEach(item => {

        const percentage =
            (item.result.distance / maxDistance) * 100;

        html += `

            <div class="chart-row">

                <p>${escapeHTML(item.name)}</p>

                <div class="chart-background">

                    <div
                        class="chart-bar"
                        style="width:${percentage}%">

                        ${item.result.distance.toFixed(2)} KM

                    </div>

                </div>

            </div>

        `;

    });

    html += `</div>`;

    // Execution time comparison

    html += `

        <h2 style="margin-top:50px;">
            Execution Time Comparison
        </h2>

        <div class="chart-container">

    `;

    const maxTime = Math.max(
        ...results.map(item => item.result.time),
        0.000001
    );

    results.forEach(item => {

        const percentage = Math.max(
            2,
            (item.result.time / maxTime) * 100
        );

        html += `

            <div class="chart-row">

                <p>${escapeHTML(item.name)}</p>

                <div class="chart-background">

                    <div
                        class="chart-bar"
                        style="width:${percentage}%">

                        ${item.result.time.toFixed(4)} ms

                    </div>

                </div>

            </div>

        `;

    });

    html += `</div>`;

    document.getElementById("result").innerHTML = html;

    // Visualize the shortest route among selected algorithms

    const bestItem = results.reduce((best, current) => {

        return current.result.distance < best.result.distance
            ? current
            : best;

    });

    drawRouteVisualization(

        bestItem.result.route,

        getRouteNames(bestItem.result.route),

        matrix

    );

}


// ======================================================
// DELIVERY ROUTE VISUALIZATION
// ======================================================

function drawRouteVisualization(route, labels, matrix) {

    const container = document.getElementById("routeVisualization");

    if (!container || !route || route.length < 2) {
        return;
    }

    const width = 850;
    const height = 400;

    const centerX = width / 2;
    const centerY = height / 2;

    const radiusX = 310;
    const radiusY = 140;

    const uniqueRoute = route.slice(0, -1);

    const nameByNode = {};

    route.forEach((node, index) => {

        nameByNode[node] = labels[index];

    });

    const points = uniqueRoute.map((node, index) => {

        const angle =
            (2 * Math.PI * index) / uniqueRoute.length
            - Math.PI / 2;

        return {

            x: centerX + radiusX * Math.cos(angle),

            y: centerY + radiusY * Math.sin(angle),

            node: node,

            name: nameByNode[node]

        };

    });

    let svg = `

        <svg
            viewBox="0 0 ${width} ${height}"
            xmlns="http://www.w3.org/2000/svg">

            <defs>

                <marker
                    id="routeArrow"
                    markerWidth="10"
                    markerHeight="10"
                    refX="8"
                    refY="3"
                    orient="auto">

                    <polygon
                        points="0 0, 10 3, 0 6"
                        fill="#e76f00"/>

                </marker>

            </defs>

    `;

    for (let i = 0; i < points.length; i++) {

        const start = points[i];

        const end = points[(i + 1) % points.length];

        const dx = end.x - start.x;
        const dy = end.y - start.y;

        const length = Math.sqrt(dx * dx + dy * dy);

        if (length === 0) continue;

        const offset = 30;

        const x1 = start.x + (dx / length) * offset;
        const y1 = start.y + (dy / length) * offset;

        const x2 = end.x - (dx / length) * offset;
        const y2 = end.y - (dy / length) * offset;

        const distance = matrix[start.node][end.node];

        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;

        const perpendicularX = -dy / length;
        const perpendicularY = dx / length;

        const labelX = midX + perpendicularX * 20;
        const labelY = midY + perpendicularY * 20;

        svg += `

            <line
                x1="${x1}"
                y1="${y1}"
                x2="${x2}"
                y2="${y2}"
                stroke="#e76f00"
                stroke-width="3"
                marker-end="url(#routeArrow)"
            />

            <rect
                x="${labelX - 32}"
                y="${labelY - 13}"
                width="64"
                height="25"
                rx="8"
                fill="#fff0df"
            />

            <text
                x="${labelX}"
                y="${labelY + 5}"
                text-anchor="middle"
                font-size="13"
                font-weight="bold"
                fill="#c65a00">

                ${distance.toFixed(2)} KM

            </text>

        `;

    }

    points.forEach(point => {

        const isRestaurant = point.node === 0;

        svg += `

            <circle
                cx="${point.x}"
                cy="${point.y}"
                r="27"
                fill="${isRestaurant ? "#e76f00" : "#fff0df"}"
                stroke="#e76f00"
                stroke-width="3"
            />

            <text
                x="${point.x}"
                y="${point.y + 5}"
                text-anchor="middle"
                font-size="14"
                font-weight="bold"
                fill="${isRestaurant ? "white" : "#333"}">

                ${isRestaurant ? "R" : "C" + point.node}

            </text>

            <text
                x="${point.x}"
                y="${point.y + 47}"
                text-anchor="middle"
                font-size="14"
                font-weight="bold"
                fill="#333">

                ${escapeHTML(point.name)}

            </text>

        `;

    });

    svg += `</svg>`;

    container.innerHTML = svg;

}


// ======================================================
// DISPLAY INTERMEDIATE RESULTS
// ======================================================

function createIntermediateResultsHTML(item) {

    const result = item.result;

    const steps = result.steps || [];

    let html = `

        <div class="intermediate-results">

            <h2>
                Intermediate Results - ${escapeHTML(item.name)}
            </h2>

            <p>
                The following table shows the intermediate calculations
                and their results.
            </p>

            <div class="table-responsive">

                <table class="complexity-table">

                    <thead>

                        <tr>
                            <th>Step</th>
                            <th>Delivery Route</th>
                            <th>Calculation</th>
                            <th>Distance (KM)</th>
                            <th>Status</th>
                        </tr>

                    </thead>

                    <tbody>

    `;

    const displayLimit = 100;

    steps.slice(0, displayLimit).forEach((step, index) => {

        const routeNames = getRouteNames(step.route || []);

        let status = step.status || "Step Completed";

        if (step.isNewBest === true) {
            status = "New Best Route 🏆";
        }

        html += `

            <tr>

                <td>${index + 1}</td>

                <td>
                    ${routeNames.map(escapeHTML).join(" → ")}
                </td>

                <td>
                    ${step.calculation
                        ? escapeHTML(String(step.calculation))
                        : "—"}
                </td>

                <td>
                    ${Number(step.distance || 0).toFixed(2)} KM
                </td>

                <td>
                    <span class="yes">
                        ${escapeHTML(status)}
                    </span>
                </td>

            </tr>

        `;

    });

    html += `

                    </tbody>

                </table>

            </div>

    `;

    if (steps.length > displayLimit) {

        html += `

            <p>
                Showing the first ${displayLimit} steps
                out of ${steps.length} total steps.
            </p>

        `;

    }

    // DP table

    if (result.dpTable && result.dpTable.length > 0) {

        html += `

            <h2>Dynamic Programming - DP Table</h2>

            <p>
                The table shows the minimum cost calculated
                for each subset of customers and current customer.
            </p>

            <div class="table-responsive">

                <table class="complexity-table">

                    <thead>

                        <tr>
                            <th>Subset</th>
                            <th>Current Customer</th>
                            <th>Previous Customer</th>
                            <th>Calculation</th>
                            <th>Minimum Cost (KM)</th>
                        </tr>

                    </thead>

                    <tbody>

        `;

        result.dpTable.forEach(row => {

            const currentName =
                getRouteNames([row.current])[0];

            const previousName =
                typeof row.previous === "number"
                    ? getRouteNames([row.previous])[0]
                    : row.previous;

            html += `

                <tr>

                    <td>${escapeHTML(row.subset)}</td>

                    <td>${escapeHTML(currentName)}</td>

                    <td>${escapeHTML(String(previousName))}</td>

                    <td>
                        ${escapeHTML(row.calculation || "")}
                    </td>

                    <td>${Number(row.cost).toFixed(2)} KM</td>

                </tr>

            `;

        });

        html += `

                    </tbody>

                </table>

            </div>

        `;

    }

    // Final DP calculations

    if (
        result.finalCalculations &&
        result.finalCalculations.length > 0
    ) {

        html += `

            <h2>Final Minimum Cost Calculation</h2>

            <div class="table-responsive">

                <table class="complexity-table">

                    <thead>

                        <tr>
                            <th>Last Customer</th>
                            <th>Calculation</th>
                            <th>Total Distance</th>
                        </tr>

                    </thead>

                    <tbody>

        `;

        result.finalCalculations.forEach(row => {

            const customerName =
                getRouteNames([row.lastNode])[0];

            html += `

                <tr>

                    <td>${escapeHTML(customerName)}</td>

                    <td>${escapeHTML(row.calculation)}</td>

                    <td>
                        ${Number(row.distance).toFixed(2)} KM
                    </td>

                </tr>

            `;

        });

        html += `

                    </tbody>

                </table>

            </div>

        `;

    }

    html += `</div>`;

    return html;

}
