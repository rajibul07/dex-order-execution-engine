import { FastifyInstance } from "fastify"
import { getOrderState } from "../engine/orderState"

export async function orderStatusWs(app: FastifyInstance) {
  app.get(
    "/ws/orders",
    { websocket: true },
    async (connection, request) => {
      const { orderId } = request.query as { orderId?: string }

      if (!orderId) {
        connection.close()
        return
      }

      const lastStatus = await getOrderState(orderId)

      // ✅ fastify-websocket API
      connection.send(
        JSON.stringify({
          orderId,
          status: lastStatus ?? "pending"
        })
      )
    }
  )
}
