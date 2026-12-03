// =====================================================
// JOB-WORKER ASSIGNMENT OPTIMIZATION
// ALGORITHM EXPLORER
// =====================================================


// -----------------------------------------------------
// 1. GLOBAL VARIABLES
// -----------------------------------------------------

let selectedAlgorithm = "brute";

let latestResults = null;

const defaultMatrix = [
    [1, 2, 9, 9],
    [2, 100, 9, 9],
    [9, 9, 1, 9],
    [9, 9, 9, 1]
];


// -----------------------------------------------------
// 2. GENERATE COST MATRIX
// -----------------------------------------------------

function generateMatrix() {

    const workers = Number(
        document.getElementById("workers").value
    );

    const jobs = Number(
        document.getElementById("jobs").value
    );

    const error = document.getElementById("inputError");

    const container = document.getElementById("matrixContainer");

    error.textContent = "";

    if (
        !Number.isInteger(workers) ||
        !Number.isInteger(jobs) ||
        workers < 1 ||
        jobs < 1 ||
        workers > 7 ||
        jobs > 7
    ) {
        error.textContent =
            "Enter whole numbers between 1 and 7.";

        container.innerHTML = "";
        return;
    }

    if (workers !== jobs) {

        error.textContent =
            "The number of workers and jobs must be equal.";

        container.innerHTML = "";
        return;
    }

    let html = `
        <div class="table-container">
        <table id="costTable">

        <thead>
            <tr>
                <th>Worker / Job</th>
    `;

    for (let j = 0; j < jobs; j++) {

        html += `<th>Job ${j + 1}</th>`;
    }

    html += `
            </tr>
        </thead>

        <tbody>
    `;

    for (let i = 0; i < workers; i++) {

        html += `
            <tr>
                <th>Worker ${i + 1}</th>
        `;

        for (let j = 0; j < jobs; j++) {

            let value;

            if (workers === 4) {

                value = defaultMatrix[i][j];

            } else {

                value = i === j ? 1 : 9;
            }

            html += `
                <td>
                    <input
                        type="number"
                        min="0"
                        step="1"
                        value="${value}"
                        aria-label="Cost for worker ${i + 1}, job ${j + 1}"
                    >
                </td>
            `;
        }

        html += "</tr>";
    }

    html += `
        </tbody>
        </table>
        </div>
    `;

    container.innerHTML = html;

    clearResults();
}


// -----------------------------------------------------
// 3. READ AND VALIDATE COST MATRIX
// -----------------------------------------------------

function getCostMatrix() {

    const table = document.getElementById("costTable");

    if (!table) {

        throw new Error(
            "Please generate the cost matrix first."
        );
    }

    const rows = table.querySelectorAll("tbody tr");

    const matrix = [];

    for (let row of rows) {

        const inputs = row.querySelectorAll("input");

        const values = [];

        for (let input of inputs) {

            const value = input.value.trim();

            if (
                value === "" ||
                !Number.isFinite(Number(value)) ||
                Number(value) < 0 ||
                !Number.isSafeInteger(Number(value))
            ) {

                throw new Error(
                    "Enter valid non-negative whole numbers in every cost cell."
                );
            }

            values.push(Number(value));
        }

        matrix.push(values);
    }

    const n = matrix.length;

    if (
        n === 0 ||
        matrix.some(row => row.length !== n)
    ) {

        throw new Error(
            "The number of workers and jobs must be equal."
        );
    }

    return matrix;
}


// -----------------------------------------------------
// 4. COMMON HELPER FUNCTIONS
// -----------------------------------------------------

// Calculate total assignment cost
function calculateCost(matrix, assignment) {

    let total = 0;

    for (let worker = 0; worker < assignment.length; worker++) {

        total += matrix[worker][assignment[worker]];
    }

    return total;
}


// Display assignments
function assignmentText(assignment) {

    return assignment.map((job, worker) => {

        return `Worker ${worker + 1} → Job ${job + 1}`;

    }).join("<br>");
}


