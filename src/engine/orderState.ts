import Redis from "ioredis"

export const redis = new Redis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null
})

export async function setOrderState(orderId: string, status: string) {
  await redis.set(`order:${orderId}`, status)
}

export async function getOrderState(orderId: string) {
  return await redis.get(`order:${orderId}`)
}
