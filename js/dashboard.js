let budget = Number(localStorage.getItem("festBudget")) || 0;

let events = JSON.parse(localStorage.getItem("festEvents")) || [];


// Save Budget

function saveBudget() {

    let input = document.getElementById("budget");

    let value = Number(input.value);

    if (input.value.trim() === "" || !Number.isSafeInteger(value) || value <= 0) {

        showMessage("Please enter a valid positive budget.", "error");
        return;
    }

    budget = value;

    localStorage.setItem("festBudget", budget);

    showMessage("Budget saved successfully!", "success");

    updateDashboard();
}


// Add Event

document.getElementById("eventForm").addEventListener("submit", function(e) {

    e.preventDefault();

    let name = document.getElementById("eventName").value.trim();

    let costInput = document.getElementById("eventCost").value;

    let benefitInput = document.getElementById("eventBenefit").value;

    let cost = Number(costInput);

    let benefit = Number(benefitInput);


    if (!name || costInput.trim() === "" || benefitInput.trim() === "") {

        showMessage("Please fill all event details.", "error");
        return;
    }

    if (!Number.isSafeInteger(cost) || cost <= 0) {

        showMessage("Event cost must be a positive whole number.", "error");
        return;
    }

    if (!Number.isSafeInteger(benefit) || benefit < 0) {

        showMessage("Benefit must be a non-negative whole number.", "error");
        return;
    }

    if (events.some(event => event.name.toLowerCase() === name.toLowerCase())) {

        showMessage("This event already exists.", "error");
        return;
    }


    events.push({
        name: name,
        cost: cost,
        benefit: benefit
    });

    localStorage.setItem("festEvents", JSON.stringify(events));

    document.getElementById("eventForm").reset();

    showMessage("Event added successfully!", "success");

    updateDashboard();

});


// Delete Event

function deleteEvent(index) {

    events.splice(index, 1);

    localStorage.setItem("festEvents", JSON.stringify(events));

    showMessage("Event deleted successfully!", "success");

    updateDashboard();
}


// Update Dashboard

function updateDashboard() {

    let totalCost = events.reduce((sum, event) => sum + event.cost, 0);

    let remaining = budget - totalCost;

    document.getElementById("budgetDisplay").textContent =
        "₹" + budget.toLocaleString("en-IN");

    document.getElementById("eventCount").textContent =
        events.length;

    document.getElementById("costDisplay").textContent =
        "₹" + totalCost.toLocaleString("en-IN");

    document.getElementById("remainingDisplay").textContent =
        "₹" + remaining.toLocaleString("en-IN");


    let table = document.getElementById("eventTable");

    table.innerHTML = "";

    if (events.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4">No events added yet.</td>
            </tr>
        `;

        return;
    }


    events.forEach((event, index) => {

        let row = document.createElement("tr");

        let nameCell = document.createElement("td");
        nameCell.textContent = event.name;

        let costCell = document.createElement("td");
        costCell.textContent = "₹" + event.cost.toLocaleString("en-IN");

        let benefitCell = document.createElement("td");
        benefitCell.textContent = event.benefit;

        let actionCell = document.createElement("td");

        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteEvent(index);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(nameCell);
        row.appendChild(costCell);
        row.appendChild(benefitCell);
        row.appendChild(actionCell);

        table.appendChild(row);

    });

}


// Show Messages

function showMessage(message, type) {

    let element = document.getElementById("message");

    element.textContent = message;

    element.style.color = type === "success" ? "#4ade80" : "#fb7185";

}


// Go To Algorithms

function goToAlgorithms() {

    if (budget <= 0) {

        alert("Please set your budget first.");
        return;
    }

    if (events.length === 0) {

        alert("Please add at least one event.");
        return;
    }

    window.location.href = "algorithms.html";

}


// Initial Dashboard Load

document.getElementById("budget").value = budget || "";

updateDashboard();