import { Worker } from "bullmq"
import { redisConnection } from "./redis"
import { wsManager } from "../websocket/wsManager"
import { setOrderState } from "../engine/orderState"
import { routeOrder } from "../dex/router"

console.log("🚀 Order Worker starting...")

// small helper for delays
const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms))

export const orderWorker = new Worker(
    "order-execution",
    async (job) => {
        const { orderId } = job.data

        console.log(`🔧 Started processing order: ${orderId}`)

        // 🟡 QUEUED
        console.log(`🟡 [${orderId}] Status → queued`)
        await setOrderState(orderId, "queued")
        wsManager.send(orderId, { orderId, status: "queued" })
        await sleep(2000)


        // 🔵 ROUTING
        console.log(`🔵 [${orderId}] Status → routing`)
        await setOrderState(orderId, "routing")
        wsManager.send(orderId, { orderId, status: "routing" })

        // ❗ Simulate random failure (20% chance)Math.random() < 0.2
        if (Math.random() < 0.2) {
            throw new Error("DEX routing failed due to mock liquidity issue")
        }


        // 👇 THIS IS THE ACTUAL DEX ROUTING
        const routingResult = await routeOrder(
            job.data.pair,
            job.data.amount,
            job.data.side
        )

        console.log(
            `Routing decision for ${orderId}:`,
            routingResult
        )


        // 🟠 BUILDING
        console.log(
            `🟠 [${orderId}] Building transaction on ${routingResult.selectedDex}`
        )

        await setOrderState(orderId, "building")
        wsManager.send(orderId, {
            orderId,
            status: "building",
            dex: routingResult.selectedDex,
            price: routingResult.selectedPrice
        })
        await sleep(2000)

        // 🟢 CONFIRMED
        console.log(`🟢 [${orderId}] Status → confirmed`)
        console.log(
            `🟢 [${orderId}] Executed on ${routingResult.selectedDex}`
        )

        await setOrderState(orderId, "confirmed")
        wsManager.send(orderId, {
            orderId,
            status: "confirmed",
            dex: routingResult.selectedDex,
            executionPrice: routingResult.selectedPrice,
            txHash: "mock_tx_hash_123"
        })


        console.log(`✅ Order completed: ${orderId}`)
        return true
    },
    {
        connection: redisConnection,
        concurrency: 10
    }


)
orderWorker.on("failed", async (job, err) => {
  const orderId = job?.data?.orderId

  console.error(
    `❌ Order failed after retries: ${orderId}`,
    err.message
  )

  if (!orderId) return

  await setOrderState(orderId, "failed")

  wsManager.send(orderId, {
    orderId,
    status: "failed",
    reason: err.message
  })
})

