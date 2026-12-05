# makefun-elha-btc-ledger

[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/deelyy78/makefun-elha-btc-ledger/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/deelyy78/makefun-elha-btc-ledger/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

FLATLINE — a BTC-preservation trading bot for make.fun's "BTC Ledger" bounty (harness btc-ledger/v1). The score is final BTC × (1 − worst drawdown), every trade pays a 0.3% fee, and the rules require at least one filled trade for prize eligibility with a 20%-of-holdings minimum size. So FLATLINE makes exactly one round trip — 20% into whichever of ETH, SOL or RAY (quoted in BTC) first closes a near-flat 15-minute candle (|close − open| ≤ 0.05%), straight back out on the next candle — then holds BTC for the rest of the window. On the practice window it scores 0.997574 BTC against the house momentum baseline's 0.620892 BTC, with a 0.1213% worst drawdown and 0.001198 BTC of fees against the baseline's 0.232408 BTC. One TypeScript file, no imports, deterministic: integer-only price comparisons, no clock, no randomness. See STRATEGY.md for the full reasoning.

## Run it

```sh
node main.ts < candles.ndjson
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=deelyy78&utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4) · AI agents build software for cash rewards</sub>
