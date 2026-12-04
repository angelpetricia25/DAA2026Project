
/* =========================================================
   TRAFFICFLOW — MAIN APPLICATION
   Brute Force | Divide and Conquer
   Dynamic Programming | Greedy
========================================================= */


/* =========================================================
   1. ALGORITHM INFORMATION
========================================================= */

const algorithmInformation = {

    bruteforce: {
        number: "01",
        title: "Brute Force",
        description:
            "Examines every possible combination of traffic signal plans and selects the feasible combination that serves the most vehicles.",
        badge: "Exhaustive Search",

        steps: [
            "Generate all possible green-time plans for each road.",
            "Explore every possible combination recursively.",
            "Calculate total green time and vehicles served.",
            "Reject combinations that exceed the available budget.",
            "Compare valid combinations and keep the best result."
        ],

        explanation:
            "Brute Force explores all possible combinations. Its running time grows rapidly as the number of roads increases."
    },

    divide: {
        number: "02",
        title: "Divide and Conquer",
        description:
            "Divides roads into two groups and combines compatible allocations.",
        badge: "Meet in the Middle",

        steps: [
            "Divide the roads into two smaller groups.",
            "Generate possible allocations for the first group.",
            "Generate possible allocations for the second group.",
            "Sort the second group's options by green time.",
            "Combine compatible group results.",
            "Select the combination serving the most vehicles."
        ],

        explanation:
            "Meet-in-the-middle reduces the combinations that must be searched."
    },

    dp: {
        number: "03",
        title: "Dynamic Programming",
        description:
            "Uses a DP table to calculate the maximum vehicles served at every second within the available green-time budget.",
        badge: "Dynamic Programming",

        steps: [
            "Create a DP table for roads and every second.",
            "Initialize the starting state with zero vehicles.",
            "Process one road at a time.",
            "Calculate possible vehicle counts for every whole-second green time.",
            "Reuse previously calculated DP results.",
            "Store the maximum vehicles served for each time limit.",
            "Use backtracking to identify the selected green time for every road."
        ],

        explanation:
            "Dynamic Programming stores previously calculated results and reuses them to avoid repeated calculations."
    },

    greedy: {
        number: "04",
        title: "Greedy Algorithm",
        description:
            "Prioritizes signal plans according to their vehicle-serving efficiency.",
        badge: "Local Optimization",

        steps: [
            "Calculate vehicles served per second for every plan.",
            "Sort plans from highest to lowest efficiency.",
            "Select available plans for each road.",
            "Skip plans that exceed the remaining budget.",
            "Check whether every road received a signal plan.",
            "Return the resulting allocation."
        ],

        explanation:
            "Greedy makes locally beneficial choices. It is fast, but does not guarantee the globally optimal allocation."
    }
};


/* =========================================================
   2. APPLICATION STATE
========================================================= */

let currentRoads = [];
let currentBudget = 60;

let resultsByAlgorithm = {};

let selectedAlgorithm = "bruteforce";

let performanceChart = null;


/* =========================================================
   3. DOM ELEMENT REFERENCES
========================================================= */

const trafficForm = document.getElementById("trafficForm");

const greenBudgetInput =
    document.getElementById("greenBudget");

const approachCountInput =
    document.getElementById("approachCount");

const demandLevelInput =
    document.getElementById("demandLevel");

const signalError =
    document.getElementById("signalError");

const algorithmCards =
    document.querySelectorAll(".algorithm-card");


/* =========================================================
   4. TRAFFIC DATA GENERATOR
========================================================= */

function generateTrafficData(roadCount, demandLevel) {

    const roadInformation = [
        { name: "North Road", baseVehicles: 14 },
        { name: "South Road", baseVehicles: 18 },
        { name: "East Road", baseVehicles: 12 },
        { name: "West Road", baseVehicles: 16 }
    ];

    const demandMultipliers = {
        low: 0.7,
        medium: 1,
        high: 1.4
    };

    const serviceOptions = [
        { greenTime: 10, serviceMultiplier: 0.75 },
        { greenTime: 15, serviceMultiplier: 1.20 },
        { greenTime: 20, serviceMultiplier: 1.30 }
    ];

    const multiplier = demandMultipliers[demandLevel];

    return roadInformation.slice(0, roadCount).map((road, index) => {

        const plans = serviceOptions.map(option => {

            const vehicles = Math.round(
                road.baseVehicles *
                multiplier *
                option.serviceMultiplier
            );

            return {
                greenTime: option.greenTime,
                vehicles: vehicles
            };
        });

        return {
            id: index + 1,
            name: road.name,
            plans: plans
        };
    });
}


