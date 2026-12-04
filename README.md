# Smart Task Scheduler

An interactive, browser-based comparison of four algorithms for the unit-time task scheduling problem. Every task has a deadline and a priority from 1 to 10. The goal is to schedule a set of tasks, one per day, so each task finishes no later than its deadline and the total priority is as large as possible.

## Run locally

Open `index.html` in a modern browser. No installation, build step, or server is required. Add tasks manually or select **Load sample tasks**, then choose **Compare all algorithms**.

## Algorithms

All approaches receive the same input and return a day-by-day schedule, total priority, measured execution time, and an algorithm-step count.

| Approach | Method | Time | Auxiliary space |
| --- | --- | --- | --- |
| Brute Force | Enumerates task subsets, tests deadline feasibility, and keeps the best score. | O(2ⁿ × n log n) | O(n) |
| Greedy | Considers highest-priority tasks first and places each in the latest free day before its deadline. | O(n log n + n²) | O(n) |
| Dynamic Programming | Uses reachable task-subset bitmasks; a transition appends a task if it meets the next day’s deadline. | O(n × 2ⁿ) | O(2ⁿ) |
| Backtracking | Branches on include/skip, rejects infeasible partial schedules, and prunes branches whose score bound cannot beat the best. | O(2ⁿ × n log n) worst case | O(n) |

`n` is the number of tasks. Each task takes one day, and only one task can be done per day. Deadlines larger than `n` are effectively capped at `n`, since a schedule cannot contain more than `n` tasks. The application allows at most 16 tasks so all four approaches remain responsive.

## Input rules

- Task names must be unique and contain 1–50 characters.
- Deadlines are whole numbers from 1 to 1,000,000.
- Priorities are whole numbers from 1 to 10.
- At most 16 tasks can be scheduled in one comparison.

## Publish with GitHub Pages

After your changes are pushed to your fork:

1. Open your fork on GitHub and select **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select your submission branch (or `main` after merging) and the `/(root)` folder, then save.
4. Wait for GitHub Pages to publish. The visualisation URL will be shown on that settings page and will generally look like `https://YOUR-USERNAME.github.io/DAA2026Project/`.

## Assignment submission workflow

Fork [angelpetricia25/DAA2026Project](https://github.com/angelpetricia25/DAA2026Project), put these project files in the repository root, then create and push your team branch. Replace the placeholders with your team details:

```text
git checkout -b feature/teamname
git add index.html style.css script.js README.md
git commit -m "PRN1 PRN2 - Team Name"
git push origin feature/teamname
```

On GitHub, create a pull request from your fork's `feature/teamname` branch to the original repository and submit the pull-request URL together with your published GitHub Pages URL.
