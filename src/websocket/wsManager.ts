export class WebSocketManager {
  private connections = new Map<string, any>()

  register(orderId: string, socket: any) {
    this.connections.set(orderId, socket)
  }

  send(orderId: string, message: any) {
    const socket = this.connections.get(orderId)
    if (socket) {
      socket.send(JSON.stringify(message))
    }
  }

  remove(orderId: string) {
    this.connections.delete(orderId)
  }
}

export const wsManager = new WebSocketManager()
