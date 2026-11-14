function runBruteForce() {

    // Get budget and events from LocalStorage
    let budget = Number(localStorage.getItem("festBudget"));

    let events = JSON.parse(localStorage.getItem("festEvents")) || [];

    // Validation
    if (!Number.isSafeInteger(budget) || budget <= 0) {
        alert("Please enter a valid budget in Dashboard.");
        return;
    }

    if (events.length === 0) {
        alert("Please add events in Dashboard.");
        return;
    }

    let n = events.length;

    let maxBenefit = 0;
    let bestCost = 0;
    let bestCombination = [];

    let combinations = 0;

    let startTime = performance.now();

    // Generate all possible combinations
    for (let comb = 0; comb < Math.pow(2, n); comb++) {

        let tempCost = 0;
        let tempBenefit = 0;
        let tempCombination = [];

        // Check every event
        for (let i = 0; i < n; i++) {

            // Check whether event is selected
            if (Math.floor(comb / Math.pow(2, i)) % 2 === 1) {

                tempCost += events[i].cost;

                tempBenefit += events[i].benefit;

                tempCombination.push(events[i]);
            }
        }

        combinations++;

        // Check budget condition
        if (
            tempCost <= budget &&
            tempBenefit > maxBenefit
        ) {

            maxBenefit = tempBenefit;

            bestCost = tempCost;

            bestCombination = tempCombination;
        }
    }

    let endTime = performance.now();

    let executionTime = (endTime - startTime).toFixed(4);

    // Display results
    document.getElementById("resultSection").hidden = false;

    document.getElementById("resultCost").textContent =
        "₹" + bestCost.toLocaleString("en-IN");

    document.getElementById("resultBenefit").textContent =
        maxBenefit;

    document.getElementById("resultRemaining").textContent =
        "₹" + (budget - bestCost).toLocaleString("en-IN");

    document.getElementById("resultCombinations").textContent =
        combinations;

    document.getElementById("executionTime").textContent =
        executionTime + " ms";

    // Display selected events
    let container = document.getElementById("selectedEvents");

    container.innerHTML = "";

    if (bestCombination.length === 0) {

        container.textContent = "No events selected.";

    } else {

        bestCombination.forEach(function(event) {

            let div = document.createElement("div");

            div.className = "event-result";

            let name = document.createElement("strong");

            name.textContent = event.name;

            let details = document.createElement("span");

            details.textContent =
                "₹" + event.cost.toLocaleString("en-IN") +
                " | Benefit: " + event.benefit;

            div.appendChild(name);

            div.appendChild(details);

            container.appendChild(div);

        });
    }
}