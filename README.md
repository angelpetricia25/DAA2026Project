# Floodline: how much rainwater will your street hold?

A static website (HTML, CSS, JavaScript, no build step) that solves one real-world problem four ways, with a step-by-step animation of each.

**Problem:** the ground height is measured every metre along a street. After heavy rain, water fills every dip that has higher ground on both sides. How deep is the water at each point, and how much is there in total? City engineers use this to find flood-prone roads and to size pumps and storm drains. (In computer science this is the "Trapping Rain Water" problem.)

Water at a point rises to the lower of the tallest ground on its left and on its right, minus the ground height.

| Approach | Idea | Time | Space |
|---|---|---|---|
| Brute force | For every point, scan the whole street left and right | O(n²) | O(1) |
| Divide and conquer | Split at the tallest point and solve each side | O(n log n) average, O(n²) worst | O(n) |
| Dynamic programming | Precompute left-max and right-max tables, then combine | O(n) | O(n) |
| Greedy | Two pointers from both ends, always settle the lower side | O(n) | O(1) |

n is the number of points on the street. All four give the same water depth at every point, which `test.js` checks on thousands of random streets.

## What the site has
- Intro: what the problem is, why it matters, what the program computes
- Form with validation and clear error messages (3 to 60 heights, each 0 to 100000 cm, road width, pump size)
- Four tabs, each with step-by-step text, time and space complexity, steps counted on your input, and the result
- Step-through animation (Play, Back, Next, Reset, Finish, Speed, Present mode, keyboard shortcuts)
- Draw heights with the mouse or finger
- The code of all four approaches side by side, a comparison table, and a growth chart

## Files
- `index.html`: page structure and content
- `style.css`: design and animation
- `algorithms.js`: the four algorithms (`brute`, `divide`, `dp`, `greedy`). The page shows this exact code.
- `app.js`: form validation, chart, step-through, tabs, comparison, growth chart
- `test.js`: checks all four agree (`node test.js`)
