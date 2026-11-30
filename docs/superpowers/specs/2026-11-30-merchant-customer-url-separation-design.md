# Design: Merchant & Customer URL Separation

Date: 2026-11-30
Status: Approved (user selected "Root + /merchant" structure and deep-linked IDs)

## Problem

The app currently has no Angular Router. Navigation is driven entirely by
`VoucherStoreService.activeScreen()` (signal) and the role toggle
(`setRole`). As a result, customer and merchant views share the same root
URL — the address bar never changes, links cannot be shared, refresh loses
the current screen, and browser back/forward does nothing.

## Goal

Give each area its own real, shareable URL:

- Customer area lives at the root (`/`, `/discover`, ...).
- Merchant area lives under `/merchant` with its own tabs.
- Deep links carry entity IDs (`/detail/:campaignId`, `/voucher/:code`) so
  refresh and shared links restore the exact view.

## Route Table

| Area | Route | Component | Store screen |
|---|---|---|---|
| Customer | `/` | `HomeDiscoveryComponent` | `home` |
| Customer | `/discover` | `VoucherCatalogComponent` | `discover` |
| Customer | `/detail/:campaignId` | `VoucherDetailComponent` | `detail` |
| Customer | `/wallet` | `MyVouchersComponent` | `wallet` |
| Customer | `/voucher/:code` | `VoucherQrComponent` (new) | `qr` |
| Customer | `/missions` | `MissionsComponent` | `missions` |
| Merchant | `/merchant` | `MerchantConsoleComponent` | `merchant-redeem` |
| Merchant | `/merchant/dashboard` | `MerchantConsoleComponent` | `merchant-dashboard` |
| Redirect | `**` | → `/` | — |

The QR fullscreen markup currently inlined in `app.component.html`
(lines 10–73) moves into a new `features/voucher-qr/voucher-qr.component`,
unchanged visually.

## Approach: Router-first with URL → store sync

Chosen over a full refactor (components reading route params directly and
deleting `activeScreen`) because it keeps every existing template
(`*ngIf="store.activeScreen() === ..."` and active-link classes) working
with near-zero churn.

### Files & Changes

1. **`src/app/app.routes.ts` (new)** — route table above, using
   standalone feature components. Empty path redirects are not needed;
   `path: ''` loads home directly. `pathMatch: 'full'` on `''`.

2. **`src/app/app.config.ts` (new)** —
   `provideRouter(routes)`; `main.ts` updated to
   `bootstrapApplication(AppComponent, { providers: [appConfig] })`.

3. **`src/app/app.component.ts` / `.html`** —
   - Template drops all `*ngIf` screen switching and the inline QR section;
     keeps `<app-navbar>` + `<router-outlet>`.
   - Component subscribes to `Router` events to sync URL → store:
     map first URL segment to `ActiveScreen` and to `UserRole`
     (`/merchant...` → `merchant`, otherwise `customer`).
     This keeps `activeScreen()` and `role()` consumers (navbar active
     classes, merchant tab highlight) untouched.

4. **`src/app/services/voucher-store.service.ts`** —
   - Inject `Router`; `navigate(screen)` maps screen → path and calls
     `router.navigate(...)` (scroll-to-top stays).
   - `openCampaignDetail(id)` → set `selectedCampaignId`, navigate
     `/detail/:id`.
   - `openVoucherQr(code)` → set `selectedVoucherCode`, navigate
     `/voucher/:code`.
   - `setRole(role)` → navigate `/merchant` or `/`
     (initial screen per role is now determined by the route itself, so
     the old `activeScreen.set` inside `setRole` goes away).
   - `activeScreen` / `role` become plain signals synced from router
     events (set by app component's subscription, never set imperatively
     elsewhere).

5. **`src/app/features/voucher-detail/voucher-detail.component.ts`** —
   read `:campaignId` route param on init → `store.selectedCampaignId.set(id)`
   so deep links/refresh restore the campaign.

6. **`src/app/features/voucher-qr/` (new)** —
   component + template moved from `app.component.html`; reads `:code`
   route param on init → `store.selectedVoucherCode.set(code)`.

7. **`src/app/features/merchant-console/`** — no logic change needed:
   its tab buttons already call `store.navigate('merchant-redeem' |
   'merchant-dashboard')`, which now resolves to `/merchant` and
   `/merchant/dashboard`; highlight still reads `activeScreen()`.

8. **`src/app/features/navbar/`**, **`home-discovery`**, **`voucher-catalog`**,
   **`my-vouchers`** — no template changes required (they call
   `store.navigate(...)`, `store.openCampaignDetail(...)`,
   `store.openVoucherQr(...)`, `store.setRole(...)` which now route).
   `my-vouchers.simulateAtCounter` keeps calling `store.setRole('merchant')`
   → lands on `/merchant`.

### Screen → Path Mapping

```
home             → /
discover         → /discover
detail           → /detail/:selectedCampaignId
wallet           → /wallet
qr               → /voucher/:selectedVoucherCode
missions         → /missions
merchant-redeem  → /merchant
merchant-dashboard → /merchant/dashboard
```

### URL → Screen Mapping (sync in app component)

```
'' or '/'            → home        (role: customer)
discover             → discover    (role: customer)
detail/:id           → detail      (role: customer)
wallet               → wallet      (role: customer)
voucher/:code        → qr          (role: customer)
missions             → missions    (role: customer)
merchant (exact)     → merchant-redeem     (role: merchant)
merchant/dashboard   → merchant-dashboard  (role: merchant)
```

## Error Handling

- Unknown campaign/voucher ID in URL: store's existing fallbacks already
  apply (`selectedCampaign` falls back to `featuredCampaign()`,
  `selectedVoucher` falls back to `vouchers()[0]`). No extra work.
- Unknown routes: `**` redirect to `/`.
- `NavigationEnd` is the only router event that triggers sync (ignore
  `NavigationStart` etc. to avoid intermediate states).

## Testing / Verification

- `ng build` (or `npx ng build`) must compile clean.
- Manual deep-link checks: `/`, `/discover`, `/detail/C-1001`,
  `/wallet`, `/voucher/PZ-LR50-8F3K-2Q9X`, `/missions`, `/merchant`,
  `/merchant/dashboard`, and a bogus path (should land on `/`).
- Navbar role switch: Customer ↔ Merchant updates URL and screen.
- Browser back/forward moves between real URLs.

## Out of Scope

- Route guards / auth (no auth exists in this demo).
- Lazy loading (small demo, eager is fine).
- Changing visuals, copy, or any component styling.
- `resetDemo()` behavior changes.
