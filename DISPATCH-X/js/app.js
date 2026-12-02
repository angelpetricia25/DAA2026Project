import { algorithms, algorithmInfo, validateMatrix } from './algorithms.js';
import { deriveVisualState } from './visualizer.js';

const $ = id => document.getElementById(id);

const samples = {
    demo: [
        [4, 2, 8],
        [2, 5, 7],
        [3, 1, 6]
    ],
    counter: [
        [1, 2],
        [2, 100]
    ],
    ties: [
        [5, 5, 5],
        [5, 5, 5],
        [5, 5, 5]
    ],
    medium: [
        [9, 2, 7, 8, 6],
        [6, 4, 3, 7, 5],
        [5, 8, 1, 8, 4],
        [7, 6, 9, 4, 2],
        [8, 5, 2, 9, 3]
    ]
};

let matrix = samples.demo.map(r => [...r]);
let results = [];
let selected = 0;
let walkthroughIndex = 0;
let dispatchFrame = 0;
let dispatchVehicles = [];
let dispatchStartedAt = 0;
let dispatchMatrixDirty = false;

const incidentNames = [
    'Road Accident', 'Cardiac Emergency', 'Building Fire', 'Industrial Accident',
    'Water Rescue', 'Medical Emergency', 'Traffic Collision', 'Chemical Spill',
    'Flood Rescue', 'Highway Emergency', 'Power-Line Incident', 'Other Emergency'
];

const palette = ['#15cbb9', '#5d8fff', '#f4b44d', '#b890ff'];

// Render a route-based emergency dispatch simulation for the currently selected algorithm.
// Ambulances start at the station and animate toward the incidents assigned by that algorithm.
function stopDispatchMotion() {
    if (dispatchFrame) cancelAnimationFrame(dispatchFrame);
    dispatchFrame = 0;
    dispatchVehicles = [];
}

