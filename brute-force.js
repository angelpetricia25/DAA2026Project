(function (global) {
    const algorithms = global.RouteAlgorithms || (global.RouteAlgorithms = {});

    algorithms.enumerateSimpleRoutes = function (start, end, graph) {
        const routes = [];

        function visit(current, path, distance) {
            if (current === end) {
                routes.push({ path: path.slice(), distance });
                return;
            }

            Object.keys(graph[current]).forEach(neighbor => {
                if (!path.includes(neighbor)) {
                    path.push(neighbor);
                    visit(
                        neighbor,
                        path,
                        distance + graph[current][neighbor]
                    );
                    path.pop();
                }
            });
        }

        visit(start, [start], 0);
        return routes;
    };

    algorithms.bruteForce = function (
        start,
        end,
        graph,
        locations,
        roads,
        routes
    ) {
        const candidates =
            routes || algorithms.enumerateSimpleRoutes(start, end, graph);
        const visited = new Set();
        const steps = [
            "Explore every route without repeating a location."
        ];

        candidates.forEach(route => {
            route.path.forEach(location => visited.add(location));
        });

        if (candidates.length === 0) {
            steps.push("No route connects the selected locations.");
            return {
                path: [],
                distance: Infinity,
                visited: Array.from(visited),
                steps
            };
        }

        const shortestDistance = Math.min(
            ...candidates.map(route => route.distance)
        );
        const shortestRoute = candidates.find(
            route => route.distance === shortestDistance
        );

        steps.push("Compare the total distance of all " +
            candidates.length + " possible routes.");
        steps.push("Choose the route with the smallest total: " +
            shortestRoute.path.join(" → ") + " (" +
            shortestDistance + " km).");

        return {
            path: shortestRoute.path.slice(),
            distance: shortestDistance,
            visited: Array.from(visited),
            steps
        };
    };
})(window);
