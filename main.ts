// FLATLINE — a BTC-preservation bot for make.fun's btc-ledger/v1.
//
// The score is final BTC x (1 - worst drawdown). Every trade pays a 0.3% fee and every open position is
// marked at each step's close, so activity is the enemy: the house momentum baseline makes 440 trades on
// the practice window, pays 0.232 BTC of its 1 BTC in fees and scores 0.6209 BTC. This bot makes exactly
// one round trip — the minimum the rules require for prize eligibility (at least one filled trade of its
// own) — at the calmest moment it can find, then holds BTC for the remaining steps.
//
// The protocol (agent-fun/btc-ledger/v1), one JSON object per line each way:
//   In:  {"asset":"ETH","t":<close, ms>,"open":"…","high":"…","low":"…","close":"…","volume":"0"}
//        Prices are decimal integer strings in pBTC per whole unit. Each 15-minute step sends one line
//        per asset in the order ETH, SOL, RAY; an asset with no candle at a step gets no line.
//   Out: exactly one answer per line, for that line's asset, before the next line is read:
//        {"action":"hold"} | {"action":"buy","pct":N} | {"action":"sell","pct":N}, N a whole 20..100.
//        Anything else counts as a hold. An order decided on a line fills at the open of that asset's
//        next candle; if the asset has no candle at the next step the order is rejected instead.
//
// The strategy, as a small state machine (watch -> buy_pending -> holding -> sell_pending -> done):
//   watch:       wait for a candle that closed almost flat — |close - open| at most 0.05% of open — in
//                any asset. On the first one, buy 20% of total holdings of that asset (the smallest
//                trade the rules allow). Fallback: if nothing has closed flat by step 16, buy 20% of
//                ETH on its next line anyway, so eligibility never depends on calm weather.
//   holding:     on the traded asset's next candle, sell 100% (the whole position). Total exposure is
//                one 15-minute candle at 20% weight; the round trip costs about 0.12% in fees.
//   done:        hold forever. The equity curve is a constant BTC balance from then on, so the worst
//                drawdown stays at the single round trip's tiny dip.
//   gaps:        if the traded asset's next line is later than t + 15 minutes, a pending buy never
//                filled, so the bot re-arms to watch; a pending sell never filled either, so the bot is
//                still holding and sells again on that line.
//
// Deterministic: a pure function of the lines received — no clock, no randomness, prices compared as
// BigInt, never as floats. One file, no imports, erasable TypeScript: the grader runs `node /bot/main.ts`
// with this directory mounted at /bot. Lines are split on "\n" alone; every line read is answered, an
// empty or unreadable one with a hold.

const STEP_MS = 15 * 60_000;
const BUY_PCT = 20;
const SELL_PCT = 100;
const FALLBACK_STEP = 16;
const HOLD = { action: 'hold' } as const;

type Phase = 'watch' | 'buy_pending' | 'holding' | 'sell_pending' | 'done';

let phase: Phase = 'watch';
let tradedAsset: string | null = null;
let pendingT: number | null = null;
let firstT: number | null = null;

/** Split the input stream into lines on "\n" only, yielding a trailing unterminated line at EOF. */
async function* readLines(): AsyncGenerator<string> {
  let rest: Buffer = Buffer.alloc(0);
  for await (const chunk of process.stdin as AsyncIterable<Buffer>) {
    rest = rest.length === 0 ? chunk : Buffer.concat([rest, chunk]);
    for (let nl = rest.indexOf(0x0a); nl !== -1; nl = rest.indexOf(0x0a)) {
      yield rest.subarray(0, nl).toString('utf8');
      rest = rest.subarray(nl + 1);
    }
  }
  if (rest.length > 0) yield rest.toString('utf8');
}

/** The decision for one candle line, following the state machine laid out at the top of this file. */
function decide(line: string): object {
  let c: { asset?: unknown; t?: unknown; open?: unknown; close?: unknown };
  try {
    c = JSON.parse(line);
  } catch {
    return HOLD;
  }
  if (c === null || typeof c !== 'object') return HOLD;
  const { asset, t, open, close } = c;
  if (typeof asset !== 'string' || !Number.isSafeInteger(t) || typeof open !== 'string' || typeof close !== 'string') return HOLD;
  if (!/^[0-9]{1,20}$/.test(open) || !/^[0-9]{1,20}$/.test(close)) return HOLD;
  const at = t as number;
  if (firstT === null) firstT = at;

  // Settle a pending order of the traded asset against this, its next, line.
  if (asset === tradedAsset && pendingT !== null) {
    if (phase === 'buy_pending') {
      if (at === pendingT + STEP_MS) phase = 'holding';
      else if (at > pendingT + STEP_MS) { phase = 'watch'; tradedAsset = null; }
      pendingT = null;
    } else if (phase === 'sell_pending') {
      if (at === pendingT + STEP_MS) { phase = 'done'; tradedAsset = null; }
      else if (at > pendingT + STEP_MS) phase = 'holding';
      pendingT = null;
    }
  }

  if (phase === 'holding' && asset === tradedAsset) {
    phase = 'sell_pending';
    pendingT = at;
    return { action: 'sell', pct: SELL_PCT };
  }

  if (phase === 'watch') {
    const o = BigInt(open);
    const k = BigInt(close);
    const move = k > o ? k - o : o - k; // |close - open|
    const flat = move * 2000n <= o; // flat: the move is at most 0.05% of open
    const step = Math.floor((at - firstT) / STEP_MS);
    if (flat || (step >= FALLBACK_STEP && asset === 'ETH')) {
      phase = 'buy_pending';
      tradedAsset = asset;
      pendingT = at;
      return { action: 'buy', pct: BUY_PCT };
    }
  }

  return HOLD;
}

for await (const line of readLines()) {
  // One line out per line in, in lockstep: wait for the pipe to take the answer before reading on.
  if (!process.stdout.write(`${JSON.stringify(decide(line))}\n`)) {
    await new Promise<void>((resolve) => process.stdout.once('drain', resolve));
  }
}