function renderDispatchScene() {
    const stage = $('dispatchStage');
    const ambulancesHost = $('dispatchAmbulances');
    const incidentsHost = $('dispatchIncidents');
    const routeHost = $('dispatchRouteLines');
    const tag = $('dispatchAlgoTag');
    const summary = $('dispatchSummary');
    if (!stage || !ambulancesHost || !incidentsHost || !routeHost) return;

    stopDispatchMotion();
    const n = matrix.length;
    const r = dispatchMatrixDirty ? null : results[selected];
    const assignment = r?.assignment || [];
    const colors = ['#39e2ce', '#78a8ff', '#ffc45c', '#d3a2ff', '#ff8f9d', '#8ce28b'];
    const yAt = i => n === 1 ? 50 : 20 + i * (60 / (n - 1));
    const xStart = 12, xEnd = 80, yStart = 23;

    ambulancesHost.innerHTML = '';
    incidentsHost.innerHTML = '';
    routeHost.innerHTML = '';

    for (let j = 0; j < n; j++) {
        const name = incidentNames[j] || `Emergency ${j + 1}`;
        incidentsHost.insertAdjacentHTML('beforeend', `
            <div class="dispatch-incident" style="left:${xEnd}%;top:${yAt(j)}%" title="${name}">
                <span>🚨</span><strong>E${j+1}</strong>
                <small class="incident-name">${name}</small>
            </div>`);
    }

    let total = 0;
    for (let i = 0; i < n; i++) {
        const j = assignment[i];
        if (j === undefined || j < 0) continue;
        total += matrix[i][j];
        const y2 = yAt(j);
        const color = colors[i % colors.length];
        const sx = 120, ex = 800, sy = yStart * 5.2, ey = y2 * 5.2;
        const curve = `M ${sx} ${sy} C 340 ${sy}, 560 ${ey}, ${ex} ${ey}`;
        routeHost.insertAdjacentHTML('beforeend', `<path class="dispatch-route" d="${curve}" style="--route-color:${color}" />`);

        const car = document.createElement('div');
        car.className = 'dispatch-ambulance';
        car.style.setProperty('--route-color', color);
        car.style.left = `${xStart + (i % 3) * 1.4}%`;
        car.style.top = `${yStart + (i % 3) * 2.3}%`;
        car.innerHTML = `<span class="car-emoji">🚑</span><strong>A${i+1}</strong><small>→ E${j+1} · ${fmt(matrix[i][j])} min</small>`;
        ambulancesHost.appendChild(car);

        dispatchVehicles.push({
            el: car,
            sx: xStart + (i % 3) * 1.4,
            sy: yStart + (i % 3) * 2.3,
            ex: xEnd - 4,
            ey: y2,
            duration: 5200 + Math.min(2200, Number(matrix[i][j]) * 180),
            phase: i * 0.19
        });
    }

    if (tag) tag.textContent = dispatchMatrixDirty
        ? 'Matrix changed · run again'
        : r ? `${r.name} · ${fmt(r.cost)} total cost` : 'Waiting for simulation';
    if (summary) summary.textContent = dispatchMatrixDirty
        ? 'Dispatch paused because the cost matrix changed. Run all algorithms to create new routes.'
        : r
            ? `${n} ambulance(s) dispatched · routes keep moving until the matrix changes · total assignment cost ${fmt(total)}`
            : 'Change the matrix, then run the algorithms to dispatch ambulances.';

    if (r && dispatchVehicles.length && !dispatchMatrixDirty) {
        dispatchStartedAt = performance.now();
        const animate = now => {
            if (!dispatchVehicles.length || dispatchMatrixDirty) {
                dispatchFrame = 0;
                return;
            }
            const elapsed = (now - dispatchStartedAt) / 1000;
            for (const v of dispatchVehicles) {
                const cycle = (elapsed / (v.duration / 1000) + v.phase) % 2;
                const outbound = cycle < 1;
                const t = outbound ? cycle : cycle - 1;
                const u = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                const ax = v.sx / 100, ay = v.sy / 100;
                const bx = v.ex / 100, by = v.ey / 100;
                const c1 = outbound ? [ax + (bx-ax)*0.34, ay] : [ax + (bx-ax)*0.72, by];
                const c2 = outbound ? [ax + (bx-ax)*0.72, by] : [ax + (bx-ax)*0.34, ay];
                const from = outbound ? [ax, ay] : [bx, by];
                const to = outbound ? [bx, by] : [ax, ay];
                const px = Math.pow(1-u,3)*from[0] + 3*Math.pow(1-u,2)*u*c1[0] + 3*(1-u)*u*u*c2[0] + Math.pow(u,3)*to[0];
                const py = Math.pow(1-u,3)*from[1] + 3*Math.pow(1-u,2)*u*c1[1] + 3*(1-u)*u*u*c2[1] + Math.pow(u,3)*to[1];
                v.el.style.left = `${px * 100}%`;
                v.el.style.top = `${py * 100}%`;
                v.el.style.transform = 'translate(-50%,-50%)';
            }
            dispatchFrame = requestAnimationFrame(animate);
        };
        dispatchFrame = requestAnimationFrame(animate);
    }
}

// Build a readable state table for the Bitmask DP result.
function renderDPTable(dpTable) {
    const wrap = $('dpTableWrap');
    const hint = $('dpTableHint');
    const panel = $('dpPanel');
    if (!wrap || !hint || !panel) return;

    // The state table belongs only to the Dynamic Programming tab.
    panel.hidden = selected !== 2;
    if (selected !== 2) return;

    if (!dpTable) {
        hint.textContent = 'Run the algorithms to inspect the Dynamic Programming state table.';
        wrap.innerHTML = '<p class="muted">DP state rows appear here after running the algorithms.</p>';
        return;
    }
    hint.textContent = `${dpTable.length} bitmask states. A 1-bit means that incident is already assigned; the level is the next ambulance index.`;
    wrap.innerHTML = `
        <table class="results-table dp-table">
            <thead><tr><th>MASK (BINARY)</th><th>MASK (DECIMAL)</th><th>ASSIGNED INCIDENTS</th><th>BIT VALUES (E1, E2, ...)</th><th>1-BITS / NEXT AMBULANCE</th><th>MIN COST dp[mask]</th><th>PREVIOUS STATE</th><th>TRANSITION CALCULATION</th></tr></thead>
            <tbody>${dpTable.map(row => `
                <tr>
                    <td><code>${row.mask}</code></td>
                    <td>${parseInt(row.mask, 2)}</td>
                    <td>${row.assigned}</td>
                    <td>${row.mask.split('').reverse().map((bit, j) => `E${j+1}=${bit}`).join(' · ')}</td>
                    <td>${row.level} assigned · ${row.level === matrix.length ? 'Complete' : `next A${row.level + 1}`}</td>
                    <td>${row.cost === null ? '∞' : fmt(row.cost)}</td>
                    <td>${row.previous === '—' ? 'Initial state' : `Previous mask ${row.previous}`}</td>
                    <td>${row.transition}</td>
                </tr>`).join('')}
            </tbody>
        </table>`;
}



