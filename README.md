# 🍔 Food Delivery Route Optimizer

A web-based **Algorithm Explorer** that compares four different algorithm design techniques for solving the Food Delivery Route Optimization problem.

The application finds a delivery route that starts at a restaurant, visits all customer locations, and returns to the restaurant.

## 🌐 Live Demo

[Open Food Delivery Route Optimizer](https://haricharan-1888.github.io/DAA2026Project/)

## 📌 Problem Statement

Food delivery services need to find efficient routes to deliver orders to multiple customers while minimizing the total travel distance.

This project models the problem as a variation of the **Travelling Salesperson Problem (TSP)**.

- The restaurant is represented as the starting node (Node 0).
- Customers are represented as additional nodes.
- A distance matrix represents the distances between locations.
- The route must visit every customer exactly once and return to the restaurant.

## 🎯 Project Objectives

- Implement four algorithm design techniques.
- Compare their execution time and route distances.
- Understand the difference between exact and approximate solutions.
- Demonstrate algorithm performance through an interactive web application.

## 🧠 Algorithms Implemented

### 1. Brute Force

- Generates all possible customer visit orders.
- Calculates the total distance for each route.
- Selects the route with the minimum distance.
- Guarantees an optimal solution.

**Time Complexity:** O(n!)  
**Space Complexity:** O(n)

### 2. Greedy Algorithm

- Starts from the restaurant.
- Selects the nearest unvisited customer at each step.
- Continues until all customers are visited.
- Returns to the restaurant.

**Time Complexity:** O(n²)  
**Space Complexity:** O(n)

This algorithm is fast but does not always guarantee the optimal route.

### 3. Dynamic Programming (Held-Karp)

- Uses bitmasking to represent visited customers.
- Stores intermediate results to avoid repeated calculations.
- Finds the optimal delivery route.

**Time Complexity:** O(n² × 2ⁿ)  
**Space Complexity:** O(n × 2ⁿ)

### 4. Divide and Conquer

- Divides the customer locations into smaller groups.
- Recursively arranges the groups.
- Combines the smaller routes to construct a complete route.

**Time Complexity:** O(n log n)  
**Space Complexity:** O(n log n)

This is a heuristic approach and does not guarantee the optimal solution.

*Complexities are based on the implemented approaches and their stated input model.*

## 🛠️ Technologies Used

- HTML5 – Application structure
- CSS3 – Styling and responsive layout
- JavaScript – Algorithm implementation and interaction
- GitHub – Version control and collaboration
- GitHub Pages – Website deployment

## 📂 Project Structure

```text
DAA2026Project/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## 🚀 How to Run the Project

1. Clone the repository:

```bash
git clone https://github.com/haricharan-1888/DAA2026Project.git
```

2. Open the project folder.

3. Open `index.html` in your web browser.

4. Enter or modify the distance matrix.

5. Select an algorithm to calculate the delivery route.

6. Compare the results of all four algorithms.

## 📊 Features

- Interactive distance matrix input.
- Four algorithm implementations.
- Route and total distance calculation.
- Algorithm comparison.
- Complexity analysis.
- Input validation.
- Responsive user interface.

## 📸 Application Preview

The application allows users to explore different algorithms and compare their results for the same delivery-distance matrix.

## 👨‍💻 Project Information

**Project Name:** Food Delivery Route Optimizer  
**Course:** Design and Analysis of Algorithms (DAA)  
**Repository:** [DAA2026Project](https://github.com/haricharan-1888/DAA2026Project)  
**Developer:** Haricharan Reddy Maddala

## 📜 License


This project is developed for educational and academic purposes.
