import { getRaydiumQuote } from "./raydium"
import { getMeteoraQuote } from "./meteora"

export async function routeOrder(
  pair: string,
  amount: number,
  side: "buy" | "sell"
) {
  const [raydium, meteora] = await Promise.all([
    getRaydiumQuote(pair, amount, side),
    getMeteoraQuote(pair, amount, side)
  ])

  // for BUY → lower price is better
  // for SELL → higher price is better
  const best =
    side === "buy"
      ? raydium.price <= meteora.price ? raydium : meteora
      : raydium.price >= meteora.price ? raydium : meteora

  return {
    selectedDex: best.dex,
    selectedPrice: best.price,
    quotes: { raydium, meteora }
  }
}
