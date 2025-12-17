import { FastifyInstance } from "fastify"
import { randomUUID } from "crypto"
import { orderQueue } from "../queue/orderQueue"
import { setOrderState } from "../engine/orderState"
import { wsManager } from "../websocket/wsManager"
import { CreateOrderRequest } from "../types/order"

export async function orderRoutes(app: FastifyInstance) {
  app.post<{ Body: CreateOrderRequest }>(
    "/api/orders/execute",
    async (request, reply) => {
      const { pair, side, amount, slippage } = request.body

      if (!pair || !side || amount <= 0 || slippage < 0) {
        return reply.status(400).send({ error: "Invalid Order Request" })
      }

      const orderId = `ord_${randomUUID()}`

      await orderQueue.add(
        "execute-order",
        { orderId, pair, side, amount, slippage },
        {
          attempts: 3,
          backoff: { type: "exponential", delay: 2000 }
        }
      )

      await setOrderState(orderId, "queued")

      wsManager.send(orderId, {
        orderId,
        status: "queued"
      })

      return { orderId }
    }
  )
}