// Generate all permutations
function getPermutations(items) {

    if (items.length === 0) {

        return [[]];
    }

    const result = [];

    for (let i = 0; i < items.length; i++) {

        const current = items[i];

        const remaining = items.filter(
            (_, index) => index !== i
        );

        const smallerPermutations =
            getPermutations(remaining);

        for (let permutation of smallerPermutations) {

            result.push([current, ...permutation]);
        }
    }

    return result;
}


// Generate all combinations
function getCombinations(items, size) {

    const result = [];

    function generate(start, current) {

        if (current.length === size) {

            result.push([...current]);

            return;
        }

        for (let i = start; i < items.length; i++) {

            current.push(items[i]);

            generate(i + 1, current);

            current.pop();
        }
    }

    generate(0, []);

    return result;
}


// Create HTML table
function createTable(headers, rows) {

    let html = `
        <div class="table-container">
        <table>
        <thead>
        <tr>
    `;

    headers.forEach(header => {

        html += `<th>${header}</th>`;
    });

    html += "</tr></thead><tbody>";

    rows.forEach(row => {

        html += "<tr>";

        row.forEach(value => {

            html += `<td>${value}</td>`;
        });

        html += "</tr>";
    });

    html += "</tbody></table></div>";

    return html;
}


// -----------------------------------------------------
// 5. BRUTE FORCE ALGORITHM
// -----------------------------------------------------

function bruteForce(matrix) {

    const n = matrix.length;

    let minimumCost = Infinity;

    let bestAssignment = [];

    const allAssignments = [];

    function generate(worker, assignment, usedJobs) {

        // Base case: every worker has a job
        if (worker === n) {

            const cost = calculateCost(
                matrix,
                assignment
            );

            allAssignments.push({

                assignment: [...assignment],

                cost: cost
            });

            if (cost < minimumCost) {

                minimumCost = cost;

                bestAssignment = [...assignment];
            }

            return;
        }

        // Try every available job
        for (let job = 0; job < n; job++) {

            if (!usedJobs.includes(job)) {

                assignment.push(job);

                usedJobs.push(job);

                generate(
                    worker + 1,
                    assignment,
                    usedJobs
                );

                // Backtracking
                assignment.pop();

                usedJobs.pop();
            }
        }
    }

    generate(0, [], []);

    return {

        minimumCost,

        bestAssignment,

        allAssignments
    };
}


// -----------------------------------------------------
// 6. DIVIDE AND CONQUER ALGORITHM
// -----------------------------------------------------

function divideConquer(matrix) {

    const n = matrix.length;

    // Divide workers into two groups
    const middle = Math.floor(n / 2);

    const firstGroup = Array.from(
        { length: middle },
        (_, i) => i
    );

    const secondGroup = Array.from(
        { length: n - middle },
        (_, i) => middle + i
    );

    const jobs = Array.from(
        { length: n },
        (_, i) => i
    );

    let minimumCost = Infinity;

    let bestAssignment = [];

    let assignmentsChecked = 0;

    const combinationResults = [];

    // Generate combinations of jobs
    const combinations = getCombinations(
        jobs,
        firstGroup.length
    );

    // Process every combination
    for (let firstJobs of combinations) {

        const secondJobs = jobs.filter(
            job => !firstJobs.includes(job)
        );

        // Generate permutations for both groups
        const firstPermutations =
            getPermutations(firstJobs);

        const secondPermutations =
            getPermutations(secondJobs);

        let groupBestCost = Infinity;

        let groupBestAssignment = [];

        // Combine both groups
        for (let firstAssignment of firstPermutations) {

            for (let secondAssignment of secondPermutations) {

                const completeAssignment =
                    Array(n).fill(-1);

                firstGroup.forEach((worker, index) => {

                    completeAssignment[worker] =
                        firstAssignment[index];
                });

                secondGroup.forEach((worker, index) => {

                    completeAssignment[worker] =
                        secondAssignment[index];
                });

                const cost = calculateCost(
                    matrix,
                    completeAssignment
                );

                assignmentsChecked++;

                if (cost < groupBestCost) {

                    groupBestCost = cost;

                    groupBestAssignment =
                        [...completeAssignment];
                }

                if (cost < minimumCost) {

                    minimumCost = cost;

                    bestAssignment =
                        [...completeAssignment];
                }
            }
        }

        combinationResults.push({

            firstJobs,

            secondJobs,

            groupBestCost,

            groupBestAssignment
        });
    }

    return {

        minimumCost,

        bestAssignment,

        firstGroup,

        secondGroup,

        combinationResults,

        assignmentsChecked
    };
}


