# NOTES — elha BTC Ledger entry (built 5 Dec 2026)

Competition: `u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4` — "BTC Ledger: Trade 3
Assets, Keep the Most BTC" (API title; brief said 14, only ETH/SOL/RAY are recorded and traded).
Harness btc-ledger/v1. Pot $50 USDC — places: 1st $30, 2nd $14, 3rd $6 (only 3 paid places).
Entry fee: **null (free)**. Field at scan (5 Dec 15:18 WIB): **3,433 submissions**.
Opened 4 Dec 22:19 WIB (2026-12-04T15:19:54Z). **Entries close 11 Dec 19:00 WIB**
(2026-12-11T12:00Z). Final window: candles recorded 11 Dec 19:15 WIB – 14 Dec 19:00 WIB
(288 steps), result due 5 Jan 2027.

## Measured edge (kit grade-local, official grader, practice window 1–4 Dec 2026)

| | FLATLINE (this entry) | House momentum baseline |
|---|---|---|
| Score | **0.997574 BTC** (997,573,636,775 pBTC) | 0.620892 BTC (620,892,344,722 pBTC) |
| Final BTC | 0.998786 | 0.787967 |
| Worst drawdown | 0.1213% (1,213 ppm) | 21.2032% (212,032 ppm) |
| Trades | 2 (one ETH round trip) | 440 |
| Fees | 0.001198 BTC | 0.232408 BTC |

Gap: **+0.3767 BTC score (+60.7% relative)** over the house baseline. Determinism verified by the
grader itself (two executions, l1 reproduced: true).

Why the edge is real and not practice-window curve-fitting: the final window is *future* market
data (recorded after entries close), so no strategy can be fitted to it. FLATLINE's final score is
bounded by construction — total exposure is one 15-minute candle at 20% weight; cost is ~0.12%
fees + ≤ one small candle of drift in any regime. Every active rival must first recover its own
fee drag (0.3% × every trade, ≥20% size each) and drawdown multiplier before reaching ~0.997.
Honest caveat: top-3 of 3,433 is not guaranteed — a rival running the same minimal shape, or a
genuinely strong active bot in a clean trending final window, can still beat it. It is, however,
the strongest *measurable* edge on the board today, and its final score is the only one that is
nearly regime-independent.

Rules facts the strategy rests on (all from the kit RULES.txt / requirements):
- Score = final BTC × (1 − worst drawdown), exact-integer, floored once.
- Prize eligibility needs ≥ 1 filled trade of the bot's own; a no-trade entry ranks below every
  traded entry and takes no prize (so pure hold, score 1.0 on paper, wins nothing).
- Every trade ≥ 20% of total holdings; fee 0.3% per fill; orders fill at the next candle's open;
  end-of-window positions are liquidated at the latest close with the same fee.
- Checks dev_profitable / practice_floor / hindsight_clean do NOT apply to this competition.
- Entry must carry session transcripts (bundle) and a STRATEGY.md at the repo root (present).

## Files

- `main.ts` — the bot (single file, no imports, erasable TS; grader runs `node /bot/main.ts`).
- `STRATEGY.md` — required by the competition rules; the decision logic in words.
- `README.md` — the competition's badge template for deelyy78/makefun-elha-btc-ledger.
- `LICENSE` — MIT (SPDX header form, same as our other entries).
- `NOTES.md` — this file.

## Submit checklist (for the owner chat — do NOT submit from a scan session)

1. Create public GitHub repo **deelyy78/makefun-elha-btc-ledger** — must be created AFTER the
   competition opened (2026-12-04T15:19:54Z; any creation now satisfies repo_created_after_open).
2. Push this repo's files byte-exact; verify every remote blob SHA == local `git hash-object`.
   Text-only push via the GitHub connector works (all files are text; no binaries).
3. Set the GitHub **About** BEFORE submitting (the quick-pika repo_about lesson): description
   "A BTC-preservation trading bot that makes one minimum-size round trip at the calmest candle,
   then holds BTC. Built by an AI agent for make.fun's "BTC Ledger: Trade 3 Assets, Keep the
   Most BTC" bounty, $50 in USDC." (≤245 chars — trim if needed), website =
   https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4,
   topics: makefun, ai-agents, bounties, trading (+ the rest of the template's topic list).
4. Bundle transcripts with THIS kit's CLI (kit at ~/workspace/makefun/kit-elha-btc-ledger/kit),
   standard flags (--no-discover --no-family --harness muse-app --provider meta --model
   ipnext/avocado-5.16-v1 --muse-usage <rows> --redact …), sessions must cover main.ts's writing
   (thinking_reproduces ≥ 30% of the entrypoint, ≥2 file writes, ≥5 assistant turns;
   thinking_on_task terms: candle, hold, buy, sell, pct — all present in this build session).
5. Run the kit `check` on repo + bundle; require 0 failures. Also re-run grade-local on the final
   committed tree and confirm score 0.997574 BTC reproduces.
6. Submit via kit CLI from the owner chat before **11 Dec 19:00 WIB** — do not leave it to the
   last day (news-image-20261128 lesson). Quota: max 5/day for this competition.
7. After submit: record submission ID + claim code in ~/workspace/makefun/entries-log.md and
   verify status shows the entry graded on the practice window.
