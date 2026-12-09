/*
 * algorithms.js — four different ways to solve the Coin Change problem.
 *
 * THE PROBLEM
 *   A shopkeeper must give back exactly `amount` using the FEWEST coins.
 *   There is an unlimited supply of every denomination in `coins`.
 *
 * INPUT (same for all four functions)
 *   amount: positive whole number
 *   coins:  array of unique positive whole numbers (the denominations)
 *
 * OUTPUT (same shape for all four, so the page can show them the same way)
 *   {
 *     solution: array of coins used, largest first   (null = no exact change found)
 *     metrics:  work that was COUNTED while the algorithm ran
 *                 states + statesLabel   (what one "state" means for this method)
 *                 ops    + opsLabel      (the basic step that was counted)
 *     stats:    extra method-specific counts
 *     trace:    real steps recorded during the run (shown in the step player)
 *   }
 *
 * Every function below has its own logic. None of them calls another one, and
 * there is no shared "solve" helper. The only shared helpers sort a coin list
 * and compute a greatest common divisor.
 *
 * Symbols:  A = amount,  K = number of denominations.
 */

const TRACE_LIMIT = 120;              // max recorded steps per algorithm (the work itself is never cut)
const BRUTE_FORCE_LIMIT = 5000000;    // brute force refuses inputs with more combinations than this
const BACKTRACK_NODE_LIMIT = 5000000; // safety stop for backtracking (never reached with the page's input limits)

function largestFirst(list) {
  return [...list].sort((a, b) => b - a);
}

function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}

// Number of combinations brute force would have to examine:
// for each coin c it tries every count 0, 1, ..., floor(A / c).
function bruteForceCombinationCount(amount, coins) {
  let total = 1;
  for (const c of coins) total *= Math.floor(amount / c) + 1;
  return total;
}

/* ------------------------------------------------------------------------
 * 1. BRUTE FORCE (exhaustive search)
 *    Time  O(K · ∏ (⌊A / cᵢ⌋ + 1))  — at worst O(K · (A + 1)^K)
 *    Space O(K)
 *
 * A "combination" is how many of each coin we use, e.g. for coins 9,6,5,1:
 * (0 × 9, 1 × 6, 1 × 5, 0 × 1). Brute force lists EVERY combination where each
 * count goes from 0 up to ⌊A / c⌋, like the digits of a car odometer.
 * For each one it adds up the total; if the total equals A and it uses
 * fewer coins than the best so far, it becomes the new best.
 * Nothing is skipped and nothing is remembered, so it is always correct but
 * the work grows very quickly with A and K.
 * ---------------------------------------------------------------------- */
function bruteForce(amount, coins) {
  const order = largestFirst(coins);
  const K = order.length;
  const combinations = bruteForceCombinationCount(amount, order);

  if (combinations > BRUTE_FORCE_LIMIT) {
    return {
      solution: null,
      skipped: true,
      skipReason: `Brute force would have to check ${combinations.toLocaleString('en-US')} combinations, `
        + `which is over this page's limit of ${BRUTE_FORCE_LIMIT.toLocaleString('en-US')}. `
        + 'Use a smaller amount or fewer small coins to run it.',
      metrics: { states: 0, statesLabel: 'combinations examined', ops: 0, opsLabel: 'coin-count additions' },
      stats: { combinationsNeeded: combinations },
      trace: [],
    };
  }

  const maxCount = order.map((c) => Math.floor(amount / c));
  const counts = new Array(K).fill(0);   // the "odometer"
  let bestCoins = Infinity;
  let bestCounts = null;
  let examined = 0;
  let additions = 0;
  let exactMatches = 0;
  const trace = [];
  let traceTruncated = false;

  for (;;) {
    examined++;
    // Add up this combination.
    let total = 0;
    let coinsUsed = 0;
    for (let i = 0; i < K; i++) {
      additions++;
      total += counts[i] * order[i];
      coinsUsed += counts[i];
    }
    const exact = total === amount;
    const isNewBest = exact && coinsUsed < bestCoins;
    if (exact) exactMatches++;
    if (isNewBest) {
      bestCoins = coinsUsed;
      bestCounts = counts.slice();
    }

    // Record the first few combinations, then every exact match.
    if (trace.length < TRACE_LIMIT && (examined <= 12 || exact)) {
      trace.push({ counts: counts.slice(), total, coinsUsed, exact, isNewBest, index: examined });
    } else if (exact) {
      traceTruncated = true;
    }

    // Move the odometer to the next combination.
    let pos = K - 1;
    while (pos >= 0 && counts[pos] === maxCount[pos]) {
      counts[pos] = 0;
      pos--;
    }
    if (pos < 0) break;               // every combination has been examined
    counts[pos]++;
  }

  let solution = null;
  if (bestCounts) {
    solution = [];
    bestCounts.forEach((n, i) => { for (let j = 0; j < n; j++) solution.push(order[i]); });
  }

  return {
    solution,
    metrics: {
      states: examined, statesLabel: 'combinations examined',
      ops: additions, opsLabel: 'coin-count additions',
    },
    stats: { combinations: examined, exactMatches, order },
    trace,
    traceTruncated,
  };
}

