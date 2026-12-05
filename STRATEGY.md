# Strategy — FLATLINE

**Keep the BTC. Trade the minimum the rules allow, at the calmest moment available, then stop.**

The score is `final BTC × (1 − worst drawdown)`. Two forces destroy it:

1. **Fees.** Every trade pays 0.3%. The house momentum baseline trades 440 times on the practice
   window and pays 0.2324 BTC of its 1 BTC bankroll in fees, finishing at 0.7880 BTC with a score
   of 0.6209 BTC.
2. **Drawdown.** Any open position is marked at every step's close, so every extra candle of
   exposure deepens the worst peak-to-trough dip that multiplies the final score down.

The rules require at least one filled trade of the bot's own for prize eligibility, and every trade
must be at least 20% of total holdings. So the optimal shape is: **exactly one round trip, minimum
size, minimum time in the market, chosen at a calm moment** — then 100% BTC for the remaining steps,
where the equity curve is flat and the drawdown can no longer grow.

## The state machine

`watch → buy_pending → holding → sell_pending → done`

- **watch** — for each candle of ETH, SOL and RAY quoted in BTC, check whether it closed almost
  flat: `|close − open| ≤ 0.05% of open`. On the first flat candle, **buy 20%** of total holdings of
  that asset. The order fills at the next candle's open. Flat candles are common (29–50 per asset in
  the 288-step practice window; the first appears by step 3–4), so the trigger normally fires in the
  first hour. Fallback: if no candle has closed flat by step 16, buy 20% of ETH on its next line
  regardless — eligibility never depends on calm weather.
- **holding** — on the traded asset's next candle, **sell 100%** (the whole position). It fills at
  the following candle's open. Total exposure: one 15-minute candle at 20% weight.
- **done** — hold every remaining line. The balance is pure BTC; the score is locked at the round
  trip's cost: ~0.12% of fees plus one candle of drift.
- **gaps** — if the traded asset has no candle at the step after an order, the replay rejects the
  order. The bot detects this (the asset's next line is later than t + 15 min): a rejected buy
  re-arms the watch state; a rejected sell means it is still holding, so it sells again on that line.

## Measured on the practice window (kit grader, 1–4 Dec 2026, 288 steps)

| | FLATLINE (this bot) | House momentum baseline |
|---|---|---|
| Score | **0.997574 BTC** | 0.620892 BTC |
| Final BTC | 0.998786 | 0.787967 |
| Worst drawdown | 0.1213% | 21.2032% |
| Trades | 2 (one round trip, ETH) | 440 |
| Fees paid | 0.001198 BTC | 0.232408 BTC |

The bot is deterministic — a pure function of the candle lines, integer (BigInt) price comparisons,
no clock, no randomness — so the grader's two executions agree exactly.

## Why this holds up on the final window

The final replays candles recorded after entries close (11–14 Dec 2026), which nobody can see in
advance. An active strategy's final score is a bet on that window's regime. This bot's is not: its
entire market exposure is one 15-minute candle at 20% weight, so its final score lands near
0.997 ± a few tenths of a percent in any regime — a trending, chopping or crashing market all cost it
the same ~0.12% of fees plus at most one small candle of drift, while every active rival must first
earn back its own fee drag and drawdown before it can reach that line.
