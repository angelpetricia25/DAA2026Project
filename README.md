# Job Worker Assignment Problem Solver

A web-based project that solves the **Job Worker Assignment Problem** using an optimization approach. The application allows users to enter the cost of assigning different workers to different jobs and calculates an assignment that minimizes the overall cost.

## 🚀 Live Demo

**[Job Worker Assignment Solver](https://sathvikamuli25-rgb.github.io/jobworker/)**

## 📌 About the Project

The **Assignment Problem** is a classic optimization problem where a set of workers must be assigned to a set of jobs.

Each worker has a different cost for completing each job. The objective is to assign **exactly one job to each worker and exactly one worker to each job** while achieving the **minimum possible total cost**.

For example:

| Worker | Job 1 | Job 2 | Job 3 | Job 4 |
|--------|------:|------:|------:|------:|
| Worker 1 | 1 | 2 | 9 | 9 |
| Worker 2 | 2 | 100 | 9 | 9 |
| Worker 3 | 9 | 9 | 1 | 9 |
| Worker 4 | 9 | 9 | 9 | 1 |

The application processes this cost matrix and determines the optimal worker-job assignments.

## ✨ Features

- 📊 Enter a custom cost matrix
- 👷 Represent multiple workers and jobs
- 💰 Calculate the minimum assignment cost
- 🎯 Find the optimal worker-to-job assignment
- 🖥️ Simple and interactive web interface
- ⚡ Runs directly in the browser
- 📱 Responsive design for different screen sizes
- 🔄 Allows users to work with different input values

## 🧮 How It Works

The application follows the general process of solving an Assignment Problem:

1. **Enter the number of workers and jobs**
2. **Enter the cost matrix**
3. The application processes the matrix.
4. Possible worker-job assignments are evaluated.
5. The assignment with the **minimum total cost** is selected.
6. The final worker-job assignment and total minimum cost are displayed.

### Example

Suppose the input matrix is:

```text
1   2   9   9
2 100   9   9
9   9   1   9
9   9   9   1
```

A possible optimal assignment is:

```text
Worker 1 → Job 2
Worker 2 → Job 1
Worker 3 → Job 3
Worker 4 → Job 4
```

Total cost:

```text
2 + 2 + 1 + 1 = 6
```

Therefore, the minimum assignment cost is **6**.

## 🛠️ Technologies Used

- **HTML5** – Structure of the web application
- **CSS3** – Styling and responsive layout
- **JavaScript** – Input handling, assignment calculation, and dynamic results
- **GitHub Pages** – Deployment and hosting

## 📂 Project Structure

```text
jobworker/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

> File names may vary depending on the final project structure.

## 🎯 Objective

The main objective of this project is to provide an easy-to-use interface for understanding and solving the **Worker-Job Assignment Problem**.

It combines an optimization problem from operations research with a simple interactive web application.

## 📚 Concept Used

### Assignment Problem

The Assignment Problem is an optimization problem where:

- Each worker is assigned to exactly one job.
- Each job is assigned to exactly one worker.
- Every worker-job pair has an associated cost.
- The goal is to minimize the total assignment cost.

Mathematically, the objective can be represented as:

```text
Minimize:

Σ Cᵢⱼ Xᵢⱼ
```

where:

- `Cᵢⱼ` = cost of assigning worker `i` to job `j`
- `Xᵢⱼ` = 1 if worker `i` is assigned to job `j`
- `Xᵢⱼ` = 0 otherwise

## 💡 Example Use Cases

This type of optimization can be applied to:

- 👨‍💼 Employee-task allocation
- 🚚 Delivery and transportation planning
- 🏭 Machine-job scheduling
- 👷 Workforce management
- 📦 Resource allocation
- 🏢 Project assignment
- 🏃 Sports team/resource management

## 🌐 Deployment

The project is deployed using **GitHub Pages** and can be accessed here:

https://sathvikamuli25-rgb.github.io/jobworker/

## 👩‍💻 Author

**Sathvika Muli**

GitHub: **[@sathvikamuli25-rgb](https://github.com/sathvikamuli25-rgb)**

---

⭐ If you found this project useful, consider giving the repository a star!