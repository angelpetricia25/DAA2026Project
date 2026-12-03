export function divideAndConquer(tasks, limit) {
    function solve(index, remaining, score, selection) {
        if (index === tasks.length) return { selection, score, duration: limit - remaining };
        const excluded = solve(index + 1, remaining, score, selection);
        let included = null;
        if (tasks[index].duration <= remaining) included = solve(index + 1, remaining - tasks[index].duration, score + tasks[index].priority, [...selection, tasks[index]]);
        return included && included.score > excluded.score ? included : excluded;
    }
    return solve(0, limit, 0, []);
}