// -----------------------------------------------------
// 7. DYNAMIC PROGRAMMING ALGORITHM
// -----------------------------------------------------

function dynamicProgramming(matrix) {

    const n = matrix.length;

    const memo = new Map();

    function solve(worker, mask) {

        // Base case
        if (worker === n) {

            return 0;
        }

        const key = `${worker}-${mask}`;

        // Reuse an already calculated answer
        if (memo.has(key)) {

            return memo.get(key).cost;
        }

        let minimumCost = Infinity;

        let selectedJob = -1;

        // Try every unused job
        for (let job = 0; job < n; job++) {

            const bit = 1 << job;

            // Check whether job is unused
            if ((mask & bit) === 0) {

                const newMask = mask | bit;

                const currentCost =
                    matrix[worker][job] +
                    solve(worker + 1, newMask);

                if (currentCost < minimumCost) {

                    minimumCost = currentCost;

                    selectedJob = job;
                }
            }
        }

        // Store the answer
        memo.set(key, {

            cost: minimumCost,

            selectedJob
        });

        return minimumCost;
    }

    const minimumCost = solve(0, 0);

    // Reconstruct optimal assignment
    const bestAssignment = [];

    let mask = 0;

    for (let worker = 0; worker < n; worker++) {

        const key = `${worker}-${mask}`;

        const stored = memo.get(key);

        const job = stored.selectedJob;

        bestAssignment.push(job);

        // Mark job as assigned
        mask = mask | (1 << job);
    }

    return {

        minimumCost,

        bestAssignment,

        memo
    };
}


// -----------------------------------------------------
// 8. GREEDY ALGORITHM
// -----------------------------------------------------

function greedy(matrix) {

    const n = matrix.length;

    const pairs = [];

    // Create all worker-job pairs
    for (let worker = 0; worker < n; worker++) {

        for (let job = 0; job < n; job++) {

            pairs.push({

                worker,

                job,

                cost: matrix[worker][job]
            });
        }
    }

    // Sort according to increasing cost
    pairs.sort((a, b) => a.cost - b.cost);

    const usedWorkers = new Set();

    const usedJobs = new Set();

    const assignment = Array(n).fill(-1);

    const steps = [];

    let totalCost = 0;

    // Select cheapest available pairs
    for (let pair of pairs) {

        const worker = pair.worker;

        const job = pair.job;

        if (
            !usedWorkers.has(worker) &&
            !usedJobs.has(job)
        ) {

            usedWorkers.add(worker);

            usedJobs.add(job);

            assignment[worker] = job;

            totalCost += pair.cost;

            steps.push({

                worker,

                job,

                cost: pair.cost,

                decision: "Selected"
            });

        } else {

            steps.push({

                worker,

                job,

                cost: pair.cost,

                decision: "Rejected"
            });
        }

        if (usedWorkers.size === n) {

            break;
        }
    }

    return {

        minimumCost: totalCost,

        bestAssignment: assignment,

        steps
    };
}


// -----------------------------------------------------
// 9. ALGORITHM EXPLANATIONS
// -----------------------------------------------------

