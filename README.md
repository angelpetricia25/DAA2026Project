# DAA2026Project
Team Learning Project

Kindly upload the files and clearly mention the PRN of the team memebers
# ⚡ Algorithm Explorer – Smart College Fest Budget Optimizer

## 📌 Project Overview

Algorithm Explorer is a web-based application developed to solve the Smart College Fest Budget Optimization problem using different Design and Analysis of Algorithms (DAA) techniques.

The application helps organizers select festival events within a fixed budget while maximizing student engagement and overall benefits.

It demonstrates four algorithmic approaches and compares their performance using cost, benefit, operations, and execution time.

---

## 🎯 Problem Statement

College festivals have limited budgets. Organizers need to select events that provide maximum student engagement without exceeding the available budget.

The objective is to identify the best combination of events using different algorithmic approaches.

This problem is modeled using the **0/1 Knapsack Problem**.

---

## 🚀 Features

- Dashboard to view festival budget and event details.
- Four algorithm implementations:
  - Brute Force
  - Divide and Conquer (Meet in the Middle)
  - Dynamic Programming
  - Greedy Algorithm
- Interactive algorithm execution.
- Algorithm comparison table.
- Time and space complexity analysis.
- Playground to add and delete custom events.
- Load sample events functionality.
- LocalStorage support to save playground events.
- Display selected events, total cost, benefit, and remaining budget.
- Responsive user interface.

---

## 🧠 Algorithms Implemented

### 1. Brute Force

- Generates all possible event combinations.
- Calculates the total cost and benefit.
- Selects the combination with maximum benefit within the budget.

**Time Complexity:** O(n × 2ⁿ)  
**Space Complexity:** O(n)

### 2. Divide and Conquer – Meet in the Middle

- Divides events into two halves.
- Generates subsets for both halves.
- Sorts the subsets and uses binary search.
- Combines suitable subsets to find the optimal solution.

**Time Complexity:** O(n × 2ⁿ/²)  
**Space Complexity:** O(2ⁿ/²)

### 3. Dynamic Programming

- Uses the 0/1 Knapsack approach.
- Stores previously calculated results.
- Finds the maximum benefit without exceeding the budget.

**Time Complexity:** O(n × B)  
**Space Complexity:** O(n × B)

### 4. Greedy Algorithm

- Calculates the benefit-to-cost ratio.
- Sorts events based on their ratios.
- Selects events while staying within the budget.

**Time Complexity:** O(n log n)  
**Space Complexity:** O(n)

**Note:** Greedy is a heuristic approach and does not always guarantee the optimal solution for the 0/1 Knapsack problem.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Algorithm implementation and functionality |
| LocalStorage | Saving playground events |
| Python HTTP Server | Running the application locally |
| Git & GitHub | Version control and project hosting |

---

## 📂 Project Structure

```text
Algorithm_Explorer/
│
├── index.html
│
├── pages/
│   ├── dashboard.html
│   ├── algorithms.html
│   ├── playground.html
│   └── about.html
│
├── css/
│   ├── style.css
│   ├── dashboard.css
│   ├── algorithms.css
│   ├── playground.css
│   └── about.css
│
├── js/
│   ├── main.js
│   ├── dashboard.js
│   ├── algorithms.js
│   ├── bruteForce.js
│   ├── divideConquer.js
│   ├── dynamicProgramming.js
│   ├── greedy.js
│   └── playground.js
│
└── README.md
```

---

## 📊 Sample Input

**Available Budget:** ₹25,000

| Event | Cost | Benefit |
|---|---:|---:|
| Hackathon | ₹10,000 | 90 |
| DJ Night | ₹15,000 | 100 |
| Gaming | ₹5,000 | 60 |
| Workshop | ₹8,000 | 80 |
| Treasure Hunt | ₹4,000 | 50 |

### Expected Results

| Algorithm | Selected Events | Total Cost | Total Benefit |
|---|---|---:|---:|
| Brute Force | Hackathon, DJ Night | ₹25,000 | 190 |
| Divide and Conquer | Hackathon, DJ Night | ₹25,000 | 190 |
| Dynamic Programming | Hackathon, DJ Night | ₹25,000 | 190 |
| Greedy | Treasure Hunt, Gaming, Workshop | ₹17,000 | 190 |

*Execution time and operation counts may vary depending on the implementation and device.*

---

## ▶️ How to Run the Project

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the Project Folder

```bash
cd Algorithm_Explorer
```

### Step 3: Start the Local Server

Make sure Python is installed.

```bash
python -m http.server 5500
```

### Step 4: Open in Browser

Visit:

```text
http://localhost:5500
```

---

## 🧪 How to Use

1. Open the application.
2. Navigate to the Dashboard.
3. View the available budget and festival events.
4. Open the Algorithms page.
5. Select any algorithm.
6. Click the Run button to execute it.
7. Use Compare All Algorithms to compare the results.
8. Open Playground to add custom events.
9. Run algorithms using your own input values.

---

## 🎓 Learning Outcomes

- Understanding the 0/1 Knapsack problem.
- Implementing Brute Force techniques.
- Applying Divide and Conquer using Meet in the Middle.
- Understanding Dynamic Programming.
- Learning Greedy algorithm strategies.
- Comparing algorithm efficiency.
- Understanding time and space complexity.
- Developing an interactive web application.

---

## 🔮 Future Enhancements

- Interactive algorithm visualization.
- Graphical comparison of execution times.
- Export algorithm results as reports.
- Database integration.
- User authentication.
- Support for larger datasets.

---

## 👩‍💻 Author

**Mohitha Sannareddy**

**Roll Number:** 250200452

**Section:** 6

**Project:** Smart College Fest Budget Optimizer

---

## 📜 Conclusion

Algorithm Explorer demonstrates how different algorithmic techniques can solve the same real-world optimization problem.

By comparing Brute Force, Divide and Conquer, Dynamic Programming, and Greedy approaches, users can understand the differences in their strategies, efficiency, and solution quality.

The project connects theoretical DAA concepts with a practical interactive web application.
