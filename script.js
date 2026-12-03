
let results = {};
let current = "brute";

const explanations = {

    brute: `
    <h3>Brute Force Algorithm</h3>
    <p><b>Working:</b></p>
    1. Generate every possible order of customers.<br>
    2. Calculate the distance of each route.<br>
    3. Return to the restaurant.<br>
    4. Compare all distances.<br>
    5. Select the minimum-distance route.<br><br>
    <b>Time Complexity:</b> O(n!)<br>
    <b>Space Complexity:</b> O(n)<br>
    <b>Method:</b> Exhaustive Search.
    `,

    greedy: `
    <h3>Greedy Algorithm</h3>
    <p><b>Working:</b></p>
    1. Start from the restaurant.<br>
    2. Find the nearest unvisited customer.<br>
    3. Travel to that customer.<br>
    4. Repeat until all customers are visited.<br>
    5. Return to the restaurant.<br><br>
    <b>Time Complexity:</b> O(n²)<br>
    <b>Space Complexity:</b> O(n)<br>
    <b>Method:</b> Locally Optimal Choice.
    `,

    dp: `
    <h3>Dynamic Programming Algorithm</h3>
    <p><b>Working:</b></p>
    1. Represent visited customers using a bitmask.<br>
    2. Store minimum cost for each subset of visited customers.<br>
    3. Reuse previously calculated results.<br>
    4. Find the minimum cost of visiting all customers.<br>
    5. Reconstruct the best route.<br><br>
    <b>Time Complexity:</b> O(n² × 2ⁿ)<br>
    <b>Space Complexity:</b> O(n × 2ⁿ)<br>
    <b>Method:</b> Dynamic Programming with Bitmasking.
    `,

    divide: `
    <h3>Divide and Conquer Algorithm</h3>
    <p><b>Working:</b></p>
    1. Divide customers into two groups.<br>
    2. Recursively arrange each group.<br>
    3. Reverse groups where necessary.<br>
    4. Join the groups using the shortest connecting option.<br>
    5. Calculate the complete route distance.<br><br>
    <b>Time Complexity:</b> O(n log n) worst case for this implementation.<br>
    <b>Space Complexity:</b> O(n log n) due to recursive array creation.<br>
    <b>Method:</b> Divide and Conquer Heuristic.
    `
};


// Read and validate matrix
function getMatrix() {

    const lines = document.getElementById("matrix")
        .value.trim().split(/\n/);

    const m = lines.map(line =>
        line.trim().split(/[\s,]+/).map(Number)
    );

    const n = m.length;

    if (n < 2 || n > 11) {
        throw new Error("Enter between 1 and 10 customers.");
    }

    if (m.some(row => row.length !== n)) {
        throw new Error("Matrix must be square.");
    }

    if (m.some(row =>
        row.some(x => !Number.isFinite(x) || x < 0)
    )) {
        throw new Error("Distances must be valid non-negative numbers.");
    }

    for (let i = 0; i < n; i++) {

        if (m[i][i] !== 0) {
            throw new Error("Diagonal values must be zero.");
        }

        for (let j = 0; j < n; j++) {

            if (Math.abs(m[i][j] - m[j][i]) > 0.000001) {
                throw new Error("Matrix must be symmetric.");
            }
        }
    }

    return m;
}


// Calculate route distance
function distance(route, m) {

    let total = 0;

    for (let i = 0; i < route.length - 1; i++) {
        total += m[route[i]][route[i + 1]];
    }

    return total;
}


// Convert route into readable names
function formatRoute(route) {

    return route.map(x =>
        x === 0
            ? "Restaurant"
            : "Customer " + String.fromCharCode(64 + x)
    ).join(" → ");
}


// 1. BRUTE FORCE
function bruteForce(m) {

    const n = m.length;

    let best = Infinity;
    let bestRoute = [];

    function permute(arr, remaining) {

        if (remaining.length === 0) {

            const route = [0, ...arr, 0];
            const cost = distance(route, m);

            if (cost < best) {
                best = cost;
                bestRoute = route;
            }

            return;
        }

        for (let i = 0; i < remaining.length; i++) {

            const next = remaining[i];

            permute(
                [...arr, next],
                remaining.filter((_, j) => j !== i)
            );
        }
    }

    permute(
        [],
        Array.from({ length: n - 1 }, (_, i) => i + 1)
    );

    return {
        route: bestRoute,
        cost: best
    };
}


// 2. GREEDY
function greedy(m) {

    const n = m.length;

    const visited = new Set([0]);
    const route = [0];

    let current = 0;

    while (visited.size < n) {

        let nearest = -1;
        let min = Infinity;

        for (let j = 1; j < n; j++) {

            if (!visited.has(j) && m[current][j] < min) {

                min = m[current][j];
                nearest = j;
            }
        }

        route.push(nearest);
        visited.add(nearest);
        current = nearest;
    }

    route.push(0);

    return {
        route,
        cost: distance(route, m)
    };
}