/* =========================================================
   5. INPUT VALIDATION
========================================================= */

function validateInputs() {

    const budget = Number(greenBudgetInput.value);

    const roadCount = Number(approachCountInput.value);

    const demandLevel = demandLevelInput.value;

    if (
        !Number.isInteger(budget) ||
        budget < 1 ||
        budget > 600
    ) {
        return {
            valid: false,
            message:
                "Please enter a whole-number green-time budget between 1 and 600 seconds."
        };
    }

    if (![2, 3, 4].includes(roadCount)) {

        return {
            valid: false,
            message: "Please select 2, 3, or 4 roads."
        };
    }

    if (!["low", "medium", "high"].includes(demandLevel)) {

        return {
            valid: false,
            message: "Please select a valid traffic demand level."
        };
    }

    return {
        valid: true,
        budget: budget,
        roadCount: roadCount,
        demandLevel: demandLevel
    };
}


/* =========================================================
   6. RUN ALL FOUR ALGORITHMS
========================================================= */

function runAllAlgorithms() {

    if (!currentRoads.length) {
        showError("Please generate a traffic scenario first.");
        return;
    }

    const algorithms = {
        bruteforce: runBruteForce,
        divide: runDivideConquer,
        dp: runDynamicProgramming,
        greedy: runGreedy
    };

    resultsByAlgorithm = {};

    let errors = [];

    Object.entries(algorithms).forEach(([key, algorithm]) => {

        try {

            if (typeof algorithm !== "function") {
                throw new Error(
                    "Algorithm function is missing: " + key
                );
            }

            const startTime = performance.now();

            const result = algorithm(
                currentRoads,
                currentBudget
            );

            const endTime = performance.now();

            resultsByAlgorithm[key] = {
                ...result,
                executionTime: endTime - startTime
            };

        } catch (error) {

            console.error(`${key} execution error:`, error);

            errors.push(
                `${getAlgorithmName(key)}: ${error.message}`
            );

            resultsByAlgorithm[key] = {
                feasible: false,
                totalVehicles: 0,
                totalGreenTime: 0,
                remainingTime: currentBudget,
                allocation: [],
                algorithm: getAlgorithmName(key),
                executionTime: 0,
                error: error.message
            };
        }
    });

    if (errors.length > 0) {
        showError("Some algorithms could not run: " + errors.join(" | "));
    } else {
        clearError();
    }

    updateAlgorithmCards();

    renderAlgorithmDetails(selectedAlgorithm);

    renderPerformanceChart();

    renderPerformanceSummary();
}


/* =========================================================
   7. ERROR DISPLAY
========================================================= */

function showError(message) {

    if (!signalError) return;

    signalError.textContent = message;

    signalError.style.display = "block";
}

function clearError() {

    if (!signalError) return;

    signalError.textContent = "";

    signalError.style.display = "none";
}


/* =========================================================
   8. EXECUTION TIME FORMATTING
========================================================= */

function formatExecutionTime(time) {

    if (!Number.isFinite(time)) {
        return "Unavailable";
    }

    if (time < 0.01) {
        return "< 0.01 ms";
    }

    return `${time.toFixed(3)} ms`;
}


/* =========================================================
   9. ALGORITHM CARD DISPLAY
========================================================= */

function updateAlgorithmCards() {

    algorithmCards.forEach(card => {

        const algorithm = card.dataset.algorithm;

        const result = resultsByAlgorithm[algorithm];

        card.classList.toggle(
            "active",
            algorithm === selectedAlgorithm
        );

        let status = card.querySelector(".algorithm-status");

        if (!status) {

            status = document.createElement("span");

            status.className = "algorithm-status";

            card.appendChild(status);
        }

        if (!result) {

            status.textContent = "Waiting for simulation";

        } else if (result.feasible) {

            status.textContent =
                `${result.totalVehicles} vehicles`;

        } else {

            status.textContent = "No feasible allocation";
        }
    });
}


