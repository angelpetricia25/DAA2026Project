
// SMART ROUTE FINDER PRO

const cities = ["A", "B", "C", "D", "E", "F"];

const edges = [
  ["A", "B", 4],
  ["A", "F", 5],
  ["A", "E", 8],
  ["B", "C", 3],
  ["B", "D", 11],
  ["B", "E", 7],
  ["C", "D", 6],
  ["C", "F", 9],
  ["D", "E", 2],
  ["E", "F", 10]
];

const positions = {
  A: { x: 120, y: 180 },
  B: { x: 320, y: 75 },
  C: { x: 550, y: 85 },
  D: { x: 690, y: 245 },
  E: { x: 410, y: 330 },
  F: { x: 130, y: 340 }
};

const graph = {};
cities.forEach(city => graph[city] = []);

edges.forEach(([a, b, weight]) => {
  graph[a].push({ city: b, weight });
  graph[b].push({ city: a, weight });
});

let results = {};
let selectedAlgorithm = "dijkstra";
let animationTimer = null;
let animationSequence = [];

const sourceSelect = document.getElementById("source");
const destinationSelect = document.getElementById("destination");
const findButton = document.getElementById("findRoute");
const resetButton = document.getElementById("resetRoute");
const edgesLayer = document.getElementById("edgesLayer");
const nodesLayer = document.getElementById("nodesLayer");

function initializeSelectors() {
  if (!sourceSelect || !destinationSelect) return;

  sourceSelect.innerHTML = cities.map(city =>
    `<option value="${city}">${city}</option>`
  ).join("");

  destinationSelect.innerHTML = cities.map(city =>
    `<option value="${city}">${city}</option>`
  ).join("");

  sourceSelect.value = "A";
  destinationSelect.value = "D";
}

function drawGraph() {
  if (!edgesLayer || !nodesLayer) return;

  edgesLayer.innerHTML = "";
  nodesLayer.innerHTML = "";

  edges.forEach(([a, b, weight]) => {
    const p1 = positions[a];
    const p2 = positions[b];
    const middleX = (p1.x + p2.x) / 2;
    const middleY = (p1.y + p2.y) / 2;

    edgesLayer.innerHTML += `
      <line id="edge-${a}-${b}"
        class="graph-edge"
        x1="${p1.x}" y1="${p1.y}"
        x2="${p2.x}" y2="${p2.y}" />
      <text class="edge-weight"
        x="${middleX}" y="${middleY - 9}">${weight}</text>
    `;
  });

  cities.forEach(city => {
    const p = positions[city];

    nodesLayer.innerHTML += `
      <circle id="node-${city}" class="graph-node"
        cx="${p.x}" cy="${p.y}" r="23" />
      <text class="node-label"
        x="${p.x}" y="${p.y}">${city}</text>
    `;
  });
}

function resetGraph() {
  cities.forEach(city => {
    const node = document.getElementById(`node-${city}`);
    if (node) node.setAttribute("class", "graph-node");
  });

  edges.forEach(([a, b]) => {
    const edge = document.getElementById(`edge-${a}-${b}`);
    if (edge) edge.setAttribute("class", "graph-edge");
  });
}

function markEndpoints(source, destination) {
  document.getElementById(`node-${source}`)?.classList.add("source");
  document.getElementById(`node-${destination}`)?.classList.add("destination");
}

// BFS: minimum number of edges
function bfs(source, destination) {
  const queue = [[source]];
  const visited = new Set([source]);
  const steps = [];

  while (queue.length) {
    const path = queue.shift();
    const current = path[path.length - 1];

    steps.push(current);

    if (current === destination) {
      return {
        path,
        cost: calculateCost(path),
        steps
      };
    }

    graph[current].forEach(neighbor => {
      if (!visited.has(neighbor.city)) {
        visited.add(neighbor.city);
        queue.push([...path, neighbor.city]);
      }
    });
  }

  return { path: [], cost: Infinity, steps };
}

// DFS: finds a path using depth-first search
function dfs(source, destination) {
  const visited = new Set();
  const steps = [];
  let answer = [];

  function search(current, path) {
    visited.add(current);
    steps.push(current);

    if (current === destination) {
      answer = [...path];
      return true;
    }

    for (const neighbor of graph[current]) {
      if (!visited.has(neighbor.city)) {
        if (search(neighbor.city, [...path, neighbor.city])) {
          return true;
        }
      }
    }

    return false;
  }

  search(source, [source]);

  return {
    path: answer,
    cost: answer.length ? calculateCost(answer) : Infinity,
    steps
  };
}

