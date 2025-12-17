export async function getRaydiumQuote(
  pair: string,
  amount: number,
  side: "buy" | "sell"
) {
  // simulate network delay
  await new Promise(res => setTimeout(res, 1000))

  // mock price (random but realistic)
  const price = Number((20 + Math.random() * 2).toFixed(2))

  return {
    dex: "Raydium",
    price,
    liquidity: Math.floor(50000 + Math.random() * 50000)
  }
}
