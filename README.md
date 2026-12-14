# FlashVoucherHunter — Angular 19 + Tailwind + BEM SCSS

Modular Angular 19 implementation of **FlashVoucherHunter** covering Desktop (`A1–A6`) and Mobile (`B1–B6`) views from the Participant Brief, with cashier & manager flows wired to the Go REST API.

## Quick Start

```bash
npm ci        # Node.js 22 LTS
npm start     # http://localhost:4200
```

## Docker
```bash
docker build -t flash-voucher-hunter .
docker run -p 4200:80 flash-voucher-hunter
```
Multi-stage build: `node:22-alpine` builds to `dist/flash-voucher-hunter-angular/browser/`, `nginx:alpine` serves it with SPA fallback, gzip, and cache headers (see `nginx.conf`).

## Architecture

- **Design Tokens:** `src/styles/_tokens.scss`
- **State Management:** Angular Signals (`src/app/services/voucher-store.service.ts`) — customer catalog/wallet remains in-memory fixtures
- **Merchant Redemption:** `src/app/features/merchant-redemption/` — port, API + in-memory adapters, DTO→domain mapper
- **Manager Analytics:** `src/app/features/manager-analytics/` — KPI dashboard at `/manager/dashboard`
- **Styling:** Hybrid Tailwind CSS utilities + strict BEM SCSS (`block__element--modifier`)

## Ticket Status (`07-implementation-tickets`)

- [x] `fe2/feat-2` — Merchant Cashier Counter & Redemption History UI
- [x] `fe2/feat-4` — Merchant Manager Dashboard & Customer Filter UI