// Dijkstra: shortest weighted path
function dijkstra(source, destination) {
  const distance = {};
  const previous = {};
  const visited = new Set();
  const steps = [];

  cities.forEach(city => {
    distance[city] = Infinity;
    previous[city] = null;
  });

  distance[source] = 0;

  while (visited.size < cities.length) {
    let current = null;

    cities.forEach(city => {
      if (
        !visited.has(city) &&
        (current === null || distance[city] < distance[current])
      ) {
        current = city;
      }
    });

    if (current === null || distance[current] === Infinity) break;

    visited.add(current);
    steps.push(current);

    if (current === destination) break;

    graph[current].forEach(neighbor => {
      if (!visited.has(neighbor.city)) {
        const newDistance = distance[current] + neighbor.weight;

        if (newDistance < distance[neighbor.city]) {
          distance[neighbor.city] = newDistance;
          previous[neighbor.city] = current;
        }
      }
    });
  }

  const path = [];
  let current = destination;

  if (distance[destination] !== Infinity) {
    while (current !== null) {
      path.unshift(current);
      current = previous[current];
    }
  }

  return {
    path,
    cost: distance[destination],
    steps
  };
}

// Bellman-Ford: shortest weighted path
function bellmanFord(source, destination) {
  const directedEdges = [];

  edges.forEach(([a, b, weight]) => {
    directedEdges.push([a, b, weight]);
    directedEdges.push([b, a, weight]);
  });

  const distance = {};
  const previous = {};
  const steps = [];

  cities.forEach(city => {
    distance[city] = Infinity;
    previous[city] = null;
  });

  distance[source] = 0;

  for (let i = 0; i < cities.length - 1; i++) {
    let changed = false;

    directedEdges.forEach(([a, b, weight]) => {
      if (
        distance[a] !== Infinity &&
        distance[a] + weight < distance[b]
      ) {
        distance[b] = distance[a] + weight;
        previous[b] = a;
        changed = true;
        steps.push(b);
      }
    });

    if (!changed) break;
  }

  const negativeCycle = directedEdges.some(([a, b, weight]) =>
    distance[a] !== Infinity &&
    distance[a] + weight < distance[b]
  );

  const path = [];
  let current = destination;

  if (distance[destination] !== Infinity && !negativeCycle) {
    while (current !== null) {
      path.unshift(current);
      current = previous[current];
    }
  }

  return {
    path,
    cost: negativeCycle ? Infinity : distance[destination],
    steps,
    negativeCycle
  };
}

function calculateCost(path) {
  let total = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const edge = graph[path[i]].find(
      item => item.city === path[i + 1]
    );

    if (edge) total += edge.weight;
  }

  return total;
}

const algorithmInfo = {
  bfs: {
    name: "Breadth-First Search",
    complexity: "O(V + E)",
    description: "Explores nearby cities first. Finds a path with the minimum number of roads."
  },
  dfs: {
    name: "Depth-First Search",
    complexity: "O(V + E)",
    description: "Explores one route deeply before backtracking. Does not guarantee the shortest route."
  },
  dijkstra: {
    name: "Dijkstra's Algorithm",
    complexity: "O(V² + E)",
    description: "Finds the minimum-distance route when all road weights are nonnegative."
  },
  bellman: {
    name: "Bellman-Ford Algorithm",
    complexity: "O(VE)",
    description: "Finds minimum-distance routes and can detect negative-weight cycles."
  }
};

const algorithms = {
  bfs,
  dfs,
  dijkstra,
  bellman: bellmanFord
};

function showResult(name) {
  const result = results[name];
  const info = algorithmInfo[name];

  const title = document.getElementById("resultTitle");
  const output = document.getElementById("result");

  if (!title || !output || !result) return;

  title.textContent = info.name;

  const routeText = result.path.length
    ? result.path.join(" → ")
    : "No route found";

  const costText = Number.isFinite(result.cost)
    ? `${result.cost} km`
    : "Not available";

  const stepsHTML = result.steps.map((city, index) =>
    `<li>Step ${index + 1}: Visit city ${city}</li>`
  ).join("");

  output.innerHTML = `
    <p><strong>Route:</strong>
      <span class="result-route">${routeText}</span>
    </p>
    <p><strong>Total distance:</strong> ${costText}</p>
    <p><strong>Time complexity:</strong> ${info.complexity}</p>
    <p><strong>How it works:</strong> ${info.description}</p>
    <p><strong>Visited cities:</strong> ${result.steps.join(" → ") || "None"}</p>
    <h3 style="margin-top:16px;color:white">Step-by-step explanation</h3>
    <ol class="result-steps">${stepsHTML}</ol>
  `;
}

