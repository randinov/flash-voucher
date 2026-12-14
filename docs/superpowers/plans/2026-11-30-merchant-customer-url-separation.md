# Merchant & Customer URL Separation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the customer and merchant areas distinct, shareable, refresh-safe URLs by introducing the Angular Router (customer at root, merchant under `/merchant`, entity IDs in `detail`/`voucher` paths).

**Architecture:** Router-first cutover with URL → store sync. `VoucherStoreService` stays the single navigation API (`navigate`, `setRole`, `openCampaignDetail`, `openVoucherQr`) but internally calls `Router`. An `AppComponent` subscription maps every `NavigationEnd` URL back into the store's `activeScreen`/`role` signals so existing templates keep working unchanged.

**Tech Stack:** Angular 19 (standalone components, signals), `@angular/router` (already in package.json, currently unused), Tailwind-style utility classes, SCSS.

**Spec:** `docs/superpowers/specs/2026-11-30-merchant-customer-url-separation-design.md`

## Global Constraints

- Route table (verbatim from spec): `/` → home, `/discover`, `/detail/:campaignId`, `/wallet`, `/voucher/:code`, `/missions`, `/merchant`, `/merchant/dashboard`, `**` → redirect to `/`.
- No visual/copy changes of any screen. No auth guards, no lazy loading, no test framework (repo has none — verification is `npx ng build` plus manual `ng serve` URL checks per the spec; do NOT add a test framework).
- `VoucherStoreService` remains the only navigation API used by templates; no template calls `Router` directly.
- `role` and `activeScreen` signals are written only by the `AppComponent` router-events subscription (`syncFromUrl`), never imperatively elsewhere.
- Repo code style: standalone components, no code comments.
- Windows environment: run `rm`/`npx` via the bash tool from the repo root `flash-voucher-hunter-angular`.

---

### Task 1: Extract VoucherQrComponent (pure markup move)

**Files:**
- Create: `src/app/features/voucher-qr/voucher-qr.component.ts`
- Create: `src/app/features/voucher-qr/voucher-qr.component.html`
- Create: `src/app/features/voucher-qr/voucher-qr.component.scss`

**Interfaces:**
- Consumes: `VoucherStoreService` (public signals `selectedVoucher`, methods `navigate('wallet')`, getters `getMerchant`, `getCampaign`), `QrMatrixComponent` (`[code]`, `[size]` inputs).
- Produces: `VoucherQrComponent` standalone component with selector `app-voucher-qr` — Task 2 imports it in `app.routes.ts` and renders it via the route `voucher/:code`. Not referenced by anything yet in this task (compiles fine, renders nowhere).

- [ ] **Step 1: Create the component class**

`src/app/features/voucher-qr/voucher-qr.component.ts`:

```ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { QrMatrixComponent } from '../../shared/components/qr-matrix/qr-matrix.component';

@Component({
  selector: 'app-voucher-qr',
  standalone: true,
  imports: [CommonModule, QrMatrixComponent],
  templateUrl: './voucher-qr.component.html',
  styleUrls: ['./voucher-qr.component.scss'],
})
export class VoucherQrComponent {
  readonly store = inject(VoucherStoreService);
}
```

- [ ] **Step 2: Move the QR template**

`src/app/features/voucher-qr/voucher-qr.component.html` — exact copy of the `<section *ngIf="store.activeScreen() === 'qr'" ...>` block currently in `src/app/app.component.html` lines 11–73, with the `*ngIf` on the `<section>` removed (the router decides when this renders) and indentation dedented one level. Full content:

