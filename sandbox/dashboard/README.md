# DeepBook Sandbox Dashboard

Web dashboard for monitoring and interacting with a DeepBook V3 sandbox environment.

## Features

- **Health** — Real-time status of the stack's services (auto-refreshes every 10 s)
- **Markets** — Live order book, depth chart, recent trades and pool parameters for each pool
- **Faucet** — Request SUI and DEEP tokens to a connected wallet (requires Sui wallet)
- **Deployment** — Browse deployed package IDs, pool addresses, and Pyth oracle objects with explorer links

## Tech Stack

React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts, `@mysten/dapp-kit`, React Query.

## Getting Started

```bash
cd sandbox/dashboard
pnpm install
pnpm dev          # http://localhost:5173
```

The dev server proxies API requests to the sandbox services:

| Path            | Target           | Service          |
| --------------- | ---------------- | ---------------- |
| `/api/sui`      | `localhost:9000` | Sui localnet RPC |
| `/api/faucet`   | `localhost:9009` | Faucet           |
| `/api/deepbook` | `localhost:9008` | DeepBook server  |

> Make sure the sandbox stack is running (`pnpm deploy-all` from `sandbox/`) before starting the dashboard.

## Build

```bash
pnpm build        # outputs to dist/
pnpm preview      # serve the production build locally
```