// DISPLAY NOTIFICATIONS
function notify(msg, type = 'info') {
    const el = $('toast');

    el.textContent = msg;
    el.className = 'toast show ' + type;

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        el.className = 'toast';
    }, 4500);
}


// DISPLAY INPUT MATRIX
function renderInputs() {
    const n = matrix.length;

    $('size').value = n;

    const wrap = $('matrix');

    wrap.innerHTML = '';
    wrap.style.setProperty('--n', n);

    const table = document.createElement('table');
    table.className = 'matrix-table';

    const head = document.createElement('tr');

    head.innerHTML =
        '<th></th>' +
        Array.from({ length: n },
            (_, j) => `<th>E${j + 1}</th>`
        ).join('');

    table.append(head);

    matrix.forEach((r, i) => {
        const tr = document.createElement('tr');

        const th = document.createElement('th');

        th.textContent = `A${i + 1}`;

        tr.append(th);

        r.forEach((v, j) => {
            const td = document.createElement('td');

            const input = document.createElement('input');

            input.type = 'number';
            input.min = '0';
            input.step = 'any';
            input.value = v;

            input.setAttribute(
                'aria-label',
                `Travel time ambulance ${i + 1} to incident ${j + 1}`
            );

            input.dataset.i = i;
            input.dataset.j = j;

            td.append(input);
            tr.append(td);
        });

        table.append(tr);
    });

    wrap.append(table);

    $('countAmb').textContent = n;
    $('countInc').textContent = n;
    renderDispatchScene();
}


// CHANGE MATRIX SIZE
function updateSize() {
    const n = Number($('size').value);

    if (!Number.isInteger(n) || n < 1 || n > 10) {
        notify('Choose a size from 1 to 10.', 'error');
        return;
    }

    // FIXED MATRIX SIZE GENERATION
    matrix = Array.from({ length: n },
        (_, i) =>
        Array.from({ length: n },
            (_, j) =>
            matrix[i]?.[j] ?? (Math.floor(Math.random() * 18) + 2)
        )
    );

    results = [];
    dispatchMatrixDirty = true;

    renderInputs();
    renderAlgorithm();

    $('resultRows').innerHTML = '';
    $('bars').innerHTML = '';

    $('bestCost').textContent = '—';
    $('bestAlgorithm').textContent = 'Awaiting analysis';
    $('optimalStatus').textContent = '—';
    $('fastest').textContent = '—';
    $('runStamp').textContent = 'Not yet run';

    notify('Matrix size updated. Click Run All Algorithms.');
}


// READ USER INPUT
function readInputs() {
    const n = Number($('size').value);

    const inputs = [
        ...$('matrix').querySelectorAll('input')
    ];

    if (inputs.length !== n * n) {
        throw Error(
            'Matrix dimensions do not match. Generate the matrix again.'
        );
    }

    const out = Array.from({ length: n },
        () => Array(n)
    );

    for (const input of inputs) {
        const { i, j } = input.dataset;

        if (input.value.trim() === '') {
            throw Error(
                `Missing response time at A${+i + 1} → E${+j + 1}.`
            );
        }

        out[+i][+j] = Number(input.value);
    }

    validateMatrix(out);

    matrix = out;

    return out;
}