```html
<section class="qr-fullscreen-view px-4 py-8 flex items-center justify-center">
  <div class="w-full max-w-sm" *ngIf="store.selectedVoucher() as v">
    <div class="flex items-center justify-between text-white mb-5">
      <button
        type="button"
        (click)="store.navigate('wallet')"
        class="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center font-bold">
        ←
      </button>
      <span class="font-extrabold text-base">Voucher QR</span>
      <span class="w-9"></span>
    </div>

    <div class="bg-white rounded-[24px] p-6 text-center shadow-2xl">
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-extrabold text-[#17132B]">
          {{ store.getMerchant(store.getCampaign(v.campaignId)?.merchantId ?? '')?.name }}
        </span>
        <span class="bg-[#E7F7EE] text-[#12A150] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
          {{ v.status }}
        </span>
      </div>

      <h2 class="text-lg font-extrabold text-[#17132B] text-left mb-5">
        {{ store.getCampaign(v.campaignId)?.title }}
      </h2>

      <app-qr-matrix [code]="v.code" [size]="200"></app-qr-matrix>

      <div class="font-mono text-base font-extrabold tracking-wider text-[#17132B] mt-4">
        {{ v.code }}
      </div>

      <div class="grid grid-cols-3 gap-2 border-t border-dashed border-[#E8E5F2] pt-4 mt-5 text-left text-xs tabular-nums">
        <div>
          <span class="text-[10px] text-[#8C87A0] block">Expires</span>
          <strong class="font-bold text-[#D96B00]">{{ v.expiresAt }}</strong>
        </div>
        <div>
          <span class="text-[10px] text-[#8C87A0] block">Discount</span>
          <strong class="font-bold text-[#17132B]">{{ store.getCampaign(v.campaignId)?.discountText }}</strong>
        </div>
        <div>
          <span class="text-[10px] text-[#8C87A0] block">Min. txn</span>
          <strong class="font-bold text-[#17132B]">
            IDR {{ store.getCampaign(v.campaignId)?.minTransaction | number:'1.0-0' }}
          </strong>
        </div>
      </div>
    </div>

    <p class="text-center text-xs text-white/80 mt-4">
      ⓘ Show this QR to the cashier before payment
    </p>

    <button
      type="button"
      (click)="store.navigate('wallet')"
      class="w-full mt-5 bg-[#FFC21A] hover:bg-[#F5B400] text-[#17132B] font-extrabold text-sm py-3.5 rounded-2xl shadow-lg transition">
      Done
    </button>
  </div>
</section>
```

`app.component.html` is NOT touched in this task (its inline QR copy stays until Task 2 removes it).

- [ ] **Step 3: Move the QR style**

`src/app/features/voucher-qr/voucher-qr.component.scss` — copy of the only rule in `src/app/app.component.scss`:

```scss
.qr-fullscreen-view {
  min-height: calc(100vh - 64px);
  background: var(--fvh-purple-deep);
}
```

`--fvh-purple-deep` is a global CSS variable (defined in the global stylesheet), so the rule works from a component-scoped file.

- [ ] **Step 4: Build to verify it compiles**

Run: `npx ng build`
Expected: build completes successfully ("Application bundle generation complete", zero errors). The new component is tree-shaken into the bundle without breaking anything since nothing references it yet.

- [ ] **Step 5: Commit**

```bash
git add src/app/features/voucher-qr/
git commit -m "feat: extract voucher QR fullscreen view into standalone component"
```

---

### Task 2: Router cutover — real URLs for customer and merchant areas

**Files:**
- Create: `src/app/app.routes.ts`
- Create: `src/app/app.config.ts`
- Modify: `src/main.ts` (full rewrite, 4 lines)
- Modify: `src/app/app.component.ts` (full rewrite)
- Modify: `src/app/app.component.html` (full rewrite)
- Delete: `src/app/app.component.scss`
- Modify: `src/app/services/voucher-store.service.ts` (imports, add router, replace 4 methods)

**Interfaces:**
- Consumes: `VoucherQrComponent` from Task 1; all feature components listed in the route table.
- Produces: `provideRouter(routes)` bootstrapped app; `VoucherStoreService.navigate(screen: ActiveScreen)` / `setRole(role: UserRole)` now route internally (same public signatures — every existing template call site keeps working); `AppComponent.syncFromUrl` keeps `store.activeScreen()` / `store.role()` in sync with the URL for all existing template reads.

- [ ] **Step 1: Create the route table**

`src/app/app.routes.ts`:

```ts
import { Routes } from '@angular/router';
import { HomeDiscoveryComponent } from './features/home-discovery/home-discovery.component';
import { VoucherCatalogComponent } from './features/voucher-catalog/voucher-catalog.component';
import { VoucherDetailComponent } from './features/voucher-detail/voucher-detail.component';
import { MyVouchersComponent } from './features/my-vouchers/my-vouchers.component';
import { MissionsComponent } from './features/missions/missions.component';
import { MerchantConsoleComponent } from './features/merchant-console/merchant-console.component';
import { VoucherQrComponent } from './features/voucher-qr/voucher-qr.component';

export const routes: Routes = [
  { path: 'merchant/dashboard', component: MerchantConsoleComponent },
  { path: 'merchant', component: MerchantConsoleComponent },
  { path: 'discover', component: VoucherCatalogComponent },
  { path: 'detail/:campaignId', component: VoucherDetailComponent },
  { path: 'wallet', component: MyVouchersComponent },
  { path: 'voucher/:code', component: VoucherQrComponent },
  { path: 'missions', component: MissionsComponent },
  { path: '', pathMatch: 'full', component: HomeDiscoveryComponent },
  { path: '**', redirectTo: '' },
];
```

- [ ] **Step 2: Create the app config and bootstrap it**

`src/app/app.config.ts`:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

