import Fastify from "fastify"
import websocket from "@fastify/websocket"

import { orderRoutes } from "./api/orders"
import { orderStatusWs } from "./websocket/orderStatus.ws"

const app = Fastify({ logger: true })

app.register(websocket)
app.register(orderRoutes)
app.register(orderStatusWs)

export default app
