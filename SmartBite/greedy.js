// ======================================
// GREEDY ALGORITHM
// Nearest Neighbour Approach
// With Customer Distance Comparison
// ======================================

function greedy(matrix) {

    const startTime = performance.now();

    const n = matrix.length;

    let visited = Array(n).fill(false);

    let route = [0];

    let totalDistance = 0;

    let current = 0;

    let steps = [];

    visited[0] = true;

    // Convert node numbers into readable names
    function getNodeName(node) {

        if (node === 0) {
            return "Restaurant";
        }

        return `Customer ${String.fromCharCode(64 + node)}`;
    }

    // Visit all customers
    for (let count = 1; count < n; count++) {

        let nearest = -1;

        let minimumDistance = Infinity;

        let comparisons = [];

        // ======================================
        // FIND AND COMPARE UNVISITED CUSTOMERS
        // ======================================

        for (let i = 1; i < n; i++) {

            if (!visited[i]) {

                const distance = matrix[current][i];

                comparisons.push(
                    `${getNodeName(i)}: ${distance} KM`
                );

                if (distance < minimumDistance) {

                    minimumDistance = distance;

                    nearest = i;

                }
            }
        }

        // Store previous location
        const from = current;

        const travelDistance = matrix[from][nearest];

        // Move to nearest customer
        route.push(nearest);

        visited[nearest] = true;

        totalDistance += travelDistance;

        current = nearest;

        // ======================================
        // STORE COMPARISON RESULTS
        // ======================================

        steps.push({

            route: [...route],

            distance: totalDistance,

            calculation:
                `Available Customers: ${comparisons.join(" | ")} | Selected: ${getNodeName(nearest)} (${travelDistance} KM) | Cumulative Distance: ${totalDistance} KM`,

            status: "Nearest Customer Selected"

        });

    }

    // ======================================
    // RETURN TO RESTAURANT
    // ======================================

    const returnDistance = matrix[current][0];

    totalDistance += returnDistance;

    route.push(0);

    steps.push({

        route: [...route],

        distance: totalDistance,

        calculation:
            `${returnDistance} KM (${getNodeName(current)} → Restaurant) | Total Distance: ${totalDistance} KM`,

        status: "Route Completed"

    });

    const endTime = performance.now();

    return {

        route: route,

        distance: totalDistance,

        time: endTime - startTime,

        timeComplexity: "O(n²)",

        spaceComplexity: "O(n)",

        steps: steps

    };

}