`src/main.ts` — full new content:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
```

- [ ] **Step 3: Rewrite AppComponent as router shell + URL sync**

`src/app/app.component.ts` — full new content:

```ts
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { VoucherStoreService } from './services/voucher-store.service';
import { NavbarComponent } from './features/navbar/navbar.component';
import { ActiveScreen, UserRole } from './types/voucher.types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavbarComponent, RouterOutlet],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => this.syncFromUrl(event.urlAfterRedirects));
  }

  private syncFromUrl(url: string): void {
    const segments = url.split('?')[0].split('/').filter(Boolean);
    const role: UserRole = segments[0] === 'merchant' ? 'merchant' : 'customer';
    this.store.role.set(role);
    this.store.activeScreen.set(this.screenFromSegments(segments));
  }

  private screenFromSegments(segments: string[]): ActiveScreen {
    if (segments[0] === 'merchant') {
      return segments[1] === 'dashboard' ? 'merchant-dashboard' : 'merchant-redeem';
    }
    switch (segments[0]) {
      case 'discover':
        return 'discover';
      case 'detail':
        return 'detail';
      case 'wallet':
        return 'wallet';
      case 'voucher':
        return 'qr';
      case 'missions':
        return 'missions';
      default:
        return 'home';
    }
  }
}
```

`src/app/app.component.html` — full new content:

```html
<app-navbar></app-navbar>

<router-outlet></router-outlet>
```

Delete `src/app/app.component.scss` (its only rule moved in Task 1):

```bash
rm src/app/app.component.scss
```

- [ ] **Step 4: Route the store navigation calls**

`src/app/services/voucher-store.service.ts` — change the `@angular/core` import to also pull `inject`, add the Router import, and add the router member. The top of the file becomes:

```ts
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
```

Add as the first member inside the class (above `readonly role`):

```ts
  private readonly router = inject(Router);
```

Replace the bodies of `setRole`, `navigate`, `openCampaignDetail`, and `openVoucherQr` (currently lines 123–141) with:

```ts
  setRole(role: UserRole): void {
    this.router.navigateByUrl(role === 'merchant' ? '/merchant' : '/');
  }

  navigate(screen: ActiveScreen): void {
    this.router.navigateByUrl(this.screenPath(screen));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private screenPath(screen: ActiveScreen): string {
    switch (screen) {
      case 'discover':
        return '/discover';
      case 'detail':
        return `/detail/${this.selectedCampaignId()}`;
      case 'wallet':
        return '/wallet';
      case 'qr':
        return `/voucher/${this.selectedVoucherCode()}`;
      case 'missions':
        return '/missions';
      case 'merchant-redeem':
        return '/merchant';
      case 'merchant-dashboard':
        return '/merchant/dashboard';
      default:
        return '/';
    }
  }

  openCampaignDetail(campaignId: string): void {
    this.selectedCampaignId.set(campaignId);
    this.navigate('detail');
  }

  openVoucherQr(code: string): void {
    this.selectedVoucherCode.set(code);
    this.navigate('qr');
  }
```

Nothing else in the service changes. All template call sites (`navbar`, `home-discovery`, `voucher-catalog`, `voucher-detail`, `my-vouchers`, `merchant-console`) keep calling these same methods with the same arguments — zero template edits.

- [ ] **Step 5: Build to verify it compiles**

Run: `npx ng build`
Expected: build completes successfully, zero errors. Watch for unused-import errors on the removed feature-component imports in `app.component.ts` (they must all be gone except `NavbarComponent` and `RouterOutlet`).

- [ ] **Step 6: Manual smoke test of all URLs**

Run: `npx ng serve`
Open http://localhost:4200 and check, in order:

| Action | Expected URL | Expected screen |
|---|---|---|
| Load app | `/` | Home discovery |
| Click "Discover" nav | `/discover` | Catalog |
| Click any campaign card | `/detail/C-1001` (or clicked id) | Voucher detail |
| Click "Open Wallet" (detail) or Wallet nav | `/wallet` | My vouchers |
| Click "Show QR" on a voucher | `/voucher/<code>` | Fullscreen QR |
| Click Done / back arrow | `/wallet` | My vouchers |
| Click "Missions" | `/missions` | Missions |
| Click "Merchant" in navbar role switch | `/merchant` | Merchant console, Redeem tab active |
| Click "Dashboard" tab | `/merchant/dashboard` | Merchant console, Dashboard tab active |
| Click "Customer" role switch | `/` | Home discovery |
| Navigate to http://localhost:4200/nope | redirects to `/` | Home discovery |
| Press browser Back | previous URL | matching screen |

Also confirm: browser refresh on any URL lands on the same screen, and the navbar active-link highlighting follows the current screen. Deep-link IDs are restored properly only after Task 3 — in this task, a hard refresh on `/detail/C-1003` shows the fallback campaign (expected per spec's interim fallback).

Stop the dev server (Ctrl+C) when done.

- [ ] **Step 7: Commit**

```bash
git add src/app/app.routes.ts src/app/app.config.ts src/main.ts src/app/app.component.ts src/app/app.component.html src/app/services/voucher-store.service.ts
git add -A src/app/app.component.scss
git commit -m "feat: route customer and merchant areas to distinct URLs"
```

---

### Task 3: Deep-link restoration from route params

**Files:**
- Modify: `src/app/features/voucher-detail/voucher-detail.component.ts`
- Modify: `src/app/features/voucher-qr/voucher-qr.component.ts`

**Interfaces:**
- Consumes: route params `:campaignId` (route `detail/:campaignId`) and `:code` (route `voucher/:code`) from Task 2; `ActivatedRoute.snapshot.paramMap` from `@angular/router`; `store.selectedCampaignId` / `store.selectedVoucherCode` signals.
- Produces: refresh-safe and shareable deep links — `/detail/C-1003` shows campaign C-1003, `/voucher/PZ-LR50-8F3K-2Q9X` shows that voucher's QR. Unknown IDs fall back to the store's existing defaults (`selectedCampaign` → `featuredCampaign()`, `selectedVoucher` → `vouchers()[0]`).

- [ ] **Step 1: Read the campaign ID param in VoucherDetailComponent**

`src/app/features/voucher-detail/voucher-detail.component.ts` — full new content:

```ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';

@Component({
  selector: 'app-voucher-detail',
  standalone: true,
  imports: [CommonModule, CampaignArtworkComponent],
  templateUrl: './voucher-detail.component.html',
  styleUrls: ['./voucher-detail.component.scss'],
})
export class VoucherDetailComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  private readonly route = inject(ActivatedRoute);
  favorited = false;
  feedbackMessage = '';

  ngOnInit(): void {
    const campaignId = this.route.snapshot.paramMap.get('campaignId');
    if (campaignId) {
      this.store.selectedCampaignId.set(campaignId);
    }
  }

  get merchant() {
    return this.store.getMerchant(this.store.selectedCampaign().merchantId);
  }

  onClaim(campaignId: string): void {
    const res = this.store.claimVoucher(campaignId);
    this.feedbackMessage = res.message;
  }
}
```

- [ ] **Step 2: Read the voucher code param in VoucherQrComponent**

`src/app/features/voucher-qr/voucher-qr.component.ts` — full new content:

```ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { QrMatrixComponent } from '../../shared/components/qr-matrix/qr-matrix.component';

