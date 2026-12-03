let exams = [];
let graph = [];
let adjacency = [];
let totalSlots = 0;

function prepareData() {
    const input = document.getElementById("subjects").value.trim();
    const slotsInput = document.getElementById("slots").value;
    const message = document.getElementById("message");
    const section = document.getElementById("algorithmSection");

    message.innerHTML = "";
    section.classList.add("hidden");

    if (!input) {
        message.innerHTML = "<p class='error'>Please enter subject details.</p>";
        return;
    }

    totalSlots = Number(slotsInput);

    if (!Number.isInteger(totalSlots) || totalSlots < 1 || totalSlots > 12) {
        message.innerHTML = "<p class='error'>Enter a valid number of slots between 1 and 12.</p>";
        return;
    }

    const lines = input.split("\n").filter(line => line.trim() !== "");
    exams = [];
    const names = new Set();

    for (let line of lines) {
        const parts = line.split(":");

        if (parts.length !== 2) {
            message.innerHTML = "<p class='error'>Invalid format. Use Subject: S1,S2,S3</p>";
            return;
        }

        const name = parts[0].trim();
        const students = parts[1].split(",").map(s => s.trim()).filter(s => s !== "");

        if (!name || students.length === 0) {
            message.innerHTML = "<p class='error'>Every subject must have a name and at least one student ID.</p>";
            return;
        }

        if (names.has(name.toLowerCase())) {
            message.innerHTML = "<p class='error'>Duplicate subject name: " + escapeHTML(name) + "</p>";
            return;
        }

        names.add(name.toLowerCase());

        exams.push({
            name: name,
            students: [...new Set(students)]
        });
    }

    if (exams.length > 8) {
        message.innerHTML = "<p class='error'>Please enter a maximum of 8 subjects to display all permutations and combinations.</p>";
        return;
    }

    const n = exams.length;
    graph = Array.from({ length: n }, () => []);
    adjacency = Array.from({ length: n }, () => Array(n).fill(false));

    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const shared = exams[i].students.some(student =>
                exams[j].students.includes(student)
            );

            if (shared) {
                graph[i].push(j);
                graph[j].push(i);
                adjacency[i][j] = true;
                adjacency[j][i] = true;
            }
        }
    }

    message.innerHTML = "<p class='success'>Subject details accepted successfully. " + n + " subjects and " + totalSlots + " available slots.</p>";

    section.classList.remove("hidden");

    const firstButton = document.querySelector(".tab-btn");
    showAlgorithm("brute", firstButton);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function checkSafe(vertex, slot, assignment) {
    for (let neighbor of graph[vertex]) {
        if (assignment[neighbor] === slot) {
            return false;
        }
    }
    return true;
}

function bruteForce() {
    const n = exams.length;
    const assignment = Array(n).fill(-1);
    let attempts = 0;

    function solve(vertex) {
        if (vertex === n) {
            return true;
        }

        for (let slot = 0; slot < totalSlots; slot++) {
            attempts++;

            if (checkSafe(vertex, slot, assignment)) {
                assignment[vertex] = slot;

                if (solve(vertex + 1)) {
                    return true;
                }

                assignment[vertex] = -1;
            }
        }

        return false;
    }

    const success = solve(0);

    return {
        assignment: success ? [...assignment] : null,
        steps: [
            "Start with the first subject.",
            "Try assigning an available exam slot.",
            "Check whether another subject sharing students already uses that slot.",
            "If a conflict occurs, try another slot.",
            "Continue until all subjects are scheduled or all possibilities fail.",
            "Total slot assignment attempts: " + attempts
        ],
        complexity: "O(kⁿ), where k is the number of slots and n is the number of subjects.",
        space: "O(n) for the recursive assignment stack."
    };
}

function greedy() {
    const n = exams.length;
    const order = Array.from({ length: n }, (_, i) => i);

    order.sort((a, b) => graph[b].length - graph[a].length);

    const assignment = Array(n).fill(-1);
    const steps = [
        "Calculate the number of conflicts for each subject.",
        "Sort subjects from highest conflict degree to lowest."
    ];

    for (let vertex of order) {
        let selectedSlot = -1;

        for (let slot = 0; slot < totalSlots; slot++) {
            if (checkSafe(vertex, slot, assignment)) {
                selectedSlot = slot;
                break;
            }
        }

        if (selectedSlot === -1) {
            return {
                assignment: null,
                steps: [...steps, "No available slot was found for " + exams[vertex].name + "."],
                complexity: "O(n² + nk), where n is subjects and k is slots.",
                space: "O(n)"
            };
        }

        assignment[vertex] = selectedSlot;
        steps.push("Assign " + exams[vertex].name + " to Slot " + (selectedSlot + 1) + ".");
    }

    return {
        assignment,
        steps,
        complexity: "O(n² + nk), where n is subjects and k is slots.",
        space: "O(n)"
    };
}

