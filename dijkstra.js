(function (global) {
    const algorithms = global.RouteAlgorithms || (global.RouteAlgorithms = {});

    algorithms.dijkstra = function (start, end, graph) {
        const distance = {};
        const previous = {};
        const visited = new Set();
        const steps = [];
        const locations = Object.keys(graph);

        locations.forEach(location => {
            distance[location] = Infinity;
        });
        distance[start] = 0;

        while (true) {
            let current = null;

            locations.forEach(location => {
                if (
                    !visited.has(location) &&
                    (current === null || distance[location] < distance[current])
                ) {
                    current = location;
                }
            });

            if (current === null || distance[current] === Infinity) {
                break;
            }

            visited.add(current);
            steps.push("Visit " + current + " at " + distance[current] + " km.");

            if (current === end) {
                break;
            }

            Object.keys(graph[current]).forEach(neighbor => {
                const newDistance =
                    distance[current] + graph[current][neighbor];

                if (newDistance < distance[neighbor]) {
                    distance[neighbor] = newDistance;
                    previous[neighbor] = current;
                    steps.push(
                        "Update " + neighbor + " to " + newDistance + " km."
                    );
                }
            });
        }

        const path = [];
        let current = end;

        while (current !== undefined) {
            path.unshift(current);
            if (current === start) {
                break;
            }
            current = previous[current];
        }

        if (path[0] !== start) {
            return {
                path: [],
                distance: Infinity,
                visited: Array.from(visited),
                steps
            };
        }

        return {
            path,
            distance: distance[end],
            visited: Array.from(visited),
            steps
        };
    };
})(window);