// LOAD SAMPLE MATRIX
function loadSample(name) {
    if (!samples[name]) {
        notify('Sample not found.', 'error');
        return;
    }

    matrix = samples[name].map(r => [...r]);

    results = [];
    dispatchMatrixDirty = true;

    renderInputs();

    renderAlgorithm();

    $('resultRows').innerHTML = '';
    $('bars').innerHTML = '';

    $('bestCost').textContent = '—';
    $('bestAlgorithm').textContent = 'Awaiting analysis';
    $('optimalStatus').textContent = '—';
    $('fastest').textContent = '—';
    $('runStamp').textContent = 'Not yet run';

    notify('Sample loaded. Select Run All Algorithms.');
}


// GENERATE RANDOM MATRIX
function randomize() {
    const n = Number($('size').value);

    matrix = Array.from({ length: n },
        () =>
        Array.from({ length: n },
            () => Math.floor(Math.random() * 30) + 1
        )
    );

    results = [];
    dispatchMatrixDirty = true;

    renderInputs();

    renderAlgorithm();

    $('resultRows').innerHTML = '';
    $('bars').innerHTML = '';

    $('bestCost').textContent = '—';
    $('bestAlgorithm').textContent = 'Awaiting analysis';
    $('optimalStatus').textContent = '—';
    $('fastest').textContent = '—';
    $('runStamp').textContent = 'Not yet run';

    notify('Random matrix generated.');
}


// NAVIGATION
function nav(page) {
    document.querySelectorAll('[data-page]').forEach(x => {
        x.classList.toggle(
            'active',
            x.dataset.page === page
        );
    });

    document.querySelectorAll('.page').forEach(x => {
        x.hidden = x.id !== `page-${page}`;
    });

    $('pageTitle').textContent = ({
        overview: 'Command Overview',
        lab: 'Algorithm Explorer',
        comparison: 'Performance Lab',
        docs: 'DAA Documentation'
    })[page];
}


// DRAW PERFORMANCE BARS
function drawBars() {
    const host = $('bars');

    host.innerHTML = '';

    if (!results.length) return;

    const max = Math.max(
        ...results.map(r => r.cost),
        1
    );

    results.forEach((r, i) => {
        const d = document.createElement('div');

        d.className = 'bar-row';

        d.innerHTML = `
            <div class="bar-label">${r.name}</div>

            <div class="bar-track">
                <div
                    class="bar-fill"
                    style="
                        width:${Math.max(2, r.cost / max * 100)}%;
                        background:${palette[i]}
                    ">
                </div>
            </div>

            <strong>${fmt(r.cost)} min</strong>
        `;

        host.append(d);
    });
}


// FORMAT NUMBERS
function fmt(n) {
    return Number(n.toFixed(3)).toLocaleString();
}


// PERFORMANCE LAB: show all four latest outputs on the same input matrix.
function renderPerformanceComparison() {
    const body = $('performanceCompareRows');
    const status = $('performanceRunStatus');
    const summary = $('performanceCompareSummary');
    if (!body || !status || !summary) return;

    if (dispatchMatrixDirty) {
        status.textContent = 'Input changed · run again';
        summary.textContent = 'The matrix has changed since the last run. Run all four algorithms from Overview to compare results for the new input.';
        body.innerHTML = '<tr><td colspan="6">Previous comparison is stale. Run all four algorithms again.</td></tr>';
        return;
    }
    if (!results.length) {
        status.textContent = 'Run algorithms to compare';
        body.innerHTML = '<tr><td colspan="6">No results yet. Run all four algorithms from Overview.</td></tr>';
        return;
    }

    const optimum = Math.min(...results.filter((_, i) => i !== 1).map(r => r.cost));
    status.textContent = 'Latest run · same matrix';
    summary.textContent = `All four approaches solved the current ${matrix.length} × ${matrix.length} matrix. Exact optimum: ${fmt(optimum)} minutes.`;
    body.innerHTML = results.map((r, i) => {
        const gap = Math.max(0, r.cost - optimum);
        const assignment = r.assignment.map((j, row) => `A${row + 1}→E${j + 1}`).join(' · ');
        return `<tr>
            <td><span class="dot" style="background:${palette[i]}"></span>${r.name}</td>
            <td class="performance-assignment">${assignment}</td>
            <td><strong>${fmt(r.cost)} min</strong></td>
            <td>${gap < 1e-8 ? '0 min' : `+${fmt(gap)} min`}</td>
            <td>${r.ms.toFixed(3)} ms</td>
            <td>${algorithmInfo[i].time}</td>
        </tr>`;
    }).join('');
}