/* ------------------------------------------------------------------------
 * 2. GREEDY (largest coin first)
 *    Time  O(K log K + A)     Space O(K + A)
 *
 * Sort the coins from largest to smallest. Keep taking the largest coin that
 * still fits in what is left. Every choice is final — greedy never goes back.
 * That makes it very fast, but it can use more coins than necessary
 * (11 with 1,5,6,9 → 9+1+1 instead of 6+5), or even fail to make the amount
 * at all (6 with 4,3 → takes 4, then 2 is left and nothing fits).
 * ---------------------------------------------------------------------- */
function greedy(amount, coins) {
  let comparisons = 0;
  const order = [...coins].sort((a, b) => { comparisons++; return b - a; });

  let remaining = amount;
  let fitChecks = 0;
  const solution = [];
  const trace = [];

  for (const c of order) {
    let taken = 0;
    // "Does coin c still fit?" — asked once per coin taken, plus once when it stops fitting.
    for (;;) {
      fitChecks++;
      if (remaining < c) break;
      solution.push(c);
      remaining -= c;
      taken++;
    }
    trace.push({ coin: c, taken, remainingAfter: remaining, soFar: solution.slice() });
    if (remaining === 0) break;
  }

  return {
    solution: remaining === 0 ? solution : null,
    greedyLeftover: remaining,
    partial: solution,
    metrics: {
      states: solution.length + trace.length, statesLabel: 'coin decisions (take / move on)',
      ops: comparisons + fitChecks, opsLabel: 'sort comparisons + fit checks',
    },
    stats: { comparisons, fitChecks, order },
    trace,
  };
}

/* ------------------------------------------------------------------------
 * 3. DYNAMIC PROGRAMMING (bottom-up table)
 *    Time  O(A · K)     Space O(A)
 *
 * best[a] = fewest coins needed to make amount a (∞ if impossible).
 * best[0] = 0. Then for a = 1, 2, ..., A:
 *    best[a] = 1 + min over every coin c ≤ a of best[a − c]
 * Each smaller answer is computed once and re-used, so no work is repeated.
 * lastCoin[a] remembers which coin gave the minimum, so we can walk back
 * from A to 0 and list the coins.
 * (Memoized recursion — "top-down" DP — computes the same table on demand.)
 * ---------------------------------------------------------------------- */
function dynamicProgramming(amount, coins) {
  const best = new Array(amount + 1).fill(Infinity);
  const lastCoin = new Array(amount + 1).fill(null);
  best[0] = 0;
  let transitions = 0;
  let cellsComputed = 0;

  for (let a = 1; a <= amount; a++) {
    cellsComputed++;
    for (const c of coins) {
      transitions++;
      if (c <= a && best[a - c] + 1 < best[a]) {
        best[a] = best[a - c] + 1;
        lastCoin[a] = c;
      }
    }
  }

  let solution = null;
  const walkBack = [];
  if (Number.isFinite(best[amount])) {
    solution = [];
    for (let a = amount; a > 0; a -= lastCoin[a]) {
      walkBack.push({ at: a, coin: lastCoin[a] });
      solution.push(lastCoin[a]);
    }
    solution.sort((x, y) => y - x);
  }

  return {
    solution,
    metrics: {
      states: cellsComputed, statesLabel: 'amounts solved (table cells)',
      ops: transitions, opsLabel: 'coin transitions checked',
    },
    stats: { cellsComputed, transitions },
    trace: { best, lastCoin, walkBack },
  };
}

