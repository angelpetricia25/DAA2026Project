export function dynamicProgramming(tasks, limit) {
    const n = tasks.length;
    const dp = Array.from({ length: n + 1 }, () => Array(limit + 1).fill(0));
    for (let i = 1; i <= n; i++) {
        const task = tasks[i - 1];
        for (let t = 0; t <= limit; t++) {
            dp[i][t] = dp[i - 1][t];
            if (task.duration <= t) dp[i][t] = Math.max(dp[i][t], task.priority + dp[i - 1][t - task.duration]);
        }
    }
    let remaining = limit, selection = [];
    for (let i = n; i > 0; i--) if (dp[i][remaining] !== dp[i - 1][remaining]) { const task = tasks[i - 1]; selection.push(task); remaining -= task.duration; }
    selection.reverse();
    const duration = selection.reduce((sum, task) => sum + task.duration, 0);
    return { selection, score: dp[n][limit], duration };
}
