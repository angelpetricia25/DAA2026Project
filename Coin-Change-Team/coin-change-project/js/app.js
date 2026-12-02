/*
 * app.js — everything the page does except the algorithms themselves:
 *   1. reading and validating the input
 *   2. running all four algorithms on the same input and timing them
 *   3. result cards, the "what this run shows" summary, and the comparison table + charts
 *   4. the algorithm tabs and the interactive step player
 * The algorithms live in algorithms.js (CoinAlgorithms).
 */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const ALG = CoinAlgorithms;   // defined by algorithms.js, loaded first

  const LIMITS = { maxAmount: 100, maxCoins: 6, maxCoinValue: 1000 };

  /* ----------------------------------------------------------- examples */
  const PRESETS = [
    { id: 'greedy-more', label: 'Greedy uses extra coins — 11 with 1, 5, 6, 9', amount: 11, coins: [1, 5, 6, 9],
      note: 'Greedy takes 9 first and ends with 9+1+1 (3 coins). The exact methods find 6+5 (2 coins).' },
    { id: 'greedy-fails', label: 'Greedy finds no change — 6 with 4, 3', amount: 6, coins: [4, 3],
      note: 'Greedy takes 4 and is stuck with 2 left. 3+3 works, and the exact methods find it.' },
    { id: 'canonical', label: 'Indian coins (greedy is optimal) — 88 with 1, 2, 5, 10', amount: 88, coins: [1, 2, 5, 10],
      note: 'All four agree. Compare the effort: brute force checks 648,810 combinations, backtracking only a handful of nodes.' },
    { id: 'brute-big', label: 'Brute force effort explodes — 60 with 1, 2, 5, 10, 20, 50', amount: 60, coins: [1, 2, 5, 10, 20, 50],
      note: 'Over 1.3 million combinations for brute force, 60 table cells for DP.' },
    { id: 'brute-skip', label: 'Too big for brute force — 100 with 2, 3, 5, 7, 11, 13', amount: 100, coins: [2, 3, 5, 7, 11, 13],
      note: 'Brute force would need about 43.7 million combinations, so it is not run. Greedy uses 9 coins; the optimum is 8.' },
    { id: 'no-solution', label: 'No solution exists — 7 with 2, 4', amount: 7, coins: [2, 4],
      note: 'Every coin is even, so an odd amount can never be made. All four correctly report "no solution".' },
    { id: 'single', label: 'Boundary: amount equals a coin — 25 with 25', amount: 25, coins: [25],
      note: 'The smallest possible answer: one coin.' },
    { id: 'too-small', label: 'Boundary: every coin is bigger than the amount — 3 with 5, 10', amount: 3, coins: [5, 10],
      note: 'No coin fits at all, so there is no solution.' },
  ];

  /* ---------------------------------------- per-algorithm descriptions */
  const DEFS = {
    bruteForce: {
      name: 'Brute Force', cls: 'c-brute', run: ALG.bruteForce,
      title: 'Brute Force (exhaustive search)',
      desc: 'Lists every possible combination of coin counts, adds each one up, and keeps the exact match that uses the fewest coins. Nothing is skipped and nothing is remembered.',
      steps: [
        'Sort the coins from largest to smallest (only so the output reads nicely).',
        'A combination says how many of each coin to use. Each count goes from 0 up to ⌊amount ÷ coin⌋.',
        'Step through every combination like an odometer: the last count goes up first, and when it overflows it resets to 0 and the next one goes up.',
        'For each combination, add up count × coin value for every coin.',
        'If the total equals the amount and it uses fewer coins than the best so far, remember it.',
        'After the last combination, the remembered one is guaranteed to be the fewest coins.',
      ],
      tc: 'O(K · ∏(⌊A/cᵢ⌋ + 1))', tcNote: 'At worst O(K · (A+1)^K). Grows very fast.',
      sc: 'O(K)', scNote: 'Only the current and best combination.',
    },
    greedy: {
      name: 'Greedy', cls: 'c-greedy', run: ALG.greedy,
      title: 'Greedy (largest coin first)',
      desc: 'Always take the largest coin that still fits, and never change a decision. Very fast, but not guaranteed to use the fewest coins, and it can even miss a solution that exists.',
      steps: [
        'Sort the coins from largest to smallest.',
        'Take the current coin as many times as it fits into the remaining amount.',
        'Move to the next smaller coin and repeat.',
        'If the remainder reaches 0, stop: that is greedy\'s answer.',
        'If coins run out with a remainder left, greedy reports no exact change, even if another combination exists.',
      ],
      tc: 'O(K log K + A)', tcNote: 'Sorting, plus at most A coin picks.',
      sc: 'O(K + A)', scNote: 'Sorted coins plus the output list.',
    },
    dynamicProgramming: {
      name: 'Dynamic Programming', cls: 'c-dp', run: ALG.dynamicProgramming,
      title: 'Dynamic Programming (bottom-up table)',
      desc: 'Solves every smaller amount first, from 1 up to the target, and stores each answer. The answer for an amount re-uses the stored answers for smaller amounts, so no work is repeated.',
      steps: [
        'best[0] = 0. Every other amount starts as ∞ (not yet possible).',
        'For each amount a from 1 to A, try every coin c ≤ a: best[a − c] + 1 coins.',
        'Store the smallest of those in best[a], and remember which coin gave it.',
        'best[A] is the fewest coins. If it is still ∞, there is no solution.',
        'Walk back from A: subtract the remembered coin until you reach 0. Those are the coins.',
      ],
      tc: 'O(A · K)', tcNote: 'A table cells, K coins tried per cell.',
      sc: 'O(A)', scNote: 'One table entry per amount 0…A.',
    },
    backtracking: {
      name: 'Backtracking', cls: 'c-bt', run: ALG.backtracking,
      title: 'Backtracking (branch and bound)',
      desc: 'Decides how many of each coin to use, largest coin first, exploring choices depth-first and undoing them (backtracking). Branches that provably cannot beat the best answer so far are cut off.',
      steps: [
        'Sort the coins from largest to smallest.',
        'At level i, choose how many of coin i to use, trying the largest count first, then go to the next coin.',
        'Bound rule: coins so far + ⌈remaining ÷ current coin⌉ is the best this branch could ever do. If that is not better than the best found, skip the branch.',
        'Divisibility rule: if the remainder is not a multiple of the GCD of the coins left, it can never be made, so skip.',
        'When the remainder hits 0, record the answer if it uses fewer coins.',
        'When a branch is finished, undo the choice and try one fewer coin. The best recorded answer is optimal.',
      ],
      tc: 'Exponential worst case', tcNote: 'Up to O((A+1)^K) nodes; pruning usually cuts most of them.',
      sc: 'O(K)', scNote: 'Recursion depth K plus the current choice per coin.',
    },
  };
  const KEYS = Object.keys(DEFS);

  /* ------------------------------------------------------------ helpers */
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function formatMs(ms) {
    if (ms >= 100) return ms.toFixed(1);
    if (ms >= 1) return ms.toFixed(3);
    if (ms >= 0.01) return ms.toFixed(4);
    return ms.toFixed(5);
  }

  // Groups a coin list into "9 × 1" chips, largest coin first.
  function coinChips(list) {
    if (!list || !list.length) return '';
    const counts = new Map();
    for (const c of list) counts.set(c, (counts.get(c) || 0) + 1);
    return [...counts].sort((a, b) => b[0] - a[0])
      .map(([c, n]) => `<span class="coin">${c}<small>× ${n}</small></span>`).join('');
  }
  const coinsText = (list) => (list && list.length ? [...list].sort((a, b) => b - a).join(' + ') : '');
  const countsToList = (counts, order) => counts.flatMap((n, i) => Array(n).fill(order[i]));
  const sameMultiset = (a, b) => a && b && a.length === b.length && [...a].sort((x, y) => x - y).join() === [...b].sort((x, y) => x - y).join();

  // Runs fn once for the result. If that took under 15 ms, it repeats fn until
  // at least 15 ms have passed (up to 100,000 runs) and reports the average,
  // because browsers round performance.now() to about 0.1 ms, which is too
  // coarse to time a single fast run.
  function measure(fn) {
    let start = performance.now();
    const result = fn();
    let elapsed = performance.now() - start;
    let runs = 1;
    if (elapsed < 15) {
      start = performance.now();
      runs = 0;
      do { fn(); runs++; } while (performance.now() - start < 15 && runs < 100000);
      elapsed = performance.now() - start;
    }
    return { result, ms: elapsed / runs, runs };
  }

  /* ---------------------------------------------------------- 1. input */
  function readInput() {
    const errors = [];
    const amountRaw = $('amount').value.trim();
    let amount = null;
    if (amountRaw === '') errors.push({ field: 'amount', msg: 'Amount is required.' });
    else if (!/^\d+$/.test(amountRaw)) errors.push({ field: 'amount', msg: `Amount "${amountRaw}" must be a whole number (no decimals, letters or minus sign).` });
    else {
      amount = Number(amountRaw);
      if (amount < 1 || amount > LIMITS.maxAmount) errors.push({ field: 'amount', msg: `Amount must be between 1 and ${LIMITS.maxAmount}.` });
    }

    const denomsRaw = $('denoms').value.trim();
    let coins = [];
    if (denomsRaw === '') errors.push({ field: 'denoms', msg: 'Enter at least one coin denomination.' });
    else {
      const parts = denomsRaw.split(',').map((p) => p.trim());
      parts.forEach((p, i) => {
        if (p === '') errors.push({ field: 'denoms', msg: `Coin entry ${i + 1} is empty. Check for an extra comma.` });
        else if (!/^\d+$/.test(p)) errors.push({ field: 'denoms', msg: `Coin "${p}" must be a whole number.` });
        else if (Number(p) < 1 || Number(p) > LIMITS.maxCoinValue) errors.push({ field: 'denoms', msg: `Coin ${p} must be between 1 and ${LIMITS.maxCoinValue}.` });
      });
      coins = parts.filter((p) => /^\d+$/.test(p)).map(Number);
      if (parts.length > LIMITS.maxCoins) errors.push({ field: 'denoms', msg: `Use at most ${LIMITS.maxCoins} denominations (you entered ${parts.length}).` });
      const dupes = coins.filter((c, i) => coins.indexOf(c) !== i);
      if (dupes.length) errors.push({ field: 'denoms', msg: `Each denomination must be different (repeated: ${[...new Set(dupes)].join(', ')}).` });
    }
    return { errors, amount, coins };
  }

  function showErrors(errors) {
    ['amount', 'denoms'].forEach((f) => $(f).classList.toggle('invalid', errors.some((e) => e.field === f)));
    ['amount', 'denoms'].forEach((f) => $(f).setAttribute('aria-invalid', String(errors.some((e) => e.field === f))));
    const box = $('error');
    if (!errors.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
    box.innerHTML = `<strong>Please fix ${errors.length === 1 ? 'this' : 'these'} before calculating:</strong><ul>${errors.map((e) => `<li>${esc(e.msg)}</li>`).join('')}</ul>`;
    box.classList.remove('hidden');
  }

  /* -------------------------------------------------- 2. run everything */
  let state = null;        // { amount, coins, runs: {key: {...result, ms, runs}}, optimal }
  let currentKey = 'bruteForce';

  function calculate() {
    const { errors, amount, coins } = readInput();
    showErrors(errors);
    if (errors.length) {
      showInvalidState();
      return false;
    }
    const runs = {};
    for (const k of KEYS) {
      const m = measure(() => DEFS[k].run(amount, coins));
      runs[k] = { ...m.result, ms: m.ms, runs: m.runs };
    }
    // Dynamic programming is exact and never skipped, so it is the yardstick for "fewest possible".
    const optimal = runs.dynamicProgramming.solution ? runs.dynamicProgramming.solution.length : null;
    state = { amount, coins, runs, optimal };
    $('stale').classList.add('hidden');
    renderAll();
    return true;
  }

  function showInvalidState() {
    state = null;
    renderFullDPTable();
    renderOtherTeachingTables();
    stopPlay();
    $('results-input').textContent = '';
    $('cards').innerHTML = '<p class="muted">Fix the input above to see results.</p>';
    $('summary').innerHTML = '';
    $('compare-body').innerHTML = '<tr><td colspan="9" class="muted">No results: the input has a problem.</td></tr>';
    $('charts').innerHTML = '';
    ['s-count', 's-time', 's-states', 's-ops'].forEach((id) => { $(id).textContent = '—'; });
    ['s-verdict', 's-runs'].forEach((id) => { $(id).textContent = ''; });
    $('s-coins').textContent = 'Fix the input and try again.';
    steps = []; stepIndex = 0; renderPlayer();
  }

  // "Fewest possible?" verdict for one run.
  function verdict(k, r) {
    if (r.skipped) return { text: 'Not run (too big)', cls: 'warn' };
    const opt = state.optimal;
    if (opt === null) return r.solution ? { text: 'Error', cls: 'bad' } : { text: 'Correct: no solution exists', cls: 'good' };
    if (!r.solution) return { text: 'No — found no change', cls: 'bad' };
    if (r.solution.length === opt) return { text: 'Yes', cls: 'good' };
    return { text: `No — ${r.solution.length - opt} extra`, cls: 'bad' };
  }

  function answerText(r) {
    if (r.skipped) return 'Not run';
    if (!r.solution) return 'No solution';
    return String(r.solution.length);
  }

  // Full unbounded coin-change matrix, displayed without using the step player.
  function renderFullDPTable() {
    let panel = $('full-dp-table');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'full-dp-table';
      panel.className = 'compare-lesson';
      $('compare-dry-runs').appendChild(panel);
    }
    if (!state) { panel.hidden = true; return; }
    panel.hidden = currentKey !== 'dynamicProgramming';
    const { amount, coins } = state;
    const sorted = [...coins].sort((a, b) => a - b);
    const dp = [Array(amount + 1).fill(Infinity)];
    dp[0][0] = 0;
    for (const coin of sorted) {
      const prev = dp[dp.length - 1];
      const row = [...prev];
      for (let a = coin; a <= amount; a++) {
        row[a] = Math.min(prev[a], 1 + row[a - coin]);
      }
      dp.push(row);
    }
    const fmtCell = v => Number.isFinite(v) ? String(v) : '∞';
    const columns = Array.from({ length: amount + 1 }, (_, a) => '<th scope="col">' + a + '</th>').join('');
    const rows = dp.map((row, i) => '<tr><th scope="row">' + (i === 0 ? 'No coins' : sorted.slice(0, i).join(', ')) + '</th>' + row.map((v, a) => '<td' + (i === sorted.length && a === amount ? ' style="font-weight:bold;outline:2px solid currentColor;outline-offset:-2px"' : '') + '>' + fmtCell(v) + '</td>').join('') + '</tr>').join('');
    const result = dp[sorted.length][amount];
    panel.innerHTML = '<h2>Dynamic Programming — Minimum Coin Change (Bottom-Up Tabulation)</h2><p>Each row allows unlimited copies of the listed coins. Columns are target amounts. ∞ means impossible.</p><p><code>dp[i][a] = min(dp[i-1][a], 1 + dp[i][a-coin])</code> when the coin fits; otherwise copy the previous row.</p><div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable dynamic programming table"><table><thead><tr><th scope="col">Coins allowed</th>' + columns + '</tr></thead><tbody>' + rows + '</tbody></table></div><p style="margin-top:12px"><strong>Minimum coins: ' + (Number.isFinite(result) ? result : 'No solution') + '</strong></p><p class="muted">This teaching matrix uses O(n × amount) space; the measured algorithm below uses the optimized one-dimensional DP.</p>';
    // Explain any matrix cell using the actual values from its two dependencies.
    const picker = document.createElement('div');
    picker.className = 'learn-card';
    picker.innerHTML = '<h3>How is each cell calculated?</h3><p>Choose a row and an amount. We compare skipping the new coin (the cell above) with using it once (1 + an earlier cell in the same row). We keep the smaller value.</p><div class="grid"><div><label for="dp-row-pick">Coin row</label><select id="dp-row-pick">' + sorted.map((coin,i) => '<option value="' + (i+1) + '">' + sorted.slice(0,i+1).join(', ') + '</option>').join('') + '</select></div><div><label for="dp-amount-pick">Amount column</label><select id="dp-amount-pick">' + Array.from({length:amount+1},(_,a) => '<option value="' + a + '">' + a + '</option>').join('') + '</select></div></div><p id="dp-cell-explanation" style="margin-top:16px" aria-live="polite"></p>';
    panel.appendChild(picker);
    const rowPick = $('dp-row-pick'), amountPick = $('dp-amount-pick');
    rowPick.value = String(sorted.length); amountPick.value = String(amount);
    const explain = () => {
      const i = Number(rowPick.value), a = Number(amountPick.value), coin = sorted[i-1];
      const skip = dp[i-1][a], value = dp[i][a];
      let message;
      if (a === 0) message = 'Amount 0 needs zero coins. Every row starts with 0.';
      else if (coin > a) message = 'Coin ' + coin + ' is larger than amount ' + a + ', so it cannot fit. Copy the cell above: ' + fmtCell(skip) + '.';
      else {
        const earlier = dp[i][a-coin], take = 1+earlier;
        message = 'Step 1: Skip coin ' + coin + ' → cell above = ' + fmtCell(skip) + '. Step 2: Take coin ' + coin + ' → remaining ' + a + ' − ' + coin + ' = ' + (a-coin) + '. Earlier cell in this same row = ' + fmtCell(earlier) + '. Add one coin: 1 + ' + fmtCell(earlier) + ' = ' + fmtCell(take) + '. Step 3: Choose min(' + fmtCell(skip) + ', ' + fmtCell(take) + ') = ' + fmtCell(value) + '. ' + (Number.isFinite(value) ? 'Write ' + value + ' in the cell.' : 'Neither choice can make this amount.');
      }
      $('dp-cell-explanation').textContent = message;
      panel.querySelectorAll('tbody td').forEach(td => td.classList.remove('dp-inspected'));
      const cell = panel.querySelectorAll('tbody tr')[i]?.querySelectorAll('td')[a];
      if (cell) cell.classList.add('dp-inspected');
    };
    rowPick.addEventListener('change',explain); amountPick.addEventListener('change',explain); explain();
    const recovery = document.createElement('div');
    recovery.className = 'learn-card';
    const walk = state.runs.dynamicProgramming.trace.walkBack;
    recovery.innerHTML = '<h3>How do we find the actual coins?</h3><p>The running 1D algorithm remembers the last coin for each amount. Start at the target and subtract that coin until the remainder is zero.</p>' + (walk.length ? '<ol>' + walk.map(s => '<li>At amount ' + s.at + ', choose coin ' + s.coin + '. Remaining = ' + s.at + ' − ' + s.coin + ' = ' + (s.at-s.coin) + '.</li>').join('') + '</ol>' : '<p>No exact solution exists for this input.</p>');
    panel.appendChild(recovery);
    const calculations = document.createElement('div');
    calculations.className = 'learn-card';
    const worked = sorted.map((coin,j) => {
      const i = j+1;
      const lines = dp[i].map((value,a) => {
        const above = fmtCell(dp[i-1][a]);
        const calculation = a === 0 ? 'Base case: zero amount needs zero coins.'
          : a < coin ? 'Coin ' + coin + ' does not fit. Copy above = ' + above + '.'
          : 'Without coin: ' + above + '. With coin: 1 + DP[' + (a-coin) + '] = 1 + ' + fmtCell(dp[i][a-coin]) + ' = ' + fmtCell(1+dp[i][a-coin]) + '. Choose min(' + above + ', ' + fmtCell(1+dp[i][a-coin]) + ') = ' + fmtCell(value) + '.';
        return '<tr><td>' + a + '</td><td>' + esc(calculation) + '</td><td><strong>' + fmtCell(value) + '</strong></td></tr>';
      }).join('');
      return '<details open><summary>Row ' + i + ' — add coin ' + coin + ' (allowed: ' + sorted.slice(0,i).join(', ') + ')</summary><div class="table-scroll"><table><thead><tr><th>Amount</th><th>How this value is calculated</th><th>Write in cell</th></tr></thead><tbody>' + lines + '</tbody></table></div></details>';
    }).join('');
    calculations.innerHTML = '<h3>Every DP cell — complete worked calculations</h3><p>Read each row from left to right. Start with the no-coins row: 0 at amount zero and infinity everywhere else. For every new coin, compare the value above with one plus the earlier value in the same row. Infinity means impossible.</p>' + worked;
    panel.insertBefore(calculations,recovery);
    const finalTable = document.createElement('div');
    finalTable.className = 'learn-card';
    finalTable.innerHTML = '<h3>Final completed DP table</h3><p>After calculating every cell above, this is the complete table. The highlighted bottom-right cell gives the minimum number of coins for the target amount.</p><div class="table-scroll" tabindex="0" role="region" aria-label="Final completed DP table"><table><thead><tr><th scope="col">Coins allowed</th>' + columns + '</tr></thead><tbody>' + rows + '</tbody></table></div><p><strong>Final answer: ' + (Number.isFinite(result) ? result + ' coin(s)' : 'No exact solution') + '</strong></p>' + (state.runs.dynamicProgramming.solution ? '<p>Selected coins: ' + esc(state.runs.dynamicProgramming.solution.join(' + ')) + ' = ' + amount + '</p>' : '');
    panel.appendChild(finalTable);


  }

  // Teaching tables use the actual recorded algorithm traces, not fabricated steps.
  function renderOtherTeachingTables() {
    let panel = $('other-teaching-tables');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'other-teaching-tables';
      panel.className = 'compare-lesson';
      $('full-dp-table').insertAdjacentElement('afterend', panel);
    }
    if (!state) { panel.hidden = true; return; }
    panel.hidden = currentKey === 'dynamicProgramming';
    const { amount, runs, optimal } = state;
    const table = (headers, rows) => '<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable algorithm dry run"><table><thead><tr>' +
      headers.map(h => '<th scope="col">' + esc(String(h)) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(v => '<td>' + esc(String(v)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    const answer = r => r.solution ? r.solution.join(' + ') + ' = ' + amount + ' (' + r.solution.length + ' coins)' : 'No exact solution found';
    const gr = runs.greedy, bf = runs.bruteForce, bt = runs.backtracking;
    let remaining = amount;
    const greedyRows = gr.trace.map((s, i) => {
      const before = remaining;
      remaining = s.remainingAfter;
      return [i+1, before, s.coin, s.taken, before + ' − ' + s.taken + ' × ' + s.coin + ' = ' + remaining, s.soFar.length ? s.soFar.join(' + ') : '—', s.taken ? 'Take coin(s)' : 'Too large — skip'];
    });
    const combo = (counts, order) => counts.map((n,i) => n ? n + ' × ' + order[i] : '').filter(Boolean).join(' + ') || 'No coins';
    const bruteRows = bf.trace.map(s => [s.index, combo(s.counts,bf.stats.order), s.total,s.coinsUsed,s.isNewBest ? 'New best' : s.exact ? 'Exact match' : 'Wrong total']);
    const backRows = bt.trace.map((s,i) => {
      let action, reason;
      switch(s.type) {
        case 'try': action = 'Try ' + s.n + ' × ' + s.coin; reason = 'Choose a count; explore next denomination'; break;
        case 'best': action = 'New best'; reason = 'Exact change with fewer coins'; break;
        case 'dead': action = 'Dead end'; reason = 'No denominations left; return'; break;
        case 'pruneGcd': action = 'Prune'; reason = 'Remaining amount not divisible by GCD ' + s.g; break;
        case 'pruneBound': action = 'Prune'; reason = 'Lower bound ' + s.lowerBound + ' ≥ best ' + s.best; break;
        default: action = s.type; reason = '';
      }
      return [i+1,s.depth,action,combo(s.counts,bt.stats.order),s.type === 'best' ? 0 : s.remaining,s.coinsSoFar,reason];
    });
    const greedyNote = gr.solution && optimal !== null ? (gr.solution.length === optimal ? 'Greedy matches the optimum for this input.' : 'Greedy uses ' + (gr.solution.length - optimal) + ' extra coin(s). Its local choices are not always optimal.') : 'Greedy stopped with ' + gr.greedyLeftover + ' remaining.';
    panel.innerHTML = '<h3>Dry run — your current input</h3><p>Follow the actual decisions. No need to press Play.</p><div data-dry-key="greedy">' +
      '<h3 style="margin-top:20px">Greedy — coin selection</h3><p>Try the largest denomination first; take as many as fit, then move to the next smaller coin.</p>' +
      table(['Step','Before','Coin','Quantity','Remaining calculation','Coins selected','Decision'],greedyRows) +
      '<p><strong>Result: ' + esc(answer(gr)) + '</strong>. ' + esc(greedyNote) + '</p>' +
      '</div><div data-dry-key="bruteForce"><h3 style="margin-top:20px">Brute Force — combinations checked</h3><p>Try every possible count combination and keep the exact match using the fewest coins.</p>' +
      (bf.skipped ? '<p>' + esc(bf.skipReason) + '</p>' : table(['Combination #','Coin counts','Total','Coins used','Decision'],bruteRows) + '<p>Recorded sample: ' + bf.trace.length + ' of ' + bf.stats.combinations + ' combinations; ' + bf.stats.exactMatches + ' exact matches overall. The algorithm checks all combinations, but only records selected rows.</p><p><strong>Result: ' + esc(answer(bf)) + '</strong></p>') +
      '</div><div data-dry-key="backtracking"><h3 style="margin-top:20px">Backtracking — decision and pruning trace</h3><p>Try a count, recurse, return and try a smaller count. Depth shows the recursion level. Pruning skips branches that cannot improve the answer.</p>' +
      table(['Event','Depth','Action','Current coin counts','Remaining','Coins used','Reason'],backRows) +
      '<p>Recorded events: ' + bt.trace.length + (bt.traceTruncated ? ' (trace capped; more events occurred)' : '') + '. Nodes visited: ' + bt.stats.nodesVisited + '; bound prunes: ' + bt.stats.prunedByBound + '; divisibility prunes: ' + bt.stats.prunedByDivisibility + '; dead ends: ' + bt.stats.deadEnds + '.</p><p><strong>Result: ' + esc(answer(bt)) + '</strong>' + (bt.stoppedEarly ? ' (search stopped early)' : '') + '</p></div>';
    panel.querySelectorAll('[data-dry-key]').forEach(el => { el.hidden = el.dataset.dryKey !== currentKey; });
  }

  function renderAll() {
    $('results-input').textContent = `Amount ${state.amount} · coins ${state.coins.join(', ')}`;
    renderFullDPTable();
    renderOtherTeachingTables();
    renderCards();
    renderSummary();
    renderComparison();
    renderCharts();
    renderAlgo(currentKey);
  }

  /* ------------------------------------------------------ 3a. cards */
  function renderCards() {
    $('cards').innerHTML = KEYS.map((k) => {
      const d = DEFS[k], r = state.runs[k], v = verdict(k, r);
      const coinsHtml = r.skipped ? `<span class="muted">${esc(r.skipReason)}</span>`
        : r.solution ? `<div>${coinChips(r.solution)}</div>`
        : `<span class="muted">${k === 'greedy' && state.optimal !== null ? `Stuck with ${r.greedyLeftover} left after ${esc(coinsText(r.partial)) || 'no coins'}.` : 'No exact change possible.'}</span>`;
      return `<button type="button" class="rcard ${d.cls}" data-open="${k}" aria-label="Open ${d.name} step by step">
        <h3>${d.name}</h3>
        <div class="big">${answerText(r)} ${r.solution ? `<small>coin${r.solution.length === 1 ? '' : 's'}</small>` : ''}</div>
        <span class="tag ${v.cls}">${v.text}</span>
        ${coinsHtml}
        <div class="row"><span>${esc(r.metrics.statesLabel)}</span><b>${r.skipped ? '—' : fmt(r.metrics.states)}</b></div>
        <div class="row"><span>${esc(r.metrics.opsLabel)}</span><b>${r.skipped ? '—' : fmt(r.metrics.ops)}</b></div>
        <div class="row"><span>time (avg of ${r.runs} run${r.runs > 1 ? 's' : ''})</span><b>${r.skipped ? '—' : formatMs(r.ms) + ' ms'}</b></div>
        <div class="row"><span>complexity</span><b>${esc(d.tc)}</b></div>
      </button>`;
    }).join('');
  }

  /* ---------------------------------------------------- 3b. summary */
  function renderSummary() {
    const { runs, optimal } = state;
    const bf = runs.bruteForce, gr = runs.greedy, dp = runs.dynamicProgramming, bt = runs.backtracking;
    const items = [];
    const exactNames = bf.skipped ? 'Dynamic Programming and Backtracking' : 'Brute Force, Dynamic Programming and Backtracking';

    if (optimal === null) {
      items.push(`<strong>No exact change is possible</strong> for amount ${state.amount} with coins ${state.coins.join(', ')}. ${exactNames} proved it by checking every option (directly or through their rules), and Greedy also found none.`);
    } else {
      items.push(`<strong>${exactNames} ${bf.skipped ? 'both' : 'all'} report ${optimal} coin${optimal > 1 ? 's' : ''}.</strong> That is expected, not a bug: each of them is an exact method that guarantees the fewest coins, so they must agree on the count. They reach it in completely different ways, as the effort numbers show.`);
      const exactRuns = [dp, bt, bf].filter((r) => !r.skipped && r.solution);
      const allSame = exactRuns.every((r) => sameMultiset(r.solution, exactRuns[0].solution));
      if (!allSame) {
        items.push(`<strong>Same count, different coins:</strong> there is more than one shortest answer here (e.g. ${exactRuns.map((r) => coinsText(r.solution)).filter((v, i, a) => a.indexOf(v) === i).join(' and ')}). Each exact method keeps the first shortest answer it meets, and they search in different orders.`);
      }
      if (!gr.solution) {
        items.push(`<strong>Greedy failed:</strong> it took ${esc(coinsText(gr.partial)) || 'nothing'} and was left with ${gr.greedyLeftover}, which no coin can make. A solution with ${optimal} coins exists. Greedy never undoes a choice, so it cannot recover.`);
      } else if (gr.solution.length > optimal) {
        items.push(`<strong>Greedy used ${gr.solution.length} coins (${esc(coinsText(gr.solution))}), ${gr.solution.length - optimal} more than necessary.</strong> Taking the largest coin first looked best at each step but led to a worse total.`);
      } else {
        items.push(`<strong>Greedy also found ${optimal} coins this time.</strong> For "canonical" coin systems such as 1, 2, 5, 10 greedy is always optimal, but that is a property of the coins, not of greedy. Try the example "11 with 1, 5, 6, 9" to see it fail.`);
      }
    }

    const effort = [];
    if (!bf.skipped) effort.push(`Brute Force examined <strong>${fmt(bf.metrics.states)}</strong> combinations`);
    else effort.push(`Brute Force would need <strong>${fmt(bf.stats.combinationsNeeded)}</strong> combinations (not run)`);
    effort.push(`Backtracking visited <strong>${fmt(bt.metrics.states)}</strong> nodes (pruned ${fmt(bt.stats.prunedByBound + bt.stats.prunedByDivisibility)} branches)`);
    effort.push(`DP solved <strong>${fmt(dp.metrics.states)}</strong> amounts with ${fmt(dp.metrics.ops)} transitions`);
    effort.push(`Greedy made <strong>${fmt(gr.metrics.states)}</strong> decisions`);
    items.push(`<strong>Effort:</strong> ${effort.join('; ')}.`);

    const timed = KEYS.filter((k) => !runs[k].skipped);
    const fastest = timed.reduce((a, b) => (runs[a].ms <= runs[b].ms ? a : b));
    const slowest = timed.reduce((a, b) => (runs[a].ms >= runs[b].ms ? a : b));
    items.push(`<strong>Measured time:</strong> fastest was ${DEFS[fastest].name} (${formatMs(runs[fastest].ms)} ms), slowest was ${DEFS[slowest].name} (${formatMs(runs[slowest].ms)} ms). On tiny inputs all times are fractions of a millisecond, so the operation counts are the fairer comparison.`);

    items.push(greedyScanText());
    $('summary').innerHTML = items.map((t) => `<li>${t}</li>`).join('');
  }

  // Runs the real Greedy and DP functions for every amount 1..100 with the
  // current coins, and lists the amounts where Greedy is worse than optimal.
  function greedyScanText() {
    const worse = [], failed = [];
    for (let a = 1; a <= LIMITS.maxAmount; a++) {
      const opt = ALG.dynamicProgramming(a, state.coins).solution;
      if (!opt) continue;                                    // no solution at all: nothing to compare
      const g = ALG.greedy(a, state.coins).solution;
      if (!g) failed.push(a);
      else if (g.length > opt.length) worse.push(a);
    }
    const coinsLabel = state.coins.join(', ');
    if (!worse.length && !failed.length) {
      return `<strong>Greedy check for coins ${coinsLabel}:</strong> I ran Greedy and DP for every amount from 1 to ${LIMITS.maxAmount}, and Greedy was optimal every time. These coins are "canonical", so all four methods will always agree on the count. Only the work done differs. Pick an example such as "11 with 1, 5, 6, 9" to see Greedy lose.`;
    }
    const chips = (list, cls) => list.slice(0, 24).map((a) => `<button type="button" class="amt-chip ${cls}" data-amount="${a}" title="Load amount ${a}">${a}</button>`).join('')
      + (list.length > 24 ? ` <span class="muted">+${list.length - 24} more</span>` : '');
    let text = `<strong>Greedy check for coins ${coinsLabel}:</strong> I ran Greedy and DP for every amount from 1 to ${LIMITS.maxAmount}. `;
    if (worse.length) text += `Greedy uses <strong>extra coins</strong> for ${worse.length} amount${worse.length > 1 ? 's' : ''}: <span class="amt-list">${chips(worse, 'worse')}</span> `;
    if (failed.length) text += `${worse.length ? '<br>' : ''}Greedy finds <strong>no change at all</strong> (though a solution exists) for ${failed.length} amount${failed.length > 1 ? 's' : ''}: <span class="amt-list">${chips(failed, 'failed')}</span> `;
    text += `<br><span class="muted">Click an amount to load it and see the answers differ.</span>`;
    return text;
  }

  /* -------------------------------------------- 3c. table and charts */
  function renderComparison() {
    $('compare-body').innerHTML = KEYS.map((k) => {
      const d = DEFS[k], r = state.runs[k], v = verdict(k, r);
      const coinsCell = r.skipped ? '<span class="muted">not run</span>' : r.solution ? esc(coinsText(r.solution)) : '<span class="muted">none</span>';
      return `<tr class="${d.cls}">
        <th scope="row">${d.name}</th>
        <td>${coinsCell}</td>
        <td class="num">${answerText(r)}</td>
        <td><span class="tag ${v.cls}">${v.text}</span></td>
        <td class="num">${r.skipped ? '—' : fmt(r.metrics.states)}<span class="label-sm">${esc(r.metrics.statesLabel)}</span></td>
        <td class="num">${r.skipped ? '—' : fmt(r.metrics.ops)}<span class="label-sm">${esc(r.metrics.opsLabel)}</span></td>
        <td class="num">${r.skipped ? '—' : formatMs(r.ms)}<span class="label-sm">avg of ${r.runs} run${r.runs > 1 ? 's' : ''}</span></td>
        <td class="num">${esc(d.tc)}</td>
        <td class="num">${esc(d.sc)}</td>
      </tr>`;
    }).join('');
  }

  function barChart(title, note, values, { log = false, format = fmt } = {}) {
    const present = values.filter((v) => v.value !== null);
    const scale = (x) => (log ? Math.log10(x + 1) : x);
    const max = Math.max(...present.map((v) => scale(v.value)), 1e-9);
    const rows = values.map((v) => {
      const pct = v.value === null ? 0 : Math.max(1, (scale(v.value) / max) * 100);
      return `<div class="bar-row ${v.cls}"><span>${v.name}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div><span class="bar-val">${v.value === null ? v.empty : format(v.value)}</span></div></div>`;
    }).join('');
    return `<div class="chart"><h3>${title}</h3><p class="muted">${note}</p>${rows}</div>`;
  }

  function renderCharts() {
    const rows = (pick, empty) => KEYS.map((k) => {
      const r = state.runs[k];
      return { name: DEFS[k].name.replace('Dynamic Programming', 'DP'), cls: DEFS[k].cls, value: r.skipped ? null : pick(r), empty };
    });
    $('charts').innerHTML = [
      barChart('States explored', 'Log scale, so very different numbers fit on one chart.', rows((r) => r.metrics.states, 'not run'), { log: true }),
      barChart('Execution time (ms)', 'Log scale. Average of repeated runs in this browser.', rows((r) => r.ms, 'not run'), { log: true, format: (v) => formatMs(v) }),
      barChart('Coins used', 'Shorter is better. Empty means no answer found.', rows((r) => (r.solution ? r.solution.length : null), 'none')),
    ].join('');
  }

  /* --------------------------------------------- 4a. algorithm tab */
  function renderAlgo(k) {
    currentKey = k;
    document.querySelectorAll('[data-lesson]').forEach(el => { el.hidden = el.dataset.lesson !== k; });
    if ($('full-dp-table')) $('full-dp-table').hidden = !state || k !== 'dynamicProgramming';
    if ($('other-teaching-tables')) $('other-teaching-tables').hidden = !state || k === 'dynamicProgramming';
    document.querySelectorAll('[data-dry-key]').forEach(el => { el.hidden = el.dataset.dryKey !== k; });
    const d = DEFS[k];
    document.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t.dataset.algo === k;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) $('algo-panel').setAttribute('aria-labelledby', t.id);
    });
    $('player').className = `player ${d.cls}`;
    $('algo-title').textContent = d.title;
    $('algo-desc').textContent = d.desc;
    $('algo-steps').innerHTML = d.steps.map((s) => `<li>${esc(s)}</li>`).join('');
    $('s-tc').textContent = d.tc; $('s-tc-note').textContent = d.tcNote;
    $('s-sc').textContent = d.sc; $('s-sc-note').textContent = d.scNote;
    $('algo-callout').innerHTML = k === 'greedy' ? `
      <div class="callout"><p><strong>When is greedy optimal?</strong> Only for some coin systems, called <em>canonical</em>, such as 1, 2, 5, 10 or 1, 5, 10, 25. In those, a bigger coin can always replace smaller ones without using more coins, so taking the biggest coin first is never a mistake. For 1, 5, 6, 9 that fails: for 11, the 9 forces two 1s, while 6 + 5 needs only two coins.</p></div>` : '';

    if (!state) return;
    const r = state.runs[k], v = verdict(k, r);
    $('s-count').textContent = answerText(r);
    $('s-verdict').innerHTML = `<span class="tag ${v.cls}">${v.text}</span>`;
    $('s-time').textContent = r.skipped ? '—' : `${formatMs(r.ms)} ms`;
    $('s-runs').textContent = r.skipped ? '' : `average of ${r.runs} run${r.runs > 1 ? 's' : ''}`;
    $('s-states-label').textContent = `States: ${r.metrics.statesLabel}`;
    $('s-states').textContent = r.skipped ? '—' : fmt(r.metrics.states);
    $('s-ops-label').textContent = `Operations: ${r.metrics.opsLabel}`;
    $('s-ops').textContent = r.skipped ? '—' : fmt(r.metrics.ops);
    $('s-coins').innerHTML = r.skipped ? `<span class="muted">${esc(r.skipReason)}</span>`
      : r.solution ? coinChips(r.solution) : '<span class="muted">No exact change found by this approach.</span>';

    stopPlay();
    steps = BUILDERS[k](r, state);
    stepIndex = 0;
    renderPlayer();
  }

  /* --------------------------------------------- 4b. step builders */
  // Each step: { text (HTML), kind: 'good'|'bad'|'info'|'', depth, hand: coin list, remaining }
  const BUILDERS = {
    bruteForce(r, s) {
      if (r.skipped) return [{ text: esc(r.skipReason), kind: 'bad', hand: [], remaining: s.amount }];
      const order = r.stats.order;
      const out = [{ text: `Coins sorted largest first: ${order.join(', ')}. Each count ranges from 0 to ⌊${s.amount} ÷ coin⌋, giving <strong>${fmt(r.metrics.states)}</strong> combinations to check.`, kind: 'info', hand: [], remaining: s.amount }];
      let lastShown = 0;
      for (const t of r.trace) {
        if (t.index > lastShown + 1) out.push({ text: `… ${fmt(t.index - lastShown - 1)} more combinations checked: none of them adds up to exactly ${s.amount}.`, kind: '', hand: [], remaining: null });
        lastShown = t.index;
        const parts = t.counts.map((n, i) => `${n}×${order[i]}`).join(' + ');
        let tail = `= ${t.total}. `;
        if (!t.exact) tail += t.total > s.amount ? 'Too much.' : 'Not enough.';
        else if (t.isNewBest) tail += `<strong>Exact, ${t.coinsUsed} coins: new best!</strong>`;
        else tail += `Exact, but ${t.coinsUsed} coins is not better.`;
        out.push({ text: `Combination #${fmt(t.index)}: ${parts} ${tail}`, kind: t.isNewBest ? 'good' : t.exact ? 'info' : '', hand: countsToList(t.counts, order), remaining: s.amount - t.total });
      }
      if (r.stats.combinations > lastShown) out.push({ text: `… the remaining ${fmt(r.stats.combinations - lastShown)} combinations are checked the same way.`, kind: '', hand: [], remaining: null });
      out.push(r.solution
        ? { text: `Done. All ${fmt(r.stats.combinations)} combinations checked, ${fmt(r.stats.exactMatches)} were exact. The best uses <strong>${r.solution.length} coins: ${coinsText(r.solution)}</strong>.`, kind: 'good', hand: r.solution, remaining: 0 }
        : { text: `Done. All ${fmt(r.stats.combinations)} combinations checked and none adds up to ${s.amount}: <strong>no solution</strong>.`, kind: 'bad', hand: [], remaining: s.amount });
      return out;
    },

    greedy(r, s) {
      const out = [{ text: `Sort the coins largest first: ${r.stats.order.join(', ')}. Remaining amount: ${s.amount}.`, kind: 'info', hand: [], remaining: s.amount }];
      for (const t of r.trace) {
        out.push(t.taken
          ? { text: `Coin ${t.coin}: it fits, take it ${t.taken} time${t.taken > 1 ? 's' : ''}. Remaining: ${t.remainingAfter}.`, kind: 'good', hand: t.soFar, remaining: t.remainingAfter }
          : { text: `Coin ${t.coin}: bigger than the remaining ${t.remainingAfter}, skip it.`, kind: '', hand: t.soFar, remaining: t.remainingAfter });
      }
      out.push(r.solution
        ? { text: `Remainder is 0. Greedy's answer: <strong>${r.solution.length} coins (${coinsText(r.solution)})</strong>${state.optimal !== null && r.solution.length > state.optimal ? `, but the optimum is ${state.optimal}.` : '.'}`, kind: state.optimal !== null && r.solution.length > state.optimal ? 'bad' : 'good', hand: r.solution, remaining: 0 }
        : { text: `Out of coins with ${r.greedyLeftover} still left. <strong>Greedy finds no exact change</strong>${state.optimal !== null ? `, although ${state.optimal} coins would work.` : ' (and indeed none exists).'}`, kind: 'bad', hand: r.partial, remaining: r.greedyLeftover });
      return out;
    },

    dynamicProgramming(r, s) {
      const { best, lastCoin, walkBack } = r.trace;
      const show = (x) => (Number.isFinite(x) ? x : '∞');
      const out = [{ text: 'Start: best[0] = 0 (zero coins make 0). Every other amount is ∞ for now.', kind: 'info', hand: [], remaining: null, cell: 0 }];
      for (let a = 1; a <= s.amount; a++) {
        const tried = s.coins.filter((c) => c <= a).map((c) => `best[${a - c}]+1 = ${show(best[a - c] + 1)} (coin ${c})`);
        const text = tried.length
          ? `Amount ${a}: try ${tried.join(', ')}. ${Number.isFinite(best[a]) ? `Smallest is <strong>${best[a]}</strong> using coin ${lastCoin[a]}.` : 'All are ∞, so amount ' + a + ' is impossible.'}`
          : `Amount ${a}: no coin is ≤ ${a}, so best[${a}] = ∞.`;
        out.push({ text, kind: Number.isFinite(best[a]) ? '' : 'bad', hand: [], remaining: null, cell: a });
      }
      if (!Number.isFinite(best[s.amount])) {
        out.push({ text: `best[${s.amount}] = ∞, so <strong>no solution exists</strong>.`, kind: 'bad', hand: [], remaining: s.amount, cell: s.amount });
        return out;
      }
      out.push({ text: `best[${s.amount}] = <strong>${best[s.amount]}</strong>. Now walk back to find which coins.`, kind: 'info', hand: [], remaining: s.amount, cell: s.amount, path: [] });
      const used = [];
      const path = [];
      for (const w of walkBack) {
        used.push(w.coin); path.push(w.at);
        out.push({ text: `At amount ${w.at}, the remembered coin is ${w.coin}. Take it and go to ${w.at - w.coin}.`, kind: 'good', hand: used.slice(), remaining: w.at - w.coin, cell: w.at - w.coin, path: path.slice() });
      }
      out.push({ text: `Reached 0. Answer: <strong>${r.solution.length} coins (${coinsText(r.solution)})</strong>.`, kind: 'good', hand: r.solution, remaining: 0, cell: 0, path: path.slice() });
      return out;
    },

    backtracking(r, s) {
      const order = r.stats.order;
      const out = [{ text: `Coins sorted largest first: ${order.join(', ')}. Decide the count of each coin in turn, largest count first.`, kind: 'info', hand: [], remaining: s.amount, depth: 0 }];
      for (const t of r.trace) {
        const hand = countsToList(t.counts.map((n, i) => (i <= t.depth ? n : 0)), order);
        let text = '', kind = '';
        switch (t.type) {
          case 'try': text = `Try ${t.n} × ${t.coin} → ${t.coinsSoFar} coins so far, ${t.remaining} left.`; break;
          case 'best': text = `<strong>Exact change with ${t.coinsSoFar} coins: new best answer.</strong>`; kind = 'good'; break;
          case 'pruneBound': text = `Prune (bound rule): ${t.remaining} left needs at least ${t.lowerBound} coins in total, not better than the best ${t.best}.`; kind = 'bad'; break;
          case 'pruneGcd': text = `Prune (divisibility): ${t.remaining} is not a multiple of ${t.g}, so the remaining coins can never make it.`; kind = 'bad'; break;
          case 'dead': text = `Dead end: ${t.remaining} left and no coins left to try. Backtrack.`; kind = 'bad'; break;
          default: text = t.type;
        }
        out.push({ text, kind, hand: t.type === 'best' ? countsToList(t.counts, order) : hand, remaining: t.remaining ?? 0, depth: t.depth });
      }
      if (r.traceTruncated) out.push({ text: `… the search continued; only the first ${r.trace.length} steps are recorded. ${fmt(r.stats.nodesVisited)} nodes were visited in total.`, kind: '', hand: [], remaining: null, depth: 0 });
      out.push(r.solution
        ? { text: `Search finished: ${fmt(r.stats.nodesVisited)} nodes visited, ${fmt(r.stats.prunedByBound)} cut by the bound rule, ${fmt(r.stats.prunedByDivisibility)} by divisibility. Answer: <strong>${r.solution.length} coins (${coinsText(r.solution)})</strong>.`, kind: 'good', hand: r.solution, remaining: 0, depth: 0 }
        : { text: `Search finished: ${fmt(r.stats.nodesVisited)} nodes visited and no branch reached exactly ${s.amount}: <strong>no solution</strong>.`, kind: 'bad', hand: [], remaining: s.amount, depth: 0 });
      return out;
    },
  };

  /* --------------------------------------------- 4c. step player */
  let steps = [];
  let stepIndex = 0;
  let timer = null;

  function renderPlayer() {
    const n = steps.length;
    $('p-count').textContent = `Step ${n ? stepIndex + 1 : 0} / ${n}`;
    $('p-progress').style.width = n ? `${((stepIndex + 1) / n) * 100}%` : '0';
    ['p-first', 'p-prev'].forEach((id) => { $(id).disabled = !n || stepIndex === 0; });
    ['p-next', 'p-last'].forEach((id) => { $(id).disabled = !n || stepIndex >= n - 1; });
    $('p-play').disabled = n < 2;
    if (!n) { $('p-text').innerHTML = ''; $('p-hand').innerHTML = ''; $('p-list').innerHTML = ''; $('p-extra').innerHTML = ''; return; }

    const st = steps[stepIndex];
    $('p-text').className = `narration ${st.kind || ''}`;
    $('p-text').innerHTML = st.text;
    $('p-hand').innerHTML = `<span>Coins in hand:</span> ${st.hand && st.hand.length ? coinChips(st.hand) : '<span>none</span>'}`
      + (st.remaining !== null && st.remaining !== undefined ? `<span>Remaining: <b class="mono">${st.remaining}</b></span>` : '');

    // DP: show the table filling up.
    if (currentKey === 'dynamicProgramming' && state) {
      const { best, lastCoin } = state.runs.dynamicProgramming.trace;
      const filledUpTo = st.cell !== undefined && !st.path ? st.cell : state.amount;
      const pathSet = new Set(st.path || []);
      let cells = '';
      for (let a = 0; a <= state.amount; a++) {
        const cls = ['dp-cell'];
        if (a > filledUpTo) cls.push('pending');
        if (a === st.cell) cls.push('current');
        if (pathSet.has(a)) cls.push('path');
        cells += `<div class="${cls.join(' ')}" title="amount ${a}${lastCoin[a] ? `, last coin ${lastCoin[a]}` : ''}">${a}<b>${a > filledUpTo ? '·' : Number.isFinite(best[a]) ? best[a] : '∞'}</b></div>`;
      }
      $('p-extra').innerHTML = `<p class="muted" style="margin:12px 0 0">Table best[amount]: top number = amount, bottom = fewest coins.</p><div class="dp-strip">${cells}</div>`;
    } else {
      $('p-extra').innerHTML = '';
    }

    // Full clickable list (built once per algorithm).
    const list = $('p-list');
    if (list.dataset.for !== currentKey + n + (state ? state.amount + state.coins.join() : '')) {
      list.innerHTML = steps.map((s2, i) => `<li data-i="${i}" class="${s2.kind || ''}" style="--depth:${Math.min(s2.depth || 0, 8)}">${i + 1}. ${s2.text}</li>`).join('');
      list.dataset.for = currentKey + n + (state ? state.amount + state.coins.join() : '');
    }
    list.querySelectorAll('li.current').forEach((li) => li.classList.remove('current'));
    const cur = list.querySelector(`li[data-i="${stepIndex}"]`);
    if (cur) {
      cur.classList.add('current');
      const top = cur.offsetTop - list.offsetTop;
      if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - cur.offsetHeight) list.scrollTop = top - list.clientHeight / 2;
    }
    $('p-note').textContent = 'These steps were recorded while the algorithm ran on your input. Very long runs record only the first part plus the important moments.';
  }

  function go(i) { stepIndex = Math.max(0, Math.min(steps.length - 1, i)); renderPlayer(); }
  function stopPlay() { if (timer) clearInterval(timer); timer = null; $('p-play').textContent = '▶ Play'; }
  function togglePlay() {
    if (timer) { stopPlay(); return; }
    if (stepIndex >= steps.length - 1) go(0);
    $('p-play').textContent = '⏸ Pause';
    timer = setInterval(() => {
      if (stepIndex >= steps.length - 1) { stopPlay(); return; }
      go(stepIndex + 1);
    }, Number($('p-speed').value));
  }

  $('p-first').addEventListener('click', () => { stopPlay(); go(0); });
  $('p-prev').addEventListener('click', () => { stopPlay(); go(stepIndex - 1); });
  $('p-next').addEventListener('click', () => { stopPlay(); go(stepIndex + 1); });
  $('p-last').addEventListener('click', () => { stopPlay(); go(steps.length - 1); });
  $('p-play').addEventListener('click', togglePlay);
  $('p-speed').addEventListener('change', () => { if (timer) { stopPlay(); togglePlay(); } });
  $('p-list').addEventListener('click', (e) => {
    const li = e.target.closest('li[data-i]');
    if (li) { stopPlay(); go(Number(li.dataset.i)); }
  });

  /* ---------------------------------------------------- tabs, cards */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  tabs.forEach((t) => t.addEventListener('click', () => renderAlgo(t.dataset.algo)));
  document.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    let next = null;
    if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (next) { e.preventDefault(); renderAlgo(next.dataset.algo); next.focus(); }
  });
  $('cards').addEventListener('click', (e) => {
    const card = e.target.closest('[data-open]');
    if (!card) return;
    renderAlgo(card.dataset.open);
    $('explore').scrollIntoView({ behavior: 'smooth' });
  });

  /* ----------------------------------------------------- form wiring */
  $('preset').innerHTML = PRESETS.map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join('');
  const showPresetNote = () => { const p = PRESETS.find((x) => x.id === $('preset').value); $('preset-note').textContent = p ? p.note : ''; };
  $('preset').addEventListener('change', showPresetNote);

  // Clicking an amount from the Greedy check loads it with the same coins.
  $('summary').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-amount]');
    if (!chip) return;
    $('amount').value = chip.dataset.amount;
    calculate();
    $('results').scrollIntoView({ behavior: 'smooth' });
  });

  function loadPreset(id) {
    const p = PRESETS.find((x) => x.id === id);
    $('amount').value = p.amount;
    $('denoms').value = p.coins.join(', ');
    calculate();
  }
  $('load-preset').addEventListener('click', () => loadPreset($('preset').value));

  $('form').addEventListener('submit', (e) => { e.preventDefault(); calculate(); });

  $('random').addEventListener('click', () => {
    const k = 2 + Math.floor(Math.random() * 3);              // 2 to 4 coins
    const set = new Set();
    if (Math.random() < 0.5) set.add(1);
    while (set.size < k) set.add(2 + Math.floor(Math.random() * 19));
    $('amount').value = 10 + Math.floor(Math.random() * 41);  // 10 to 50
    $('denoms').value = [...set].sort((a, b) => a - b).join(', ');
    calculate();
  });

  $('clear').addEventListener('click', () => {
    $('amount').value = '';
    $('denoms').value = '';
    showErrors([]);
    showInvalidState();
    $('cards').innerHTML = '<p class="muted">Enter an amount and coins, then press Calculate results.</p>';
    $('compare-body').innerHTML = '<tr><td colspan="9" class="muted">No results yet.</td></tr>';
    $('stale').classList.add('hidden');
    $('amount').focus();
  });

  // Editing the input re-runs the real algorithms (after a short pause), or shows a reminder.
  let debounce = null;
  $('form').addEventListener('input', (e) => {
    if (e.target.id === 'auto' || e.target.id === 'preset') return;
    if ($('auto').checked) {
      clearTimeout(debounce);
      debounce = setTimeout(calculate, 400);
    } else if (state) {
      $('stale').classList.remove('hidden');
    }
  });

  /* ------------------------------------------------------------ start */
  showPresetNote();
  calculate();
})();