// DISPLAY RESULTS
function renderResults() {
    if (!results.length) return;

    const optimum = results[2].cost;

    const fastest = Math.min(
        ...results.map(r => r.ms)
    );

    $('bestCost').textContent =
        fmt(optimum) + ' min';

    $('bestAlgorithm').textContent =
        'Exact algorithms agree';

    $('fastest').textContent =
        results.find(r => r.ms === fastest).name;

    $('optimalStatus').textContent =
        results[1].cost === optimum ?
        'Greedy matched optimum' :
        'Greedy is suboptimal';

    $('optimalStatus').className =
        results[1].cost === optimum ?
        'green' :
        'amber';

    $('resultRows').innerHTML = results.map((r, i) => `
        <tr>
            <td>
                <span
                    class="dot"
                    style="background:${palette[i]}">
                </span>
                ${r.name}
            </td>

            <td>${fmt(r.cost)} min</td>

            <td>${r.ms.toFixed(3)} ms</td>

            <td>${r.stats.nodes.toLocaleString()}</td>

            <td>${r.stats.pruned.toLocaleString()}</td>

            <td>
                <span class="pill ${r.cost === optimum ? 'ok' : 'warn'}">
                    ${r.cost === optimum ? 'Optimal cost' : 'Heuristic gap'}
                </span>
            </td>
        </tr>
    `).join('');

    drawBars();
    renderPerformanceComparison();
    renderDispatchScene();

    renderAlgorithm();

    $('runStamp').textContent =
        'Last run: ' + new Date().toLocaleTimeString();
}


