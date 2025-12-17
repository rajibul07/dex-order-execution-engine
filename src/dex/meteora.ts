export async function getMeteoraQuote(
  pair: string,
  amount: number,
  side: "buy" | "sell"
) {
  await new Promise(res => setTimeout(res, 1000))

  const price = Number((20 + Math.random() * 2.5).toFixed(2))

  return {
    dex: "Meteora",
    price,
    liquidity: Math.floor(40000 + Math.random() * 60000)
  }
}
