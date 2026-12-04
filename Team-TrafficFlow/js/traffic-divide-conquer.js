
/* =========================================================
   TRAFFICFLOW — DIVIDE AND CONQUER ALGORITHM

   Technique:
   Meet in the Middle

   Steps:
   1. Divide roads into two groups.
   2. Generate possible allocations for each group.
   3. Sort the second group's allocations.
   4. Find the best matching allocation.
   5. Combine both groups.

   Time Complexity:
   O(k^ceil(n/2) * log(k^ceil(n/2)))

   Space Complexity:
   O(k^ceil(n/2))

   n = number of roads
   k = number of plans per road
========================================================= */


/**
 * Generates every possible allocation for a group of roads.
 */
function generateGroupOptions(roads) {

    const options = [];

    function generate(index, time, vehicles, allocation) {

        if (index === roads.length) {

            options.push({
                time: time,
                vehicles: vehicles,
                allocation: allocation
            });

            return;
        }

        const road = roads[index];

        for (const plan of road.plans) {

            generate(
                index + 1,
                time + plan.greenTime,
                vehicles + plan.vehicles,
                [
                    ...allocation,
                    {
                        road: road.name,
                        greenTime: plan.greenTime,
                        vehicles: plan.vehicles
                    }
                ]
            );
        }
    }

    generate(0, 0, 0, []);

    return options;
}


/**
 * Runs the Divide and Conquer algorithm.
 */