function showComparison() {
  const body = document.getElementById("comparisonBody");
  if (!body) return;

  const names = ["bfs", "dfs", "dijkstra", "bellman"];

  body.innerHTML = names.map(name => {
    const result = results[name];

    return `
      <tr>
        <td>${algorithmInfo[name].name}</td>
        <td>${result.path.length ? result.path.join(" → ") : "No route"}</td>
        <td>${Number.isFinite(result.cost) ? result.cost + " km" : "N/A"}</td>
        <td>${algorithmInfo[name].complexity}</td>
      </tr>
    `;
  }).join("");
}

function prepareAnimation(result, source, destination) {
  stopAnimation();
  resetGraph();
  markEndpoints(source, destination);

  animationSequence = result.steps.map(city => ({
    city,
    type: "visited"
  }));

  result.path.forEach(city => {
    animationSequence.push({
      city,
      type: "path"
    });
  });

  const status = document.getElementById("animationStatus");
  const stepLabel = document.getElementById("currentStep");

  if (status) status.textContent = "Ready to animate";
  if (stepLabel) stepLabel.textContent = "Press Play Animation";
}

function playAnimation() {
  stopAnimation();

  if (!animationSequence.length) return;

  resetGraph();

  const source = sourceSelect.value;
  const destination = destinationSelect.value;

  markEndpoints(source, destination);

  let index = 0;

  const status = document.getElementById("animationStatus");
  const stepLabel = document.getElementById("currentStep");

  if (status) status.textContent = "Animation running...";

  function nextStep() {
    if (index >= animationSequence.length) {
      if (status) status.textContent = "Animation completed";
      if (stepLabel) stepLabel.textContent = "Route animation finished";
      animationTimer = null;
      return;
    }

    const item = animationSequence[index];
    const node = document.getElementById(`node-${item.city}`);

    if (node && item.type === "visited") {
      if (item.city !== source && item.city !== destination) {
        node.classList.add("visited");
      }
    }

    if (node && item.type === "path") {
      node.classList.remove("visited");
      node.classList.add("path");
    }

    if (stepLabel) {
      stepLabel.textContent =
        `Step ${index + 1} of ${animationSequence.length}: ${item.city}`;
    }

    index++;
    animationTimer = setTimeout(nextStep, 650);
  }

  nextStep();
}

function stopAnimation() {
  if (animationTimer !== null) {
    clearTimeout(animationTimer);
    animationTimer = null;
  }
}

function findRoutes() {
  const source = sourceSelect.value;
  const destination = destinationSelect.value;
  const message = document.getElementById("message");

  stopAnimation();

  if (source === destination) {
    if (message) message.textContent = "Please choose two different cities.";
    return;
  }

  if (message) message.textContent = "";

  results = {};

  Object.keys(algorithms).forEach(name => {
    results[name] = algorithms[name](source, destination);
  });

  showResult(selectedAlgorithm);
  showComparison();

  prepareAnimation(results[selectedAlgorithm], source, destination);
}

function resetRoute() {
  stopAnimation();
  resetGraph();

  results = {};
  animationSequence = [];

  const result = document.getElementById("result");
  const title = document.getElementById("resultTitle");
  const body = document.getElementById("comparisonBody");
  const status = document.getElementById("animationStatus");
  const stepLabel = document.getElementById("currentStep");
  const message = document.getElementById("message");

  if (result) result.textContent = "Choose cities and click Find Route to begin.";
  if (title) title.textContent = "Route Result";
  if (body) body.innerHTML = "";
  if (status) status.textContent = "Waiting for route";
  if (stepLabel) stepLabel.textContent = "No animation yet";
  if (message) message.textContent = "";

  document.querySelectorAll(".algorithm-card").forEach(card => {
    card.classList.remove("selected");
  });
}

function setupAlgorithmCards() {
  document.querySelectorAll(".algorithm-card").forEach(card => {
    card.addEventListener("click", () => {
      const name = card.dataset.algo;

      if (!algorithms[name]) return;

      selectedAlgorithm = name;

      document.querySelectorAll(".algorithm-card").forEach(item => {
        item.classList.remove("selected");
      });

      card.classList.add("selected");

      if (results[name]) {
        showResult(name);
        prepareAnimation(
          results[name],
          sourceSelect.value,
          destinationSelect.value
        );
      }
    });
  });

  document.querySelector(
    '.algorithm-card[data-algo="dijkstra"]'
  )?.classList.add("selected");
}

initializeSelectors();
drawGraph();
setupAlgorithmCards();

findButton?.addEventListener("click", findRoutes);
resetButton?.addEventListener("click", resetRoute);

document.getElementById("playAnimation")
  ?.addEventListener("click", playAnimation);

document.getElementById("resetAnimation")
  ?.addEventListener("click", () => {
    stopAnimation();
    resetGraph();

    if (results[selectedAlgorithm]) {
      prepareAnimation(
        results[selectedAlgorithm],
        sourceSelect.value,
        destinationSelect.value
      );
    }
  });

// Show the initial route automatically
findRoutes();