function renderAlgorithmVisual(steps) {
    const title = $('visualAlgoTitle');
    const tag = $('visualStepTag');
    const strip = $('visualProcessStrip');
    const matrixHost = $('visualMatrix');
    const note = $('visualMatrixNote');
    const decision = $('visualDecision');
    const stageLabel = $('visualStageLabel');
    const flow = $('visualAssignmentFlow');
    const nextText = $('visualNextText');
    if (!title || !tag || !strip || !matrixHost || !decision || !flow) return;

    const names = [
        ['Build a partial assignment', 'Score a complete permutation', 'Compare with best cost', 'Backtrack and try again'],
        ['Inspect available costs', 'Choose the cheapest', 'Mark incident used', 'Move to next ambulance'],
        ['Read assigned-set mask', 'Try an unassigned incident', 'Update min-cost state', 'Reuse stored states'],
        ['Divide ambulance rows', 'Try an incident subset', 'Solve groups recursively', 'Combine and keep minimum']
    ];
        title.textContent = `${algorithmInfo[selected].title} · Visual Working`;
    const total = steps?.length || 0;
    if (!total) {
        tag.textContent = 'Waiting for run';
        strip.innerHTML = names[selected].map((x,i)=>`<div class="visual-process-stage"><span>Phase ${i+1}</span>${x}</div>`).join('');
        matrixHost.innerHTML = '<p class="muted">Run the algorithms to highlight the current decision in the matrix.</p>';
        note.textContent = 'No current decision yet';
        decision.textContent = 'Run all algorithms from Overview, then choose an algorithm and use Next to watch its decisions.';
        stageLabel.textContent = 'Step-by-step';
        flow.innerHTML = '<span class="visual-flow-chip pending">No assignment state yet</span>';
        nextText.textContent = 'The visual matrix and assignment state will follow the selected algorithm trace.';
        return;
    }

    const state = deriveVisualState(selected, steps, walkthroughIndex);
    tag.textContent = `Step ${walkthroughIndex+1} / ${total}`;
    const activePhase = selected === 0
        ? (state.stage.includes('Score') ? 2 : state.stage.includes('Backtrack') ? 3 : state.stage.includes('Try') ? 1 : 0)
        : selected === 1 ? (state.stage.includes('Inspect') ? 0 : state.stage.includes('Choose') ? 1 : state.stage.includes('Commit') ? 2 : 3)
        : selected === 2 ? (state.stage.includes('Read') ? 0 : state.stage.includes('Try') ? 1 : state.stage.includes('Update') ? 2 : 3)
        : (state.stage.includes('Divide') ? 0 : state.stage.includes('Partition') ? 1 : state.stage.includes('Base') || state.stage.includes('Solve') ? 2 : 3);
    strip.innerHTML = names[selected].map((x,i)=>`<div class="visual-process-stage ${i===activePhase?'active':''}"><span>Phase ${i+1}</span>${x}</div>`).join('');
    stageLabel.textContent = state.stage;
    decision.textContent = state.currentText || 'Follow the current algorithm step.';
    nextText.textContent = state.nextText;

    const n = matrix.length;
    const head = `<thead><tr><th>Ambulance</th>${Array.from({length:n},(_,j)=>`<th>E${j+1}${state.leftCols.has(j)?' · L':state.rightCols.has(j)?' · R':''}</th>`).join('')}</tr></thead>`;
    const body = Array.from({length:n},(_,i)=>{
        const group = state.leftRows.has(i) ? ' · L' : state.rightRows.has(i) ? ' · R' : '';
        return `<tr><th>A${i+1}${group}</th>${Array.from({length:n},(_,j)=>{
        const current = state.row===i && state.col===j;
        const assigned = state.assignments[i]===j || state.candidatePairs[i]===j || state.maskAssigned.includes(j);
        const rowActive = state.activeRows.has(i) || state.row===i;
        const colActive = state.activeCols.has(j);
        const cls = [current?'current':'',assigned&&!current?'assigned':'',rowActive&&!current&&!assigned?'row-active':'',colActive&&!current&&!assigned?'row-active':''].filter(Boolean).join(' ');
        const cellNote = current ? `<span class="cell-note">${selected===2?'TRY STATE':'CURRENT'}</span>` : assigned ? '<span class="cell-note">IN STATE</span>' : '';
        return `<td class="${cls}">${fmt(matrix[i][j])}${cellNote}</td>`;
    }).join('')}</tr>`;
    }).join('');
    matrixHost.innerHTML = `<table class="visual-cost-table">${head}<tbody>${body}</tbody></table>`;
    note.textContent = state.row!==null && state.col!==null ? `Current cell: A${state.row+1} → E${state.col+1} · cost ${fmt(matrix[state.row][state.col])}` : state.mask ? `Current DP mask: ${state.mask}` : state.partition ? `Left: ${state.partition.left} · Right: ${state.partition.right}` : 'Current group / candidate highlighted';

    if (selected === 2) {
        const chips = state.maskAssigned.map(j=>`<span class="visual-flow-chip complete">E${j+1} · already assigned</span>`);
        if (state.col!==null) chips.push(`<span class="visual-flow-chip">A${state.row+1} → E${state.col+1} · candidate</span>`);
        chips.push(`<span class="visual-flow-chip pending">Mask ${state.mask || '—'} · next A${state.nextAmbulance || '—'}</span>`);
        flow.innerHTML = chips.join('') || '<span class="visual-flow-chip pending">Initial state · mask 0</span>';
    } else {
        const pairs = selected===3 ? state.candidatePairs : state.assignments;
        const keys = Object.keys(pairs).map(Number).sort((a,b)=>a-b);
        flow.innerHTML = keys.length ? keys.map(i=>`<span class="visual-flow-chip complete">A${i+1} → E${pairs[i]+1}</span>`).join('') : '<span class="visual-flow-chip pending">No committed assignment yet</span>';
        if (state.row!==null && state.col!==null && pairs[state.row]!==state.col) flow.innerHTML += `<span class="visual-flow-chip">Current: A${state.row+1} → E${state.col+1}</span>`;
        if (selected===3 && state.partition) flow.innerHTML += `<span class="visual-flow-chip pending">Left group: ${state.partition.left}</span><span class="visual-flow-chip pending">Right group: ${state.partition.right}</span>`;
    }
}

