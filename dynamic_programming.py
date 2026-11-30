
from collections import deque


def dynamic_programming(amount, coins, stock, trace=None):
    """
    Bounded Dynamic Programming for ATM withdrawal.
    Finds the minimum number of notes using limited stock.
    Records DP table calculations for the Algorithm Explorer.
    """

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
                "Some later table entries are not displayed."
            )
            trace_truncated = True

    dp = [float('inf')] * (amount + 1)
    dp[0] = 0

    used = [[0] * (amount + 1) for _ in coins]

    log(f"TARGET AMOUNT: ₹{amount}")
    log("Starting DP: dp[0] = 0 because zero amount needs zero notes.")

    for i, note in enumerate(coins):
        available = stock.get(note, 0)
        previous = dp
        current = [float('inf')] * (amount + 1)

        log("")
        log(f"PROCESSING DENOMINATION: ₹{note}")
        log(f"Available stock: {available} notes.")

        for remainder in range(min(note, amount + 1)):
            candidates = deque()
            j = 0

            for value in range(remainder, amount + 1, note):

                if previous[value] != float('inf'):
                    new_value = previous[value] - j

                    while candidates and candidates[-1][1] >= new_value:
                        candidates.pop()

                    candidates.append((j, new_value))

                while candidates and candidates[0][0] < j - available:
                    candidates.popleft()

                if candidates:
                    best_j, best_value = candidates[0]

                    current[value] = best_value + j
                    used[i][value] = j - best_j

                quantity = used[i][value]

                if current[value] == float('inf'):
                    log(
                        f"Amount ₹{value}: No valid solution "
                        f"using denominations processed so far."
                    )
                else:
                    previous_amount = value - quantity * note
                    previous_count = previous[previous_amount]

                    log(
                        f"Amount ₹{value}: "
                        f"Use {quantity} × ₹{note}. "
                        f"Previous amount = ₹{previous_amount}, "
                        f"previous minimum notes = {previous_count}, "
                        f"new minimum notes = {current[value]}."
                    )

                j += 1

        dp = current

        log(
            f"Completed denomination ₹{note}. "
            f"Minimum notes for ₹{amount}: "
            f"{dp[amount] if dp[amount] != float('inf') else 'Not possible'}."
        )

    if dp[amount] == float('inf'):
        log("FINAL RESULT: No exact combination is possible.")
        return None

    result = {}
    remaining = amount

    log("")
    log("RECONSTRUCTING THE FINAL ANSWER:")

    for i in range(len(coins) - 1, -1, -1):
        note = coins[i]
        quantity = used[i][remaining]

        log(
            f"₹{note}: Select {quantity} notes "
            f"for remaining amount ₹{remaining}."
        )

        if quantity > 0:
            result[note] = quantity

        remaining -= quantity * note

    if remaining != 0:
        log("Reconstruction failed.")
        return None

    log(f"FINAL COMBINATION: {result}")
    log(f"MINIMUM NUMBER OF NOTES: {dp[amount]}")

    return result
