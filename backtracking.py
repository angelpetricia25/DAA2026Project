
def backtracking(amount, coins, stock, trace=None):
    """
    Backtracking algorithm for ATM withdrawal.
    Explores possible note combinations and finds
    the minimum number of notes using limited stock.
    Records every search step for the Algorithm Explorer.
    """

    best_result = None
    best_count = float('inf')

    coins = sorted(coins, reverse=True)

    if trace is None:
        trace = []

    trace_limit = 50000
    trace_truncated = False

    def log(message):
        nonlocal trace_truncated

        if len(trace) < trace_limit:
            trace.append(message)
        elif not trace_truncated:
            trace.append(
                "Trace display limit reached. "
                "Some later steps are not displayed."
            )
            trace_truncated = True

    def solve(index, remaining, result, count):
        nonlocal best_result, best_count

        log(
            f"Exploring: {result.copy()} | "
            f"Remaining: ₹{remaining} | Notes used: {count}"
        )

        # Exact amount achieved
        if remaining == 0:
            log("Exact amount achieved!")

            if count < best_count:
                best_count = count
                best_result = result.copy()

                log(
                    f"NEW BEST SOLUTION: {best_result} "
                    f"using {best_count} notes."
                )
            else:
                log("This solution is not better than the current best.")

            return

        # No denominations left
        if index >= len(coins):
            log("No denominations left. This path failed.")
            return

        # Prune paths that cannot improve the best answer
        if count >= best_count:
            log(
                "PRUNING: Current note count cannot improve "
                "the best solution."
            )
            return

        note = coins[index]
        available = stock.get(note, 0)
        max_count = min(remaining // note, available)

        log(
            f"Considering ₹{note}. "
            f"Available: {available}. "
            f"Maximum possible: {max_count}."
        )

        for number in range(max_count, -1, -1):

            result[note] = number

            new_remaining = remaining - number * note
            new_count = count + number

            log(
                f"CHOOSE: {number} × ₹{note} | "
                f"Remaining amount: ₹{new_remaining}"
            )

            solve(
                index + 1,
                new_remaining,
                result,
                new_count
            )

            # Undo the choice before trying another possibility
            log(
                f"GO BACK: Undo {number} × ₹{note}. "
                "Try the next possibility."
            )

        result.pop(note, None)

    log(f"TARGET AMOUNT: ₹{amount}")
    log("Starting Backtracking search.")
    log("Strategy: Choose, explore, go back and try another path.")

    solve(0, amount, {}, 0)

    log("")
    log(f"TOTAL BEST NOTES: {best_count if best_result else 'Not possible'}")
    log(f"FINAL COMBINATION: {best_result}")

    return best_result
