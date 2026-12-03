export function greedyAlgorithm(tasks, limit) {
    const sortedTasks = [...tasks].sort((a, b) => (b.priority / b.duration) - (a.priority / a.duration) || b.priority - a.priority);
    let remaining = limit, score = 0, duration = 0, selection = [];
    for (const task of sortedTasks) if (task.duration <= remaining) { selection.push(task); remaining -= task.duration; duration += task.duration; score += task.priority; }
    return { selection, score, duration };
}
