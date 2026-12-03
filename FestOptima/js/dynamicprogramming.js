function runDynamicProgramming() {

    let budget = Number(localStorage.getItem("festBudget"));
    let events = JSON.parse(localStorage.getItem("festEvents")) || [];

    if (!Number.isSafeInteger(budget) || budget <= 0) {
        alert("Please enter a valid budget.");
        return;
    }

    if (events.length === 0) {
        alert("Please add events in Dashboard.");
        return;
    }

    // Convert budget into rupees
    let n = events.length;

    let dp = new Array(budget + 1).fill(0);

    // Store selected events for each budget
    let selected = Array.from(
        { length: budget + 1 },
        () => []
    );

    let startTime = performance.now();

    // Process every event
    for (let i = 0; i < n; i++) {

        let cost = events[i].cost;
        let benefit = events[i].benefit;

        // Traverse backwards to avoid selecting same event twice
        for (let w = budget; w >= cost; w--) {

            let newBenefit = dp[w - cost] + benefit;

            if (newBenefit > dp[w]) {

                dp[w] = newBenefit;

                selected[w] = [
                    ...selected[w - cost],
                    events[i]
                ];
            }
        }
    }

    let endTime = performance.now();

    let bestCombination = selected[budget];
    let maxBenefit = dp[budget];

    let bestCost = bestCombination.reduce(
        (total, event) => total + event.cost,
        0
    );

    // Display results
    document.getElementById("resultSection").hidden = false;

    document.getElementById("resultTitle").textContent =
        "Dynamic Programming Results";

    document.getElementById("resultCost").textContent =
        "₹" + bestCost.toLocaleString("en-IN");

    document.getElementById("resultBenefit").textContent =
        maxBenefit;

    document.getElementById("resultRemaining").textContent =
        "₹" + (budget - bestCost).toLocaleString("en-IN");

    document.getElementById("resultCombinations").textContent =
        "DP: " + (budget + 1) + " states";

    document.getElementById("executionTime").textContent =
        (endTime - startTime).toFixed(4) + " ms";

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