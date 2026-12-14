# FlashVoucherHunter — Angular 19 + Tailwind + BEM SCSS

Complete modular Angular 19 implementation of **FlashVoucherHunter** covering Desktop (`A1–A6`) and Mobile (`B1–B6`) views from the Participant Brief.

## Quick Start
```bash
npm install
npm start
```

## Docker
```bash
docker build -t flash-voucher-hunter .
docker run -p 4200:80 flash-voucher-hunter
```
Multi-stage build: `node:22-alpine` builds to `dist/flash-voucher-hunter-angular/browser/`, `nginx:alpine` serves it with SPA fallback, gzip, and cache headers (see `nginx.conf`).

## Architecture
- **Design Tokens:** `src/styles/_tokens.scss`
- **State Management:** Angular Signals (`src/app/services/voucher-store.service.ts`)
- **Seed Data:** Chapter 3.2 Merchants, Campaigns, Vouchers & Redemption Logs (`src/app/data/flash-voucher.data.ts`)
- **Styling:** Hybrid Tailwind CSS utilities + strict BEM SCSS (`block__element--modifier`)
