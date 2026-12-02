// Run with:   node tests/algorithms.test.js      (or:  npm test)
//
// Checks all four algorithms against an INDEPENDENT reference implementation
// (breadth-first search over amounts — a different method from all four),
// on fixed edge cases, on every small input, and on thousands of random inputs.
const C = require('../js/algorithms.js');

let checks = 0;
let failures = 0;
function check(condition, message) {
  checks++;
  if (!condition) {
    failures++;
    if (failures <= 25) console.error('FAIL:', message);
  }
}

/* ---------------- reference implementations (written separately) ---------------- */

// Fewest coins by breadth-first search: level k = all amounts reachable with k coins.
// Returns null when the amount cannot be made.
function referenceFewestCoins(amount, coins) {
  const seen = new Set([0]);
  let frontier = [0];
  for (let k = 0; frontier.length; k++) {
    if (seen.has(amount) && frontier.includes(amount)) return k;
    const next = [];
    for (const v of frontier) {
      for (const c of coins) {
        const w = v + c;
        if (w <= amount && !seen.has(w)) { seen.add(w); next.push(w); }
      }
    }
    frontier = next;
  }
  return null;
}

// Textbook greedy using division, to cross-check the greedy implementation.
function referenceGreedy(amount, coins) {
  let rem = amount;
  const out = [];
  for (const c of [...coins].sort((a, b) => b - a)) {
    const n = Math.floor(rem / c);
    for (let i = 0; i < n; i++) out.push(c);
    rem -= n * c;
  }
  return rem === 0 ? out : null;
}

/* ------------------------------------ checker ------------------------------------ */

const NAMES = ['bruteForce', 'greedy', 'dynamicProgramming', 'backtracking'];

function validSolution(sol, amount, coins) {
  return Array.isArray(sol)
    && sol.every((c) => coins.includes(c))
    && sol.reduce((s, c) => s + c, 0) === amount;
}

function verify(amount, coins, label) {
  const ref = referenceFewestCoins(amount, coins);
  const r = {};
  for (const n of NAMES) r[n] = C[n](amount, coins);

  // Exact methods: must match the reference count, and the coins must really add up.
  for (const n of ['bruteForce', 'dynamicProgramming', 'backtracking']) {
    const x = r[n];
    if (x.skipped) {
      check(n === 'bruteForce' && C.bruteForceCombinationCount(amount, coins) > C.BRUTE_FORCE_LIMIT,
        `${label} ${n}: skipped without reason`);
      continue;
    }
    if (ref === null) {
      check(x.solution === null, `${label} ${n}: found ${JSON.stringify(x.solution)} but no solution exists`);
    } else {
      check(x.solution !== null && x.solution.length === ref, `${label} ${n}: ${x.solution && x.solution.length} coins, reference ${ref}`);
      check(validSolution(x.solution, amount, coins), `${label} ${n}: coins ${JSON.stringify(x.solution)} do not make ${amount}`);
    }
    check(Number.isInteger(x.metrics.states) && x.metrics.states > 0, `${label} ${n}: missing state count`);
    check(Number.isInteger(x.metrics.ops) && x.metrics.ops >= x.metrics.states, `${label} ${n}: ops < states`);
    check(!x.stoppedEarly, `${label} ${n}: hit the safety limit`);
  }

  // Greedy: must equal the textbook greedy; never better than optimal; valid when found.
  const g = r.greedy;
  const gRef = referenceGreedy(amount, coins);
  check(JSON.stringify(g.solution) === JSON.stringify(gRef), `${label} greedy: ${JSON.stringify(g.solution)} vs reference greedy ${JSON.stringify(gRef)}`);
  if (g.solution) {
    check(validSolution(g.solution, amount, coins), `${label} greedy: invalid coins`);
    check(ref !== null && g.solution.length >= ref, `${label} greedy: beat the optimum`);
  }

  // Brute force really examines every combination.
  if (!r.bruteForce.skipped) {
    check(r.bruteForce.metrics.states === C.bruteForceCombinationCount(amount, coins), `${label} brute force: did not examine every combination`);
  }
  // DP solves exactly A amounts and checks A·K transitions.
  check(r.dynamicProgramming.metrics.states === amount, `${label} DP: cell count`);
  check(r.dynamicProgramming.metrics.ops === amount * coins.length, `${label} DP: transition count`);
  return { ref, r };
}

