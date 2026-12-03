function runGreedy() {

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

    let startTime = performance.now();

    // Step 1: Calculate benefit/cost ratio
    let sortedEvents = events.map(function(event) {

        return {
            ...event,
            ratio: event.benefit / event.cost
        };

    });

    // Step 2: Sort events by highest ratio
    sortedEvents.sort(function(a, b) {
        return b.ratio - a.ratio;
    });

    let remainingBudget = budget;

    let bestCombination = [];

    let totalCost = 0;

    let totalBenefit = 0;

    let eventsChecked = 0;

    // Step 3: Select events greedily
    for (let event of sortedEvents) {

        eventsChecked++;

        if (event.cost <= remainingBudget) {

            bestCombination.push(event);

            totalCost += event.cost;

            totalBenefit += event.benefit;

            remainingBudget -= event.cost;
        }
    }

    let endTime = performance.now();

    // Step 4: Display results

    document.getElementById("resultSection").hidden = false;

    document.getElementById("resultTitle").textContent =
        "Greedy Algorithm Results";

    document.getElementById("resultCost").textContent =
        "₹" + totalCost.toLocaleString("en-IN");

    document.getElementById("resultBenefit").textContent =
        totalBenefit;

    document.getElementById("resultRemaining").textContent =
        "₹" + remainingBudget.toLocaleString("en-IN");

    document.getElementById("resultCombinations").textContent =
        eventsChecked;

    document.getElementById("executionTime").textContent =
        (endTime - startTime).toFixed(4) + " ms";

    // Step 5: Display selected events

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