// DISPLAY SELECTED ALGORITHM
function renderWalkthrough(steps) {
    const text = $('walkStepText');
    const count = $('walkStepCount');
    const prev = $('walkPrev');
    const next = $('walkNext');
    const reset = $('walkReset');
    if (!text || !count || !prev || !next || !reset) return;
    const total = steps?.length || 0;
    if (!total) {
        count.textContent = 'No execution steps yet';
        text.textContent = 'Run all algorithms from Overview, then choose an algorithm tab.';
        prev.disabled = next.disabled = reset.disabled = true;
        renderAlgorithmVisual([]);
        return;
    }
    walkthroughIndex = Math.max(0, Math.min(walkthroughIndex, total - 1));
    count.textContent = `Step ${walkthroughIndex + 1} of ${total}`;
    text.textContent = steps[walkthroughIndex];
    prev.disabled = walkthroughIndex === 0;
    next.disabled = walkthroughIndex === total - 1;
    reset.disabled = walkthroughIndex === 0;
    renderAlgorithmVisual(steps);
}

function renderAlgorithm() {
    const info = algorithmInfo[selected];

    const r = dispatchMatrixDirty ? null : results[selected];

    if (!info) return;
    renderDPTable(selected === 2 && !dispatchMatrixDirty ? (results[2]?.dpTable || null) : null);
    renderDispatchScene();

    document.querySelectorAll('[data-algo]').forEach(b => {
        b.classList.toggle(
            'active', +b.dataset.algo === selected
        );
    });

    $('algoTitle').textContent = info.title;
    $('algoType').textContent = info.type;
    $('algoDesc').textContent = info.description;
    $('algoTime').textContent = info.time;
    $('algoSpace').textContent = info.space;

    $('algoGuarantee').textContent =
        info.optimal ?
        'Guaranteed optimal' :
        'Not guaranteed optimal';

    $('pseudocode').textContent = info.pseudo;

    if (!r) {
        $('algoResult').textContent = '—';

        $('assignment').innerHTML =
            '<p class="muted">Run the algorithms to see an assignment.</p>';

        $('trace').innerHTML =
            '<p class="muted">Execution steps will appear here.</p>';
        renderWalkthrough([]);

        return;
    }

    $('algoResult').textContent =
        fmt(r.cost) + ' min';

    $('assignment').innerHTML =
        r.assignment.map((j, i) => `
            <div class="assignment">
                <span class="amb">A${i + 1}</span>

                <span class="connector">⟶</span>

                <span class="inc">E${j + 1}</span>

                <strong>${fmt(matrix[i][j])} min</strong>
            </div>
        `).join('');

    $('trace').innerHTML =
        r.steps.length ?
        r.steps.slice(0, 180).map((s, i) => `
                <div class="trace-line">
                    <span>${i + 1}</span>
                    ${escapeHTML(s)}
                </div>
            `).join('') :
        '<p class="muted">No intermediate improvements recorded.</p>';
    renderWalkthrough(r.steps);
}


// PREVENT HTML INJECTION IN TRACE
function escapeHTML(s) {
    return s.replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch]));
}


// RUN ALL FOUR ALGORITHMS
function runAll() {
    try {
        stopDispatchMotion();
        const m = readInputs();
        dispatchMatrixDirty = false;

        const n = m.length;

        if (n > 9) {
            throw Error(
                'Use at most 9 incidents to compare all four algorithms. DP alone supports up to 12.'
            );
        }

        $('runBtn').disabled = true;

        results = algorithms.map(fn => {
            const t = performance.now();

            const r = fn(m);

            r.ms = performance.now() - t;

            return r;
        });

        // CHECK EXACT ALGORITHM RESULTS
        const exact = results.filter(
            (_, i) => i !== 1
        );

        if (!exact.every(
                r => Math.abs(r.cost - exact[0].cost) < 1e-8
            )) {
            throw Error(
                'Correctness check failed: exact algorithms disagree.'
            );
        }

        renderResults();
        walkthroughIndex = 0;
        renderAlgorithm();

        notify(
            `All four algorithms completed. Exact optimum: ${fmt(results[2].cost)} minutes.`,
            'success'
        );

    } catch (e) {
        notify(e.message, 'error');

    } finally {
        $('runBtn').disabled = false;
    }
}