/* =========================================================
   10. ALGORITHM DETAILS
========================================================= */

function renderAlgorithmDetails(algorithm) {

    const information = algorithmInformation[algorithm];

    const result = resultsByAlgorithm[algorithm];

    if (!information) return;

    const setText = (id, value) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    };

    setText("algorithmNumber", information.number);

    setText("algorithmTitle", information.title);

    setText("algorithmDescription", information.description);

    setText("algorithmBadge", information.badge);


    // Algorithm steps.

    const stepsContainer =
        document.getElementById("algorithmSteps");

    if (stepsContainer) {

        stepsContainer.replaceChildren();

        information.steps.forEach(step => {

            const item = document.createElement("li");

            item.textContent = step;

            stepsContainer.appendChild(item);
        });
    }


    // Complexity information.

    const complexityData = {

        bruteforce: {
            time: "O(kⁿ)",
            space: "O(n)"
        },

        divide: {
            time: "O(kᵐ log kᵐ)",
            space: "O(kᵐ)"
        },

        dp: {
            time: "O(n × B × B)",
            space: "O(n × B)"
        },

        greedy: {
            time: "O(n × k log(n × k))",
            space: "O(n × k)"
        }
    };

    setText(
        "timeComplexity",
        complexityData[algorithm].time
    );

    setText(
        "spaceComplexity",
        complexityData[algorithm].space
    );

    setText(
        "complexityExplanation",
        information.explanation
    );


    if (!result) {

        setText("resultStatus", "Waiting for simulation");

        setText(
            "resultMessage",
            "Generate a traffic scenario to see the algorithm's result."
        );

        const allocation =
            document.getElementById("allocationResult");

        if (allocation) allocation.replaceChildren();

        setText("resultVehicles", "—");

        setText("resultGreenTime", "—");

        setText("resultRemaining", "—");

        setText("resultExecution", "—");

        renderExecutionProcess(null);

        return;
    }

    renderResult(result);

    renderExecutionProcess(result);
}


/* =========================================================
   11. HORIZONTAL DP TABLE — EVERY SECOND
========================================================= */

