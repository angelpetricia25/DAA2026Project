// Build a visual state by replaying the selected algorithm's trace up to the current step.
// This keeps the matrix highlight, assignment chips, and decision card synchronized with Previous/Next.
export function deriveVisualState(selected, steps, upto) {
    const state = {
        row: null, col: null, assignments: {}, candidatePairs: {}, usedCols: new Set(),
        activeRows: new Set(), activeCols: new Set(), leftRows: new Set(), rightRows: new Set(), leftCols: new Set(), rightCols: new Set(), mask: null, maskAssigned: [],
        nextAmbulance: null, partition: null, currentText: '', stage: 'Start', nextText: ''
    };
    const pairPattern = /A(\d+)\s*(?:→|->)\s*E(\d+)/g;
    const parsePairs = text => {
        const pairs = {};
        let match;
        pairPattern.lastIndex = 0;
        while ((match = pairPattern.exec(text)) !== null) pairs[Number(match[1]) - 1] = Number(match[2]) - 1;
        return pairs;
    };
    const last = Math.max(0, Math.min(upto, steps.length - 1));
    for (let k = 0; k <= last; k++) {
        const line = steps[k] || '';
        state.currentText = line;
        state.stage = 'Processing';
        state.nextText = 'Continue to the next recorded decision to see how the state changes.';

        if (selected === 0) {
            let m = line.match(/Try A(\d+)\s*(?:→|->)\s*E(\d+)/);
            if (m) {
                state.row = Number(m[1]) - 1; state.col = Number(m[2]) - 1;
                state.assignments[state.row] = state.col; state.usedCols.add(state.col);
                state.stage = 'Try a choice';
                state.nextText = 'Brute Force follows this partial choice recursively. When a full assignment is scored, it backtracks and tries another unused incident.';
            }
            m = line.match(/Complete assignment (.*?): total cost = ([\d.]+)/);
            if (m) {
                state.candidatePairs = parsePairs(m[1]);
                state.stage = 'Score complete assignment';
                state.nextText = `This complete permutation costs ${m[2]}. Compare it with the best cost found so far, then continue exploring.`;
            }
            m = line.match(/Backtrack: release E(\d+) from A(\d+)/);
            if (m) {
                const col = Number(m[1]) - 1, row = Number(m[2]) - 1;
                delete state.assignments[row]; state.usedCols.delete(col); state.candidatePairs = {};
                state.row = row; state.col = col;
                state.stage = 'Backtrack';
                state.nextText = 'Undo the last partial assignment so the same ambulance can try another available incident.';
            }
            if (line.startsWith('Start Brute Force')) {
                state.stage = 'Start exhaustive search';
                state.nextText = 'Begin with an empty assignment, recursively try each unused incident, and score only complete assignments.';
            }
        } else if (selected === 1) {
            const m = line.match(/A(\d+) checks available incidents \[(.*?)\], chooses the cheapest E(\d+) \(([^)]+)\), marks E(\d+) used; running total = ([\d.]+)/);
            if (m) {
                const row = Number(m[1]) - 1, col = Number(m[3]) - 1;
                state.row = row; state.col = col; state.activeRows.add(row);
                for (const item of m[2].matchAll(/E(\d+):/g)) state.activeCols.add(Number(item[1])-1);
                state.assignments[row] = col; state.usedCols.add(col);
                state.stage = 'Choose local minimum';
                state.nextText = `A${row+1} commits to E${col+1}. That emergency is no longer available to later ambulances. Greedy moves to the next ambulance without revisiting this choice.`;
            }
        } else if (selected === 2) {
            const m = line.match(/From mask ([01]+) \((.*?)\), next ambulance A(\d+): try E(\d+)/);
            if (m) {
                state.mask = m[1]; state.row = Number(m[3]) - 1; state.col = Number(m[4]) - 1;
                state.nextAmbulance = Number(m[3]); state.maskAssigned = [];
                m[1].split('').reverse().forEach((bit, j) => { if (bit === '1') state.maskAssigned.push(j); });
                state.usedCols = new Set(state.maskAssigned);
                state.stage = 'Try DP transition';
                state.nextText = `Mask ${state.mask} identifies the incidents already in this state. Try assigning A${state.nextAmbulance} to E${state.col+1}, calculate the candidate cost, and update the next mask only if it improves the stored minimum.`;
            }
        } else if (selected === 3) {
            let m = line.match(/Solve subproblem: ambulances \[(.*?)\], available incidents \[(.*?)\]/);
            if (m) {
                state.activeRows = new Set([...m[1].matchAll(/A(\d+)/g)].map(x => Number(x[1])-1));
                state.activeCols = new Set([...m[2].matchAll(/E(\d+)/g)].map(x => Number(x[1])-1));
                state.stage = 'Solve subproblem';
                state.nextText = 'This recursive call solves only the listed ambulance rows and available incident columns.';
            }
            m = line.match(/DIVIDE: split rows into left \[(.*?)\] and right \[(.*?)\]/);
            if (m) {
                state.partition = { left: m[1], right: m[2] };
                state.leftRows = new Set([...m[1].matchAll(/A(\d+)/g)].map(x => Number(x[1])-1));
                state.rightRows = new Set([...m[2].matchAll(/A(\d+)/g)].map(x => Number(x[1])-1));
                state.activeRows = new Set([...state.leftRows, ...state.rightRows]);
                state.stage = 'Divide rows';
                state.nextText = `Split the current ambulance group into left [${m[1]}] and right [${m[2]}]. The two groups will be solved separately.`;
            }
            m = line.match(/Try partition: left group gets \[(.*?)\]; right group gets remaining \[(.*?)\]/);
            if (m) {
                state.leftCols = new Set([...m[1].matchAll(/E(\d+)/g)].map(x => Number(x[1])-1));
                state.rightCols = new Set([...m[2].matchAll(/E(\d+)/g)].map(x => Number(x[1])-1));
                state.activeCols = new Set([...state.leftCols, ...state.rightCols]);
                state.stage = 'Try incident partition';
                state.nextText = `Give [${m[1]}] to the left group and the remaining [${m[2]}] to the right group, then solve both recursively.`;
            }
            m = line.match(/Base case for A(\d+): inspect E(\d+) with cost ([\d.]+)/);
            if (m) {
                state.row = Number(m[1])-1; state.col = Number(m[2])-1;
                state.stage = 'Base case';
                state.nextText = `Only A${m[1]} remains in this subproblem. Compare its available incident costs and choose the cheapest one.`;
            }
            m = line.match(/Base case result: assign A(\d+)\s*(?:→|->)\s*E(\d+), cost ([\d.]+)/);
            if (m) {
                state.row = Number(m[1])-1; state.col = Number(m[2])-1;
                state.candidatePairs[state.row] = state.col;
                state.stage = 'Return base-case result';
                state.nextText = 'Return this one-ambulance assignment and its cost to the parent recursive call.';
            }
            m = line.match(/COMBINE: left cost ([\d.]+) \+ right cost ([\d.]+) = ([\d.]+) \((.*?)\)/);
            if (m) {
                state.candidatePairs = parsePairs(m[4]);
                state.stage = 'Combine subproblem costs';
                state.nextText = `Add left ${m[1]} and right ${m[2]} to get ${m[3]}. Keep this combined assignment if it is the lowest cost seen for this subproblem.`;
            }
        }
    }
    return state;
}

