
// ======================================
// DIVIDE AND CONQUER HEURISTIC
// With Detailed Calculations
// ======================================

function divideConquer(matrix) {

    const startTime = performance.now();

    let steps = [];

    // Calculate the distance of a route
    function calculateCost(route) {

        let cost = 0;
        let calculations = [];

        for (let i = 0; i < route.length - 1; i++) {

            const distance = matrix[route[i]][route[i + 1]];

            calculations.push(distance);

            cost += distance;
        }

        return {
            cost: cost,
            calculation: calculations.join(" + ")
        };
    }

    // Find the route for a group of customers
    function solveGroup(nodes) {

        // Base case
        if (nodes.length <= 1) {
            return nodes;
        }

        // ======================================
        // DIVIDE
        // ======================================

        const middle = Math.floor(nodes.length / 2);

        const left = nodes.slice(0, middle);

        const right = nodes.slice(middle);

        steps.push({

            route: [...nodes],

            distance: 0,

            calculation:
                `Left group: ${left.join(", ")} | Right group: ${right.join(", ")}`,

            status: "Group Divided"

        });

        // ======================================
        // RECURSIVE SOLUTION
        // ======================================

        const leftRoute = solveGroup(left);

        const rightRoute = solveGroup(right);

        // ======================================
        // GENERATE FOUR COMBINATIONS
        // ======================================

        const candidates = [

            leftRoute.concat(rightRoute),

            leftRoute.concat([...rightRoute].reverse()),

            [...leftRoute].reverse().concat(rightRoute),

            [...leftRoute].reverse().concat([...rightRoute].reverse())

        ];

        let candidateResults = [];

        let bestRoute = candidates[0];

        let bestCost = Infinity;

        let bestIndex = 0;

        // ======================================
        // CALCULATE EACH COMBINATION
        // ======================================

        for (let i = 0; i < candidates.length; i++) {

            const candidate = candidates[i];

            const result = calculateCost(candidate);

            candidateResults.push({

                route: [...candidate],

                distance: result.cost,

                calculation: result.calculation,

                status: "Combination Checked"

            });

            if (result.cost < bestCost) {

                bestCost = result.cost;

                bestRoute = [...candidate];

                bestIndex = i;

            }

        }

        // ======================================
        // STORE COMBINATION RESULTS
        // ======================================

        candidateResults.forEach((result, index) => {

            if (index === bestIndex) {

                result.status = "Best Combination Selected";

            } else {

                result.status = "Combination Checked";

            }

            steps.push(result);

        });

        // Store best combined subroute
        steps.push({

            route: [...bestRoute],

            distance: bestCost,

            calculation:
                `${calculateCost(bestRoute).calculation} = ${bestCost}`,

            status: "Subroute Combined"

        });

        return bestRoute;
    }

    // ======================================
    // CUSTOMER NODES
    // ======================================

    const customers = [];

    for (let i = 1; i < matrix.length; i++) {

        customers.push(i);

    }

    // ======================================
    // DIVIDE AND COMBINE
    // ======================================

    const customerRoute = solveGroup(customers);

    const route = [0, ...customerRoute, 0];

    // ======================================
    // FINAL DELIVERY DISTANCE
    // ======================================

    const finalResult = calculateCost(route);

    const totalDistance = finalResult.cost;

    steps.push({

        route: [...route],

        distance: totalDistance,

        calculation:
            `${finalResult.calculation} = ${totalDistance}`,

        status: "Final Route Completed"

    });

    const endTime = performance.now();

    return {

        route: route,

        distance: totalDistance,

        time: endTime - startTime,

        timeComplexity: "O(n log n)",

        spaceComplexity: "O(n log n)",

        steps: steps

    };

}