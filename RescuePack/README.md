# 🚨 RescuePack – Emergency Supply Optimization System

## 📌 Project Overview

RescuePack is an Emergency Supply Optimization System that helps rescue teams select the best combination of emergency supplies when transportation vehicles have limited carrying capacity.

During natural disasters such as floods, earthquakes, and cyclones, rescue teams need to distribute essential supplies like food, water, medicine, and blankets.

Our system uses four different algorithmic approaches to maximize the total priority value of selected supplies without exceeding the vehicle's capacity.

## 🎯 Problem Statement

During emergencies, rescue teams have limited vehicle capacity but need to transport as many valuable supplies as possible.

The challenge is to choose the best combination of supplies to maximize the total priority value while keeping the total weight within the available capacity.

This problem is based on the **0/1 Knapsack Problem**.

## ✨ Features

- Enter maximum vehicle capacity.
- Add emergency supplies dynamically.
- Enter supply name, weight, and priority value.
- Validate user inputs.
- Solve the problem using four algorithms.
- Display selected supplies and total priority value.
- Compare algorithm results and time complexities.

## 🧠 Algorithms Used

### 1. Brute Force

- Checks all possible combinations of supplies.
- Calculates the total weight and priority value.
- Selects the combination with the maximum priority value.
- Time Complexity: `O(2^n)`

### 2. Greedy Method

- Calculates the priority-to-weight ratio for each supply.
- Sorts supplies based on their ratio.
- Selects supplies with higher ratios first, if they fit.
- Time Complexity: `O(n log n)`

**Note:** Greedy does not always guarantee the optimal solution for the 0/1 Knapsack Problem.

### 3. Dynamic Programming

- Uses a DP table to store the best possible values.
- Considers whether each supply should be selected or rejected.
- Finds the optimal combination.
- Time Complexity: `O(n × W)`
- Space Complexity: `O(n × W)`

### 4. Divide and Conquer

- Uses recursive include and exclude decisions.
- Divides the problem into smaller subproblems.
- Compares the results to find the maximum priority value.
- Worst-case Time Complexity: `O(2^n)`

## 📊 Sample Input

| Supply | Weight (kg) | Priority Value |
|---|---:|---:|
| Food | 2 | 30 |
| Water | 3 | 40 |
| Medicine | 4 | 50 |
| Blankets | 5 | 60 |

**Maximum Capacity:** 10 kg

## 🏆 Expected Optimal Result

Selected Supplies:
- Food
- Water
- Blankets

Total Weight: 10 kg

Maximum Priority Value: 130

## 🛠️ Technologies Used

- HTML
- CSS
- JavaScript
- Git and GitHub
- Vercel

## 📁 Project Structure

```text
RescuePack/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## ▶️ How to Run the Project

1. Clone the repository:

```bash
git clone https://github.com/keerthipalli18-k/RescuePack.git
```

2. Open the project folder in VS Code.

3. Open `index.html` using Live Server.

4. Enter the vehicle capacity and emergency supply details.

5. Select an algorithm to view its result.

## 🌐 Live Demo

https://rescuepack.vercel.app

## 💻 GitHub Repository

https://github.com/keerthipalli18-k/RescuePack

## 🎓 Project Purpose

This project demonstrates how different algorithmic approaches can solve a real-world emergency supply distribution problem.

It helps understand the differences between Brute Force, Greedy, Dynamic Programming, and Divide and Conquer in terms of their working methods, results, and computational complexity.

---

**Project Name:** RescuePack – Emergency Supply Optimization System

**Domain:** Design and Analysis of Algorithms (DAA)