
// ======================================
// DYNAMIC PROGRAMMING - HELD KARP
// With DP Table and Detailed Calculations
// ======================================

function dynamicProgramming(matrix) {

    const startTime = performance.now();

    const n = matrix.length;

    const dp = new Map();
    const parent = new Map();

    let steps = [];
    let dpTable = [];

    // ======================================
    // BASE CASES
    // ======================================

    for (let i = 1; i < n; i++) {

        const mask = 1 << (i - 1);
        const key = mask + "," + i;

        const cost = matrix[0][i];

        dp.set(key, cost);

        const calculation = `${cost}`;

        steps.push({
            route: [0, i],
            distance: cost,
            calculation: calculation,
            status: "Base Case"
        });

        dpTable.push({
            subset: `{${i}}`,
            current: i,
            previous: "Restaurant",
            calculation: calculation,
            cost: cost,
            status: "Base Case"
        });
    }

    // ======================================
    // CALCULATE DP STATES
    // ======================================

    for (let mask = 1; mask < (1 << (n - 1)); mask++) {

        for (let current = 1; current < n; current++) {

            const currentBit = 1 << (current - 1);

            if (!(mask & currentBit)) {
                continue;
            }

            const previousMask = mask ^ currentBit;

            if (previousMask === 0) {
                continue;
            }

            let bestCost = Infinity;
            let bestPrevious = -1;
            let calculationParts = [];

            // Try all possible previous customers
            for (let previous = 1; previous < n; previous++) {

                const previousBit = 1 << (previous - 1);

                if (!(previousMask & previousBit)) {
                    continue;
                }

                const previousKey = previousMask + "," + previous;

                const previousCost = dp.get(previousKey);

                const newCost =
                    previousCost + matrix[previous][current];

                calculationParts.push(
                    `${previousCost} + ${matrix[previous][current]} = ${newCost}`
                );

                if (newCost < bestCost) {

                    bestCost = newCost;
                    bestPrevious = previous;
                }
            }

            const key = mask + "," + current;

            dp.set(key, bestCost);
            parent.set(key, bestPrevious);

            // ======================================
            // RECONSTRUCT PARTIAL ROUTE
            // ======================================

            let partialRoute = [];

            let tempMask = mask;
            let tempCurrent = current;

            while (tempCurrent !== -1) {

                partialRoute.push(tempCurrent);

                const tempKey = tempMask + "," + tempCurrent;

                const previous = parent.has(tempKey)
                    ? parent.get(tempKey)
                    : -1;

                tempMask ^= 1 << (tempCurrent - 1);

                tempCurrent = previous;
            }

            partialRoute.reverse();
            partialRoute.unshift(0);

            // ======================================
            // STORE DP TABLE ROW
            // ======================================

            const subset = [];

            for (let i = 1; i < n; i++) {

                if (mask & (1 << (i - 1))) {
                    subset.push(i);
                }
            }

            const chosenCalculation =
                `${dp.get((mask ^ currentBit) + "," + bestPrevious)} + ${matrix[bestPrevious][current]} = ${bestCost}`;

            dpTable.push({

                subset: `{${subset.join(", ")}}`,

                current: current,

                previous: bestPrevious,

                calculation: calculationParts.join(" | "),

                chosenCalculation: chosenCalculation,

                cost: bestCost,

                status: "State Calculated"

            });

            // Store intermediate result
            steps.push({

                route: partialRoute,

                distance: bestCost,

                calculation: chosenCalculation,

                status: "State Calculated"

            });
        }
    }

    // ======================================
    // FIND FINAL MINIMUM ROUTE COST
    // ======================================

    const fullMask = (1 << (n - 1)) - 1;

    let bestDistance = Infinity;
    let lastNode = -1;

    let finalCalculations = [];

    for (let i = 1; i < n; i++) {

        const key = fullMask + "," + i;

        const totalCost =
            dp.get(key) + matrix[i][0];

        finalCalculations.push({
            lastNode: i,
            calculation: `${dp.get(key)} + ${matrix[i][0]} = ${totalCost}`,
            distance: totalCost
        });

        if (totalCost < bestDistance) {

            bestDistance = totalCost;
            lastNode = i;
        }
    }

    // ======================================
    // RECONSTRUCT FINAL OPTIMAL ROUTE
    // ======================================

    let route = [];

    let mask = fullMask;
    let current = lastNode;

    while (current !== -1) {

        route.push(current);

        const key = mask + "," + current;

        const previous = parent.has(key)
            ? parent.get(key)
            : -1;

        mask ^= 1 << (current - 1);

        current = previous;
    }

    route.reverse();

    route.unshift(0);
    route.push(0);

    // ======================================
    // FINAL ROUTE CALCULATION
    // ======================================

    const finalCalculation = route
        .slice(0, -1)
        .map((node, index) => matrix[node][route[index + 1]])
        .join(" + ");

    steps.push({

        route: [...route],

        distance: bestDistance,

        calculation: `${finalCalculation} = ${bestDistance}`,

        status: "Optimal Route 🏆"

    });

    const endTime = performance.now();

    return {

        route: route,

        distance: bestDistance,

        time: endTime - startTime,

        timeComplexity: "O(n² × 2ⁿ)",

        spaceComplexity: "O(n × 2ⁿ)",

        steps: steps,

        dpTable: dpTable,

        finalCalculations: finalCalculations

    };
}
