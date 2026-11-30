
/* =========================================================
   TRAFFICFLOW — BRUTE FORCE ALGORITHM
   Checks every possible combination of road plans.
   Time Complexity: O(k^n)
   Space Complexity: O(n)
========================================================= */

function runBruteForce(roads, budget) {

    const startTime = performance.now();

    let bestAllocation = [];
    let bestVehicles = -1;
    let bestGreenTime = 0;

    let combinationsTested = 0;
    const currentAllocation = [];

    // Stores the actual working process.
    const steps = [];

    steps.push(
        `Step 1: Start with ${roads.length} roads and a ${budget}-second budget.`
    );

    const totalCombinations = roads.reduce(
        (total, road) => total * road.plans.length, 1
    );

    steps.push(
        `Step 2: Total possible combinations = ${roads.map(r => r.plans.length).join(" × ")} = ${totalCombinations}.`
    );

    function explore(roadIndex, currentTime, currentVehicles) {

        if (roadIndex === roads.length) {

            combinationsTested++;

            const combination = currentAllocation.map(plan => ({
                road: plan.road,
                greenTime: plan.greenTime,
                vehicles: plan.vehicles
            }));

            const calculation = combination.map(
                p => `${p.greenTime}s`
            ).join(" + ");

            const vehicleCalculation = combination.map(
                p => p.vehicles
            ).join(" + ");

            const valid = currentTime <= budget;

            steps.push(
                `Combination ${combinationsTested}: Time = ${calculation} = ${currentTime}s; Vehicles = ${vehicleCalculation} = ${currentVehicles}. ${valid ? "Valid." : "Exceeds budget."}`
            );

            if (
                currentVehicles > bestVehicles ||
                (
                    currentVehicles === bestVehicles &&
                    currentTime < bestGreenTime
                )
            ) {

                bestVehicles = currentVehicles;
                bestGreenTime = currentTime;

                bestAllocation = combination;

                steps.push(
                    `New best allocation: ${bestVehicles} vehicles in ${bestGreenTime}s.`
                );
            }

            return;
        }

        const road = roads[roadIndex];

        for (const plan of road.plans) {

            const newTime = currentTime + plan.greenTime;

            if (newTime > budget) {

                steps.push(
                    `${road.name}: ${currentTime} + ${plan.greenTime} = ${newTime}s. Rejected (budget exceeded).`
                );

                continue;
            }

            currentAllocation[roadIndex] = {
                road: road.name,
                greenTime: plan.greenTime,
                vehicles: plan.vehicles
            };

            explore(
                roadIndex + 1,
                newTime,
                currentVehicles + plan.vehicles
            );
        }
    }

    explore(0, 0, 0);

    steps.push(
        `Final result: ${bestVehicles < 0 ? "No feasible allocation found." : `Maximum vehicles = ${bestVehicles}; Green time = ${bestGreenTime}s; Remaining time = ${budget - bestGreenTime}s.`}`
    );

    const endTime = performance.now();

    return {
        algorithm: "Brute Force",

        feasible: bestVehicles >= 0,

        allocation: bestAllocation,

        totalVehicles: Math.max(0, bestVehicles),

        totalGreenTime: bestGreenTime,

        remainingTime: budget - bestGreenTime,

        combinationsTested,

        executionTime: endTime - startTime,

        timeComplexity: "O(k^n)",

        spaceComplexity: "O(n)",

        explanation:
            "Examines every possible combination of road plans and selects the best valid allocation.",

        steps: steps
    };
}