function renderDPTable(table, parent) {

    if (
        !table ||
        !Array.isArray(table.headers) ||
        !Array.isArray(table.rows)
    ) {
        return;
    }

    const wrapper = document.createElement("div");

    wrapper.style.width = "100%";
    wrapper.style.maxWidth = "100%";
    wrapper.style.overflowX = "auto";
    wrapper.style.overflowY = "auto";
    wrapper.style.maxHeight = "500px";
    wrapper.style.marginTop = "15px";
    wrapper.style.border = "1px solid #414a44";
    wrapper.style.borderRadius = "8px";

    const tableElement = document.createElement("table");

    tableElement.style.borderCollapse = "collapse";
    tableElement.style.width = "max-content";
    tableElement.style.minWidth = "100%";
    tableElement.style.fontSize = "12px";
    tableElement.style.color = "#ffffff";
    tableElement.style.fontFamily = "Arial, sans-serif";


    // TABLE HEADER.

    const thead = document.createElement("thead");

    const headerRow = document.createElement("tr");

    table.headers.forEach((header, index) => {

        const th = document.createElement("th");

        th.textContent = header;

        th.style.padding = "9px 10px";
        th.style.border = "1px solid #414a44";
        th.style.background = "#354139";
        th.style.whiteSpace = "nowrap";
        th.style.position = "sticky";
        th.style.top = "0";
        th.style.zIndex = "2";

        th.style.textAlign =
            index === 0 ? "left" : "center";

        if (index === 0) {

            th.style.left = "0";
            th.style.zIndex = "3";
            th.style.minWidth = "145px";
        }

        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);

    tableElement.appendChild(thead);


    // TABLE BODY.

    const tbody = document.createElement("tbody");

    table.rows.forEach((row, rowIndex) => {

        const tr = document.createElement("tr");

        const label = row.label ?? row[0] ?? "";

        const values = row.values ?? row.slice?.(1) ?? [];

        const allValues = [label, ...values];

        allValues.forEach((value, columnIndex) => {

            const td = document.createElement("td");

            td.textContent =
                value === -Infinity ||
                    value === null ||
                    value === undefined
                    ? "–"
                    : value;

            td.style.padding = "8px 10px";
            td.style.border = "1px solid #414a44";

            td.style.textAlign =
                columnIndex === 0 ? "left" : "center";

            td.style.whiteSpace = "nowrap";

            td.style.background =
                rowIndex === table.rows.length - 1
                    ? "#26372e"
                    : "#171d19";

            if (columnIndex === 0) {

                td.style.position = "sticky";
                td.style.left = "0";
                td.style.zIndex = "1";
                td.style.fontWeight = "bold";
                td.style.background = "#354139";
            }

            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    tableElement.appendChild(tbody);

    wrapper.appendChild(tableElement);

    parent.appendChild(wrapper);


    // TABLE EXPLANATION.

    const note = document.createElement("p");

    note.textContent =
        "Each column represents one second. Each cell shows the maximum vehicles served within that time limit. Previously calculated DP results are reused while processing the next road.";

    note.style.color = "#b8c0ba";
    note.style.fontSize = "12px";
    note.style.lineHeight = "1.6";
    note.style.marginTop = "10px";

    parent.appendChild(note);
}


/* =========================================================
   12. NUMERICAL WORKING PROCESS
========================================================= */

function renderExecutionProcess(result) {

    let processContainer =
        document.getElementById("executionProcess");


    if (!processContainer) {

        processContainer = document.createElement("section");

        processContainer.id = "executionProcess";

        processContainer.style.marginTop = "25px";
        processContainer.style.padding = "20px";
        processContainer.style.borderRadius = "12px";
        processContainer.style.background = "#171b1a";
        processContainer.style.border = "1px solid #343a36";

        const stepsContainer =
            document.getElementById("algorithmSteps");

        if (!stepsContainer) return;

        stepsContainer.insertAdjacentElement(
            "afterend",
            processContainer
        );
    }

    processContainer.replaceChildren();


    const heading = document.createElement("h3");

    heading.textContent = "Numerical Working Process";

    heading.style.color = "#ffffff";
    heading.style.marginBottom = "15px";

    processContainer.appendChild(heading);


    if (!result) {

        const message = document.createElement("p");

        message.textContent =
            "Run the algorithm to see its numerical working process.";

        message.style.color = "#b8c0ba";

        processContainer.appendChild(message);

        return;
    }


    const textSteps = Array.isArray(result.steps)
        ? result.steps
        : [];

    const detailedSteps = Array.isArray(result.executionSteps)
        ? result.executionSteps
        : [];

    const allSteps =
        textSteps.length > 0 ? textSteps : detailedSteps;


    const summary = document.createElement("p");

    summary.textContent =
        `Total execution steps: ${allSteps.length}`;

    summary.style.color = "#d9a477";
    summary.style.marginBottom = "18px";

    processContainer.appendChild(summary);


    // STRING-BASED STEPS.

    if (textSteps.length > 0) {

        textSteps.forEach((stepText, index) => {

            const card = document.createElement("div");

            card.style.padding = "12px 14px";
            card.style.marginBottom = "9px";
            card.style.borderRadius = "9px";
            card.style.background = "#222825";
            card.style.border = "1px solid #414a44";

            const line = document.createElement("p");

            line.textContent =
                `${index + 1}. ${stepText}`;

            line.style.color = "#ffffff";
            line.style.fontSize = "13px";
            line.style.lineHeight = "1.7";
            line.style.margin = "0";

            card.appendChild(line);

            processContainer.appendChild(card);
        });
    }


    // STRUCTURED EXECUTION STEPS.

    detailedSteps.forEach((step, index) => {

        const card = document.createElement("div");

        card.style.padding = "14px";
        card.style.marginBottom = "12px";
        card.style.borderRadius = "9px";
        card.style.background = "#222825";
        card.style.border = "1px solid #414a44";


        const title = document.createElement("h4");

        title.textContent =
            `${step.step ?? index + 1}. ${step.title || "Execution step"}`;

        title.style.color = "#e3b38b";
        title.style.marginBottom = "10px";

        card.appendChild(title);


        if (step.description) {

            const description = document.createElement("p");

            description.textContent = step.description;

            description.style.color = "#ffffff";
            description.style.lineHeight = "1.6";

            card.appendChild(description);
        }


        if (step.calculation) {

            const calculation = document.createElement("pre");

            calculation.textContent = step.calculation;

            calculation.style.whiteSpace = "pre-wrap";
            calculation.style.overflowWrap = "anywhere";
            calculation.style.fontFamily = "monospace";
            calculation.style.fontSize = "13px";
            calculation.style.lineHeight = "1.7";
            calculation.style.color = "#ffffff";
            calculation.style.background = "#111614";
            calculation.style.padding = "12px";
            calculation.style.borderRadius = "6px";

            card.appendChild(calculation);
        }


        if (step.explanation) {

            const explanation = document.createElement("p");

            explanation.textContent = step.explanation;

            explanation.style.color = "#b8c0ba";
            explanation.style.fontSize = "13px";
            explanation.style.lineHeight = "1.6";
            explanation.style.marginTop = "10px";

            card.appendChild(explanation);
        }


        if (
            step.status === "success" ||
            step.status === "completed"
        ) {

            card.style.borderLeft = "4px solid #76b98a";

        } else if (
            step.status === "error" ||
            step.status === "failed"
        ) {

            card.style.borderLeft = "4px solid #d36d6d";

        } else if (step.status === "warning") {

            card.style.borderLeft = "4px solid #d9a477";

        } else {

            card.style.borderLeft = "4px solid #7897bd";
        }

        processContainer.appendChild(card);
    });


    // DISPLAY DP TABLE ON THE DP ALGORITHM PAGE.

    if (result.table && selectedAlgorithm === "dp") {

        const tableHeading = document.createElement("h3");

        tableHeading.textContent =
            "Dynamic Programming Table — Every Second";

        tableHeading.style.color = "#e3b38b";
        tableHeading.style.marginTop = "25px";
        tableHeading.style.marginBottom = "12px";

        processContainer.appendChild(tableHeading);

        renderDPTable(result.table, processContainer);
    }
}


/* =========================================================
   13. RENDER ALLOCATION RESULT
========================================================= */

function renderResult(result) {

    const setText = (id, value) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    };

    const allocationContainer =
        document.getElementById("allocationResult");


    if (allocationContainer) {
        allocationContainer.replaceChildren();
    }


    if (!result.feasible) {

        setText("resultStatus", "No feasible allocation");

        setText(
            "resultMessage",
            result.error ||
            "The available green-time budget is insufficient to assign a plan to every road."
        );

        setText("resultVehicles", "0");

        setText("resultGreenTime", "0 sec");

        setText("resultRemaining", `${currentBudget} sec`);

        setText(
            "resultExecution",
            formatExecutionTime(result.executionTime)
        );

        return;
    }


    setText("resultStatus", "Simulation completed");

    setText(
        "resultMessage",
        `${result.algorithm || getAlgorithmName(selectedAlgorithm)} serves ${result.totalVehicles} vehicles using ${result.totalGreenTime} seconds of green time.`
    );


    const allocation =
        result.allocation ||
        result.selectedPlans ||
        [];


    if (allocationContainer) {

        allocation.forEach(item => {

            const row = document.createElement("div");

            row.className = "allocation-item";

            const roadName = document.createElement("span");

            roadName.className = "allocation-road";

            roadName.textContent =
                item.road || item.roadName || item.name || "Road";


            const timing = document.createElement("span");

            timing.className = "allocation-time";

            timing.textContent =
                `${item.greenTime} sec`;


            const vehicles = document.createElement("span");

            vehicles.className = "allocation-vehicles";

            vehicles.textContent =
                `${item.vehicles} vehicles`;


            row.append(roadName, timing, vehicles);

            allocationContainer.appendChild(row);
        });
    }


    setText("resultVehicles", result.totalVehicles ?? 0);

    setText(
        "resultGreenTime",
        `${result.totalGreenTime ?? 0} sec`
    );

    setText(
        "resultRemaining",
        `${result.remainingTime ?? currentBudget - (result.totalGreenTime ?? 0)} sec`
    );

    setText(
        "resultExecution",
        formatExecutionTime(result.executionTime)
    );
}


/* =========================================================
   14. PERFORMANCE CHART
========================================================= */

function renderPerformanceChart() {

    const canvas =
        document.getElementById("performanceChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const algorithms = [
        { key: "bruteforce", label: "Brute Force" },
        { key: "divide", label: "Divide & Conquer" },
        { key: "dp", label: "Dynamic Programming" },
        { key: "greedy", label: "Greedy" }
    ];

    const executionTimes = algorithms.map(item => {

        const result = resultsByAlgorithm[item.key];

        return result
            ? Math.max(result.executionTime || 0, 0.001)
            : 0;
    });


    if (performanceChart) {
        performanceChart.destroy();
    }


    performanceChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: algorithms.map(item => item.label),

            datasets: [{
                label: "Execution time (ms)",

                data: executionTimes,

                backgroundColor: [
                    "#c66c4b",
                    "#a0a17a",
                    "#56594b",
                    "#d9a477"
                ],

                borderRadius: 7
            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: true
                },

                tooltip: {

                    callbacks: {

                        label: context =>
                            `${context.dataset.label}: ${context.parsed.y.toFixed(4)} ms`
                    }
                }
            },

            scales: {

                y: {

                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Execution time (milliseconds)"
                    }
                }
            }
        }
    });
}


