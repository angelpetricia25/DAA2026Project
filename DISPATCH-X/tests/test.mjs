import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { algorithms, validateMatrix } from '../js/algorithms.js';
import { deriveVisualState } from '../js/visualizer.js';
const tests = [{ m: [
        [4, 2, 8],
        [2, 5, 7],
        [3, 1, 6]
    ], optimal: 10 }, { m: [
        [1, 2],
        [2, 100]
    ], optimal: 4, greedy: 101 }, { m: [
        [5, 5, 5],
        [5, 5, 5],
        [5, 5, 5]
    ], optimal: 15 }, { m: [
        [7]
    ], optimal: 7 }, { m: [
        [0, 0],
        [0, 0]
    ], optimal: 0 }];
for (const { m, optimal, greedy }
    of tests) { const results = algorithms.map(fn => fn(m)); for (const i of[0, 2, 3]) assert.equal(results[i].cost, optimal, `Exact algorithm ${i} failed`); if (greedy !== undefined) assert.equal(results[1].cost, greedy); for (const r of results) { assert.equal(r.assignment.length, m.length);
        assert.equal(new Set(r.assignment).size, m.length);
        assert.equal(r.assignment.reduce((s, j, i) => s + m[i][j], 0), r.cost);
        assert.ok(r.steps.length > 0, `${r.name} should provide a step-by-step trace`); } }
let seed = 417;

function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }
for (let n = 2; n <= 7; n++)
    for (let t = 0; t < 12; t++) { const m = Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(rnd() * 30))); const results = algorithms.map(fn => fn(m));
        assert.equal(results[0].cost, results[2].cost);
        assert.equal(results[0].cost, results[3].cost);
        assert.equal(results[2].dpTable.length, 1 << n);
        assert.ok(results[2].dpTable.every(row => typeof row.transition === 'string'));
        assert.ok(results[1].cost >= results[0].cost); }
// Visual walkthrough state tests: every algorithm must map its current trace step to a matrix decision/state.
const visualMatrix = [[1, 2], [2, 100]];
const visualResults = algorithms.map(fn => fn(visualMatrix));
const bfStep = visualResults[0].steps.findIndex(line => line.startsWith('Try A'));
const bfVisual = deriveVisualState(0, visualResults[0].steps, bfStep);
assert.equal(bfVisual.row, 0); assert.equal(bfVisual.col, 0); assert.equal(bfVisual.stage, 'Try a choice');
const greedyVisual = deriveVisualState(1, visualResults[1].steps, 0);
assert.equal(greedyVisual.row, 0); assert.equal(greedyVisual.col, 0); assert.equal(greedyVisual.assignments[0], 0);
const dpStep = visualResults[2].steps.findIndex(line => line.startsWith('From mask'));
const dpVisual = deriveVisualState(2, visualResults[2].steps, dpStep);
assert.equal(dpVisual.mask, '00'); assert.equal(dpVisual.nextAmbulance, 1); assert.equal(dpVisual.col, 0);
const dcStep = visualResults[3].steps.findIndex(line => line.startsWith('Try partition:'));
const dcVisual = deriveVisualState(3, visualResults[3].steps, dcStep);
assert.ok(dcVisual.partition); assert.equal(dcVisual.leftCols.size, 1); assert.equal(dcVisual.rightCols.size, 1);
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
for (const id of ['algorithmVisualPanel', 'visualProcessStrip', 'visualMatrix', 'visualDecision', 'visualAssignmentFlow', 'visualNextText']) assert.ok(html.includes(`id=\"${id}\"`), `Missing visual UI element ${id}`);

const dpExample = algorithms[2]([[1, 2], [2, 100]]).dpTable;
assert.equal(dpExample.find(row => row.mask === '11').cost, 4);
assert.match(dpExample.find(row => row.mask === '11').transition, /dp\[10\] 2 \+ A2→E1 2 = 4/);

for (const bad of[[], [
        [1, 2]
    ], [
        [1, -2],
        [3, 4]
    ], [
        [1, NaN],
        [3, 4]
    ]]) assert.throws(() => validateMatrix(bad));
console.log('PASS: built-in cases, 72 seeded randomized cases, invalid-input checks, all four visual walkthrough states, and DP transition checks');