function divideAndConquer() {
    const n = exams.length;
    const visited = Array(n).fill(false);
    const components = [];

    function findComponent(vertex, component) {
        visited[vertex] = true;
        component.push(vertex);

        for (let neighbor of graph[vertex]) {
            if (!visited[neighbor]) {
                findComponent(neighbor, component);
            }
        }
    }

    for (let i = 0; i < n; i++) {
        if (!visited[i]) {
            const component = [];
            findComponent(i, component);
            components.push(component);
        }
    }

    const assignment = Array(n).fill(-1);
    const steps = [
        "Divide the conflict graph into independent connected components.",
        "Solve each component separately."
    ];

    function solveComponent(component) {
        const ordered = [...component].sort(
            (a, b) => graph[b].length - graph[a].length
        );

        function solve(position) {
            if (position === ordered.length) {
                return true;
            }

            const vertex = ordered[position];

            for (let slot = 0; slot < totalSlots; slot++) {
                if (checkSafe(vertex, slot, assignment)) {
                    assignment[vertex] = slot;

                    if (solve(position + 1)) {
                        return true;
                    }

                    assignment[vertex] = -1;
                }
            }

            return false;
        }

        return solve(0);
    }

    for (let i = 0; i < components.length; i++) {
        const component = components[i];

        steps.push(
            "Component " + (i + 1) + " contains: " +
            component.map(v => exams[v].name).join(", ")
        );

        if (!solveComponent(component)) {
            return {
                assignment: null,
                steps: [...steps, "A component could not be scheduled with the available slots."],
                complexity: "O(kⁿ) worst case across components.",
                space: "O(n) for graph components and recursive search."
            };
        }

        steps.push("Component " + (i + 1) + " scheduled successfully.");
    }

    return {
        assignment,
        steps,
        complexity: "O(kⁿ) worst case; solving separate components can reduce the search.",
        space: "O(n)"
    };
}

function dynamicProgramming() {
    const n = exams.length;
    const totalMasks = 1 << n;

    const independent = Array(totalMasks).fill(false);
    independent[0] = true;

    for (let mask = 1; mask < totalMasks; mask++) {
        const bit = mask & -mask;
        const vertex = Math.log2(bit);
        const remaining = mask ^ bit;

        let valid = independent[remaining];

        if (valid) {
            for (let j = 0; j < n; j++) {
                if ((remaining & (1 << j)) && adjacency[vertex][j]) {
                    valid = false;
                    break;
                }
            }
        }

        independent[mask] = valid;
    }

    const dp = Array(totalMasks).fill(Infinity);
    const choice = Array(totalMasks).fill(0);

    dp[0] = 0;

    for (let mask = 1; mask < totalMasks; mask++) {
        const firstBit = mask & -mask;

        for (let subset = mask; subset > 0; subset = (subset - 1) & mask) {
            if (!(subset & firstBit)) {
                continue;
            }

            if (independent[subset] && dp[mask ^ subset] + 1 < dp[mask]) {
                dp[mask] = dp[mask ^ subset] + 1;
                choice[mask] = subset;
            }
        }
    }

    const minimumSlots = dp[totalMasks - 1];

    if (minimumSlots > totalSlots) {
        return {
            assignment: null,
            steps: [
                "Represent each subject using a bit in a subset.",
                "Find all groups of subjects that have no conflicts.",
                "Use subset dynamic programming to find the minimum number of groups.",
                "The minimum required slots are " + minimumSlots + ".",
                "Only " + totalSlots + " slots are available."
            ],
            complexity: "O(3ⁿ), where n is the number of subjects.",
            space: "O(2ⁿ)"
        };
    }

    const assignment = Array(n).fill(-1);
    let mask = totalMasks - 1;
    let slot = 0;

    while (mask !== 0) {
        const subset = choice[mask];

        for (let i = 0; i < n; i++) {
            if (subset & (1 << i)) {
                assignment[i] = slot;
            }
        }

        mask ^= subset;
        slot++;
    }

    return {
        assignment,
        steps: [
            "Represent subjects using bitmasks.",
            "Find every group of subjects without scheduling conflicts.",
            "Use dynamic programming to divide subjects into independent groups.",
            "Calculate the minimum number of exam slots.",
            "Minimum slots required: " + minimumSlots + ".",
            "The final timetable uses " + minimumSlots + " slots."
        ],
        complexity: "O(3ⁿ), where n is the number of subjects.",
        space: "O(2ⁿ)"
    };
}

