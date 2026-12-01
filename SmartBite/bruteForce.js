// ======================================
// BRUTE FORCE ALGORITHM
// Travelling Salesperson Problem (TSP)
// With Intermediate Results and Calculations
// ======================================

function bruteForce(matrix) {

    const startTime = performance.now();

    const n = matrix.length;

    let bestDistance = Infinity;
    let bestRoute = [];

    let visited = Array(n).fill(false);
    let currentRoute = [0];

    let steps = [];

    visited[0] = true;

    // Generate all possible delivery routes
    function calculateRoute(currentDistance) {

        // All customers have been visited
        if (currentRoute.length === n) {

            // Add return distance to restaurant
            const returnDistance =
                matrix[currentRoute[n - 1]][0];

            const totalDistance =
                currentDistance + returnDistance;

            const completedRoute = [...currentRoute, 0];

            let isNewBest = false;

            // Check whether this is the shortest route
            if (totalDistance < bestDistance) {

                bestDistance = totalDistance;
                bestRoute = completedRoute;

                isNewBest = true;
            }

            // Calculate individual route distances
            const calculation = [];

            for (let i = 0; i < completedRoute.length - 1; i++) {

                const from = completedRoute[i];
                const to = completedRoute[i + 1];

                calculation.push(matrix[from][to]);
            }

            // Store intermediate result
            steps.push({

                route: [...completedRoute],

                distance: totalDistance,

                calculation: calculation.join(" + "),

                isNewBest: isNewBest,

                status: isNewBest
                    ? "New Best Route 🏆"
                    : "Checked"

            });

            return;
        }

        // Try every unvisited customer
        for (let i = 1; i < n; i++) {

            if (!visited[i]) {

                visited[i] = true;
                currentRoute.push(i);

                calculateRoute(
                    currentDistance +
                    matrix[currentRoute[currentRoute.length - 2]][i]
                );

                // Backtracking
                currentRoute.pop();
                visited[i] = false;
            }
        }
    }

    // Start generating routes
    calculateRoute(0);

    const endTime = performance.now();

    return {

        route: bestRoute,

        distance: bestDistance,

        time: endTime - startTime,

        timeComplexity: "O(n!)",

        spaceComplexity: "O(n)",

        steps: steps

    };
}