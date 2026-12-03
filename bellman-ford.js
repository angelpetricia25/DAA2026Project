(function (global) {
    const algorithms = global.RouteAlgorithms || (global.RouteAlgorithms = {});

    algorithms.bellmanFord = function (start, end, graph, locations, roads) {
        const distance = {};
        const previous = {};
        const visited = new Set([start]);
        const steps = [];

        locations.forEach(location => {
            distance[location] = Infinity;
        });
        distance[start] = 0;

        for (let pass = 1; pass < locations.length; pass++) {
            let updated = false;
            let updatesThisPass = 0;

            roads.forEach(([a, b, weight]) => {
                if (distance[a] !== Infinity) {
                    visited.add(a);
                    visited.add(b);
                    if (distance[a] + weight < distance[b]) {
                        distance[b] = distance[a] + weight;
                        previous[b] = a;
                        updated = true;
                        updatesThisPass++;
                    }
                }

                if (distance[b] !== Infinity) {
                    visited.add(b);
                    visited.add(a);
                    if (distance[b] + weight < distance[a]) {
                        distance[a] = distance[b] + weight;
                        previous[a] = b;
                        updated = true;
                        updatesThisPass++;
                    }
                }
            });

            steps.push(
                "Pass " + pass + ": " + updatesThisPass +
                " shorter distance update(s)."
            );

            if (!updated) {
                steps.push("Stop early because no distance changed.");
                break;
            }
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
