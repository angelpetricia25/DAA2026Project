export function bruteForce(tasks, limit) {
    const n = tasks.length;
    let bestScore = 0, bestDuration = 0, bestSelection = [];
    for (let mask = 0; mask < (1 << n); mask++) {
        let duration = 0, score = 0, selection = [];
        for (let i = 0; i < n; i++) if (mask & (1 << i)) {
            duration += tasks[i].duration; score += tasks[i].priority; selection.push(tasks[i]);
        }
        if (duration <= limit && score > bestScore) { bestScore = score; bestDuration = duration; bestSelection = selection; }
    }
    return { selection: bestSelection, score: bestScore, duration: bestDuration };
}
