export function validateMatrix(matrix) {
  if (!Array.isArray(matrix) || !matrix.length || matrix.length > 12) {
    throw Error('Enter between 1 and 12 ambulances/incidents.');
  }
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    if (!Array.isArray(matrix[i]) || matrix[i].length !== n) {
      throw Error(`Row ${i + 1} must contain exactly ${n} response times.`);
    }
    for (let j = 0; j < n; j++) {
      if (typeof matrix[i][j] !== 'number' || !Number.isFinite(matrix[i][j]) || matrix[i][j] < 0) {
        throw Error(`Response time at A${i + 1}, E${j + 1} must be a non-negative number.`);
      }
    }
  }
  return n;
}

function result(name, cost, assignment, stats, steps, extra = {}) {
  return { name, cost, assignment, stats, steps, ...extra };
}

// 1. Brute Force: recursively try every unused incident, score complete assignments,
// and backtrack to explore the remaining permutations.
export function bruteForce(c) {
  const n = validateMatrix(c);
  if (n > 9) throw Error('Brute Force is limited to 9 incidents to keep the browser responsive.');
  let best = Infinity, bestA = [], nodes = 0, leaves = 0;
  const steps = [];
  const record = (message, force = false) => {
    if (steps.length < 180) steps.push(message);
    else if (force) steps[179] = `Latest best update: ${message}`;
  };
  function generate(i, used, assignment) {
    nodes++;
    if (i === n) {
      leaves++;
      const total = assignment.reduce((sum, j, row) => sum + c[row][j], 0);
      const candidate = assignment.map((j,k)=>`A${k+1}→E${j+1}`).join(', ');
      const improved = total < best;
      if (improved) {
        best = total;
        bestA = [...assignment];
      }
      record(`Complete assignment ${candidate}: total cost = ${total}${improved ? '; NEW BEST' : `; best remains ${best}`}.`, improved);
      return;
    }
    for (let j = 0; j < n; j++) {
      if (used.has(j)) continue;
      used.add(j);
      assignment.push(j);
      const partialCost = assignment.reduce((sum, col, row) => sum + c[row][col], 0);
      record(`Try A${i + 1} → E${j + 1} (cost ${c[i][j]}). Partial assignment cost = ${partialCost}; continue recursively.`, false);
      generate(i + 1, used, assignment);
      assignment.pop();
      used.delete(j);
      record(`Backtrack: release E${j + 1} from A${i + 1} and try the next available incident.`, false);
    }
  }
  record(`Start Brute Force: recursively build a complete one-to-one assignment, calculate each full cost, then backtrack to try other choices.`);
  generate(0, new Set(), []);
  return result('Brute Force', best, bestA, { nodes, leaves, pruned: 0, states: 0 }, steps);
}

// 2. Greedy: assign each ambulance to its cheapest incident still available.
export function greedy(c) {
  const n = validateMatrix(c);
  let used = 0, cost = 0, assignment = [], steps = [], comparisons = 0;
  for (let i = 0; i < n; i++) {
    let best = Infinity, pick = -1;
    for (let j = 0; j < n; j++) {
      if (!(used & (1 << j))) {
        comparisons++;
        if (c[i][j] < best) { best = c[i][j]; pick = j; }
      }
    }
    const available = [];
    for (let j = 0; j < n; j++) if (!(used & (1 << j))) available.push(`E${j+1}:${c[i][j]}`);
    assignment.push(pick);
    used |= 1 << pick;
    cost += best;
    steps.push(`A${i + 1} checks available incidents [${available.join(', ')}], chooses the cheapest E${pick + 1} (${best}), marks E${pick + 1} used; running total = ${cost}.`);
  }
  return result('Greedy', cost, assignment, { nodes: comparisons, leaves: 1, pruned: 0, states: n }, steps);
}

