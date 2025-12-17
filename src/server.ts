import app from "./app"
import "./queue/orderWorker"

const start = async () => {
  try {
    await app.listen({ port: 3000 })
    console.log(" Server running on http://localhost:3000")
  } catch (err) {
    console.error(err) // 🔥 DO NOT use app.log here
    process.exit(1)
  }
}

start()