@Component({
  selector: 'app-voucher-qr',
  standalone: true,
  imports: [CommonModule, QrMatrixComponent],
  templateUrl: './voucher-qr.component.html',
  styleUrls: ['./voucher-qr.component.scss'],
})
export class VoucherQrComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('code');
    if (code) {
      this.store.selectedVoucherCode.set(code);
    }
  }
}
```

- [ ] **Step 3: Build to verify it compiles**

Run: `npx ng build`
Expected: build completes successfully, zero errors.

- [ ] **Step 4: Manual deep-link verification**

Run: `npx ng serve`
Check each of these by loading the URL directly (fresh load / refresh, not in-app click):

- http://localhost:4200/detail/C-1003 — shows campaign C-1003's title/merchant, not the C-1001 default. Then click Claim and confirm it claims for that campaign.
- http://localhost:4200/detail/C-9999 (unknown id) — shows the featured campaign fallback, no crash.
- http://localhost:4200/voucher/PZ-LR50-8F3K-2Q9X — QR screen shows code `PZ-LR50-8F3K-2Q9X` in the mono font line.
- http://localhost:4200/voucher/XXXX (unknown code) — falls back to the first voucher in the store, no crash.
- Click an in-app flow again (Home → campaign card → detail → Claim → Open Wallet → Show QR) to confirm no regression from the param reading.

Stop the dev server (Ctrl+C) when done.

- [ ] **Step 5: Commit**

```bash
git add src/app/features/voucher-detail/voucher-detail.component.ts src/app/features/voucher-qr/voucher-qr.component.ts
git commit -m "feat: restore detail and QR views from URL params for deep links"
```

---

## Final Verification (whole feature)

- `npx ng build` — zero errors.
- Full URL matrix from the spec works: `/`, `/discover`, `/detail/:id`, `/wallet`, `/voucher/:code`, `/missions`, `/merchant`, `/merchant/dashboard`, bogus path → `/`.
- Navbar role switch Customer ↔ Merchant changes the URL area; browser back/forward navigates real URLs.
- No visual difference on any screen compared to before (screens render identically).