const explanations = {

    brute: {

        name: "Brute Force",

        description:
            "Brute Force checks every possible assignment of jobs to workers and selects the assignment with the minimum total cost.",

        steps: [
            "Generate all possible job permutations.",
            "Assign one job to each worker.",
            "Calculate the total cost of every assignment.",
            "Compare all costs.",
            "Select the assignment with the minimum cost."
        ],

        time: "O(n! × n)",

        space: "O(n! × n) including stored permutations."
    },

    divide: {

        name: "Divide and Conquer",

        description:
            "Divide and Conquer divides workers into smaller groups, solves each group separately, and combines their assignments.",

        steps: [
            "Divide workers into two groups.",
            "Generate combinations of jobs for the first group.",
            "Give the remaining jobs to the second group.",
            "Generate permutations within both groups.",
            "Combine the assignments.",
            "Calculate costs and select the minimum-cost assignment."
        ],

        time: "O(n! × n) for this exhaustive implementation.",

        space: "O(n! × n) including displayed assignment records."
    },

    dynamic: {

        name: "Dynamic Programming",

        description:
            "Dynamic Programming stores previously calculated answers to avoid solving the same subproblem repeatedly. This implementation uses memoization and bitmasking.",

        steps: [
            "Start with the first worker and an empty bitmask.",
            "Try every job that has not been assigned.",
            "Use a bitmask to track assigned jobs.",
            "Calculate current job cost plus minimum remaining cost.",
            "Store the result in the memoization table.",
            "Reconstruct the minimum-cost assignment."
        ],

        time: "O(n × 2ⁿ)",

        space: "O(2ⁿ) memoized states."
    },

    greedy: {

        name: "Greedy",

        description:
            "Greedy selects the cheapest available worker-job pair at each step without reconsidering previous choices.",

        steps: [
            "Create all possible worker-job pairs.",
            "Calculate the cost of every pair.",
            "Sort pairs in increasing order of cost.",
            "Select the cheapest pair if both are available.",
            "Reject pairs that reuse a worker or job.",
            "Continue until every worker has a job."
        ],

        time: "O(n² log n)",

        space: "O(n²) for storing worker-job pairs."
    }
};


// -----------------------------------------------------
// 10. SELECT ALGORITHM
// -----------------------------------------------------

function selectAlgorithm(algorithm) {

    selectedAlgorithm = algorithm;

    document.querySelectorAll(
        ".algorithm-btn"
    ).forEach(button => {

        button.classList.remove("active");

        if (button.dataset.algorithm === algorithm) {

            button.classList.add("active");
        }
    });

    document.getElementById(
        "selectedAlgorithm"
    ).innerHTML = `

        <h3>${explanations[algorithm].name} Selected</h3>

        <p>
            Click "Run Selected Algorithm" to see
            the explanation, working, and result.
        </p>
    `;
}


// -----------------------------------------------------
// 11. DISPLAY EXPLANATION
// -----------------------------------------------------

function displayExplanation(algorithm) {

    const info = explanations[algorithm];

    let html = `

        <div class="explanation-box">

            <h3>${info.name}: How It Works</h3>

            <p>${info.description}</p>

            <h3>Step-by-Step Explanation</h3>
    `;

    info.steps.forEach((step, index) => {

        html += `

            <div class="step-box">

                <strong>Step ${index + 1}</strong>

                <p>${step}</p>

            </div>
        `;
    });

    html += "</div>";

    document.getElementById(
        "algorithmExplanation"
    ).innerHTML = html;
}


// -----------------------------------------------------
// 12. BRUTE FORCE WORKING TABLE
// -----------------------------------------------------

function displayBruteWorking(result) {

    let html = `

        <h3>Brute Force: Complete Working</h3>

        <p>
            Number of possible permutations:
            ${result.allAssignments.length}
        </p>

        <p>
            For four workers:
            4! = 4 × 3 × 2 × 1 = 24 permutations.
        </p>

        <p>
            Each row shows one permutation
            and its total assignment cost.
        </p>
    `;

    const rows = result.allAssignments.map(
        (item, index) => [

            index + 1,

            item.assignment.map(
                job => `J${job + 1}`
            ).join(", "),

            item.cost
        ]
    );

    html += createTable(

        [
            "Permutation No.",
            "Job Assignment (W1, W2, W3, W4)",
            "Total Cost"
        ],

        rows
    );

    html += `

        <div class="result-box">

            <h3>Optimal Assignment</h3>

            <p>${assignmentText(result.bestAssignment)}</p>

            <p class="success">
                Minimum Cost: ${result.minimumCost}
            </p>

        </div>
    `;

    return html;
}


// -----------------------------------------------------
// 13. DIVIDE AND CONQUER WORKING TABLES
// -----------------------------------------------------

