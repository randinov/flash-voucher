# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm ci` — install locked dependencies. Use Node.js 22 LTS (compatible with Angular 19 and `sharp`).
- `npm start` — Angular dev server at `http://localhost:4200`.
- `npm run build` — build to `dist/flash-voucher-hunter-angular/browser/`. If Google Fonts cannot be fetched during font inlining, use `npm run build -- --optimization=false` for a local build check.
- Route smoke test: start `npm start -- --port 4300`, then run `node scripts/verify-routes.mjs` in another terminal. Requires installed Microsoft Edge (`playwright-core`, `msedge` channel). Set `APP_URL` for another server origin. The script covers deep links, in-app navigation, and browser Back. No lint target is configured.
- Unit checks: `node --test "src/**/*.test.ts"` (Node's built-in runner, no framework). Tests cover the pure modules (`wib-time.ts`, `auth-seed.ts`, `auth-session.mapper.ts`); they import with explicit `.ts` extensions and `import type` so Node's type stripping can run them.
- Mobile visual comparison: with the same server and Edge, run `node scripts/capture.mjs`, then `node scripts/compare.mjs`. These overwrite generated images in `shots/`; comparison uses B1–B4 reference images in `design/` and reports pixel mismatch, not pass/fail.

## Architecture

- FlashVoucherHunter is a standalone Angular 19 browser demo for the participant brief's desktop A1–A6 and mobile B1–B6 screens. `docs/PLAN-REFERENCE.md` describes the broader product; its Go API, PostgreSQL, and JWT/RBAC are not implemented here.
- `src/main.ts` bootstraps `AppComponent` with `app.config.ts`. `app.routes.ts` maps URLs to standalone feature components. Customer screens live at `/`, `/discover`, `/detail/:campaignId`, `/wallet`, `/voucher/:code`, and `/missions`; `/merchant` and `/merchant/dashboard` share one console. `AppComponent` derives `VoucherStoreService.role` and `activeScreen` from the URL after navigation, driving the navbar and merchant tab. When changing routes, keep `app.routes.ts`, the root URL-to-screen mapping, and the store's `screenPath()` in sync. Detail and QR screens read route params into store selection on init.
- `src/app/services/voucher-store.service.ts` is the shared signal store. It clones fixtures from `src/app/data/flash-voucher.data.ts` and owns catalog filtering, campaign countdown, voucher claims, validation, redemption logs, and loyalty points. Customer and merchant flows share these in-memory records; a reload resets them.
- `/login` hides the app navbar and uses `AuthPort`, bound in `app.config.ts` to `InMemoryAuthAdapter` (mock) or `ApiAuthAdapter` (`POST ${environment.apiBaseUrl}/auth/login`), selected by `environment.useMockAuth` in `src/environments/environment.ts` (`true` until `apps/api` runs at `localhost:8080`). Seeded users: `customer1` / `cashier1` / `manager1` / `admin1`, password `demo123`. Quick Demo Login buttons use `demo_code` (`U-2001`, `U-3001`, `U-3002`, `U-9001`) via `DEMO_PERSONAS` in `src/app/features/auth/domain/auth-seed.ts`. Login routes into the customer or merchant UI; there is no persisted session, route guard, or interceptor yet. The URL-derived role controls presentation, not authorization.
- Times follow `AGENTS.md`: store/transmit epoch seconds, format only at the UI with `formatWibTime` / the standalone `wibTime` pipe (`src/app/shared/wib-time.ts`, `wib-time.pipe.ts`), which uses `new Date(ts * 1000)` and `Asia/Jakarta`. Existing fixture labels in `flash-voucher.data.ts` are preformatted strings, not epochs.
- Styling combines Tailwind utility classes with strict BEM component SCSS (`block__element--modifier`). Global styles and Tailwind directives live in `src/styles/styles.scss`; shared design tokens live in `src/styles/_tokens.scss`.
