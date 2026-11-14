function runDivideConquer() {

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

    // Step 1: Divide events into two halves
    let mid = Math.floor(events.length / 2);

    let leftEvents = events.slice(0, mid);
    let rightEvents = events.slice(mid);

    // Step 2: Generate all subsets of a given half
    function generateSubsets(items) {

        let subsets = [];

        function generate(index, cost, benefit, selected) {

            if (index === items.length) {

                if (cost <= budget) {
                    subsets.push({
                        cost: cost,
                        benefit: benefit,
                        selected: [...selected]
                    });
                }

                return;
            }

            // Exclude current event
            generate(index + 1, cost, benefit, selected);

            // Include current event if within budget
            let event = items[index];

            if (cost + event.cost <= budget) {

                selected.push(event);

                generate(
                    index + 1,
                    cost + event.cost,
                    benefit + event.benefit,
                    selected
                );

                selected.pop();
            }
        }

        generate(0, 0, 0, []);

        return subsets;
    }

    // Step 3: Generate subsets for both halves
    let leftSubsets = generateSubsets(leftEvents);
    let rightSubsets = generateSubsets(rightEvents);

    // Step 4: Sort right subsets by cost
    rightSubsets.sort((a, b) => a.cost - b.cost);

    // Step 5: Build prefix maximum benefit array
    let bestRight = [];

    let bestSoFar = null;

    for (let subset of rightSubsets) {

        if (!bestSoFar || subset.benefit > bestSoFar.benefit) {
            bestSoFar = subset;
        }

        bestRight.push(bestSoFar);
    }

    // Step 6: Binary search for the best matching subset
    function findBestSubset(maxCost) {

        let low = 0;
        let high = rightSubsets.length - 1;
        let answer = -1;

        while (low <= high) {

            let mid = Math.floor((low + high) / 2);

            if (rightSubsets[mid].cost <= maxCost) {
                answer = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }

        return answer;
    }

    // Step 7: Find the optimal combination
    let maxBenefit = 0;
    let bestCost = 0;
    let bestCombination = [];

    for (let left of leftSubsets) {

        let remainingBudget = budget - left.cost;

        let index = findBestSubset(remainingBudget);

        if (index !== -1) {

            let right = bestRight[index];

            let totalBenefit = left.benefit + right.benefit;

            let totalCost = left.cost + right.cost;

            if (totalBenefit > maxBenefit) {

                maxBenefit = totalBenefit;

                bestCost = totalCost;

                bestCombination = [
                    ...left.selected,
                    ...right.selected
                ];
            }
        }
    }

    let endTime = performance.now();

    // Step 8: Display results
    document.getElementById("resultSection").hidden = false;

    document.getElementById("resultCost").textContent =
        "₹" + bestCost.toLocaleString("en-IN");

    document.getElementById("resultBenefit").textContent =
        maxBenefit;

    document.getElementById("resultRemaining").textContent =
        "₹" + (budget - bestCost).toLocaleString("en-IN");

    document.getElementById("resultCombinations").textContent =
        leftSubsets.length + rightSubsets.length;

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