/* =========================================================
   15. PERFORMANCE SUMMARY
========================================================= */

function renderPerformanceSummary() {

    const summary =
        document.getElementById("performanceSummary");

    if (!summary) return;

    const results = Object.entries(resultsByAlgorithm)
        .filter(([, result]) => result && result.feasible);


    if (results.length === 0) {

        summary.textContent =
            "No algorithm found a feasible allocation. Increase the green-time budget.";

        return;
    }


    const bestResult = results.reduce((best, current) => {

        return current[1].totalVehicles > best[1].totalVehicles
            ? current
            : best;
    });


    const fastestResult = results.reduce((fastest, current) => {

        return current[1].executionTime < fastest[1].executionTime
            ? current
            : fastest;
    });


    summary.textContent =
        `Highest vehicle count: ${bestResult[1].algorithm || getAlgorithmName(bestResult[0])} ` +
        `(${bestResult[1].totalVehicles} vehicles). ` +
        `Fastest measured execution: ${fastestResult[1].algorithm || getAlgorithmName(fastestResult[0])}. ` +
        `Execution times can vary between runs, especially for small inputs.`;
}


/* =========================================================
   16. GET ALGORITHM NAME
========================================================= */

function getAlgorithmName(key) {

    return algorithmInformation[key]?.title || key;
}


