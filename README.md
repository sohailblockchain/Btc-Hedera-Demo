# ZiCON Cloud — Network Benchmark Studio

A Next.js interactive comparison of Bitcoin Lightning (L2) and Hedera Hashgraph settlement infrastructure.

## Features

- Interactive Lightning invoice and Hedera transfer demonstrations
- Simulation mode with no external credentials required
- Optional LND and Hedera testnet integrations
- Side-by-side latency, fee, privacy, and settlement metrics
- Live benchmark activity log
- Isometric, 3D parallax, and scroll perspective presentations
- Products, Team, Join Us, Blog, and Documentation pages

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Live Network Configuration

Environment configuration for LND and Hedera is documented in the project's `.env` file. Without valid credentials, the dashboard remains available in simulation mode.

## Validation

```bash
npm run lint
npm run build
```
