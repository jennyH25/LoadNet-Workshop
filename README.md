# LoadNet

Prepaid internet credit demo powered by Stellar testnet and Freighter.

## Problem

Many low-income Filipinos cannot reliably afford fixed monthly internet subscriptions. They need a lighter payment model where they can load a small amount when funds are available and consume connectivity based on actual usage.

## Solution

LoadNet is a pay-as-you-go internet demo where a user:

1. Connects a Freighter wallet
2. Loads prepaid credit by sending XLM on Stellar testnet
3. Sees how much mobile data that credit unlocks
4. Starts a metered session that deducts balance based on MB consumed

## Why It Matters

The app demonstrates a smaller, more flexible payment model for connectivity. Instead of requiring one large recurring bill, the user can top up in small increments and keep service active only while prepaid credit remains.

## How It Works

1. The user connects a Freighter wallet on Stellar testnet.
2. The app reads the wallet's XLM balance from Stellar.
3. The user enters a receiver wallet and chooses how much XLM to load.
4. The app builds a Stellar payment transaction and sends the XLM top-up through Freighter.
5. After confirmation, the prepaid balance inside the app is credited.
6. The session meter consumes balance at a fixed XLM-per-MB rate and stops service automatically when balance runs out.

## How It Uses Stellar

- Uses **Stellar testnet**
- Uses **Freighter** for wallet connection and transaction signing
- Uses **native XLM payments** for prepaid top-ups
- Uses **Horizon account lookups** to read wallet balances and validate receiver accounts
- Uses **transaction submission + confirmation polling** so credit is only added after the payment lands successfully

Stellar is core to the product because the prepaid funding step is an actual on-chain payment, and the demo is built around small-value, real-time wallet interaction.

## Track

**Track 2 - Financial Inclusion & Everyday Payments**

## Tech Stack

- Framework: Next.js 15
- Language: TypeScript
- Styling: Tailwind CSS 4
- Wallet: `@stellar/freighter-api`
- Stellar SDK: `@stellar/stellar-sdk` v15
- Network: Stellar testnet

## Features

- Freighter wallet connect
- Accurate XLM balance display
- XLM prepaid top-up flow
- Dynamic preview of unlocked data before top-up
- Metered prepaid session dashboard
- Automatic stop when prepaid balance is exhausted

## Setup & Run

```bash
git clone [your-repo-url]
cd Proj2-PayAsYouGoInt
npm install
copy .env.example .env.local
npm run dev
```

Open:

```text
http://localhost:3000
```

### Environment Variables

Use `.env.example` as the base:

```env
NEXT_PUBLIC_NETWORK=testnet
NEXT_PUBLIC_SOROBAN_RPC=https://soroban-testnet.stellar.org
NEXT_PUBLIC_HORIZON_URL=https://horizon-testnet.stellar.org
NEXT_PUBLIC_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
NEXT_PUBLIC_SERVICE_WALLET=
NEXT_PUBLIC_PRICE_PER_MB=0.01
NEXT_PUBLIC_METER_TICK_MS=1500
NEXT_PUBLIC_MB_PER_TICK=1
```

## Demo Flow

1. Open the app locally
2. Connect Freighter
3. If needed, fund the wallet with Friendbot
4. Enter a second testnet wallet as the receiver
5. Load XLM prepaid balance
6. Start the session
7. Watch the meter deduct prepaid credit until it runs out

## Network Details

- Network: Stellar testnet
- Horizon URL: `https://horizon-testnet.stellar.org`
- Soroban RPC URL: `https://soroban-testnet.stellar.org`
- Contract IDs: N/A
- Asset issuers: N/A (uses native XLM)

## Repository Notes

- Main app entry: `src/app/page.tsx`
- Wallet connection: `src/hooks/useWallet.ts`
- Prepaid meter state: `src/hooks/usePrepaidSession.ts`
- Stellar payment helpers: `src/lib/payment.ts`, `src/lib/stellar.ts`

## Team

- [Jenny Hernandez] - [@jennyH25]

## Known Limitations

- Prepaid metering is enforced at the app layer for demo purposes
- No router or ISP hardware integration
- Receiver wallet is entered manually
- Uses testnet XLM rather than a production billing asset

## Next Steps

- Replace manual receiver setup with operator-side configuration
- Add a real ISP/admin dashboard
- Add real network enforcement hooks
- Support stablecoin settlement or off-ramp integrations for real deployments

## License

MIT