/* ------------------------------------------------------------------------
 * 4. BACKTRACKING with BRANCH & BOUND
 *    Time  exponential in the worst case, O((A + 1)^K) nodes
 *    Space O(K) recursion depth (plus the current path)
 *
 * Decide the coins one denomination at a time, largest first: "how many 9s?",
 * then "how many 6s?", and so on. Try the biggest count first, go deeper, then
 * come back (backtrack) and try one fewer. Three rules cut branches early:
 *   - bound rule:   coins so far + ⌈remaining ÷ next-largest coin⌉ is the
 *                   fewest coins this branch could ever use. If that is not
 *                   better than the best answer already found, skip it.
 *   - divisibility: if the remaining amount is not a multiple of the GCD of
 *                   the coins still available, it can never be made exactly.
 *   - dead end:     amount left over but no coins left to try.
 * Only branches that provably cannot win are cut, so the answer is optimal.
 * ---------------------------------------------------------------------- */
function backtracking(amount, coins) {
  const order = largestFirst(coins);
  const K = order.length;

  // suffixGcd[i] = GCD of order[i..K-1]; used by the divisibility rule.
  const suffixGcd = new Array(K + 1).fill(0);
  for (let i = K - 1; i >= 0; i--) suffixGcd[i] = gcd(order[i], suffixGcd[i + 1]);

  const counts = new Array(K).fill(0);
  let bestCoins = Infinity;
  let bestCounts = null;
  const stats = { nodesVisited: 0, pruningChecks: 0, prunedByBound: 0, prunedByDivisibility: 0, deadEnds: 0, solutionsFound: 0 };
  const trace = [];
  let traceTruncated = false;
  let stoppedEarly = false;

  const log = (entry, coinsSoFar) => {
    if (trace.length < TRACE_LIMIT) trace.push({ ...entry, counts: counts.slice(), coinsSoFar });
    else traceTruncated = true;
  };

  function explore(i, remaining, coinsSoFar) {
    if (stoppedEarly) return;
    stats.nodesVisited++;
    if (stats.nodesVisited > BACKTRACK_NODE_LIMIT) { stoppedEarly = true; return; }

    if (remaining === 0) {
      stats.solutionsFound++;
      if (coinsSoFar < bestCoins) {
        bestCoins = coinsSoFar;
        bestCounts = counts.slice();
        log({ type: 'best', depth: i, coinsSoFar }, coinsSoFar);
      }
      return;
    }
    if (i === K) {                                            // dead end
      stats.deadEnds++;
      log({ type: 'dead', depth: i, remaining }, coinsSoFar);
      return;
    }
    stats.pruningChecks++;
    if (remaining % suffixGcd[i] !== 0) {                     // divisibility rule
      stats.prunedByDivisibility++;
      log({ type: 'pruneGcd', depth: i, remaining, g: suffixGcd[i] }, coinsSoFar);
      return;
    }
    stats.pruningChecks++;
    const lowerBound = coinsSoFar + Math.ceil(remaining / order[i]);
    if (lowerBound >= bestCoins) {                            // bound rule
      stats.prunedByBound++;
      log({ type: 'pruneBound', depth: i, remaining, lowerBound, best: bestCoins }, coinsSoFar);
      return;
    }

    const c = order[i];
    for (let n = Math.floor(remaining / c); n >= 0; n--) {
      counts[i] = n;
      log({ type: 'try', depth: i, coin: c, n, remaining: remaining - n * c }, coinsSoFar + n);
      explore(i + 1, remaining - n * c, coinsSoFar + n);
      if (stoppedEarly) break;
    }
    counts[i] = 0;                                            // undo = backtrack
  }

  explore(0, amount, 0);

  let solution = null;
  if (bestCounts) {
    solution = [];
    bestCounts.forEach((n, idx) => { for (let j = 0; j < n; j++) solution.push(order[idx]); });
  }

  return {
    solution,
    stoppedEarly,
    metrics: {
      states: stats.nodesVisited, statesLabel: 'search-tree nodes visited',
      ops: stats.nodesVisited + stats.pruningChecks,
      opsLabel: 'nodes + pruning-rule checks',
    },
    stats: { ...stats, order },
    trace,
    traceTruncated,
  };
}

const CoinAlgorithms = {
  bruteForce, greedy, dynamicProgramming, backtracking,
  bruteForceCombinationCount, BRUTE_FORCE_LIMIT,
};

// Lets the Node test script (tests/algorithms.test.js) load this same file.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CoinAlgorithms;
}
