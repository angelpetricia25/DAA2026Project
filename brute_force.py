
def brute_force(amount, coins, stock, trace=None):
    """
    Brute Force search for the minimum number of ATM notes.
    Records every search step for the Algorithm Explorer.
    Returns the best result and whether the search completed.
    """

    coins = sorted(coins, reverse=True)

    best_result = None
    best_count = float('inf')
    nodes = 0
    max_nodes = 10000
    completed = True

    if trace is None:
        trace = []

    def log(message):
        trace.append(message)

    def solve(index, remaining, result, count):
        nonlocal best_result, best_count, nodes, completed

        nodes += 1

        if nodes > max_nodes:
            completed = False
            log("Search limit reached. Search stopped.")
            return

        log(
            f"Checking: {result.copy()} | "
            f"Remaining amount: ₹{remaining} | "
            f"Notes used: {count}"
        )

        # Exact amount found
        if remaining == 0:
            if count < best_count:
                best_count = count
                best_result = result.copy()

                log(
                    f"NEW BEST SOLUTION: {best_result} "
                    f"using {best_count} notes."
                )
            else:
                log("Valid combination found, but it is not better.")

            return

        # Stop if no denominations remain
        if index == len(coins):
            log("No denominations left. This path failed.")
            return

        # Stop if current solution cannot improve the best
        if count >= best_count:
            log("Pruned: This path cannot improve the best solution.")
            return

        note = coins[index]
        available = stock.get(note, 0)
        maximum = min(remaining // note, available)

        log(
            f"Trying ₹{note} notes. "
            f"Available: {available}. "
            f"Maximum possible: {maximum}."
        )

        for number in range(maximum, -1, -1):

            if not completed:
                return

            if number > 0:
                result[note] = number

            new_remaining = remaining - number * note
            new_count = count + number

            log(
                f"Choice: {number} × ₹{note} | "
                f"New remaining amount: ₹{new_remaining}"
            )

            solve(
                index + 1,
                new_remaining,
                result,
                new_count
            )

            result.pop(note, None)

            log(
                f"Backtracked from {number} × ₹{note}. "
                "Trying the next possibility."
            )

    solve(0, amount, {}, 0)

    log(f"Total search nodes checked: {nodes}")

    return best_result, completed
