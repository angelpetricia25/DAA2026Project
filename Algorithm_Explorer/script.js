
let numbers = [];
let target = null;

// STEP 1: Get and validate user input
function startSearch() {

    let input = document.getElementById("numbers").value;
    let targetInput = document.getElementById("target").value;
    let message = document.getElementById("message");

    if (input.trim() === "" || targetInput.trim() === "") {
        message.innerText = "Please enter both numbers and target.";
        return;
    }

    numbers = input.split(",").map(Number);
    target = Number(targetInput);

    if (numbers.some(n => !Number.isFinite(n)) ||
        !Number.isFinite(target)) {
        message.innerText = "Please enter valid numbers only.";
        return;
    }

    if (numbers.some(n => n < 0)) {
        message.innerText = "Please enter non-negative numbers.";
        return;
    }

    if (numbers.some(n => !Number.isInteger(n)) ||
        !Number.isInteger(target)) {
        message.innerText = "Please enter whole numbers only.";
        return;
    }

    if (numbers.some((n, i) => i > 0 && n < numbers[i - 1])) {
        message.innerText = "Please enter numbers in sorted order.";
        return;
    }

    message.innerText = "Input is valid! Choose an algorithm.";

    document.getElementById("output").innerHTML =
        "<h3>Ready to Search!</h3>" +
        "<p>Your numbers: " + numbers.join(", ") + "</p>" +
        "<p>Target: " + target + "</p>" +
        "<p>Choose an algorithm below.</p>";
}


// STEP 2: Linear Search
function linearSearch(arr, target) {

    let comparisons = 0;

    for (let i = 0; i < arr.length; i++) {

        comparisons++;

        if (arr[i] === target) {
            return { index: i, comparisons };
        }
    }

    return { index: -1, comparisons };
}


