# Privy Wallets + Machines Quickstart

Minimal reference app for teams using Privy embedded wallets and adding Machines cards through `/partner/v1`.

## Introduction

This quickstart shows a complete end-user flow:

- Sign in with Privy email auth
- Create a Machines partner session
- Complete KYC + terms
- Create and manage virtual cards
- Add funds and submit withdrawals

## Deploy

Deploy to Vercel and configure environment variables in the project settings.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmachines-cash%2Fprivy-machines-cards-example)

## Setup

1. Clone and install:

```bash
git clone https://github.com/machines-cash/privy-machines-cards-example.git
cd privy-machines-cards-example
npm install
```

2. Create local env file:

```bash
cp .env.example .env.local
```

3. Fill required variables:

- `NEXT_PUBLIC_PRIVY_APP_ID`
- `MACHINES_PARTNER_BASE_URL`
- `MACHINES_PARTNER_API_KEY`

4. Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Reference

### Client

- `NEXT_PUBLIC_PRIVY_APP_ID`
- `NEXT_PUBLIC_PRIVY_DEFAULT_CHAIN` (default: `base-sepolia`)
- `NEXT_PUBLIC_EVM_RUSD_TOKEN` (default: sandbox rUSD on Base Sepolia)

### Server

- `MACHINES_PARTNER_BASE_URL`
- `MACHINES_PARTNER_API_KEY`
- `MACHINES_PARTNER_DEFAULT_SCOPES`
- `MACHINES_PARTNER_EXTERNAL_USER_PREFIX` (optional)

## Build and Tests

```bash
npm run build
npm test
```

## Security Notes

- Keep partner keys server-side only.
- Do not commit live keys.
- Use staging/dev first, then production rollout.