// 3. Bitmask Dynamic Programming: dp[mask] = minimum cost to assign the first popcount(mask) ambulances.
export function dynamicProgramming(c) {
  const n = validateMatrix(c), size = 1 << n;
  const dp = Array(size).fill(Infinity), parents = Array(size).fill(null);
  dp[0] = 0;
  let transitions = 0, states = 0, steps = [];
  for (let mask = 0; mask < size; mask++) {
    if (!Number.isFinite(dp[mask])) continue;
    states++;
    const i = popcount(mask);
    if (i === n) continue;
    for (let j = 0; j < n; j++) {
      if (mask & (1 << j)) continue;
      transitions++;
      const next = mask | (1 << j);
      const value = dp[mask] + c[i][j];
      const improved = value < dp[next];
      const oldValue = Number.isFinite(dp[next]) ? dp[next] : '∞';
      if (improved) {
        dp[next] = value;
        parents[next] = [mask, j];
      }
      if (steps.length < 180) {
        steps.push(`From mask ${formatMask(mask,n)} (${incidentSet(mask,n)}), next ambulance A${i+1}: try E${j+1} (cost ${c[i][j]}). Candidate ${dp[mask]} + ${c[i][j]} = ${value}; ${improved ? `update dp[${formatMask(next,n)}] from ${oldValue} to ${value}` : `keep dp[${formatMask(next,n)}] = ${oldValue}`} .`);
      }
    }
  }
  let mask = size - 1, assignment = Array(n);
  while (mask) {
    const [prev, j] = parents[mask];
    assignment[popcount(prev)] = j;
    mask = prev;
  }
  const dpTable = dp.map((cost, mask) => {
    const parent = parents[mask];
    let transition = 'Initial state: no incidents assigned';
    let previous = '—';
    if (parent) {
      const [prevMask, incident] = parent;
      const ambulance = popcount(prevMask);
      const previousCost = dp[prevMask];
      const addedCost = c[ambulance][incident];
      previous = `${formatMask(prevMask, n)} + E${incident + 1}`;
      transition = `dp[${formatMask(prevMask, n)}] ${previousCost} + A${ambulance + 1}→E${incident + 1} ${addedCost} = ${cost}`;
    }
    return {
      mask: formatMask(mask, n),
      assigned: incidentSet(mask, n),
      level: popcount(mask),
      cost: Number.isFinite(cost) ? cost : null,
      previous,
      transition
    };
  });
  return result('Dynamic Programming', dp[size - 1], assignment,
    { nodes: transitions, leaves: 1, pruned: 0, states }, steps, { dpTable });
}

function popcount(x) { let count = 0; while (x) { x &= x - 1; count++; } return count; }
function formatMask(mask, n) { return mask.toString(2).padStart(n, '0'); }
function incidentSet(mask, n) {
  const chosen = [];
  for (let j = 0; j < n; j++) if (mask & (1 << j)) chosen.push(`E${j+1}`);
  return chosen.length ? chosen.join(', ') : '∅';
}

