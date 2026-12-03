
// Road network
const graph = {
    Home: {
        Park: 4,
        Mall: 7
    },

    Park: {
        Home: 4,
        School: 5,
        Cafe: 3
    },

    Mall: {
        Home: 7,
        Cafe: 2,
        Hospital: 8
    },

    School: {
        Park: 5,
        Cafe: 4,
        Hospital: 6
    },

    Cafe: {
        Park: 3,
        Mall: 2,
        School: 4,
        Hospital: 5
    },

    Hospital: {
        Mall: 8,
        School: 6,
        Cafe: 5
    }
};

let results = {};

const locations = Object.keys(graph);

const startSelect = document.getElementById("start");
const endSelect = document.getElementById("end");

// Add locations to dropdowns
locations.forEach(location => {
    startSelect.add(new Option(location, location));
    endSelect.add(new Option(location, location));
});

startSelect.value = "Home";
endSelect.value = "Hospital";

// Calculate route distance
function calculateDistance(path) {
    let distance = 0;

    for (let i = 0; i < path.length - 1; i++) {
        distance += graph[path[i]][path[i + 1]];
    }

    return distance;
}

// BFS Algorithm
function bfs(start, end) {

    let queue = [[start]];
    let visited = new Set([start]);

    while (queue.length > 0) {

        let path = queue.shift();

        let current = path[path.length - 1];

        if (current === end) {
            return path;
        }

        for (let next in graph[current]) {

            if (!visited.has(next)) {

                visited.add(next);

                queue.push([...path, next]);
            }
        }
    }

    return [];
}

// DFS Algorithm
function dfs(start, end) {

    let stack = [[start]];
    let visited = new Set();

    while (stack.length > 0) {

        let path = stack.pop();

        let current = path[path.length - 1];

        if (visited.has(current)) {
            continue;
        }

        visited.add(current);

        if (current === end) {
            return path;
        }

        let neighbours = Object.keys(graph[current]);

        for (let i = neighbours.length - 1; i >= 0; i--) {

            let next = neighbours[i];

            if (!visited.has(next)) {
                stack.push([...path, next]);
            }
        }
    }

    return [];
}

// Dijkstra Algorithm
function dijkstra(start, end) {

    let distance = {};
    let previous = {};
    let visited = new Set();

    locations.forEach(location => {
        distance[location] = Infinity;
    });

    distance[start] = 0;

    while (visited.size < locations.length) {

        let current = null;

        for (let location of locations) {

            if (
                !visited.has(location) &&
                (current === null ||
                 distance[location] < distance[current])
            ) {
                current = location;
            }
        }

        if (current === null ||
            distance[current] === Infinity) {
            break;
        }

        visited.add(current);

        if (current === end) {
            break;
        }

        for (let next in graph[current]) {

            let newDistance =
                distance[current] + graph[current][next];

            if (newDistance < distance[next]) {

                distance[next] = newDistance;

                previous[next] = current;
            }
        }
    }

    return reconstructPath(previous, start, end);
}

// A* Algorithm
const coordinates = {
    Home: [0, 0],
    Park: [2, 2],
    Mall: [3, -1],
    School: [5, 3],
    Cafe: [5, 0],
    Hospital: [8, 2]
};

function heuristic(a, b) {

    let x = coordinates[a][0] - coordinates[b][0];
    let y = coordinates[a][1] - coordinates[b][1];

    return Math.sqrt(x * x + y * y);
}

function aStar(start, end) {

    let open = new Set([start]);
    let previous = {};

    let g = {};
    let f = {};

    locations.forEach(location => {
        g[location] = Infinity;
        f[location] = Infinity;
    });

    g[start] = 0;
    f[start] = heuristic(start, end);

    while (open.size > 0) {

        let current = null;

        for (let node of open) {

            if (current === null || f[node] < f[current]) {
                current = node;
            }
        }

        if (current === end) {
            return reconstructPath(previous, start, end);
        }

        open.delete(current);

        for (let next in graph[current]) {

            let newCost = g[current] + graph[current][next];

            if (newCost < g[next]) {

                previous[next] = current;

                g[next] = newCost;

                f[next] = newCost + heuristic(next, end);

                open.add(next);
            }
        }
    }

    return [];
}

// Reconstruct route
function reconstructPath(previous, start, end) {

    if (start === end) return [start];

    if (!previous[end]) return [];

    let path = [end];

    while (path[0] !== start) {

        let parent = previous[path[0]];

        if (!parent) return [];

        path.unshift(parent);
    }

    return path;
}

// Run all algorithms
function compareAlgorithms() {

    let start = startSelect.value;
    let end = endSelect.value;

    let message = document.getElementById("message");

    if (start === end) {

        message.innerText =
            "Error: Start and destination must be different!";

        results = {};
        document.getElementById("result").innerHTML =
            "Please select two different locations.";

        return;
    }

    message.innerText = "Routes calculated successfully!";

    results = {
        bfs: bfs(start, end),
        dfs: dfs(start, end),
        dijkstra: dijkstra(start, end),
        astar: aStar(start, end)
    };

    showResult("bfs");
}

// Display selected algorithm result
function showResult(type) {

    let path = results[type];

    if (!path) {

        document.getElementById("result").innerText =
            "Please find a route first.";

        return;
    }

    let distance = calculateDistance(path);

    let explanations = {

        bfs: {
            name: "Breadth First Search",
            method: "Brute-force graph traversal",
            complexity: "O(V + E)",
            explanation:
                "BFS explores locations level by level using a queue. It finds a route with the fewest roads when all roads are treated equally."
        },

        dfs: {
            name: "Depth First Search",
            method: "Depth-first traversal",
            complexity: "O(V + E)",
            explanation:
                "DFS explores one path deeply using a stack. If it reaches a dead end, it backtracks and tries another path."
        },

        dijkstra: {
            name: "Dijkstra Algorithm",
            method: "Greedy Algorithm",
            complexity: "O(V²) in this implementation",
            explanation:
                "Dijkstra selects the unvisited location with the smallest known distance and updates the distances of its neighbours."
        },

        astar: {
            name: "A* Search",
            method: "Heuristic Search",
            complexity: "O((V + E) log V) with a priority queue",
            explanation:
                "A* combines the distance already travelled with an estimated distance to the destination to select the next location."
        }
    };

    let info = explanations[type];

    document.getElementById("result").innerHTML = `

        <h2>${info.name}</h2>

        <h3>Approach: ${info.method}</h3>

        <p><b>Route:</b> ${path.join(" → ")}</p>

        <p><b>Total Distance:</b> ${distance} units</p>

        <p><b>Time Complexity:</b> ${info.complexity}</p>

        <h3>How it works</h3>

        <p>${info.explanation}</p>

    `;
}

// Show the initial comparison
compareAlgorithms();