/* ---------------------------------- 1. known answers ---------------------------------- */
function expect(amount, coins, expected, greedyExpected, label) {
  const { ref, r } = verify(amount, coins, label);
  check(ref === expected, `${label}: reference says ${ref}, expected ${expected}`);
  const gCount = r.greedy.solution ? r.greedy.solution.length : null;
  check(gCount === greedyExpected, `${label}: greedy ${gCount}, expected ${greedyExpected}`);
}
expect(11, [1, 5, 6, 9], 2, 3, 'README: 11 with 1,5,6,9');
expect(7, [2, 4], null, null, 'README: 7 with 2,4 (no solution)');
expect(12, [1, 5, 6, 9], 2, 4, 'README: 12 with 1,5,6,9');
expect(6, [4, 3], 2, null, 'greedy finds nothing: 6 with 4,3');
expect(88, [1, 2, 5, 10], 11, 11, 'canonical coins: 88 with 1,2,5,10');
expect(60, [1, 2, 5, 10, 20, 50], 2, 2, '60 with 1,2,5,10,20,50');
expect(100, [2, 3, 5, 7, 11, 13], 8, 9, '100 with 2,3,5,7,11,13');

/* ---------------------------------- 2. boundary cases ---------------------------------- */
expect(1, [1], 1, 1, 'smallest input: 1 with 1');
expect(25, [25], 1, 1, 'amount equals the only coin');
expect(3, [5, 10], null, null, 'every coin bigger than the amount');
expect(100, [1], 100, 100, 'only coin 1, amount 100 (longest answer)');
expect(100, [1000], null, null, 'coin far bigger than amount');
expect(99, [2], null, null, 'odd amount, even coin');
expect(97, [4, 6, 8, 10, 12, 14], null, null, 'no solution, 6 even coins');
expect(13, [7, 11], null, null, 'gcd 1 but 13 not reachable');
expect(18, [7, 11], 2, 2, '18 = 7 + 11');
expect(100, [1, 2, 3, 4, 5, 6], 17, 17, 'brute force too big -> skipped, others still exact');
verify(30, [6, 10, 15], 'several equally short answers');
check(C.bruteForce(100, [1, 2, 3, 4, 5, 6]).skipped === true, 'brute force should refuse 1.6 billion combinations');
check(C.bruteForce(5, [1, 2]).skipped !== true, 'brute force should run small inputs');

/* -------------------------- 3. every small input, exhaustively -------------------------- */
// All amounts 1..30 with every set of 1-3 coins chosen from 1..12.
let exhaustive = 0;
for (let a = 1; a <= 30; a++) {
  for (let x = 1; x <= 12; x++) {
    verify(a, [x], `exh ${a}/[${x}]`); exhaustive++;
    for (let y = x + 1; y <= 12; y++) {
      verify(a, [x, y], `exh ${a}/[${x},${y}]`); exhaustive++;
      for (let z = y + 1; z <= 12; z++) { verify(a, [x, y, z], `exh ${a}/[${x},${y},${z}]`); exhaustive++; }
    }
  }
}

/* ------------------------------- 4. random inputs (fixed seed) ------------------------------- */
let seed = 20261124;
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const RANDOM_CASES = 3000;
let greedyWorse = 0, greedyFailed = 0;
for (let t = 0; t < RANDOM_CASES; t++) {
  const amount = 1 + Math.floor(rand() * 100);
  const k = 1 + Math.floor(rand() * 6);
  const set = new Set();
  while (set.size < k) set.add(1 + Math.floor(rand() * (rand() < 0.7 ? 30 : 1000)));
  const coins = [...set];
  const { ref, r } = verify(amount, coins, `random #${t} (${amount}; ${coins})`);
  if (ref !== null && !r.greedy.solution) greedyFailed++;
  else if (ref !== null && r.greedy.solution.length > ref) greedyWorse++;
}

/* ---------------------------------- 5. speed at the limits ---------------------------------- */
const worst = [[100, [1, 2, 3, 4, 5, 6]], [100, [2, 3, 5, 7, 11, 13]], [97, [4, 6, 8, 10, 12, 14]], [60, [1, 2, 5, 10, 20, 50]]];
for (const [a, c] of worst) {
  const t0 = process.hrtime.bigint();
  for (const n of NAMES) C[n](a, c);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  check(ms < 2000, `${a} with ${c}: too slow (${ms.toFixed(1)} ms)`);
  console.log(`  limit case ${a} with [${c}]: all four took ${ms.toFixed(1)} ms`);
}

console.log(`  exhaustive small inputs: ${exhaustive}, random inputs: ${RANDOM_CASES}`);
console.log(`  greedy used extra coins in ${greedyWorse} random cases and failed outright in ${greedyFailed}`);
console.log(failures ? `${failures} of ${checks} checks FAILED` : `All ${checks} checks passed`);
process.exit(failures ? 1 : 0);
