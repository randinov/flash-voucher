# FlashVoucherHunter — Angular 19 + Tailwind + BEM SCSS

Modular Angular 19 implementation of **FlashVoucherHunter** covering Desktop (`A1–A6`) and Mobile (`B1–B6`) views from the Participant Brief, with cashier & manager flows wired to the Go REST API.

## Quick Start

```bash
npm ci        # Node.js 22 LTS
npm start     # http://localhost:4200
```

Open `/login` — Quick Demo Login personas: `U-2001` (Customer), `U-3001` (Cashier), `U-3002` (Manager), `U-9001` (Admin). Standard login uses `username` + password `demo123`.

## Backend API Integration

All HTTP goes through `src/app/shared/api-client.ts` (auto-prefixes `/api/v1`, `Authorization: Bearer <JWT>`, standard error envelope `{ "error": { "code", "message" } }`). Configure in `src/environments/environment.ts`:

| Flag | `false` (default) | `true` |
| :--- | :--- | :--- |
| `apiBaseUrl` | Go API origin (e.g. trycloudflare tunnel); `/api/v1` appended automatically | — |
| `useMockAuth` | `POST /api/v1/auth/login` | in-memory personas |
| `useMockMerchantData` | validate / redeem / redemptions / analytics hit the API (contracts `07`–`09`, `11`) | in-memory fixtures |

Ports & adapters (bound in `app.config.ts`): `AuthPort`, `MerchantRedemptionPort`, `MerchantAnalyticsPort` (API / in-memory each), `ClaimsPort` (in-memory, Feat. 1 mock). The JWT session lives in `features/auth/application/auth-session.store.ts`.

Cashier badges follow contract `07` priority order: `NOT FOUND` → `WRONG MERCHANT` → `ALREADY USED` → `EXPIRED` → `BELOW MIN.`. All timestamps render as `HH:mm WIB` (`Asia/Jakarta`).

## Commands

- `npm run build` — production build to `dist/`
- `node --test "src/**/*.test.ts"` — unit tests for pure modules (`wib-time`, `auth-seed`, `auth-session.mapper`, `voucher-validation`, `redemption.mapper`)
- Route smoke test: `npm start -- --port 4300`, then `node scripts/verify-routes.mjs`

## Architecture

- **Design Tokens:** `src/styles/_tokens.scss`
- **State Management:** Angular Signals (`src/app/services/voucher-store.service.ts`) — customer catalog/wallet remains in-memory fixtures
- **Merchant Redemption:** `src/app/features/merchant-redemption/` — port, API + in-memory adapters, DTO→domain mapper
- **Manager Analytics:** `src/app/features/manager-analytics/` — KPI dashboard at `/manager/dashboard`
- **Styling:** Hybrid Tailwind CSS utilities + strict BEM SCSS (`block__element--modifier`)

## Ticket Status (`07-implementation-tickets`)

- [x] `fe2/feat-2` — Merchant Cashier Counter & Redemption History UI
- [x] `fe2/feat-4` — Merchant Manager Dashboard & Customer Filter UI