// EXPORT RESULTS TO CSV
function exportCSV() {
    if (!results.length) {
        notify(
            'Run the algorithms before exporting.',
            'error'
        );

        return;
    }

    const rows = [
        [
            'Algorithm',
            'Total minutes',
            'Execution ms',
            'Nodes or transitions',
            'Pruned',
            'Assignment'
        ],

        ...results.map(r => [
            r.name,
            r.cost,
            r.ms.toFixed(6),
            r.stats.nodes,
            r.stats.pruned,
            r.assignment.map(
                (j, i) => `A${i + 1}-E${j + 1}`
            ).join(' ')
        ])
    ];

    const csv = rows.map(r =>
        r.map(x =>
            '"' + String(x).replace(/"/g, '""') + '"'
        ).join(',')
    ).join('\r\n');

    const a = document.createElement('a');

    a.href = URL.createObjectURL(
        new Blob([csv], { type: 'text/csv' })
    );

    a.download = 'dispatch-x-results.csv';

    a.click();

    setTimeout(
        () => URL.revokeObjectURL(a.href),
        1000
    );
}


// PAGE NAVIGATION BUTTONS
document.querySelectorAll('[data-page]').forEach(b => {
    b.addEventListener('click', () => {
        nav(b.dataset.page);
    });
});


// ALGORITHM TAB BUTTONS
document.querySelectorAll('[data-algo]').forEach(b => {
    b.addEventListener('click', () => {
        selected = Number(b.dataset.algo);
        walkthroughIndex = 0;

        renderAlgorithm();
    });
});


// SAMPLE MATRIX BUTTONS
document.querySelectorAll('[data-sample]').forEach(b => {
    b.addEventListener('click', () => {
        loadSample(b.dataset.sample);
    });
});


// Stop the persistent dispatch animation as soon as a matrix cell is edited.
$('matrix').addEventListener('input', event => {
    if (!event.target.matches('input')) return;
    dispatchMatrixDirty = true;
    stopDispatchMotion();
    renderPerformanceComparison();
    // Keep the previous analysis from being mistaken for results of edited inputs.
    if ($('dispatchAlgoTag')) $('dispatchAlgoTag').textContent = 'Matrix changed · run again';
    if ($('dispatchSummary')) $('dispatchSummary').textContent = 'Dispatch paused because the cost matrix changed. Run all algorithms to create the new routes.';
    renderAlgorithm();
});

// Guided execution controls for the selected algorithm.
$('walkPrev').addEventListener('click', () => {
    walkthroughIndex--;
    renderWalkthrough(results[selected]?.steps || []);
});
$('walkNext').addEventListener('click', () => {
    walkthroughIndex++;
    renderWalkthrough(results[selected]?.steps || []);
});
$('walkReset').addEventListener('click', () => {
    walkthroughIndex = 0;
    renderWalkthrough(results[selected]?.steps || []);
});

// MATRIX SIZE
$('size').addEventListener(
    'change',
    updateSize
);


// RANDOMIZE BUTTON
$('randomBtn').addEventListener(
    'click',
    randomize
);


// RUN ALL BUTTON
$('runBtn').addEventListener(
    'click',
    runAll
);


// EXPORT CSV BUTTON
$('exportBtn').addEventListener(
    'click',
    exportCSV
);


// LIGHT / DARK THEME
$('themeBtn').addEventListener('click', () => {
    document.body.classList.toggle('light');
});


// MOBILE MENU
$('menuBtn').addEventListener('click', () => {
    document.body.classList.toggle('menu-open');
});


// INITIAL PAGE LOAD
renderInputs();

renderAlgorithm();

runAll();