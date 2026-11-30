
/* =========================================================
   TRAFFICFLOW — GREEDY ALGORITHM

   Technique:
   Greedy selection based on vehicles served per second.

   Steps:
   1. Calculate the efficiency of every road plan.
   2. Sort plans from highest to lowest efficiency.
   3. Select the best available plan for each road.
   4. Skip plans that exceed the remaining time.
   5. Return the resulting allocation.

   Time Complexity:
   O(n * k * log(n * k))

   Space Complexity:
   O(n * k)

   n = number of roads
   k = number of plans per road
========================================================= */


function runGreedy(roads, budget) {

    const startTime = performance.now();

    // Stores actual numerical execution steps.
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


    // =====================================================
    // STEP 1: COLLECT ALL PLANS AND CALCULATE EFFICIENCY
    // =====================================================

    const allPlans = [];

    for (const road of roads) {

        for (const plan of road.plans) {

            let efficiency;

            if (plan.greenTime === 0) {

                efficiency = plan.vehicles > 0
                    ? Infinity
                    : 0;

            } else {

                efficiency = plan.vehicles / plan.greenTime;
            }

            allPlans.push({

                road: road.name,

                greenTime: plan.greenTime,

                vehicles: plan.vehicles,

                efficiency: efficiency

            });

            addStep(
                `Calculate efficiency: ${road.name}`,
                plan.greenTime === 0
                    ? `${plan.vehicles} vehicles / 0 seconds = ${efficiency === Infinity ? "Infinity" : "0"} vehicles per second.`
                    : `${plan.vehicles} / ${plan.greenTime} = ${efficiency.toFixed(2)} vehicles per second.`,
                `This plan serves ${plan.vehicles} vehicles in ${plan.greenTime} seconds. Greedy uses vehicles per second to measure efficiency.`
            );
        }
    }


    // =====================================================
    // STEP 2: SORT PLANS BY EFFICIENCY
    // =====================================================

    allPlans.sort((a, b) => {

        if (b.efficiency !== a.efficiency) {
            return b.efficiency - a.efficiency;
        }

        if (a.greenTime !== b.greenTime) {
            return a.greenTime - b.greenTime;
        }

        return a.road.localeCompare(b.road);
    });


    const sortedPlans = allPlans
        .map((plan, index) => {

            const efficiency = plan.efficiency === Infinity
                ? "Infinity"
                : plan.efficiency.toFixed(2);

            return `${index + 1}. ${plan.road}: ${plan.greenTime}s, ${plan.vehicles} vehicles, efficiency = ${efficiency}`;
        })
        .join(" | ");

    addStep(
        "Sort plans by efficiency",
        `Total plans = ${allPlans.length}. Highest to lowest: ${sortedPlans}`,
        `Plans are sorted from highest to lowest vehicles per second. When efficiencies are equal, shorter plans are preferred.`
    );


    // =====================================================
    // STEP 3: SELECT PLANS GREEDILY
    // =====================================================

    const selectedRoads = new Set();

    const allocation = [];

    let totalGreenTime = 0;
    let totalVehicles = 0;

    let plansExamined = 0;

    for (const plan of allPlans) {

        plansExamined++;

        // Only one plan can be selected for each road.
        if (selectedRoads.has(plan.road)) {

            addStep(
                `Skip duplicate road: ${plan.road}`,
                `${plan.road} already has a selected plan.`,
                `Only one signal plan is allowed for each road. This plan is skipped.`,
                "warning"
            );

            continue;
        }


        // Calculate remaining time.
        const remainingTime = budget - totalGreenTime;


        // Check whether the plan fits.
        if (plan.greenTime > remainingTime) {

            addStep(
                `Skip plan: ${plan.road}`,
                `${plan.greenTime}s required > ${remainingTime}s remaining.`,
                `This plan cannot fit within the remaining green-time budget, so it is skipped.`,
                "warning"
            );

            continue;
        }


        // Accept the plan.
        allocation.push({

            road: plan.road,

            greenTime: plan.greenTime,

            vehicles: plan.vehicles

        });

        selectedRoads.add(plan.road);

        totalGreenTime += plan.greenTime;

        totalVehicles += plan.vehicles;


        addStep(
            `Select plan: ${plan.road}`,
            `${plan.vehicles} vehicles / ${plan.greenTime}s. Total vehicles = ${totalVehicles}. Total time = ${totalGreenTime}s. Remaining time = ${budget - totalGreenTime}s.`,
            `The plan has the highest available efficiency among the remaining choices for this road and fits within the budget.`,
            "success"
        );
    }


    // =====================================================
    // STEP 4: CHECK ALLOCATION FEASIBILITY
    // =====================================================

    const feasible = allocation.length === roads.length;

    addStep(
        "Check allocation",
        `${allocation.length} of ${roads.length} roads received a plan.`,
        feasible
            ? "Every road received exactly one signal plan."
            : "Some roads did not receive a signal plan because the greedy selections used the available budget. This is a limitation of this greedy strategy.",
        feasible ? "success" : "warning"
    );


    // =====================================================
    // STEP 5: FINAL RESULT
    // =====================================================

    addStep(
        "Final result",
        `Total vehicles = ${totalVehicles}. Total green time = ${totalGreenTime}s. Remaining time = ${budget - totalGreenTime}s.`,
        `The Greedy algorithm selected plans according to vehicles served per second. It does not guarantee the globally optimal allocation.`,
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

        algorithm: "Greedy",

        feasible: feasible,

        allocation: allocation,

        totalVehicles: totalVehicles,

        totalGreenTime: totalGreenTime,

        remainingTime: budget - totalGreenTime,

        combinationsTested: plansExamined,

        executionTime: executionTime,

        timeComplexity: "O(n * k * log(n * k))",

        spaceComplexity: "O(n * k)",

        explanation:
            "Ranks road plans by vehicles served per second " +
            "and selects the most efficient available plan " +
            "for each road.",

        executionSteps: executionSteps
    };
}
