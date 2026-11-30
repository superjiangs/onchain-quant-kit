# Onchain Quant Kit ⚡

> **Open-source quantitative execution math, prediction-market pair-arbitrage simulator, cross-exchange funding scanner & Solana wallet PnL verifier.**
> 零付费看板依赖：用纯正代码核验链上聪明钱真实净盈亏、Polymarket 双腿错位套利空间与跨所资金费率利差。

---

## 📦 Included Modules

| Module | Language | Purpose |
| :--- | :--- | :--- |
| `src/polymarket_pair_arb.ts` | `TypeScript` | Evaluates Up/Down binary pair lock-in yield (`Y = 1 / (c_up + c_down) - 1`) & Beta-calibrated single-leg exit edge |
| `src/funding_spread.ts` | `TypeScript` | Normalizes `1h` (Hyperliquid `3600s`) vs `8h` (CEX `28800s`) perpetual funding rates against 4-leg Taker friction (`0.19%`) |
| `src/solana_pnl_audit.ts` | `TypeScript` | Reconstructs true realized SOL PnL & fee drag from Helius `getTransactionsForAddress` RPC responses |

---

## 🚀 Quick Start

```bash
git clone https://github.com/superjiangs/onchain-quant-kit.git
cd onchain-quant-kit
npx tsx src/polymarket_pair_arb.ts
```

## 📄 License

MIT © [Max ⚡ (@CodingWeb3)](https://x.com/CodingWeb3)
