# 🚨 Rescue Pack – Emergency Supply Optimization System

## 📌 Project Overview

Rescue Pack is an Emergency Supply Optimization System that helps rescue teams select the best combination of emergency supplies during natural disasters such as floods, earthquakes, and cyclones.

Rescue vehicles have limited carrying capacity. This project uses four different algorithmic approaches to select supplies and maximize their total priority value without exceeding the available capacity.

## 🎯 Problem Statement

During natural disasters, rescue teams must distribute essential supplies such as food, water, medicines, and blankets.

However, transportation vehicles have limited capacity. Selecting the right combination of supplies is important to help as many people as possible.

Rescue Pack solves this problem using four algorithmic approaches.

## 🧠 Algorithms Used

### 1. Brute Force

- Checks all possible combinations of emergency supplies.
- Calculates the total weight and priority value of each combination.
- Selects the combination with the highest value that does not exceed the capacity.
- **Time Complexity:** O(2ⁿ)

### 2. Greedy Algorithm

- Calculates the priority value per kilogram for each supply.
- Sorts supplies based on their value-to-weight ratio.
- Selects supplies in descending ratio order while capacity remains.
- **Time Complexity:** O(n log n)
- Greedy is fast but does not always guarantee the optimal solution for 0/1 Knapsack.

### 3. Dynamic Programming

- Uses a table to calculate the maximum value possible for different capacities.
- Considers whether each supply should be included or excluded.
- Finds the optimal combination.
- **Time Complexity:** O(n × W)
- **Space Complexity:** O(n × W)

### 4. Divide and Conquer

- Uses recursion to divide the problem into two choices for each supply.
- One choice includes the supply, and the other excludes it.
- Compares the results and returns the maximum valid value.
- **Time Complexity:** O(2ⁿ) in the worst case.

## 💻 Technologies Used

- HTML
- CSS
- JavaScript

## ⚙️ Features

- Enter maximum vehicle capacity.
- Add emergency supplies dynamically.
- Enter supply name, weight, and priority value.
- Validate user inputs.
- Run four different algorithms.
- Display selected supplies and total weight.
- Compare algorithm results.
- Display time complexity.

## 📝 Example Input

| Supply | Weight (kg) | Priority Value |
|---|---:|---:|
| Food | 2 | 30 |
| Water | 3 | 40 |
| Medicine | 4 | 50 |
| Blankets | 5 | 60 |

**Maximum Vehicle Capacity:** 10 kg

**Optimal Selection:** Food + Water + Blankets

**Total Weight:** 10 kg

**Maximum Priority Value:** 130

## ▶️ How to Run the Project

1. Open the project repository.
2. Download or clone the project.
3. Open the project folder in Visual Studio Code.
4. Open `index.html`.
5. Run it using the Live Server extension.
6. Enter the vehicle capacity and emergency supplies.
7. Select an algorithm to view its result.

## 📁 Project Structure

```text
RescuePack/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## 🌐 Live Demo

[RescuePack – Live Project](https://rescuepack.vercel.app)

## 👩‍💻 Project Information

**Project Name:** RescuePack – Emergency Supply Optimization System

**Project Type:** Design and Analysis of Algorithms (DAA)

**Student Name:** Keerthana Palli

**Student PRN:** 250200480

## 📌 Conclusion

RescuePack demonstrates how different algorithmic approaches can solve a real-world emergency supply distribution problem.

By comparing Brute Force, Greedy, Dynamic Programming, and Divide and Conquer, the project helps us understand their working methods, efficiency, and differences.
