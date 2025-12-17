# DEX Order Execution Engine

## Overview

This project implements a simplified Order Execution Engine that processes market orders and routes them to the best decentralized exchange (DEX) based on price comparison. The system demonstrates queue-based order execution, DEX routing logic, and real-time status updates via WebSocket.


## Order Type Chosen

**Market Order**

A Market Order was chosen because it represents immediate execution at the best available price and is ideal for demonstrating real-time DEX routing.  
The same engine can be extended to support **Limit Orders** by adding price-trigger checks before routing, and **Sniper Orders** by listening to token launch or migration events before execution.


## High-Level Architecture

## Order Execution Flow

1. The client submits an order via `POST /api/orders/execute`.
2. The API validates the request, generates an `orderId`, and enqueues the order using BullMQ.
3. A background worker picks up the order from the queue and updates the order state to `queued`.
4. The worker enters the `routing` phase, where it fetches price quotes from Raydium and Meteora.
5. Based on the order side (buy/sell), the router selects the DEX offering the best execution price.
6. The worker builds the transaction using the selected DEX (`building` state).
7. The order is executed and marked as `confirmed`, including a mock transaction hash.
8. Order status updates are pushed to connected clients via WebSocket in real time.


## DEX Routing Logic

The order execution engine uses a simple routing strategy to determine the optimal DEX for execution.

- The router queries **Raydium** and **Meteora** in parallel to fetch price quotes.
- Each quote includes the execution price and available liquidity.
- For **buy orders**, the DEX with the **lowest price** is selected.
- For **sell orders**, the DEX with the **highest price** is selected.
- The routing decision, including both quotes and the selected DEX, is logged for transparency.

This routing layer is isolated from execution logic and can be easily extended to support real on-chain SDKs, additional DEXs, or more advanced routing strategies.


## WebSocket Status Updates

The system provides real-time order status updates using WebSocket connections.

- After submitting an order, clients can connect to  
  `GET /ws/orders?orderId=<orderId>`  
  to receive live status updates.
- Order lifecycle events such as `queued`, `routing`, `building`, and `confirmed` are streamed to connected clients.
- If a client connects after execution is complete, the latest order state is returned.
- WebSocket connections are managed centrally to ensure safe broadcasting and clean disconnections.

This design mirrors real-world trading systems where WebSocket streams provide live updates without replaying historical events.


## Tech Stack

- **Node.js + TypeScript** — Core runtime and language
- **Fastify** — HTTP API and WebSocket server
- **BullMQ + Redis** — Queue management and background order processing
- **Redis** — Active order state storage
- **Docker** — Local Redis setup


## How to Run Locally

### Prerequisites
- Node.js (v18 or later)
- Docker

### Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd dex-order-execution-engine

npm install
docker run -d -p 6379:6379 --name redis-dex redis:7
npm run dev

Create an order:
POST http://localhost:3000/api/orders/execute
Connect to WebSocket for order status:
ws://localhost:3000/ws/orders?orderId=<orderId>


## Notes & Future Extensions