function displayDivideWorking(result, matrix) {

    const n = matrix.length;

    const middle = Math.floor(n / 2);

    const allJobs = Array.from(
        { length: n },
        (_, i) => i
    );

    // Generate all combinations again for display
    const allCombinations = getCombinations(
        allJobs,
        middle
    );

    let html = `

        <h3>Divide and Conquer: Complete Working</h3>

        <h4>Step 1: Divide Workers</h4>

        <div class="step-box">

            <p>
                First Group:
                ${result.firstGroup.map(
                    w => `W${w + 1}`
                ).join(", ")}
            </p>

            <p>
                Second Group:
                ${result.secondGroup.map(
                    w => `W${w + 1}`
                ).join(", ")}
            </p>

        </div>

        <h4>Step 2: Generate Combinations</h4>

        <p>
            Select jobs for the first group.
            The remaining jobs automatically go
            to the second group.
        </p>

        <p>
            Number of combinations:
            ${allCombinations.length}
        </p>
    `;

    // TABLE 1: COMBINATIONS

    const combinationRows = allCombinations.map(
        (combination, index) => {

            const remaining = allJobs.filter(
                job => !combination.includes(job)
            );

            return [

                index + 1,

                combination.map(
                    job => `J${job + 1}`
                ).join(", "),

                remaining.map(
                    job => `J${job + 1}`
                ).join(", ")
            ];
        }
    );

    html += createTable(

        [
            "Combination No.",
            "First Group Jobs",
            "Second Group Jobs"
        ],

        combinationRows
    );


    // STEP 3: GENERATE PERMUTATIONS

    html += `

        <h4>Step 3: Generate Permutations</h4>

        <p>
            For every combination, generate all
            permutations within both groups.
            Then combine them into complete assignments.
        </p>
    `;


    // TABLE 2: COMPLETE ASSIGNMENTS

    const permutationRows = [];

    let count = 0;

    let minimumCost = Infinity;

    let bestAssignment = [];

    for (
        let combinationIndex = 0;
        combinationIndex < allCombinations.length;
        combinationIndex++
    ) {

        const firstJobs = allCombinations[combinationIndex];

        const secondJobs = allJobs.filter(
            job => !firstJobs.includes(job)
        );

        const firstPermutations =
            getPermutations(firstJobs);

        const secondPermutations =
            getPermutations(secondJobs);

        for (let p1 of firstPermutations) {

            for (let p2 of secondPermutations) {

                const assignment = Array(n).fill(-1);

                result.firstGroup.forEach((worker, index) => {

                    assignment[worker] = p1[index];
                });

                result.secondGroup.forEach((worker, index) => {

                    assignment[worker] = p2[index];
                });

                const cost = calculateCost(
                    matrix,
                    assignment
                );

                count++;

                permutationRows.push([

                    count,

                    combinationIndex + 1,

                    p1.map(
                        job => `J${job + 1}`
                    ).join(", "),

                    p2.map(
                        job => `J${job + 1}`
                    ).join(", "),

                    assignment.map(
                        job => `J${job + 1}`
                    ).join(", "),

                    cost
                ]);

                if (cost < minimumCost) {

                    minimumCost = cost;

                    bestAssignment = [...assignment];
                }
            }
        }
    }

    html += `

        <p>
            Total complete assignments:
            ${count}
        </p>
    `;

    html += createTable(

        [
            "No.",
            "Combination",
            "First Group Permutation",
            "Second Group Permutation",
            "Complete Assignment",
            "Total Cost"
        ],

        permutationRows
    );


    // FINAL RESULT

    html += `

        <div class="result-box">

            <h3>Final Result</h3>

            <p>${assignmentText(bestAssignment)}</p>

            <p class="success">
                Minimum Cost: ${minimumCost}
            </p>

            <p>
                Combinations checked:
                ${allCombinations.length}
            </p>

            <p>
                Complete assignments checked:
                ${count}
            </p>

        </div>
    `;

    return html;
}


// -----------------------------------------------------
// 14. DYNAMIC PROGRAMMING WORKING TABLE
// -----------------------------------------------------