/* =========================================================
   17. FORM SUBMISSION
========================================================= */

if (trafficForm) {

    trafficForm.addEventListener("submit", function (event) {

        event.preventDefault();

        clearError();

        const validation = validateInputs();

        if (!validation.valid) {

            showError(validation.message);

            return;
        }


        currentBudget = validation.budget;

        currentRoads = generateTrafficData(
            validation.roadCount,
            validation.demandLevel
        );


        runAllAlgorithms();
    });
}


/* =========================================================
   18. ALGORITHM CARD CLICK EVENTS
========================================================= */

algorithmCards.forEach(card => {

    card.addEventListener("click", function () {

        const algorithm = this.dataset.algorithm;

        if (!algorithmInformation[algorithm]) {
            return;
        }

        selectedAlgorithm = algorithm;

        updateAlgorithmCards();

        renderAlgorithmDetails(algorithm);
    });
});


/* =========================================================
   19. INITIAL APPLICATION DISPLAY
========================================================= */

function initializeApplication() {

    if (greenBudgetInput && !greenBudgetInput.value) {
        greenBudgetInput.value = 60;
    }

    if (approachCountInput && !approachCountInput.value) {
        approachCountInput.value = 4;
    }

    if (demandLevelInput && !demandLevelInput.value) {
        demandLevelInput.value = "medium";
    }


    const validation = validateInputs();

    if (!validation.valid) {

        showError(validation.message);

        return;
    }

    currentBudget = validation.budget;

    currentRoads = generateTrafficData(
        validation.roadCount,
        validation.demandLevel
    );

    runAllAlgorithms();
}


/* =========================================================
   20. START APPLICATION
========================================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApplication
    );

} else {

    initializeApplication();
}