// 4. Divide and Conquer: split ambulance rows into two halves, enumerate
// incident subsets for the left half, recursively solve both halves, then combine.
export function divideAndConquer(c) {
  const n = validateMatrix(c);
  if (n > 9) throw Error('Divide and Conquer is limited to 9 incidents to keep the browser responsive.');
  let nodes = 0, leaves = 0, combinations = 0;
  const steps = [];
  const record = (message) => { if (steps.length < 180) steps.push(message); };

  function solve(rows, cols) {
    nodes++;
    record(`Solve subproblem: ambulances [${rows.map(r=>`A${r+1}`).join(', ')}], available incidents [${cols.map(col=>`E${col+1}`).join(', ')}].`);
    if (rows.length === 0) {
      record('Base case: no ambulances remain, so this subproblem cost is 0.');
      return { cost: 0, pairs: [] };
    }

    if (rows.length === 1) {
      const row = rows[0];
      let bestCost = Infinity, bestCol = -1;
      for (const col of cols) {
        record(`Base case for A${row+1}: inspect E${col+1} with cost ${c[row][col]}.`);
        if (c[row][col] < bestCost) {
          bestCost = c[row][col];
          bestCol = col;
        }
      }
      leaves++;
      record(`Base case result: assign A${row+1} → E${bestCol+1}, cost ${bestCost}.`);
      return { cost: bestCost, pairs: [[row, bestCol]] };
    }

    const mid = Math.floor(rows.length / 2);
    const leftRows = rows.slice(0, mid);
    const rightRows = rows.slice(mid);
    record(`DIVIDE: split rows into left [${leftRows.map(r=>`A${r+1}`).join(', ')}] and right [${rightRows.map(r=>`A${r+1}`).join(', ')}].`);
    let bestCost = Infinity, bestPairs = [];

    function chooseLeft(start, selected) {
      if (selected.length === leftRows.length) {
        combinations++;
        const selectedSet = new Set(selected);
        const leftCols = selected.slice();
        const rightCols = cols.filter(col => !selectedSet.has(col));
        record(`Try partition: left group gets [${leftCols.map(col=>`E${col+1}`).join(', ')}]; right group gets remaining [${rightCols.map(col=>`E${col+1}`).join(', ')}].`);
        const leftResult = solve(leftRows, leftCols);
        const rightResult = solve(rightRows, rightCols);
        const combined = leftResult.cost + rightResult.cost;
        const candidatePairs = [...leftResult.pairs, ...rightResult.pairs];
        const desc = candidatePairs.slice().sort((a,b)=>a[0]-b[0])
          .map(([r,col])=>`A${r+1}→E${col+1}`).join(', ');
        const improved = combined < bestCost;
        record(`COMBINE: left cost ${leftResult.cost} + right cost ${rightResult.cost} = ${combined} (${desc}).${improved ? ' New best for this subproblem.' : ` Best remains ${bestCost}.`}`);
        if (improved) {
          bestCost = combined;
          bestPairs = candidatePairs;
        }
        return;
      }
      const needed = leftRows.length - selected.length;
      for (let i = start; i <= cols.length - needed; i++) {
        selected.push(cols[i]);
        chooseLeft(i + 1, selected);
        selected.pop();
      }
    }

    chooseLeft(0, []);
    record(`Return from subproblem [${rows.map(r=>`A${r+1}`).join(', ')}]: minimum combined cost = ${bestCost}.`);
    return { cost: bestCost, pairs: bestPairs };
  }

  record(`Start Divide and Conquer with ${n} ambulance(s) and ${n} incident(s).`);
  const answer = solve(Array.from({length:n}, (_,i)=>i), Array.from({length:n}, (_,i)=>i));
  const assignment = Array(n).fill(-1);
  for (const [row, col] of answer.pairs) assignment[row] = col;
  record(`Final D&C assignment cost = ${answer.cost}.`);
  return result('Divide and Conquer', answer.cost, assignment,
    { nodes, leaves, pruned: 0, states: combinations, combinations }, steps);
}

export const algorithms = [bruteForce, greedy, dynamicProgramming, divideAndConquer];

export const algorithmInfo = [
  {
    title: 'Brute Force', type: 'Exhaustive Search', time: 'O(n · n!)', space: 'O(n)', optimal: true,
    description: 'Generates every possible incident permutation, calculates each complete assignment cost, and keeps the minimum.',
    pseudo: 'best = ∞\nfor each permutation P of incidents:\n    total = Σ cost[i][P[i]]\n    if total < best:\n        best = total; answer = P\nreturn answer, best'
  },
  {
    title: 'Greedy', type: 'Local Choice', time: 'O(n²)', space: 'O(n)', optimal: false,
    description: 'Processes ambulances in order and assigns each to its cheapest remaining incident. Fast, but not guaranteed optimal.',
    pseudo: 'available = all incidents\nfor each ambulance i in order:\n    j = cheapest available incident\n    assign i to j\n    remove j from available\nreturn assignment'
  },
  {
    title: 'Dynamic Programming', type: 'Bitmask DP', time: 'O(n · 2ⁿ)', space: 'O(2ⁿ)', optimal: true,
    description: 'Stores the best cost for each subset of assigned incidents. The number of 1-bits tells which ambulance is next.',
    pseudo: 'dp[0] = 0; other states = ∞\nfor each mask:\n    i = popcount(mask)\n    for each unassigned incident j:\n        next = mask OR (1 << j)\n        dp[next] = min(dp[next], dp[mask] + cost[i][j])\nreturn dp[2ⁿ-1]'
  },
  {
    title: 'Divide and Conquer', type: 'Recursive Partitioning', time: 'O(n² · n!) worst case', space: 'O(n²)', optimal: true,
    description: 'Splits ambulance rows into two groups, tries incident subsets for the first group, recursively solves both smaller assignment problems, and combines the lowest total cost.',
    pseudo: 'solve(rows, incidents):\n    if one ambulance: choose its cheapest incident\n    split rows into left and right halves\n    for each incident subset S sized for left half:\n        left = solve(left rows, S)\n        right = solve(right rows, remaining incidents)\n        combine left.cost + right.cost\n    return lowest-cost combined assignment'
  }
];
