import IORedis from 'ioredis'

// Redis connection used by BullMQ
export const redisConnection = new IORedis({
  host: '127.0.0.1',
  port: 6379,
  maxRetriesPerRequest: null
})
