
def greedy(amount, coins, stock, trace=None):
    """
    Greedy algorithm for ATM withdrawal.
    Selects the largest available denomination first.
    Records every decision for the Algorithm Explorer.
    """

    result = {}
    remaining = amount

    if trace is None:
        trace = []

    def log(message):
        trace.append(message)

    log(f"TARGET AMOUNT: ₹{amount}")
    log(f"STARTING AMOUNT: ₹{remaining}")
    log("Strategy: Always select the largest available note first.")

    for note in sorted(coins, reverse=True):
        available = stock.get(note, 0)

        log("")
        log(f"Checking denomination: ₹{note}")
        log(f"Available notes: {available}")
        log(f"Remaining amount: ₹{remaining}")

        if available <= 0:
            log(f"₹{note} is unavailable. Skip this denomination.")
            continue

        count = min(remaining // note, available)

        log(
            f"Calculation: min(₹{remaining} // ₹{note}, "
            f"{available}) = {count}"
        )

        if count > 0:
            result[note] = count
            remaining -= note * count

            log(f"Selected {count} notes of ₹{note}.")
            log(f"Amount used: ₹{note * count}")
            log(f"New remaining amount: ₹{remaining}")
        else:
            log(f"₹{note} is greater than the remaining amount. Skip it.")

        if remaining == 0:
            log("Exact amount achieved!")
            break

    if remaining == 0:
        log("")
        log(f"FINAL COMBINATION: {result}")
        log(f"TOTAL NOTES: {sum(result.values())}")
        return result

    log("")
    log(f"Withdrawal failed. Remaining amount: ₹{remaining}")
    log("Greedy could not find an exact combination.")

    return None
