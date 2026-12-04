# Algorithm Explorer – Smart Packing Using Four Algorithms

## 1. Project Overview

Algorithm Explorer is a web-based application that demonstrates how different algorithms solve the 0/1 Knapsack Problem.

Users can enter a bag capacity and a list of items with their weights and values. The application runs four different algorithms and displays their results for comparison.

## 2. Objectives

- Understand the 0/1 Knapsack Problem.
- Implement four algorithmic approaches.
- Compare algorithm results and performance.
- Display selected items, total weight, and maximum value.
- Provide an interactive and responsive user interface.

## 3. Algorithms Implemented

### 1. Brute Force
Checks all possible combinations of items to find the optimal solution.

### 2. Greedy Algorithm
Selects items based on their value-to-weight ratio. It is fast but does not always guarantee the optimal solution.

### 3. Dynamic Programming
Uses a table to calculate the optimal solution by solving smaller subproblems.

### 4. Backtracking
Explores possible item combinations and eliminates choices that cannot improve the solution.

## 4. Technologies Used

- HTML5 – Webpage structure
- CSS3 – Styling and responsive design
- JavaScript – Algorithm implementation and functionality
- Chart.js – Performance comparison chart

## 5. Main Features

- Enter bag capacity.
- Add multiple items with weights and values.
- Input validation.
- Run four different algorithms.
- View selected items and maximum value.
- View algorithm explanations.
- Compare execution times and results.
- Visualize performance using a chart.
- Reset inputs and results.
- Responsive design for mobile and desktop.

## 6. Project Structure

```text
Algorithm-Explorer/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## 7. How to Run the Project

1. Download or clone the project.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` using the Live Server extension.
4. Enter the bag capacity.
5. Add item names, weights, and values.
6. Click Solve Problem.
7. Select an algorithm to view its result.
8. Compare the results and performance chart.

## 8. Expected Outcome

The application helps users understand and compare different approaches to solving the 0/1 Knapsack Problem through an interactive web interface.

## 9. Conclusion

Algorithm Explorer provides a practical demonstration of Brute Force, Greedy, Dynamic Programming, and Backtracking techniques. It helps learners understand algorithm behavior, solution quality, and performance differences through visual results.