function displayDynamicWorking(result, matrix) {

    const n = matrix.length;

    let html = `

        <h3>Dynamic Programming: Complete Working</h3>

        <p>
            Dynamic Programming uses memoization
            and bitmasking to remember assigned jobs.
        </p>

        <h4>Step 1: Understand Bitmasking</h4>

        <p>
            0 means the job is not assigned.
            1 means the job is assigned.
        </p>

        <p>
            For ${n} jobs, each position in the binary
            number represents one job.
        </p>
    `;

    const maskRows = [];

    for (let mask = 0; mask < (1 << n); mask++) {

        const assignedJobs = [];

        for (let job = 0; job < n; job++) {

            if ((mask & (1 << job)) !== 0) {

                assignedJobs.push(`J${job + 1}`);
            }
        }

        maskRows.push([

            mask.toString(2).padStart(n, "0"),

            assignedJobs.length === 0
                ? "No jobs assigned"
                : assignedJobs.join(", ")
        ]);
    }

    html += createTable(

        [
            "Bitmask",
            "Assigned Jobs"
        ],

        maskRows
    );


    // MEMOIZATION TABLE

    html += `

        <h4>Step 2: Memoization Table</h4>

        <p>
            Previously calculated states are stored
            so they do not need to be calculated again.
        </p>
    `;

    const memoRows = [];

    for (let [key, value] of result.memo.entries()) {

        const [worker, mask] = key.split("-");

        const binary = Number(mask)
            .toString(2)
            .padStart(n, "0");

        memoRows.push([

            `Worker ${Number(worker) + 1}`,

            binary,

            value.selectedJob === -1
                ? "-"
                : `Job ${value.selectedJob + 1}`,

            value.cost
        ]);
    }

    html += createTable(

        [
            "Worker",
            "Used Jobs (Bitmask)",
            "Chosen Job",
            "Minimum Remaining Cost"
        ],

        memoRows
    );


    // FINAL RESULT

    html += `

        <div class="result-box">

            <h3>Optimal Assignment</h3>

            <p>${assignmentText(result.bestAssignment)}</p>

            <p class="success">
                Minimum Cost: ${result.minimumCost}
            </p>

            <p>
                Memoized states:
                ${result.memo.size}
            </p>

        </div>
    `;

    return html;
}


// -----------------------------------------------------
// 15. GREEDY WORKING TABLE
// -----------------------------------------------------

function displayGreedyWorking(result) {

    let html = `

        <h3>Greedy: Complete Working</h3>

        <p>
            First, create all possible worker-job pairs.
            Then sort them according to increasing cost.
        </p>

        <p>
            Select a pair only if both the worker
            and the job are available.
        </p>
    `;

    const rows = result.steps.map(
        (step, index) => [

            index + 1,

            `Worker ${step.worker + 1}`,

            `Job ${step.job + 1}`,

            step.cost,

            step.decision
        ]
    );

    html += createTable(

        [
            "Step",
            "Worker",
            "Job",
            "Cost",
            "Decision"
        ],

        rows
    );

    html += `

        <div class="result-box">

            <h3>Greedy Assignment</h3>

            <p>${assignmentText(result.bestAssignment)}</p>

            <p class="success">
                Total Cost: ${result.minimumCost}
            </p>

        </div>
    `;

    return html;
}


// -----------------------------------------------------
// 16. DISPLAY COMPLEXITY
// -----------------------------------------------------

function displayComplexity(algorithm) {

    const info = explanations[algorithm];

    document.getElementById(
        "complexityOutput"
    ).innerHTML = `

        <div class="complexity-box">

            <h3>${info.name}</h3>

            <p>
                <strong>Time Complexity:</strong>
                ${info.time}
            </p>

            <p>
                <strong>Space Complexity:</strong>
                ${info.space}
            </p>

        </div>
    `;
}


// -----------------------------------------------------
// 17. RUN SELECTED ALGORITHM
// -----------------------------------------------------

