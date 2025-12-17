import { Queue } from 'bullmq'
import { redisConnection } from './redis'

// Queue name: order-execution
export const orderQueue = new Queue('order-execution', {
  connection: redisConnection
})
