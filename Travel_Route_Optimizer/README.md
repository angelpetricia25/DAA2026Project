# Travel Route Optimizer

A web-based Algorithm Explorer that solves the **Travelling Salesperson Problem (TSP)** using four different algorithms.

## Project Overview

The Travel Route Optimizer helps users find a short travel route between multiple cities. Users can enter city names and distances, run different algorithms, and compare their results.

## Problem Statement

The Travelling Salesperson Problem (TSP) involves finding the shortest possible route that visits every given city exactly once and returns to the starting city.

Finding the best route becomes computationally expensive as the number of cities increases. This project demonstrates how different algorithm design techniques approach this problem.

## Algorithms Implemented

This project implements four algorithms:

1. **Brute Force** – Checks all possible routes and selects the shortest one.
2. **Greedy Algorithm** – Selects the nearest unvisited city at each step.
3. **Dynamic Programming (Held-Karp)** – Uses previously calculated subproblem results to find an optimal route.
4. **Backtracking** – Explores possible routes and uses pruning to avoid unnecessary calculations.

## Features

- Enter between 3 and 10 cities.
- Enter distances between cities.
- Run four different algorithms.
- View calculated routes and total distances.
- See step-by-step algorithm explanations.
- Compare results from all four algorithms.
- View route visualization.
- View execution statistics, including execution time.
- Responsive web interface.

## Technologies Used

- HTML5
- CSS3
- JavaScript

## Time and Space Complexity

| Algorithm | Time Complexity | Space Complexity |
|---|---|---|
| Brute Force | O(n!) | O(n) |
| Greedy | O(n²) | O(n) |
| Dynamic Programming | O(n² × 2ⁿ) | O(n × 2ⁿ) |
| Backtracking | O(n!) worst case