function runSelectedAlgorithm() {

    const error = document.getElementById("matrixError");

    error.textContent = "";

    try {

        const matrix = getCostMatrix();

        let result;

        switch (selectedAlgorithm) {

            case "brute":

                result = bruteForce(matrix);

                break;

            case "divide":

                result = divideConquer(matrix);

                break;

            case "dynamic":

                result = dynamicProgramming(matrix);

                break;

            case "greedy":

                result = greedy(matrix);

                break;

            default:

                throw new Error(
                    "Select a valid algorithm."
                );
        }

        latestResults = latestResults || {};

        latestResults[selectedAlgorithm] = result;

        displayExplanation(selectedAlgorithm);

        let workingHTML = "";

        if (selectedAlgorithm === "brute") {

            workingHTML = displayBruteWorking(result);
        }

        if (selectedAlgorithm === "divide") {

            workingHTML = displayDivideWorking(
                result,
                matrix
            );
        }

        if (selectedAlgorithm === "dynamic") {

            workingHTML = displayDynamicWorking(
                result,
                matrix
            );
        }

        if (selectedAlgorithm === "greedy") {

            workingHTML = displayGreedyWorking(result);
        }

        document.getElementById(
            "algorithmWorking"
        ).innerHTML = workingHTML;

        displayComplexity(selectedAlgorithm);

        document.getElementById(
            "outputSection"
        ).scrollIntoView({

            behavior: "smooth"
        });

    } catch (err) {

        error.textContent = err.message;
    }
}


// -----------------------------------------------------
// 18. COMPARE ALL FOUR ALGORITHMS
// -----------------------------------------------------

function compareAlgorithms() {

    const error = document.getElementById("matrixError");

    error.textContent = "";

    try {

        const matrix = getCostMatrix();

        const brute = bruteForce(matrix);

        const divide = divideConquer(matrix);

        const dynamic = dynamicProgramming(matrix);

        const greedyResult = greedy(matrix);

        const results = [

            [
                "Brute Force",
                brute.minimumCost,
                "O(n! × n)"
            ],

            [
                "Divide and Conquer",
                divide.minimumCost,
                "O(n! × n)"
            ],

            [
                "Dynamic Programming",
                dynamic.minimumCost,
                "O(n × 2ⁿ)"
            ],

            [
                "Greedy",
                greedyResult.minimumCost,
                "O(n² log n)"
            ]
        ];

        let html = `

            <h3>Algorithm Comparison Results</h3>

            <p>
                All four algorithms were run using
                the same input cost matrix.
            </p>
        `;

        html += createTable(

            [
                "Algorithm",
                "Total Assignment Cost",
                "Time Complexity"
            ],

            results
        );

        html += `

            <div class="result-box">

                <h3>Final Observation</h3>

                <p>
                    Brute Force, Divide and Conquer,
                    and Dynamic Programming find the
                    optimal assignment.
                </p>

                <p>
                    Greedy uses locally cheapest choices
                    and is not guaranteed to find the
                    globally optimal assignment.
                </p>

                <p>
                    Optimal cost for this input:
                    <strong>${brute.minimumCost}</strong>
                </p>

            </div>
        `;

        document.getElementById(
            "comparisonOutput"
        ).innerHTML = html;

        latestResults = {

            brute,

            divide,

            dynamic,

            greedy: greedyResult
        };

    } catch (err) {

        error.textContent = err.message;
    }
}


// -----------------------------------------------------
// 19. CLEAR OLD RESULTS
// -----------------------------------------------------

function clearResults() {

    document.getElementById(
        "algorithmExplanation"
    ).innerHTML = "";

    document.getElementById(
        "algorithmWorking"
    ).innerHTML = "";

    document.getElementById(
        "algorithmResult"
    ).innerHTML = "";

    document.getElementById(
        "complexityOutput"
    ).innerHTML = `
        <p>
            Run an algorithm to see its time
            and space complexity.
        </p>
    `;

    document.getElementById(
        "comparisonOutput"
    ).innerHTML = "";

    latestResults = null;
}


// -----------------------------------------------------
// 20. CONNECT BUTTONS
// -----------------------------------------------------

// Generate matrix button
document.getElementById(
    "generateMatrixBtn"
).addEventListener("click", generateMatrix);


// Run selected algorithm button
document.getElementById(
    "runAlgorithmsBtn"
).addEventListener("click", runSelectedAlgorithm);


// Compare algorithms button
document.getElementById(
    "compareBtn"
).addEventListener("click", compareAlgorithms);


// Algorithm selection buttons
document.querySelectorAll(
    ".algorithm-btn"
).forEach(button => {

    button.addEventListener("click", function() {

        selectAlgorithm(
            this.dataset.algorithm
        );
    });
});


// Generate default matrix when page opens
generateMatrix();


// =====================================================
// END OF PROGRAM
// =====================================================