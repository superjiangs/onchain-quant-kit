/**
 * Onchain Quant Kit — Core Arbitrage & Fee-Adjusted Edge Calculators
 * MIT License · @CodingWeb3 (https://github.com/superjiangs/onchain-quant-kit)
 */

export interface BinaryPairQuote {
  upAskCents: number;
  downAskCents: number;
  takerFeeBps: number;
  minNetReturnPct?: number;
}

export interface PairArbSignal {
  totalCostUsd: number;
  lockedReturnPct: number;
  executable: boolean;
  reason: string;
}

/**
 * 1. Prediction Market Asynchronous Two-Leg Pair Lock-In Calculator
 * Evaluates whether buying YES/UP on dip + NO/DOWN on bounce locks risk-free >2% settlement spread.
 */
export function evaluateBinaryPairArb(q: BinaryPairQuote): PairArbSignal {
  const feeMult = 1 + q.takerFeeBps / 10_000;
  const cUp = (q.upAskCents / 100) * feeMult;
  const cDown = (q.downAskCents / 100) * feeMult;
  const totalCost = cUp + cDown;
  const netReturnPct = (1 / totalCost - 1) * 100;
  const minTarget = q.minNetReturnPct ?? 2.0;

  return {
    totalCostUsd: Number(totalCost.toFixed(4)),
    lockedReturnPct: Number(netReturnPct.toFixed(2)),
    executable: totalCost < 1 && netReturnPct >= minTarget,
    reason:
      netReturnPct >= minTarget
        ? `PASS: Net locked yield +${netReturnPct.toFixed(2)}% clears ${minTarget}% hurdle`
        : `SKIP: Combined cost $${totalCost.toFixed(4)} yields ${netReturnPct.toFixed(2)}% (< ${minTarget}%)`
  };
}

/**
 * 2. Beta-Calibrated Unpaired Leg Fair Probability
 * ln(p / (1 - p)) = alpha + beta * ln(q) - gamma * ln(1 - q)
 */
export function calibrateProbability(
  rawProb: number,
  alpha = -0.08,
  beta = 0.86,
  gamma = 0.91
): number {
  const q = Math.min(0.999, Math.max(0.001, rawProb));
  const logit = alpha + beta * Math.log(q) - gamma * Math.log(1 - q);
  return Number((1 / (1 + Math.exp(-logit))).toFixed(4));
}

/**
 * 3. Cross-Exchange Perpetual Funding Rate Normalizer (Hyperliquid 3600s vs Binance 28800s)
 */
export function evaluateFundingSpread(params: {
  venueARate: number;
  venueAIntervalSec: number;
  venueATakerFee: number;
  venueBRate: number;
  venueBIntervalSec: number;
  venueBTakerFee: number;
}) {
  const dailyRateA = params.venueARate * (86_400 / params.venueAIntervalSec);
  const dailyRateB = params.venueBRate * (86_400 / params.venueBIntervalSec);
  const netDailySpread = Math.abs(dailyRateA - dailyRateB);
  const fourLegFriction = 2 * (params.venueATakerFee + params.venueBTakerFee);
  const breakevenHours = netDailySpread > 0 ? (fourLegFriction / netDailySpread) * 24 : Infinity;

  return {
    netDailySpreadPct: Number((netDailySpread * 100).toFixed(4)),
    fourLegFrictionPct: Number((fourLegFriction * 100).toFixed(4)),
    breakevenHours: Number(breakevenHours.toFixed(2)),
    profitableWithin24h: breakevenHours <= 24
  };
}

// Self-test example when executed directly
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('polymarket_pair_arb.ts')) {
  console.log('Pair Arb Check:', evaluateBinaryPairArb({ upAskCents: 46, downAskCents: 51, takerFeeBps: 0 }));
  console.log(
    'Funding Spread Check:',
    evaluateFundingSpread({
      venueARate: 0.0004,
      venueAIntervalSec: 3600,
      venueATakerFee: 0.00045,
      venueBRate: 0.0001,
      venueBIntervalSec: 28800,
      venueBTakerFee: 0.0005
    })
  );
}
