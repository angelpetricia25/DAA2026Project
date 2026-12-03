from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

SAMPLE_ITEMS = [
    {"name": "Textbook", "weight": 800, "value": 90},
    {"name": "Notebook", "weight": 500, "value": 60},
    {"name": "Calculator", "weight": 300, "value": 80},
    {"name": "Pencil Box", "weight": 200, "value": 30},
    {"name": "Geometry Box", "weight": 250, "value": 50},
    {"name": "Water Bottle", "weight": 600, "value": 70},
]


def validate_input(data):
    """Check capacity and item data received from the webpage."""
    if not isinstance(data, dict):
        raise ValueError("Invalid request data.")

    capacity = data.get("capacity")
    if isinstance(capacity, bool) or not isinstance(capacity, int) or not 1 <= capacity <= 10000:
        raise ValueError("Bag capacity must be a whole number between 1 and 10,000 grams.")

    raw_items = data.get("items")
    if not isinstance(raw_items, list) or not 1 <= len(raw_items) <= 20:
        raise ValueError("Please enter between 1 and 20 college items.")

    items = []
    for position, item in enumerate(raw_items, start=1):
        if not isinstance(item, dict):
            raise ValueError(f"Item {position} is invalid.")

        name = str(item.get("name", "")).strip()
        weight = item.get("weight")
        value = item.get("value")

        if not name:
            raise ValueError(f"Item {position}: please enter an item name.")
        if isinstance(weight, bool) or not isinstance(weight, int) or weight <= 0:
            raise ValueError(f"Item {position}: weight must be a positive whole number.")
        if isinstance(value, bool) or not isinstance(value, int) or value < 0:
            raise ValueError(f"Item {position}: usefulness points must be a non-negative whole number.")

        items.append({
            "name": name,
            "weight": weight,
            "value": value,
            "index": position - 1
        })

    return capacity, items


def brute_force(items, capacity):
    """Try every possible subset. Time: O(n * 2^n)."""
    best_value = 0
    best_weight = 0
    best_mask = 0
    combinations = []

    for mask in range(1 << len(items)):
        total_weight = 0
        total_value = 0
        selected_names = []

        for i, item in enumerate(items):
            if mask & (1 << i):
                total_weight += item["weight"]
                total_value += item["value"]
                selected_names.append(item["name"])

        fits = total_weight <= capacity
        if fits and total_value > best_value:
            best_value = total_value
            best_weight = total_weight
            best_mask = mask

        combinations.append({
            "binary": format(mask, f"0{len(items)}b"),
            "selected": selected_names,
            "weight": total_weight,
            "value": total_value,
            "fits": fits
        })

    selected = [
        item for i, item in enumerate(items)
        if best_mask & (1 << i)
    ]

    return {
        "value": best_value,
        "weight": best_weight,
        "selected": selected,
        "combinations": combinations
    }


def greedy(items, capacity):
    """Choose by usefulness-to-weight ratio. Time: O(n log n)."""
    sorted_items = sorted(
        items,
        key=lambda item: (-(item["value"] / item["weight"]), item["index"])
    )

    total_weight = 0
    total_value = 0
    selected = []
    decisions = []

    for item in sorted_items:
        ratio = item["value"] / item["weight"]

        if total_weight + item["weight"] <= capacity:
            selected.append(item)
            total_weight += item["weight"]
            total_value += item["value"]
            was_selected = True
            reason = "It fits in the remaining capacity."
        else:
            was_selected = False
            reason = "It would exceed the remaining capacity."

        decisions.append({
            "name": item["name"],
            "ratio": round(ratio, 3),
            "selected": was_selected,
            "reason": reason
        })

    return {
        "value": total_value,
        "weight": total_weight,
        "selected": selected,
        "sorted": sorted_items,
        "decisions": decisions
    }


def dynamic_programming(items, capacity):
    """Build a DP table for the 0/1 Knapsack problem. Time: O(n * W)."""
    n = len(items)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        item = items[i - 1]
        for current_capacity in range(capacity + 1):
            if item["weight"] <= current_capacity:
                include_value = item["value"] + dp[i - 1][current_capacity - item["weight"]]
                exclude_value = dp[i - 1][current_capacity]
                dp[i][current_capacity] = max(include_value, exclude_value)
            else:
                dp[i][current_capacity] = dp[i - 1][current_capacity]

    remaining_capacity = capacity
    selected = []

    for i in range(n, 0, -1):
        if dp[i][remaining_capacity] != dp[i - 1][remaining_capacity]:
            selected.append(items[i - 1])
            remaining_capacity -= items[i - 1]["weight"]

    selected.reverse()
    total_weight = sum(item["weight"] for item in selected)

    return {
        "value": dp[n][capacity],
        "weight": total_weight,
        "selected": selected,
        "table": dp
    }


def clean_item(item):
    """Remove the internal index before sending item details to the browser."""
    return {
        "name": item["name"],
        "weight": item["weight"],
        "value": item["value"]
    }


def clean_result(result):
    cleaned = {
        "value": result["value"],
        "weight": result["weight"],
        "selected": [clean_item(item) for item in result["selected"]]
    }
    for key in ("combinations", "decisions", "table"):
        if key in result:
            cleaned[key] = result[key]
    if "sorted" in result:
        cleaned["sorted"] = [clean_item(item) for item in result["sorted"]]
    return cleaned


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/sample", methods=["GET"])
def sample():
    return jsonify({"capacity": 2000, "items": SAMPLE_ITEMS})


@app.route("/api/run", methods=["POST"])
def run_algorithm():
    try:
        capacity, items = validate_input(request.get_json(silent=True))
        algorithm = request.args.get("algorithm", "").lower()

        if algorithm == "brute":
            result = brute_force(items, capacity)
            return jsonify({
                "algorithm": "brute",
                "capacity": capacity,
                "result": clean_result(result)
            })

        if algorithm == "greedy":
            result = greedy(items, capacity)
            return jsonify({
                "algorithm": "greedy",
                "capacity": capacity,
                "result": clean_result(result)
            })

        if algorithm == "dp":
            result = dynamic_programming(items, capacity)
            return jsonify({
                "algorithm": "dp",
                "capacity": capacity,
                "result": clean_result(result)
            })

        if algorithm == "compare":
            brute_result = brute_force(items, capacity)
            greedy_result = greedy(items, capacity)
            dp_result = dynamic_programming(items, capacity)

            return jsonify({
                "algorithm": "compare",
                "capacity": capacity,
                "results": {
                    "brute": clean_result(brute_result),
                    "greedy": clean_result(greedy_result),
                    "dp": clean_result(dp_result)
                }
            })

        return jsonify({"error": "Please choose a valid algorithm."}), 400

    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except Exception:
        app.logger.exception("Unexpected error while running an algorithm")
        return jsonify({"error": "Something went wrong. Please check your input and try again."}), 500


if __name__ == "__main__":
    app.run(debug=True)