function runDivideConquer(roads, budget) {

    const startTime = performance.now();

    // Stores the actual numerical working process.
    const executionSteps = [];

    function addStep(title, calculation, explanation, status = "info") {

        executionSteps.push({
            step: executionSteps.length + 1,
            title: title,
            calculation: calculation,
            explanation: explanation,
            status: status
        });
    }

    // Formats an allocation for displaying calculations.
    function formatAllocation(option) {

        if (!option) return "No matching allocation";

        return option.allocation
            .map(item =>
                `${item.road}: ${item.greenTime}s, ${item.vehicles} vehicles`
            )
            .join(" | ");
    }


    // =====================================================
    // STEP 1: DIVIDE THE ROADS INTO TWO GROUPS
    // =====================================================

    const middle = Math.ceil(roads.length / 2);

    const firstGroup = roads.slice(0, middle);
    const secondGroup = roads.slice(middle);

    addStep(
        "Divide the roads",
        `Total roads = ${roads.length}. Middle position = ceil(${roads.length} / 2) = ${middle}.`,
        `Group 1: ${firstGroup.map(road => road.name).join(", ")}. Group 2: ${secondGroup.map(road => road.name).join(", ")}. Available green-time budget = ${budget} seconds.`
    );


    // =====================================================
    // STEP 2: GENERATE GROUP ALLOCATIONS
    // =====================================================

    const firstOptions = generateGroupOptions(firstGroup);
    const secondOptions = generateGroupOptions(secondGroup);

    addStep(
        "Generate possible allocations",
        `Group 1: ${firstOptions.length} combinations. Group 2: ${secondOptions.length} combinations.`,
        `Each group generates every possible combination of signal plans.`
    );


    // Remove combinations that individually exceed budget.
    const validFirst = firstOptions.filter(
        option => option.time <= budget
    );

    const validSecond = secondOptions.filter(
        option => option.time <= budget
    );

    addStep(
        "Remove over-budget allocations",
        `Group 1: ${firstOptions.length} - ${firstOptions.length - validFirst.length} = ${validFirst.length} valid. Group 2: ${secondOptions.length} - ${secondOptions.length - validSecond.length} = ${validSecond.length} valid.`,
        `Only allocations that use ${budget} seconds or less are kept.`
    );


    // =====================================================
    // STEP 3: SORT SECOND GROUP BY GREEN TIME
    // =====================================================

    validSecond.sort((a, b) => a.time - b.time);

    const sortedExample = validSecond
        .slice(0, 5)
        .map(option => `${option.time}s → ${option.vehicles} vehicles`)
        .join("; ");

    addStep(
        "Sort the second group",
        `Sorted by green time in ascending order. First options: ${sortedExample || "No valid options"}.`,
        `Sorting helps us quickly find a second-group allocation that fits the remaining budget.`
    );


    // =====================================================
    // STEP 4: BUILD PREFIX-BEST ARRAY
    // =====================================================

    const prefixBest = [];

    let bestSoFar = null;

    for (let i = 0; i < validSecond.length; i++) {

        const current = validSecond[i];

        if (
            bestSoFar === null ||
            current.vehicles > bestSoFar.vehicles ||
            (
                current.vehicles === bestSoFar.vehicles &&
                current.time < bestSoFar.time
            )
        ) {
            bestSoFar = current;
        }

        prefixBest[i] = bestSoFar;
    }

    addStep(
        "Build the prefix-best array",
        `Prefix-best entries created = ${prefixBest.length}.`,
        `At each position, store the allocation with the highest vehicle count seen so far. If vehicle counts are equal, choose the allocation using less time.`
    );


    // =====================================================
    // STEP 5: FIND THE BEST MATCHING ALLOCATION
    // =====================================================

    let bestVehicles = -1;
    let bestGreenTime = 0;
    let bestAllocation = [];

    let combinationsTested = 0;
    let matchingOptions = 0;


    // Binary search helper.
    function findLastValidIndex(maxTime) {

        let left = 0;
        let right = validSecond.length - 1;

        let answer = -1;

        while (left <= right) {

            const middleIndex = Math.floor(
                (left + right) / 2
            );

            if (validSecond[middleIndex].time <= maxTime) {

                answer = middleIndex;
                left = middleIndex + 1;

            } else {

                right = middleIndex - 1;
            }
        }

        return answer;
    }


    // Examine every valid first-group option.
    for (const first of validFirst) {

        const remainingTime = budget - first.time;

        const secondIndex = findLastValidIndex(remainingTime);

        if (secondIndex === -1) {

            addStep(
                "Check first-group allocation",
                `${first.time}s used. ${budget}s - ${first.time}s = ${remainingTime}s remaining.`,
                `First group: ${formatAllocation(first)}. No second-group allocation fits the remaining ${remainingTime} seconds.`,
                "warning"
            );

            continue;
        }

        const second = prefixBest[secondIndex];

        combinationsTested++;
        matchingOptions++;

        const totalVehicles =
            first.vehicles + second.vehicles;

        const totalTime =
            first.time + second.time;

        addStep(
            "Calculate matching allocation",
            `${first.vehicles} + ${second.vehicles} = ${totalVehicles} vehicles. ${first.time}s + ${second.time}s = ${totalTime}s.`,
            `Group 1: ${formatAllocation(first)}. Group 2: ${formatAllocation(second)}.`,
            "info"
        );


        // Keep the best overall combination.
        if (
            totalVehicles > bestVehicles ||
            (
                totalVehicles === bestVehicles &&
                totalTime < bestGreenTime
            )
        ) {

            bestVehicles = totalVehicles;
            bestGreenTime = totalTime;

            bestAllocation = [
                ...first.allocation,
                ...second.allocation
            ];

            addStep(
                "Update the best allocation",
                `New maximum = ${bestVehicles} vehicles using ${bestGreenTime} seconds.`,
                `This allocation is better than the previous best result.`,
                "success"
            );
        }
    }


    // =====================================================
    // STEP 6: FINAL RESULT
    // =====================================================

    const feasible = bestVehicles >= 0;

    const finalVehicles = Math.max(0, bestVehicles);
    const finalRemainingTime = budget - bestGreenTime;

    addStep(
        "Final result",
        feasible
            ? `${finalVehicles} vehicles served. ${budget}s - ${bestGreenTime}s = ${finalRemainingTime}s remaining.`
            : `No feasible allocation found within ${budget} seconds.`,
        feasible
            ? `The best combination serves ${finalVehicles} vehicles using ${bestGreenTime} seconds of green time.`
            : "The algorithm could not find a complete allocation within the available budget.",
        feasible ? "success" : "warning"
    );


    // =====================================================
    // PERFORMANCE CALCULATION
    // =====================================================

    const endTime = performance.now();

    const executionTime = endTime - startTime;


    // =====================================================
    // RETURN RESULTS
    // =====================================================

    return {

        algorithm: "Divide and Conquer",

        feasible: feasible,

        allocation: bestAllocation,

        totalVehicles: finalVehicles,

        totalGreenTime: bestGreenTime,

        remainingTime: finalRemainingTime,

        combinationsTested: combinationsTested,

        executionTime: executionTime,

        timeComplexity:
            "O(k^ceil(n/2) log(k^ceil(n/2)))",

        spaceComplexity:
            "O(k^ceil(n/2))",

        explanation:
            "Divides the roads into two groups, generates " +
            "their possible allocations, and combines the " +
            "best compatible results.",

        executionSteps: executionSteps
    };
}
