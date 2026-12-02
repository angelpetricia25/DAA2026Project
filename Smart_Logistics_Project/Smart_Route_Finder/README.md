
# Smart Route Finder Pro | Algorithm Explorer

An interactive web application that demonstrates four Design and Analysis of Algorithms (DAA) techniques for finding routes between cities.

## Project Overview

Smart Route Finder helps users explore different ways of finding routes in a weighted, undirected road network.

Users can select a source city and destination city, run different algorithms, compare their results, and watch an animated graph visualization.

## Real-World Problem

Finding an efficient route between cities is an important problem in navigation systems, transportation networks, and logistics.

This project demonstrates how different algorithms solve the route-finding problem.

## Algorithms Implemented

| Algorithm | Purpose | Time Complexity |
|---|---|---|
| BFS | Finds a route with minimum number of edges | O(V + E) |
| DFS | Explores routes using depth-first search | O(V + E) |
| Dijkstra | Finds the shortest weighted route | O(V² + E) |
| Bellman-Ford | Finds shortest weighted routes and detects negative cycles | O(VE) |

## Features

- Interactive six-city road network
- Source and destination selection
- Four algorithm implementations
- Animated graph visualization
- Algorithm comparison table
- Route distance calculation
- Step-by-step explanations
- Responsive dark-themed interface
- Input validation

## Road Network

The project uses six cities:

A, B, C, D, E, F

Road connections:

| Road | Distance |
|---|---:|
| A-B | 4 km |
| A-F | 5 km |
| A-E | 8 km |
| B-C | 3 km |
| B-D | 11 km |
| B-E | 7 km |
| C-D | 6 km |
| C-F | 9 km |
| D-E | 2 km |
| E-F | 10 km |

## Sample Result

Source: A

Destination: D

Shortest weighted route using Dijkstra:

**A → E → D**

Total distance: **10 km**

## Technologies Used

- HTML5
- CSS3
- JavaScript
- SVG Graph Visualization

## Project Structure

```text
Smart_Route_Finder/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to Run

1. Download or clone the repository.
2. Open the Smart_Route_Finder folder in VS Code.
3. Open index.html using Live Server.
4. Select source and destination cities.
5. Click Find Route.
6. Explore the algorithms and graph animation.

## Learning Outcomes

- Understanding graph representations
- Applying graph traversal algorithms
- Comparing algorithm efficiency
- Understanding shortest-path algorithms
- Visualizing algorithm execution

## Project Purpose

Developed as a Design and Analysis of Algorithms project to demonstrate practical applications of graph algorithms.