function generatePermutations(items) {
    const result = [];

    function generate(current, remaining) {
        if (remaining.length === 0) {
            result.push([...current]);
            return;
        }

        for (let i = 0; i < remaining.length; i++) {
            current.push(remaining[i]);

            generate(
                current,
                remaining.filter((_, index) => index !== i)
            );

            current.pop();
        }
    }

    generate([], items);
    return result;
}

function generateCombinations(items) {
    const result = [];

    function generate(start, current) {
        if (current.length > 0) {
            result.push([...current]);
        }

        for (let i = start; i < items.length; i++) {
            current.push(items[i]);
            generate(i + 1, current);
            current.pop();
        }
    }

    generate(0, []);
    return result;
}

function createTimetable(assignment) {
    if (!assignment) {
        return "<p class='error'>No valid timetable could be generated using the available slots.</p>";
    }

    let html = "<h3>Generated Examination Timetable</h3>";
    html += "<table><tr><th>Exam Slot</th><th>Subject</th><th>Student IDs</th></tr>";

    for (let slot = 0; slot < totalSlots; slot++) {
        const subjects = exams
            .map((exam, index) => ({ ...exam, index }))
            .filter(exam => assignment[exam.index] === slot);

        if (subjects.length === 0) {
            continue;
        }

        for (let subject of subjects) {
            html += "<tr>";
            html += "<td>Slot " + (slot + 1) + "</td>";
            html += "<td>" + escapeHTML(subject.name) + "</td>";
            html += "<td>" + escapeHTML(subject.students.join(", ")) + "</td>";
            html += "</tr>";
        }
    }

    html += "</table>";
    return html;
}

function createPermutationTable() {
    const items = exams.map(exam => exam.name);
    const permutations = generatePermutations(items);

    let html = "<details><summary>View All Permutations (" + permutations.length + ")</summary>";
    html += "<div class='table-container'><table>";
    html += "<tr><th>No.</th><th>Permutation</th></tr>";

    permutations.forEach((permutation, index) => {
        html += "<tr><td>" + (index + 1) + "</td><td>" +
            permutation.map(escapeHTML).join(" → ") + "</td></tr>";
    });

    html += "</table></div></details>";
    return html;
}

function createCombinationTable() {
    const items = exams.map(exam => exam.name);
    const combinations = generateCombinations(items);

    let html = "<details><summary>View All Combinations (" + combinations.length + ")</summary>";
    html += "<div class='table-container'><table>";
    html += "<tr><th>No.</th><th>Number of Subjects</th><th>Combination</th></tr>";

    combinations.forEach((combination, index) => {
        html += "<tr>";
        html += "<td>" + (index + 1) + "</td>";
        html += "<td>" + combination.length + "</td>";
        html += "<td>" + combination.map(escapeHTML).join(", ") + "</td>";
        html += "</tr>";
    });

    html += "</table></div></details>";
    return html;
}

function showAlgorithm(type, button) {
    if (exams.length === 0) {
        return;
    }

    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }

    const algorithms = {
        brute: {
            name: "Brute Force",
            run: bruteForce
        },
        greedy: {
            name: "Greedy",
            run: greedy
        },
        divide: {
            name: "Divide and Conquer",
            run: divideAndConquer
        },
        dp: {
            name: "Dynamic Programming",
            run: dynamicProgramming
        }
    };

    if (!algorithms[type]) {
        return;
    }

    const result = algorithms[type].run();

    let html = "<h2>" + algorithms[type].name + "</h2>";

    html += "<h3>Algorithm Explanation</h3>";
    html += "<ol>";

    result.steps.forEach(step => {
        html += "<li>" + escapeHTML(step) + "</li>";
    });

    html += "</ol>";

    html += "<h3>Time Complexity</h3>";
    html += "<p>" + escapeHTML(result.complexity) + "</p>";

    html += "<h3>Space Complexity</h3>";
    html += "<p>" + escapeHTML(result.space) + "</p>";

    html += createTimetable(result.assignment);

    html += "<h3>Subject Permutations</h3>";
    html += createPermutationTable();

    html += "<h3>Subject Combinations</h3>";
    html += createCombinationTable();

    document.getElementById("algorithmResult").innerHTML = html;
}