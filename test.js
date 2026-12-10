// Run with: node test.js
// Checks that all four approaches give the same water depth at every point.
const { brute, divide, dp, greedy } = require("./algorithms.js");

const fns = { brute, divide, dp, greedy };
const close = (a, b) => Math.abs(a - b) < 1e-9;
const total = (per) => per.reduce((x, y) => x + y, 0);

// known answer: the classic example from the page
for (const [name, fn] of Object.entries(fns)) {
  // 3 + 1 + 3 + 2 = 9 cm: points 1, 2, 3 and 5 hold water
  const t = total(fn([3, 0, 2, 0, 4, 1, 3]).per);
  if (t !== 9) throw new Error(name + " gave " + t + " for 3,0,2,0,4,1,3, expected 9");
}
// second known answer
for (const [name, fn] of Object.entries(fns)) {
  const t = total(fn([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]).per);
  if (t !== 6) throw new Error(name + " gave " + t + " for the 12-point example, expected 6");
}

// edge cases: flat, rising, falling, all zero, single dip
for (const h of [[5, 5, 5, 5], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [0, 0, 0], [3, 0, 3]]) {
  const ref = brute(h).per;
  for (const [name, fn] of Object.entries(fns)) {
    const got = fn(h).per;
    ref.forEach((v, i) => {
      if (!close(v, got[i])) throw new Error(name + " failed edge case " + JSON.stringify(h) + " at point " + i);
    });
  }
}

// random streets, whole numbers and decimals
let checked = 0;
for (let t = 0; t < 3000; t++) {
  const n = 3 + Math.floor(Math.random() * 40);
  const decimals = t % 2 === 0;
  const h = Array.from({ length: n }, () =>
    decimals ? Math.round(Math.random() * 500) / 10 : Math.floor(Math.random() * 12));
  const ref = brute(h).per;
  for (const [name, fn] of Object.entries(fns)) {
    const got = fn(h).per;
    for (let i = 0; i < n; i++) {
      if (!close(ref[i], got[i])) throw new Error(name + " differs at point " + i + " on " + JSON.stringify(h));
    }
  }
  checked++;
}

console.log("OK: all four approaches agree on " + checked + " random streets, two known answers and the edge cases.");
