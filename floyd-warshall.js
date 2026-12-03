(function (global) {
    const algorithms = global.RouteAlgorithms || (global.RouteAlgorithms = {});

    algorithms.floydWarshall = function (start, end, graph, locations) {
        const distance = {};
        const next = {};
        const steps = [];

        locations.forEach(from => {
            distance[from] = {};
            next[from] = {};
            locations.forEach(to => {
                distance[from][to] = from === to ? 0 : Infinity;
                next[from][to] = from === to ? from : null;
            });
        });

        locations.forEach(from => {
            Object.keys(graph[from]).forEach(to => {
                distance[from][to] = graph[from][to];
                next[from][to] = to;
            });
        });

        locations.forEach(intermediate => {
            let improvements = 0;

            locations.forEach(from => {
                locations.forEach(to => {
                    const throughDistance =
                        distance[from][intermediate] +
                        distance[intermediate][to];

                    if (throughDistance < distance[from][to]) {
                        distance[from][to] = throughDistance;
                        next[from][to] = next[from][intermediate];
                        improvements++;
                    }
                });
            });

            steps.push(
                "Use " + intermediate + " as an intermediate location; " +
                improvements + " route distance(s) improved."
            );
        });

        const path = [];

        if (next[start][end] !== null) {
            let current = start;
            path.push(current);

            while (current !== end && path.length <= locations.length) {
                current = next[current][end];
                if (current === null || current === undefined) {
                    path.length = 0;
                    break;
                }
                path.push(current);
            }

            if (path[path.length - 1] !== end) {
                path.length = 0;
            }
        }

        return {
            path,
            distance: path.length ? distance[start][end] : Infinity,
            visited: locations.slice(),
            steps
        };
    };
})(window);
