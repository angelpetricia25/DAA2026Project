# ExamForge — Timetable Algorithm Explorer

ExamForge is a static web app that demonstrates four approaches to the university examination timetabling problem by modeling it as **minimum graph coloring**.

## Features
- Add and remove examinations.
- Add students and select their registered examinations.
- Build an undirected conflict graph from shared enrolments.
- Run brute-force backtracking, greedy DSATUR, bitmask dynamic programming, and split-and-combine divide and conquer.
- View each method's explanation, complexity, timetable, runtime, and search-state count.
- Compare results from the same input graph.
- View an analysis dashboard with measured runtime, slots used, algorithm-specific work counters, theoretical time/space complexity, and result-quality indicators.
- Configure classroom capacity and generate room allocations from existing student enrolments.
- Generate visual seat grids with student IDs, row/seat labels, and print-to-PDF support.

## Run locally
No build step or backend is required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser, or run a local static server:
   ```bash
   python -m http.server 8000
   ```
3. Visit `http://localhost:8000`.

## Model
- Vertex = examination.
- Edge = two exams share at least one student.
- Color = examination time slot.
- Adjacent vertices must have different colors.
- Objective = minimize the number of colors used, subject to the available slot limit.

## Algorithms
1. **Brute force with backtracking:** exact k-colorability search, trying increasing k.
2. **Greedy DSATUR:** selects the uncolored vertex with greatest saturation degree, breaking ties by degree. Valid heuristic, not guaranteed optimal.
3. **Bitmask DP:** partitions the vertex set into independent sets. `dp[S]` is the minimum number of independent groups needed to cover subset `S`. Limited to 18 exams in this browser demo.
4. **Divide and conquer:** splits vertices into two partitions, enumerates valid partial colorings for each, and joins pairs after checking cross-partition edges. Exact, but the straightforward join can still be exponential; limited to 16 exams in this browser demo.

## Complexity notes
Let `n` be the number of exams, `m` the number of conflict edges, and `K` the number of candidate slots.
- Brute force: worst-case `O(K^n (n + m))` per fixed-K feasibility search; it tests increasing K.
- Greedy DSATUR: `O(n^2 + m)` with a simple scan-based implementation.
- Bitmask DP: `O(3^n)` time and `O(2^n)` space.
- Split-and-combine: partial assignment enumeration is roughly `O(K^(n/2))` per half, but a naive pairwise join can be `O(K^n (n + m))` worst case. This implementation does not claim a guaranteed asymptotic speedup over brute force.

## Important limitations
- This is an educational core scheduler, not a production university timetabling system.
- Calendar dates and invigilator constraints are not modeled. The available slot count is a maximum color count.
- Seating allocation is a separate post-scheduling step. It assigns registered students in student-ID order, creates enough rooms for the configured capacity, and reuses room numbers across different time slots. Exams in the same time slot receive distinct rooms.
- Runtime is browser- and device-dependent; dashboard timings are single-run measurements, not benchmark averages.
- Work counters are algorithm-specific (search nodes, assignments, subset evaluations, or join checks) and are not directly comparable as a standardized operation count.
- Browser memory usage is not measured. The dashboard reports theoretical space complexity instead.
- Exact algorithms are exponential and intended for small datasets.
- A greedy result can be valid without being optimal.

## Deployment
This is a static site. Push the repository to GitHub and import it into Vercel, or enable GitHub Pages. No environment variables are needed.
