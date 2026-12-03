# Room Booking Revenue Optimizer · Algorithm Explorer

An interactive single-file web app that solves the **Weighted Interval Scheduling** problem (choosing non-overlapping bookings for the highest revenue) with four algorithmic paradigms and compares their logic, complexity, step counts, run times and Python 3 code.

- **Live Demo:** [Add Your Deployed URL Here]
- **Repository:** [Add Your GitHub Repository URL Here]
- **Team:** [Add Team Member Names Here]

---

## 1. Problem Overview

### What the Problem Is
A venue has one hall open from hour 0 to hour H. Each booking request has a start hour, an end hour and a price. Two overlapping requests cannot both be accepted (a booking may start exactly when another ends). Choose the set of non-overlapping requests with the **highest total price**.

### Why It Matters in Real Life
Wedding halls, meeting rooms, recording studios and cinema screens earn money by the hour. Accepting requests in the wrong way (for example, always the earliest finishing one) can block a long, high-paying booking and lose revenue.

### What This Program Computes
For the entered or generated requests, all four algorithms run on the same data and show:
1. The accepted bookings and the total revenue.
2. How far each result is from the best possible revenue.
3. The step count and execution time (ms).
4. A Python 3 version of the algorithm with your exact data filled in, with a copy button.

---

## 2. Algorithms Compared

| Algorithm | Strategy | Time | Space | Always optimal? |
| :--- | :--- | :---: | :---: | :---: |
| **Brute Force** | Branches into "accept" or "reject" for every request (2^n choices) and checks each choice for overlaps. | O(n · 2^n) | O(n) | Yes |
| **Greedy** | Sorts by end time and accepts each request that does not overlap the last accepted one. | O(n log n) | O(n) | **No** |
| **Backtracking** | Accept/reject in start order. Skips the "accept" branch on overlap and prunes a branch when revenue so far plus all remaining prices cannot beat the best. | O(2^n) worst case | O(n) | Yes |
| **Dynamic Programming** | Sorts by end time. `dp[i] = max(dp[i-1], price_i + dp[prev[i]])`, where `prev[i]` is found by binary search. Traces back to rebuild the bookings. | O(n log n) | O(n) | Yes |

---

## 3. Features
- **Load Sample Data (Greedy Trap):** generates a new case on every click where greedy picks cheap early bookings and loses to one long, high-paying booking.
- **Generate Random Test Case:** random requests (5 to 10) on every click.
- **Approach filter bar:** view all four algorithms side by side or one at a time.
- **README dialog** in the page footer, and a copy button for each Python solution.

## 4. Input Rules
- **Closing hour:** whole number from 1 to 24.
- **Requests:** 2 to 18, written as `Name: start-end: price` (name optional), for example `Wedding: 9-14: 900, Yoga: 8-10: 200`.
- Start must be before end, end must not be after the closing hour, price must be a whole number from 1 to 1,000,000.

## 5. Run and Deploy
1. Open `index.html` in any modern browser. No build tools or server are needed.
2. For GitHub Pages: push `index.html` and this `.md` file to the repository root, then Settings, Pages, branch `main`, folder `/ (root)`.
