
function runDynamicProgramming(roads, budget) {
    const n = roads.length;
    const maxTime = Math.floor(budget);

    // Calculate vehicles served for any whole-second green time.
    // Values between the original signal plans are interpolated.
    function getVehiclesForTime(road, time) {
        const plans = [...road.plans].sort(
            (a, b) => a.greenTime - b.greenTime
        );

        if (time <= 0 || plans.length === 0) {
            return 0;
        }

        const firstPlan = plans[0];

        // Interpolate from 0 seconds to the first available plan.
        if (time <= firstPlan.greenTime) {
            return Math.round(
                (firstPlan.vehicles / firstPlan.greenTime) * time
            );
        }

        // Interpolate between available signal plans.
        for (let i = 1; i < plans.length; i++) {
            const previous = plans[i - 1];
            const current = plans[i];

            if (time <= current.greenTime) {
                const ratio =
                    (time - previous.greenTime) /
                    (current.greenTime - previous.greenTime);

                return Math.round(
                    previous.vehicles +
                    ratio * (current.vehicles - previous.vehicles)
                );
            }
        }

        // Do not allow green times beyond the largest available plan.
        return null;
    }

    // DP[i][t] = maximum vehicles using the first i roads
    // with at most t seconds, choosing exactly one plan per road.
    const dp = Array.from(
        { length: n + 1 },
        () => Array(maxTime + 1).fill(-Infinity)
    );

    const choice = Array.from(
        { length: n + 1 },
        () => Array(maxTime + 1).fill(-1)
    );

    // No roads means zero vehicles for every available time limit.
    for (let t = 0; t <= maxTime; t++) {
        dp[0][t] = 0;
    }

    const executionSteps = [];

    // Process each road one by one.
    for (let i = 1; i <= n; i++) {
        const road = roads[i - 1];

        for (let t = 0; t <= maxTime; t++) {
            let bestVehicles = -Infinity;
            let bestDuration = -1;

            // Try every possible whole-second green time.
            const maximumDuration = Math.min(
                t,
                Math.max(...road.plans.map(plan => plan.greenTime))
            );

            for (let duration = 1; duration <= maximumDuration; duration++) {
                const vehicles = getVehiclesForTime(road, duration);
                const remainingTime = t - duration;
                const previousResult = dp[i - 1][remainingTime];

                if (
                    vehicles !== null &&
                    previousResult !== -Infinity
                ) {
                    const totalVehicles = previousResult + vehicles;

                    if (totalVehicles > bestVehicles) {
                        bestVehicles = totalVehicles;
                        bestDuration = duration;
                    }
                }
            }

            dp[i][t] = bestVehicles;
            choice[i][t] = bestDuration;
        }

        executionSteps.push({
            step: i,
            title: `Processing ${road.name}`,
            calculation:
                `Calculated maximum vehicles for every time from 0 to ${maxTime} seconds.`,
            explanation:
                `Previous road results are reused to calculate the best allocation for ${road.name}.`,
            status: "completed"
        });
    }

    // Prepare the horizontal DP table.
    const headers = [
        "Road",
        ...Array.from({ length: maxTime + 1 }, (_, t) => `${t}s`)
    ];

    const rows = [];

    for (let i = 0; i <= n; i++) {
        const roadName = i === 0
            ? "No Roads"
            : roads[i - 1].name;

        const values = dp[i].map(value =>
            value === -Infinity ? "–" : value
        );

        rows.push({
            label: roadName,
            values: values
        });
    }

    const table = {
        headers,
        rows
    };

    // Check whether every road can receive a green-time allocation.
    if (dp[n][maxTime] === -Infinity) {
        return {
            feasible: false,
            totalVehicles: 0,
            totalGreenTime: 0,
            remainingTime: maxTime,
            allocation: [],
            algorithm: "Dynamic Programming",
            table,
            executionSteps
        };
    }

    // Backtrack to find the selected green time for each road.
    const allocation = [];
    let remainingTime = maxTime;
    let totalGreenTime = 0;

    for (let i = n; i >= 1; i--) {
        const duration = choice[i][remainingTime];

        if (duration === -1) {
            return {
                feasible: false,
                totalVehicles: 0,
                totalGreenTime: 0,
                remainingTime: maxTime,
                allocation: [],
                algorithm: "Dynamic Programming",
                table,
                executionSteps
            };
        }

        const road = roads[i - 1];
        const vehicles = getVehiclesForTime(road, duration);

        allocation.unshift({
            road: road.name,
            greenTime: duration,
            vehicles: vehicles
        });

        totalGreenTime += duration;
        remainingTime -= duration;
    }

    executionSteps.push({
        step: n + 1,
        title: "Final DP Allocation",
        calculation:
            `Total vehicles = ${dp[n][maxTime]}; total green time = ${totalGreenTime} seconds.`,
        explanation:
            "The selected allocation gives the maximum vehicles while keeping the total green time within the budget.",
        status: "completed"
    });

    return {
        feasible: true,
        totalVehicles: dp[n][maxTime],
        totalGreenTime,
        remainingTime: maxTime - totalGreenTime,
        allocation,
        algorithm: "Dynamic Programming",
        table,
        executionSteps
    };
}