// 3. DYNAMIC PROGRAMMING - HELD KARP
function dynamicProgramming(m) {

    const n = m.length;
    const count = n - 1;
    const size = 1 << count;

    const dp = Array.from(
        { length: size },
        () => Array(count).fill(Infinity)
    );

    const parent = Array.from(
        { length: size },
        () => Array(count).fill(-1)
    );

    // Initial costs from restaurant
    for (let j = 0; j < count; j++) {
        dp[1 << j][j] = m[0][j + 1];
    }

    // Calculate minimum costs
    for (let mask = 1; mask < size; mask++) {

        for (let j = 0; j < count; j++) {

            if (!(mask & (1 << j))) continue;

            const previous = mask ^ (1 << j);

            if (previous === 0) continue;

            for (let k = 0; k < count; k++) {

                if (previous & (1 << k)) {

                    const candidate =
                        dp[previous][k] + m[k + 1][j + 1];

                    if (candidate < dp[mask][j]) {

                        dp[mask][j] = candidate;
                        parent[mask][j] = k;
                    }
                }
            }
        }
    }

    // Find final minimum cost
    const full = size - 1;

    let best = Infinity;
    let last = -1;

    for (let j = 0; j < count; j++) {

        const candidate = dp[full][j] + m[j + 1][0];

        if (candidate < best) {
            best = candidate;
            last = j;
        }
    }

    // Reconstruct route
    let mask = full;
    let j = last;

    const reversed = [];

    while (j !== -1) {

        reversed.push(j + 1);

        const previous = mask ^ (1 << j);
        const next = parent[mask][j];

        mask = previous;
        j = next;
    }

    const route = [0, ...reversed.reverse(), 0];

    return {
        route,
        cost: best
    };
}


// 4. DIVIDE AND CONQUER HEURISTIC
function divideAndConquer(m) {

    const customers = Array.from(
        { length: m.length - 1 },
        (_, i) => i + 1
    );

    function solve(nodes) {

        if (nodes.length <= 2) {

            return nodes.slice().sort(
                (a, b) => m[0][a] - m[0][b]
            );
        }

        const middle = Math.floor(nodes.length / 2);

        const left = solve(nodes.slice(0, middle));
        const right = solve(nodes.slice(middle));

        const candidates = [];

        for (const a of [left, [...left].reverse()]) {

            for (const b of [right, [...right].reverse()]) {

                candidates.push([...a, ...b]);
            }
        }

        let best = candidates[0];
        let min = Infinity;

        for (const candidate of candidates) {

            const cost =
                m[0][candidate[0]] +
                distance(candidate, m) +
                m[candidate[candidate.length - 1]][0];

            if (cost < min) {

                min = cost;
                best = candidate;
            }
        }

        return best;
    }

    const order = solve(customers);
    const route = [0, ...order, 0];

    return {
        route,
        cost: distance(route, m)
    };
}


// RUN ALL ALGORITHMS
function runAll() {

    const message = document.getElementById("message");

    try {

        const m = getMatrix();

        results = {};

        const algorithms = {
            brute: bruteForce,
            greedy: greedy,
            dp: dynamicProgramming,
            divide: divideAndConquer
        };

        message.innerHTML = "✓ Input validated successfully.";
        message.className = "success";

        for (const key in algorithms) {

            const start = performance.now();

            const result = algorithms[key](m);

            const end = performance.now();

            results[key] = {
                ...result,
                time: (end - start).toFixed(3)
            };
        }

        displayComparison();

        const activeButton = document.querySelector(
            ".tabs button.active"
        );

        showAlgorithm(current, activeButton);

    } catch (error) {

        message.innerHTML = "❌ " + error.message;
        message.className = "error";

        document.getElementById("output").innerHTML =
            "Please correct your input and try again.";

        document.getElementById("comparison").innerHTML =
            "Waiting for valid input.";

        results = {};
    }
}


// DISPLAY SELECTED ALGORITHM
function showAlgorithm(key, button) {

    current = key;

    document.querySelectorAll(".tabs button").forEach(b => {
        b.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }

    if (!results[key]) {

        document.getElementById("output").innerHTML =
            "Click Calculate All Algorithms first.";

        return;
    }

    const r = results[key];

    document.getElementById("output").innerHTML =
        explanations[key] +
        `<hr style="margin:15px 0">
        <h3>Result</h3>
        <div class="route">${formatRoute(r.route)}</div>
        <p><b>Total Distance:</b> ${r.cost} km</p>
        <p><b>Execution Time:</b> ${r.time} ms</p>`;
}


// COMPARE ALL ALGORITHMS
function displayComparison() {

    const names = {
        brute: "Brute Force",
        greedy: "Greedy",
        dp: "Dynamic Programming",
        divide: "Divide and Conquer"
    };

    document.getElementById("comparison").innerHTML =
        Object.keys(results).map(key => {

            const r = results[key];

            return `
            <div class="algorithm-card">
                <h3>${names[key]}</h3>
                <p><b>Distance:</b> ${r.cost} km</p>
                <p><b>Time:</b> ${r.time} ms</p>
                <p><b>Route:</b> ${formatRoute(r.route)}</p>
            </div>
            `;

        }).join("");
}


// RESET SAMPLE DATA
function loadSample() {

    document.getElementById("matrix").value =
`0 4 6 3 5
4 0 7 5 6
6 7 0 4 3
3 5 4 0 6
5 6 3 6 0`;

    document.getElementById("message").innerHTML = "";

    document.getElementById("output").innerHTML =
        "Click Calculate All Algorithms to see results.";

    document.getElementById("comparison").innerHTML =
        "Run the algorithms to see comparison.";

    results = {};
    current = "brute";

    document.querySelectorAll(".tabs button").forEach((b, i) => {
        b.classList.toggle("active", i === 0);
    });
}
