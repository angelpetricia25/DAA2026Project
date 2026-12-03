

# Smart Task Scheduler Using Four Algorithmic Approaches

## 📌 Project Overview
Smart Task Scheduler is a web-based application that helps users schedule tasks based on their deadlines and priorities. It uses four different algorithmic approaches to find and compare task schedules.

## 🎯 Objectives
- Organize tasks based on deadlines and priorities.
- Maximize the total priority score of completed tasks.
- Implement four algorithmic approaches.
- Compare the performance and results of different algorithms.

## 🧠 Algorithms Used
1. **Brute Force:** Explores possible task schedules to find the best solution.
2. **Greedy Algorithm:** Selects tasks based on their priority and available deadlines.
3. **Dynamic Programming:** Uses previously computed results to find an optimal schedule.
4. **Backtracking:** Explores possible schedules and prunes branches that cannot improve the result.

## ✨ Features
- Add and manage tasks.
- Set task deadlines and priorities.
- Generate schedules using four algorithms.
- Compare algorithm results.
- Display total priority scores.
- Responsive and user-friendly interface.

## 🛠️ Technologies Used
- HTML
- CSS
- JavaScript

## 📂 Project Structure
```text
DAA2026Project/
├── index.html
├── style.css
├── script.js
├── Coin_Change_Project/
└── Smart_Logistics_Project/
```

## 🚀 How to Run the Project
1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` in your web browser.
4. Add tasks and run the algorithms.

## 📊 Algorithm Comparison
The application compares the four approaches based on their scheduling results and measured execution time. For this unit-time task model with positive priorities, the priority-ordered Greedy algorithm is also optimal; all four methods should return the same maximum score.

The subset-based Dynamic Programming implementation takes O(n² × 2ⁿ) time and O(n × 2ⁿ) space because it scans task subsets and stores a schedule for each state.

## 🪙 Coin Change Explorer
The `Coin_Change_Project` folder contains a second interactive visualization that compares Brute Force, Greedy, Dynamic Programming, and Backtracking for the minimum coin change problem. Open `Coin_Change_Project/index.html` in a browser to run it.

## 👩‍💻 Author

- **Name:** S. Dilip Reddy
- **Section:** 6
- **PRN Number:** 250200117

## 📄 License
This project is created for educational purposes.