// STEP 3: Binary Search
function binarySearch(arr, target) {

    let left = 0;
    let right = arr.length - 1;
    let comparisons = 0;

    while (left <= right) {

        let mid = Math.floor((left + right) / 2);

        comparisons++;

        if (arr[mid] === target) {
            return { index: mid, comparisons };
        }

        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return { index: -1, comparisons };
}


// STEP 4: Jump Search
function jumpSearch(arr, target) {

    let n = arr.length;
    let jump = Math.floor(Math.sqrt(n));
    let start = 0;
    let end = jump;
    let comparisons = 0;

    while (start < n) {

        let last = Math.min(end, n) - 1;

        comparisons++;

        if (arr[last] >= target) {
            break;
        }

        start = end;
        end += jump;
    }

    for (let i = start; i < Math.min(end, n); i++) {

        comparisons++;

        if (arr[i] === target) {
            return { index: i, comparisons };
        }

        if (arr[i] > target) {
            break;
        }
    }

    return { index: -1, comparisons };
}


// STEP 5: Interpolation Search
function interpolationSearch(arr, target) {

    let low = 0;
    let high = arr.length - 1;
    let comparisons = 0;

    while (
        low <= high &&
        target >= arr[low] &&
        target <= arr[high]
    ) {

        if (arr[low] === arr[high]) {

            comparisons++;

            if (arr[low] === target) {
                return { index: low, comparisons };
            }

            break;
        }

        let pos = low + Math.floor(
            ((target - arr[low]) * (high - low)) /
            (arr[high] - arr[low])
        );

        comparisons++;

        if (arr[pos] === target) {
            return { index: pos, comparisons };
        }

        if (arr[pos] < target) {
            low = pos + 1;
        } else {
            high = pos - 1;
        }
    }

    return { index: -1, comparisons };
}


// STEP 6: Display results
function showResult(algorithm) {

    if (numbers.length === 0) {
        document.getElementById("message").innerText =
            "Please enter valid data first.";
        return;
    }

    let result;
    let name;
    let complexity;
    let explanation;
    let spaceComplexity;

    if (algorithm === "linear") {

    result = linearSearch(numbers, target);
    name = "Linear Search";
    complexity = "O(n)";
    spaceComplexity = "O(1)";
explanation = `
Step 1: Start from the first element.<br>
Step 2: Compare it with the target.<br>
Step 3: If it matches, return its position.<br>
Step 4: Otherwise, move to the next element.<br>
Step 5: Continue until found or the list ends.
`;

} else if (algorithm === "binary") {

    result = binarySearch(numbers, target);
    name = "Binary Search";
    complexity = "O(log n)";
    spaceComplexity = "O(1)";

    explanation = `
    Step 1: Find the middle element.<br>
    Step 2: Compare it with the target.<br>
    Step 3: If it matches, return its position.<br>
    Step 4: If the target is greater, search the right half.<br>
    Step 5: Otherwise, search the left half.<br>
    Step 6: Repeat until the target is found or the search range is empty.
    `;

}

 else if (algorithm === "jump") {

    result = jumpSearch(numbers, target);
    name = "Jump Search";
    complexity = "O(√n)";
    spaceComplexity = "O(1)";

    explanation = `
    Step 1: Divide the list into blocks.<br>
    Step 2: Calculate the jump size.<br>
    Step 3: Jump through the blocks.<br>
    Step 4: Find the block that may contain the target.<br>
    Step 5: Search inside that block one by one.<br>
    Step 6: Return the position if the target is found.
    `;

}

    else {

    result = interpolationSearch(numbers, target);
    name = "Interpolation Search";
    complexity = "Average O(log log n), worst O(n)";
    spaceComplexity = "O(1)";

    explanation = `
    Step 1: Check the first and last elements.<br>
    Step 2: Estimate the likely position of the target.<br>
    Step 3: Compare the estimated element with the target.<br>
    Step 4: If it matches, return its position.<br>
    Step 5: If the target is greater, search the right side.<br>
    Step 6: Otherwise, search the left side.<br>
    Step 7: Repeat until the target is found or the search range is empty.
    `;

}


    let output = document.getElementById("output");

    if (result.index !== -1) {

        output.innerHTML = `
            <h3>${name}</h3>
            <h2>Target Found!</h2>
            <p>Target: ${target}</p>
            <p>Position: ${result.index + 1}</p>
            <p>Array Index: ${result.index}</p>
            <p>Comparisons: ${result.comparisons}</p>
            <p>Time Complexity: ${complexity}</p>
            <h4>How it works</h4>
            <p>${explanation}</p>
        `;

    } else {

        output.innerHTML = `
            <h3>${name}</h3>
            <h2>Target Not Found!</h2>
            <p>Target: ${target}</p>
            <p>Comparisons: ${result.comparisons}</p>
            <p>Time Complexity: ${complexity}</p>
            <p>${explanation}</p>
        `;
    }
}
// STEP 7: Compare all algorithms
function compareAlgorithms() {

    if (numbers.length === 0) {
        document.getElementById("message").innerText =
            "Please enter valid data first.";
        return;
    }

    let results = [
        {
            name: "Linear Search",
            result: linearSearch(numbers, target),
            time: "O(n)"
        },
        {
            name: "Binary Search",
            result: binarySearch(numbers, target),
            time: "O(log n)"
        },
        {
            name: "Jump Search",
            result: jumpSearch(numbers, target),
            time: "O(√n)"
        },
        {
            name: "Interpolation Search",
            result: interpolationSearch(numbers, target),
            time: "Average O(log log n), worst O(n)"
        }
    ];

    let table = `
        <h3>Algorithm Comparison</h3>
        <table border="1" cellpadding="10">
            <tr>
                <th>Algorithm</th>
                <th>Result</th>
                <th>Comparisons</th>
                <th>Time Complexity</th>
                <th>Space Complexity</th>
            </tr>
    `;

    results.forEach(item => {

        table += `
            <tr>
                <td>${item.name}</td>
                <td>${item.result.index !== -1 ? "Found" : "Not Found"}</td>
                <td>${item.result.comparisons}</td>
                <td>${item.time}</td>
                <td>O(1)</td>
            </tr>
        `;
    });

    table += "</table>";

    document.getElementById("output").innerHTML = table;
}
function compareAlgorithms() {

    if (numbers.length === 0) {
        document.getElementById("message").innerText =
            "Please enter valid data first.";
        return;
    }

    let results = [
        {
            name: "Linear Search",
            result: linearSearch(numbers, target),
            time: "O(n)"
        },
        {
            name: "Binary Search",
            result: binarySearch(numbers, target),
            time: "O(log n)"
        },
        {
            name: "Jump Search",
            result: jumpSearch(numbers, target),
            time: "O(√n)"
        },
        {
            name: "Interpolation Search",
            result: interpolationSearch(numbers, target),
            time: "Average O(log log n), worst O(n)"
        }
    ];

    let table = `
        <h3>Algorithm Comparison</h3>
        <table border="1" cellpadding="10">
            <tr>
                <th>Algorithm</th>
                <th>Result</th>
                <th>Comparisons</th>
                <th>Time Complexity</th>
                <th>Space Complexity</th>
            </tr>
    `;

    results.forEach(item => {
        table += `
            <tr>
                <td>${item.name}</td>
                <td>${item.result.index !== -1 ? "Found" : "Not Found"}</td>
                <td>${item.result.comparisons}</td>
                <td>${item.time}</td>
                <td>O(1)</td>
            </tr>
        `;
    });

    table += "</table>";

    document.getElementById("output").innerHTML = table;
}

// STEP 8: Performance Comparison Chart

const chartCanvas = document.getElementById("performanceChart");

if (chartCanvas && window.Chart) {

    new Chart(chartCanvas, {
        type: "line",

        data: {
            labels: [10, 50, 100, 500, 1000, 5000],

            datasets: [
                {
                    label: "Linear Search O(n)",
                    data: [10, 50, 100, 500, 1000, 5000],
                    borderColor: "#ff6384",
                    tension: 0.3
                },
                {
                    label: "Binary Search O(log n)",
                    data: [3, 6, 7, 9, 10, 13],
                    borderColor: "#36a2eb",
                    tension: 0.3
                },
                {
                    label: "Jump Search O(√n)",
                    data: [4, 8, 10, 23, 32, 71],
                    borderColor: "#ffce56",
                    tension: 0.3
                },
                {
                    label: "Interpolation Search",
                    data: [2, 3, 3, 4, 4, 5],
                    borderColor: "#9966ff",
                    tension: 0.3
                }
            ]
        },

        options: {
            responsive: true,

            plugins: {
                legend: {
                    labels: {
                        color: "white"
                    }
                }
            },

            scales: {
                x: {
                    title: {
                        display: true,
                        text: "Number of Elements",
                        color: "white"
                    },
                    ticks: {
                        color: "white"
                    }
                },

                y: {
                    title: {
                        display: true,
                        text: "Estimated Operations",
                        color: "white"
                    },
                    ticks: {
                        color: "white"
                    }
                }
            }
        }
    });
}
