# Flash Voucher Hunter — Docs Plan Reference

> **Event:** SALT Hackathon 2026 · **Soal:** Flash Voucher Hunter
> **Stack:** Angular (`apps/web`) · Golang (`apps/api`) · PostgreSQL · JWT (HS256) + RBAC
> **Sumber:** `hackaton-2026-latihan-prep` (00-guidelines … 07-implementation-tickets)

---

## 1. Ringkasan Produk

**Flash Voucher Hunter** adalah platform promosi *time-boxed* yang menghubungkan dua sisi pasar:

1. **Customers** — mencari diskon bernilai tinggi dari merchant *Lifestyle, Retail, F&B* melalui *flash drop* berkuota terbatas.
2. **Merchants** — menarik kunjungan fisik nyata (*real store visits*) di jam sepi tanpa antrean liar.

**Main User Flow:**
`Customer Login` → `Browse & View Campaign Detail` → `Atomic Claim Voucher` → `My Vouchers (QR & Readable Code)` → `Merchant Cashier Validate Code` → `Input Bill Amount & Confirm Redemption` → `Merchant Review History & Dashboard`

**Differentiators (2 core):**
1. **Zero-Oversell Concurrency Guarantee** — klaim voucher pakai PostgreSQL `SELECT ... FOR UPDATE` + `UNIQUE(campaign_id, customer_id)`, dibuktikan skrip uji konkurensi otomatis.
2. **2-Step Cashier Redemption with Attempt Audit** — kasir validasi kode → input `Bill Amount` → sistem mencatat semua *redemption attempts* (`REDEEMED`, `BELOW MIN.`, `ALREADY USED`) tanpa menghanguskan voucher yang hanya kurang minimum transaksi.

---

## 2. Ubiquitous Language (Domain)

| Istilah | Definisi | Hindari |
| :--- | :--- | :--- |
| **Merchant** | Bisnis lifestyle/retail/F&B dengan satu atau lebih outlet fisik | Store, vendor, seller, partner |
| **Outlet** | Cabang fisik merchant tempat voucher bisa diredeem | Branch, shop, counter |
| **Campaign** | Event promosi time-boxed dari merchant dengan Allocation tetap, benefit diskon, dan Minimum Transaction | Promo, deal, event, flash sale |
| **Allocation** | Jumlah maksimal voucher yang boleh diterbitkan campaign seumur hidupnya | Quota, stock, limit, inventory |
| **Voucher** | Hak unik sekali pakai dengan kode human-readable + QR, diterbitkan ke customer spesifik setelah Claim sukses | Coupon, ticket, promo code |
| **Customer** | End user login yang menemukan campaign, klaim voucher, dan menunjukkannya di outlet | User, buyer, hunter |
| **Merchant Cashier** | Staf merchant yang ditugaskan di outlet, memvalidasi & meredeem voucher di kasir | Staff, operator, clerk |
| **Merchant Manager** | Representatif merchant dengan visibilitas lintas outlet untuk review performa campaign & konversi redemption | Owner, admin, supervisor |
| **Platform Admin** | Operator platform yang mengelola merchant, campaign, dan activity records | Superadmin, moderator |
| **Claim** | Customer mengambil 1 voucher unik dari campaign LIVE, mengonsumsi 1 unit Allocation secara permanen | Grab, book, reserve |
| **Validation** | Pengecekan read-only oleh kasir apakah voucher layak dihormati | Verification, scan, lookup |
| **Redemption** | Tindakan ireversibel kasir menghormati voucher ACTIVE terhadap bill yang memenuhi syarat di outlet | Use, checkout, burn |
| **Redemption Attempt** | Setiap Validation/Redemption submission di kasir, termasuk yang ditolak (below min, already used) | Transaction, log |
| **Bill Amount** | Total belanja pre-discount yang diinput kasir saat Redemption untuk cek Minimum Transaction | Order total, payment |
| **Minimum Transaction** | Bill Amount terendah agar voucher bisa diredeem | Min spend, threshold |
| **WIB** | Western Indonesia Time (UTC+7), timezone kanonik semua periode campaign & expiry voucher | Local time, Jakarta time |

---

## 3. Personas & Akun Demo (Seed)

Password semua user seed: **`password123`**

| ID | Nama | Email | Role | Merchant / Outlet |
| :--- | :--- | :--- | :--- | :--- |
| `U-2001` | Rani Wulandari | `rani.w@example.com` | `customer` | — |
| `U-2002` | Bagas Pratama | `bagas.p@example.com` | `customer` | — |
| `U-2003` | Mei Lin | `mei.lin@example.com` | `customer` | — |
| `U-2004` | Andi Saputra | `andi.s@example.com` | `customer` | — |
| `U-2005` | Sari Dewi | `sari.d@example.com` | `customer` | — |
| `U-3001` | Dewi Wahyuni | `dewi@pizzapalazzo.example` | `merchant_cashier` | M-01 / O-01 (Senayan City) |
| `U-3002` | Hendra Gunawan | `hendra@pizzapalazzo.example` | `merchant_manager` | M-01 |
| `U-9001` | Platform Admin | `admin@flashvoucherhunter.example` | `platform_admin` | — |

**Merchant seed:** M-01 Pizza Palazzo (F&B, 12 outlet) · M-02 Kopi Senja (F&B, 28) · M-03 Sushi Hanabi (F&B, 6) · M-04 Urban Stride (Retail, 9) · M-05 Glow Lab (Lifestyle, 15)

**Campaign seed (relative-time, langsung LIVE saat demo):**

| ID | Merchant | Title | Diskon | Min Trans | Allocation | Status saat seed |
| :--- | :--- | :--- | :--- | ---: | ---: | :--- |
| `C-1001` | M-01 | Lunch Rush – Pizza 50% | 50% OFF | 100.000 | 100 (claimed 3) | **LIVE** |
| `C-1002` | M-02 | Afternoon Latte – Buy 1 Get 1 | BOGO | 45.000 | 500 (claimed 1) | **LIVE** |
| `C-1003` | M-03 | Omakase Set – 30% Off | 30% OFF | 250.000 | 80 | UPCOMING (+1 jam) |
| `C-1004` | M-04 | Weekend Drop – IDR 150K Off | IDR 150K OFF | 899.000 | 60 | UPCOMING (+1 hari) |
| `C-1005` | M-05 | Skincare Hour – 40% Off | 40% OFF | 200.000 | 150 | ENDED |

**Voucher seed:** U-2005 (`PZ-LR50-8F3K-2Q9X`, ACTIVE) · U-2002 (`PZ-LR50-7M1D-4B6N`, REDEEMED) · U-2003 (`PZ-LR50-4T8C-1H5V`, REDEEMED) · U-2001 (`KS-LAT1-3Z7P-9R2W`, ACTIVE) · U-2004 (`GL-SK40-9A5H-6Q3L`, EXPIRED). **Rani (U-2001) sengaja belum klaim C-1001 agar bisa live demo klaim.**

---

## 4. Struktur Repository (Template Prep)

| Directory | Category | Isi |
| :--- | :--- | :--- |
| `00-guidelines/` | Guidelines & Playbook | Hackathon Workflow Guidelines v2 (PDF), SA Playbook, Team Roster |
| `01-specification/` | Domain & SRS | `CONTEXT.md` (ubiquitous language), `SPEC.md` (problem, user stories, AC) |
| `02-architecture/` | HLD & LLD | `ARCHITECTURE.md`, `LLD.md`, diagram |
| `03-database/` | Database SQL | `schema.sql` (DDL), `seeds.sql` (demo data) |
| `04-api-contract/` | API Contract | 7 endpoint `.md` + index & error codes |
| `05-sequence-diagrams/` | PlantUML | flow end-to-end + per-endpoint |
| `06-ui-prototype/` | UI Prototype | wireframe / interactive HTML |
| `07-implementation-tickets/` | Execution Backlog | task & checklist per iterasi (Loop 1–3) |
| `template/` | Office Templates | Master `.docx` (SRS, HLD, LLD) & `.pptx` |

**Monorepo target:** `apps/web` (Angular), `apps/api` (Golang), `infra/` (Docker Compose), `Makefile` (`make up` / `make seed` / `make test` / `make deploy`).

---

## 5. Feature Breakdown & Prioritization

Prinsip *Hackathon Workflow Guidelines v2* (hal. 21–24): **5x iterasi build paralel** — Pair A (`FE1+BE1`), Pair B (`FE2+BE2`), 1 QA. Jalur **P0 tercepat** sebelum *Internal Demo* jam `4:00`.

| Iterasi | Pair | Window (build / QA) | Feature | Req IDs | Priority | Done |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: |
| Feat. 1 | Pair A | `1:30–2:30` (QA `2:30–3:00`) | **Auth/RBAC + Discovery & Detail Minimal** — login (JWT + Quick Demo Login), daftar campaign (Live/Upcoming/Ended), detail promo, countdown & sisa kuota | `PLT-06`, `CUS-01`, `CUS-03`, `CUS-04`, `CUS-06` | **P0** | 3:00 |
| Feat. 2 | Pair B | `1:30–3:30` (QA `3:30–4:00`) | **Atomic Claim Engine + My Vouchers & QR** — `POST /campaigns/{id}/claims` dengan `SELECT ... FOR UPDATE`, `409 ALREADY_CLAIMED`, wallet My Vouchers (ACTIVE/REDEEMED/EXPIRED), QR + kode teks | `CUS-05`, `CUS-07`–`CUS-09`, `PLT-01`–`PLT-03`, `PLT-05`, `PLT-08` | **P0** | 4:00 |
| Feat. 3 | Pair A | `3:00–4:00` (QA `4:00–4:30`) | **Merchant Validation & Redemption (Manual Code First)** — halaman kasir input kode, validasi kelayakan, input `Bill Amount`, confirm redemption atomik (single-use) | `MER-01`–`MER-03`, `PLT-04` | **P0** | 4:30 |
| Feat. 4 | Pair B | `4:00–5:00` (QA `5:00–5:30`) | **Merchant History, Dashboard & Audit Trail** — riwayat redemption attempts, Campaign Performance Dashboard (Allocated/Claimed/Redeemed/Conversion), Search & Filter Discovery | `MER-04`, `MER-05`, `PLT-07`, `ADD-07`, `CUS-02` | **P1** | 5:30 |
| Feat. 5 | Pair A | `4:30–5:30` (QA `5:30–6:00`) | **Concurrency Proof + Polish / Differentiator** — skrip uji konkurensi otomatis, camera QR scanner (opsional), UI polish, 1 differentiator ringan (Share/Favorite) | `PLT-08`, `Sec 6.5`, `ADD-02`/`ADD-08` | P1/P2 | 6:00 |

**Cut-Scope Policy:** Item `P2` (`ADD-01`..`ADD-06`) dan *camera QR scanner* dipotong otomatis jika melewati checkpoint `4:00` atau `5:30`.

---

## 6. Business Rules & Asumsi Terdokumentasi (Brief Bab 3.1)

| Topik | Terbuka di Brief | Keputusan Tim |
| :--- | :--- | :--- |
| **Customer Eligibility** | Jumlah voucher per customer per campaign belum diputuskan | **Maks 1 voucher/customer/campaign** via `UNIQUE(campaign_id, customer_id)`. Request ke-2 → `409 ALREADY_CLAIMED` + data voucher eksisting |
| **Merchant Outlets** | Outlet mana yang menerima campaign masih didiskusikan | **Semua outlet milik merchant campaign.** Saat redeem, catat `outlet_id` tempat kasir bertugas (`U-3001` → Senayan City) |
| **Minimum Transaction** | Bagaimana `Bill Amount` masuk ke platform masih terbuka | **Kasir input `Bill Amount` (pre-diskon) manual** saat konfirmasi. Di bawah minimum → tolak `BELOW MIN.`, catat attempt, **voucher tetap `ACTIVE`** |
| **Schedule & Multi-Day Expiry** | Expiry multi-hari & jam demo vs WIB (`12:00–12:15`) | Timestamp disimpan & dikirim sebagai **Unix Timestamp (`BIGINT` epoch seconds)**, diformat ke **WIB (Asia/Jakarta)** di UI. Voucher expire `23:59:59 WIB` tanggal campaign berakhir. `make seed` set jadwal relatif agar `Lunch Rush` langsung `LIVE` |
| **QR Payload** | Isi data dalam QR belum ditentukan | QR meng-encode **kode voucher langsung** (`PZ-LR50-8F3K-2Q9X`) agar alur scan & input manual pakai payload & endpoint validasi identik |

---

## 7. Database Schema (PostgreSQL — Canonical)

Semua kolom datetime = **Unix Timestamp (`BIGINT` epoch seconds)**.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Merchants
CREATE TABLE merchants (
    id            VARCHAR(32) PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    category      VARCHAR(80)  NOT NULL,
    description   TEXT         NOT NULL DEFAULT '',
    opening_hours VARCHAR(64)  NOT NULL DEFAULT '10:00 – 22:00 WIB',
    rating        NUMERIC(2,1) NOT NULL DEFAULT 4.5,
    review_count  INTEGER      NOT NULL DEFAULT 0,
    outlet_count  INTEGER      NOT NULL DEFAULT 1,
    badge_color   VARCHAR(16)  NOT NULL DEFAULT '#3D1A8C',
    created_at    BIGINT       NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT
);

-- 2. Outlets
CREATE TABLE outlets (
    id          VARCHAR(32) PRIMARY KEY,
    merchant_id VARCHAR(32)  NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    name        VARCHAR(150) NOT NULL,
    city        VARCHAR(80)  NOT NULL DEFAULT 'Jakarta',
    address     TEXT         NOT NULL DEFAULT '',
    created_at  BIGINT       NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT
);

-- 3. Users (4 role)
CREATE TABLE users (
    id            VARCHAR(32) PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(32)  NOT NULL CHECK (role IN ('customer', 'merchant_cashier', 'merchant_manager', 'platform_admin')),
    merchant_id   VARCHAR(32)  NULL REFERENCES merchants(id) ON DELETE SET NULL,
    outlet_id     VARCHAR(32)  NULL REFERENCES outlets(id)   ON DELETE SET NULL,
    created_at    BIGINT       NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT
);

-- 4. Campaigns
CREATE TABLE campaigns (
    id                 VARCHAR(32)  PRIMARY KEY,
    merchant_id        VARCHAR(32)  NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    code_prefix        VARCHAR(16)  NOT NULL,
    title              VARCHAR(200) NOT NULL,
    discount_type      VARCHAR(16)  NOT NULL CHECK (discount_type IN ('PERCENT', 'FIXED', 'BOGO')),
    discount_value     INTEGER      NOT NULL DEFAULT 0,
    discount_label     VARCHAR(64)  NOT NULL,
    min_transaction    BIGINT       NOT NULL DEFAULT 0 CHECK (min_transaction >= 0),
    allocation         INTEGER      NOT NULL CHECK (allocation > 0),
    claimed_count      INTEGER      NOT NULL DEFAULT 0 CHECK (claimed_count >= 0 AND claimed_count <= allocation),
    starts_at          BIGINT       NOT NULL,
    ends_at            BIGINT       NOT NULL,
    voucher_expires_at BIGINT       NOT NULL,
    terms              TEXT         NOT NULL DEFAULT '',
    created_at         BIGINT       NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT,
    CHECK (ends_at > starts_at)
);

-- 5. Vouchers (max 1 per customer per campaign)
CREATE TABLE vouchers (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    code        VARCHAR(32) NOT NULL UNIQUE,
    campaign_id VARCHAR(32) NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    customer_id VARCHAR(32) NOT NULL REFERENCES users(id)     ON DELETE CASCADE,
    status      VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REDEEMED', 'EXPIRED')),
    claimed_at  BIGINT      NOT NULL,
    expires_at  BIGINT      NOT NULL,
    redeemed_at BIGINT      NULL,
    UNIQUE (campaign_id, customer_id)
);

-- 6. Redemptions (sukses + attempt gagal, untuk audit)
CREATE TABLE redemptions (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    voucher_id   UUID        NOT NULL REFERENCES vouchers(id)  ON DELETE CASCADE,
    campaign_id  VARCHAR(32) NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    merchant_id  VARCHAR(32) NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    outlet_id    VARCHAR(32) NOT NULL REFERENCES outlets(id)   ON DELETE CASCADE,
    redeemed_by  VARCHAR(32) NOT NULL REFERENCES users(id)     ON DELETE CASCADE,
    bill_amount  BIGINT      NOT NULL DEFAULT 0 CHECK (bill_amount >= 0),
    result       VARCHAR(32) NOT NULL CHECK (result IN ('REDEEMED', 'BELOW_MIN', 'ALREADY_USED', 'EXPIRED', 'WRONG_MERCHANT')),
    attempted_at BIGINT      NOT NULL
);

-- 7. Activity Records (audit trail)
CREATE TABLE activity_records (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id    VARCHAR(32) NULL REFERENCES users(id) ON DELETE SET NULL,
    action      VARCHAR(64) NOT NULL,
    entity_type VARCHAR(32) NOT NULL,
    entity_id   VARCHAR(64) NOT NULL,
    metadata    JSONB       NOT NULL DEFAULT '{}'::jsonb,
    created_at  BIGINT      NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT
);

-- Indexes
CREATE INDEX idx_campaigns_schedule   ON campaigns (starts_at, ends_at);
CREATE INDEX idx_campaigns_merchant   ON campaigns (merchant_id);
CREATE INDEX idx_vouchers_customer    ON vouchers  (customer_id, status);
CREATE INDEX idx_vouchers_campaign    ON vouchers  (campaign_id);
CREATE INDEX idx_redemptions_merchant ON redemptions (merchant_id, attempted_at DESC);
CREATE INDEX idx_redemptions_voucher  ON redemptions (voucher_id);
CREATE INDEX idx_activity_created     ON activity_records (created_at DESC);
```

**Aturan integrity kunci:**
- Klaim atomic: `SELECT ... FROM campaigns WHERE id = $1 FOR UPDATE` dalam transaksi → increment `claimed_count` → insert voucher.
- Anti double-claim: `UNIQUE(campaign_id, customer_id)` di `vouchers`.
- `BELOW_MIN` dicatat di `redemptions` tapi status voucher tetap `ACTIVE`.
- Setiap claim sukses catat `VOUCHER_CLAIMED` ke `activity_records` dalam transaksi yang sama.

---

## 8. API Contract (7 Endpoint)

### 8.0 Global Conventions

- **Base URL:** `/api/v1` (local: `http://localhost:8080/api/v1`)
- **Content-Type:** `application/json`
- **Auth:** `Authorization: Bearer <JWT>` (HS256)
- **Timestamps:** semua field waktu (`starts_at`, `ends_at`, `voucher_expires_at`, `claimed_at`, `expires_at`, `redeemed_at`, `attempted_at`) = **Unix Timestamp (`int64` epoch seconds)**. FE memformat ke **WIB (UTC+7)**.
- **Standard error format:**

```json
{
  "error": {
    "code": "ALREADY_CLAIMED",
    "message": "Human-readable error message",
    "details": {}
  }
}
```

### 8.1 RBAC Matrix

| Endpoint | Public | customer | merchant_cashier | merchant_manager | platform_admin |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `GET /healthz` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `POST /auth/login` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `GET /campaigns`, `GET /campaigns/{id}` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `POST /campaigns/{id}/claims` | ❌ | **✅** | 403 | 403 | 403 |
| `GET /me/vouchers` | ❌ | **✅** | 403 | 403 | 403 |
| `POST /merchant/vouchers/validate` | ❌ | 403 | **✅** | **✅** | **✅** |
| `POST /merchant/vouchers/{id}/redeem` | ❌ | 403 | **✅** | **✅** | **✅** |

### 8.2 `POST /api/v1/auth/login` — Feat. 1 (P0) · Public

**Request:**
```json
{ "email": "rani.w@example.com", "password": "password123" }
```

**Response `200 OK`:**
```json
{
  "access_token": "<jwt_hs256_token>",
  "expires_at": 1796050800,
  "user": {
    "id": "U-2001",
    "name": "Rani Wulandari",
    "email": "rani.w@example.com",
    "role": "customer",
    "merchant_id": null,
    "outlet_id": null
  }
}
```

**Response `401` (`UNAUTHORIZED`):** invalid email/password.

> JWT claims wajib: `sub` (user.id), `role`, `merchant_id`, `outlet_id`, `exp` (unix). UI sediakan tombol **Quick Demo Login** dengan kredensial seed.

### 8.3 `GET /api/v1/campaigns` — Feat. 1 (P0) & Feat. 4 (P1) · Public

**Query (opsional):** `status=LIVE|UPCOMING|ENDED`, `q` (keyword nama campaign/merchant, Feat. 4), `category`, `location` (Feat. 4).

**Response `200 OK`:**
```json
{
  "data": [
    {
      "id": "C-1001",
      "merchant": {
        "id": "M-01", "name": "Pizza Palazzo", "category": "Food & Beverage",
        "opening_hours": "10:00 – 22:00 WIB", "rating": 4.7, "review_count": 2100,
        "outlet_count": 12, "badge_color": "#D92D20"
      },
      "title": "Lunch Rush – Pizza 50%",
      "discount_type": "PERCENT",
      "discount_value": 50,
      "discount_label": "50% OFF",
      "min_transaction": 100000,
      "allocation": 100,
      "claimed_count": 3,
      "remaining_allocation": 97,
      "starts_at": 1796021700,
      "ends_at": 1796029200,
      "voucher_expires_at": 1796057999,
      "status": "LIVE"
    }
  ],
  "server_time": 1796022000
}
```

**Rule status:** dihitung terhadap `time.Now().Unix()` — `now < starts_at` → `UPCOMING`; `starts_at <= now <= ends_at` → `LIVE`; `now > ends_at` → `ENDED`.

### 8.4 `GET /api/v1/campaigns/{id}` — Feat. 1 (P0) · Public

Sama seperti item list + field `description` & `terms`. **`404 NOT_FOUND`** jika campaign tidak ditemukan.

### 8.5 `POST /api/v1/campaigns/{id}/claims` — Feat. 2 (P0) · customer

**Request:** body empty (`{}`).

**Response `201 Created`:**
```json
{
  "id": "a7f8c2d0-1234-4abc-9def-0123456789ab",
  "code": "PZ-LR50-8F3K-2Q9X",
  "campaign_id": "C-1001",
  "campaign_title": "Lunch Rush – Pizza 50%",
  "merchant_id": "M-01",
  "merchant_name": "Pizza Palazzo",
  "discount_label": "50% OFF",
  "min_transaction": 100000,
  "status": "ACTIVE",
  "claimed_at": 1796022007,
  "expires_at": 1796057999,
  "redeemed_at": null
}
```

**Error cases:**
- `409 ALREADY_CLAIMED` — double claim, `details.voucher` berisi voucher eksisting.
- `409 OUT_OF_STOCK` — `claimed_count == allocation`.
- `422 CAMPAIGN_NOT_LIVE` — belum mulai / sudah berakhir.

**Concurrency rules:** PostgreSQL transaction + `SELECT ... FOR UPDATE` pada campaign; enforced `UNIQUE(campaign_id, customer_id)`; catat `VOUCHER_CLAIMED` ke `activity_records` dalam transaksi sama.

### 8.6 `GET /api/v1/me/vouchers` — Feat. 2 (P0) · customer

**Query (opsional):** `status=ACTIVE|REDEEMED|EXPIRED`.

**Response `200 OK`:**
```json
{
  "data": [
    {
      "id": "a7f8c2d0-1234-4abc-9def-0123456789ab",
      "code": "KS-LAT1-3Z7P-9R2W",
      "campaign_id": "C-1002",
      "campaign_title": "Afternoon Latte – Buy 1 Get 1",
      "merchant_id": "M-02",
      "merchant_name": "Kopi Senja",
      "discount_label": "Buy 1 Get 1",
      "min_transaction": 45000,
      "status": "ACTIVE",
      "claimed_at": 1796021820,
      "expires_at": 1796057999,
      "redeemed_at": null
    }
  ],
  "server_time": 1796022000
}
```

**Rule:** jika `status == 'ACTIVE'` tapi `now > expires_at` → kembalikan sebagai `EXPIRED`. Di UI, `code` di-encode ke QR Code **dan** ditampilkan sebagai teks.

### 8.7 `POST /api/v1/merchant/vouchers/validate` — Feat. 3 (P0) · cashier/manager/admin

**Request:**
```json
{ "code": "PZ-LR50-8F3K-2Q9X" }
```

**Response `200 OK` — valid:**
```json
{
  "valid": true,
  "reason": null,
  "customer_name": "Rani Wulandari",
  "voucher": {
    "id": "a7f8c2d0-1234-4abc-9def-0123456789ab",
    "code": "PZ-LR50-8F3K-2Q9X",
    "campaign_id": "C-1001",
    "campaign_title": "Lunch Rush – Pizza 50%",
    "merchant_id": "M-01",
    "merchant_name": "Pizza Palazzo",
    "discount_label": "50% OFF",
    "min_transaction": 100000,
    "status": "ACTIVE",
    "claimed_at": 1796022007,
    "expires_at": 1796057999,
    "redeemed_at": null
  }
}
```

**Response `200 OK` — tidak valid:** `valid: false`, `reason: "ALREADY_USED"` / `"EXPIRED"` + voucher ringkas.

**Error cases:** `403 WRONG_MERCHANT` (voucher milik merchant lain), `404 NOT_FOUND` (kode tidak ditemukan).

### 8.8 `POST /api/v1/merchant/vouchers/{id}/redeem` — Feat. 3 (P0) · cashier/manager/admin

**Request:**
```json
{ "bill_amount": 128000 }
```

**Response `200 OK` — sukses:**
```json
{
  "result": "REDEEMED",
  "bill_amount": 128000,
  "outlet_name": "Senayan City",
  "redeemed_at": 1796024460,
  "voucher": {
    "id": "a7f8c2d0-1234-4abc-9def-0123456789ab",
    "code": "PZ-LR50-8F3K-2Q9X",
    "status": "REDEEMED",
    "redeemed_at": 1796024460
  }
}
```

**Error cases:**
- `422 BELOW_MIN_TRANSACTION` — `bill_amount < min_transaction`. **Penting:** tetap catat row `redemptions` dengan `result='BELOW_MIN'`, status voucher tetap `ACTIVE`.
- `409 ALREADY_USED` — voucher sudah `REDEEMED` (catat juga attempt).
- `410 EXPIRED` — `now > expires_at`.
- `403 WRONG_MERCHANT` — bukan milik merchant staff yang login.

---

## 9. Acceptance Criteria (Testable)

### Feat. 1 (P0): Auth/RBAC & Discovery Minimal
- [ ] Login email/password atau **Quick Demo Login** (Customer, Merchant Cashier, Merchant Manager, Platform Admin) → JWT valid sesuai role.
- [ ] Customer melihat daftar campaign `LIVE` / `UPCOMING` / `ENDED` + detail merchant, diskon, minimum transaksi, countdown WIB, sisa kuota (`allocation - claimed_count`).
- [ ] Customer tidak bisa akses `/merchant/*`; Merchant Cashier tidak bisa `POST /campaigns/{id}/claims`.

### Feat. 2 (P0): Atomic Claim Engine & My Vouchers
- [ ] Klaim voucher campaign `LIVE` → stok berkurang 1 atomik (`SELECT ... FOR UPDATE`), voucher muncul di tab *Active* My Vouchers dengan QR + kode teks.
- [ ] 100+ request bersamaan pada sisa stok `N` → tepat `N` sukses (`201`), sisanya `409/410 OUT_OF_STOCK`, `claimed_count == allocation`.
- [ ] Double-tap customer sama → `409 ALREADY_CLAIMED` (+ data voucher eksisting); klaim di campaign `UPCOMING`/`ENDED` → `400/422 CAMPAIGN_NOT_LIVE`.

### Feat. 3 (P0): Merchant Validation & Redemption
- [ ] Kasir `U-3001` input kode voucher Pizza Palazzo → `POST /merchant/vouchers/validate` return valid + detail campaign + min transaction. Isi `Bill Amount >= IDR 100.000` → konfirmasi → voucher `REDEEMED` tercatat dengan `outlet` & `redeemed_by`.
- [ ] `Bill Amount < Min` → `BELOW MIN.`, attempt tercatat, voucher tetap `ACTIVE`.
- [ ] Voucher `REDEEMED` → `ALREADY USED` (attempt tercatat).
- [ ] Voucher merchant lain → `WRONG MERCHANT`.
- [ ] Voucher lewat `expires_at` → `EXPIRED`.

### Feat. 4 (P1): Merchant History, Dashboard & Search/Filter
- [ ] Merchant Manager `U-3002` melihat KPI campaign (`Allocated`, `Claimed`, `Redeemed`, `Conversion %`) + tabel riwayat redemption (sukses & gagal).
- [ ] Customer mencari campaign per nama/merchant dan filter kategori/lokasi/status.

---

## 10. Implementation Tickets (Backlog)

Struktur folder: `issues/<role>/<feat>/<ticket>.md`. Angka = urutan ticket, `Blocked by` = dependency.

### Timeline View

| Iterasi | Pair / Window | Tickets |
| :--- | :--- | :--- |
| **Foundation** | SA (`0:00–1:30`) | 01 SA DB Schema & Seed *(done)* · 02 SA API Contracts & Sequences *(done)* |
| **Feat. 1 (P0)** | Pair A (`1:30–3:00`) | 20 SA sign-off · 04 BE1 Auth+Discovery API · 05 FE1 Login+Discovery UI · 06 QA integration test |
| **Feat. 2 (P0)** | Pair B (`1:30–4:00`) | 21 SA sign-off · 07 BE2 Atomic Claim+Wallet API · 08 FE2 Claim+Wallet QR UI · 09 QA claim test |
| **Feat. 3 (P0)** | Pair A (`3:00–4:30`) | 22 SA sign-off · 10 BE1 Merchant Redemption API · 11 FE1 Redemption Console UI · 12 QA E2E redemption test |
| **Feat. 4 (P1)** | Pair B (`4:00–5:30`) | 13 SA analytics contract · 14 BE2 Search+Dashboard API · 15 FE2 Search+Dashboard UI · 16 QA analytics test |
| **Feat. 5 (P1/P2)** | Pair A (`4:30–6:00`) | 23 SA architecture+Q&A pack · 17 BE1 concurrency load test · 18 FE1 polish+QR camera · 19 QA final E2E |

### Per Role

- **SA:** 01 schema & seed (done) → 02 contracts & sequences (done) → 20/21/22 per-feat sign-off → 13 analytics addendum → 23 architecture & demo Q&A.
- **BE1 (Pair A):** 04 skeleton Golang/Docker + Auth JWT + RBAC + Discovery → 10 Merchant validate & 2-step atomic redeem → 17 concurrency load test script.
- **BE2 (Pair B):** 07 atomic claim engine + My Vouchers API → 14 search/filter + merchant dashboard & history API.
- **FE1 (Pair A):** 05 Angular skeleton + Login (Quick Demo Login) + Discovery & Detail UI → 11 cashier redemption console (manual code) → 18 polish + share + optional camera QR.
- **FE2 (Pair B):** 08 claim flow + My Vouchers wallet + QR UI → 15 search/filter bar + merchant dashboard & history UI.
- **QA:** 06 Feat 1 integration & RBAC negative → 09 Feat 2 claim edge-case → 12 Feat 3 E2E redemption & negative flow → 16 Feat 4 analytics verification → 19 final frozen E2E regression & demo readiness.

---

## 11. Timeline Hackathon 7–8 Jam (Workflow Guidelines v2)

| Window | Phase | Lead | Fokus |
| :--- | :--- | :--- | :--- |
| `0:00–1:00` | **1. Problem & Scope** | PM | 45' paham problem + pilih top 2 core features (P0); 15' terakhir: user flow + API contract core features |
| `1:00–1:30` | **2–3. Architecture & Planning** | SA → TL | 15' solution architecture, stack, `schema.sql`, sequence utama, mocks; 15' task breakdown |
| `1:30–6:00` | **4. Development (3× loop)** | FE & BE | Loop 1 `1:30–3:00` · Loop 2 `3:00–4:30` · Loop 3 `4:30–6:00` (build 60' + QA 30' per loop) |
| `6:00–7:00+` | **6–7. Final Validation, Demo & Pitch** | PM & TL | Freeze fitur, skenario demo, slide arsitektur, Q&A teknis |

**Checkpoint:**
- Stand-up 5 menit tiap 90': `1:30`, `3:00`, `4:30`, `5:45` (progres, blocker, sisa token AI, keputusan cut scope).
- **Internal Demo `4:00`:** main flow harus bisa diklik (walau kasar). Jika belum → cut scope.
- **Feature Freeze `5:45`.**

**Cut-Scope Trigger** (PM memutuskan; SA + TL menentukan apa yang dipotong):
- Main flow belum jalan di `4:00`.
- Deploy gagal 2x berturut-turut.
- Ada blocker > 20 menit.
- Pemakaian token AI > 60% sebelum `4:00`.

**AI Token Budget:** `15% Plan` · `35% Loop 1` · `20% Loop 2` · `15% Loop 3` · `15% Reserve`.
**Tips token:** kontrak presisi = penghemat terbesar; communicate as a spec (semua alignment di Markdown); 1 task = 1 sesi chat baru; jangan paste seluruh repo/log; model kecil untuk boilerplate; berhenti/debug manual jika AI gagal 2x.

---

## 12. Team Roster (7 peran, 9 personel)

| Role | Leads | Fokus |
| :--- | :--- | :--- |
| PM | Phase 1, 6 | Time-keeper, scope & top 2 features, user stories, pitch deck & demo script, cut scope |
| TL | Phase 3, 6 | Feasibility & bahasa, task breakdown, merge ke `main`, bug triage, token budget |
| SA | Phase 2 | User flow, API contract, architecture, stack, sequence diagram, mocks, Q&A teknis |
| QA/QAE | Phase 5 | Testability AC, test scenarios & data, integration test, go/no-go |
| DevOps | Draft deploy tiap loop | Repo & akses, CI/CD skeleton, deploy per checkpoint, release tag, token tracker |
| BE-1 | Phase 4 (Pair A) | Core API & business logic |
| BE-2 | Phase 4 (Pair B) | Data layer, schema/migration, mock endpoints |
| FE-1 | Phase 4 (Pair A) | Core screens & UI components |
| FE-2 | Phase 4 (Pair B) | API integration, state management, positive flow UI |

**Pairing:** Pair A = FE-1 + BE-1 (fitur 1, 3, 5) · Pair B = FE-2 + BE-2 (fitur 2, 4) · QA menguji tiap pair setelah draft deploy per loop.

---

## 13. Quick Start (Makefile)

```bash
make up        # docker compose up (PostgreSQL)
make seed      # apply schema.sql + seeds.sql (relative-time demo data)
make api-dev   # cd apps/api && go run ./cmd/server
make web-dev   # cd apps/web && npm start
make test      # go test ./... + npm test (ChromeHeadless)
make deploy    # build bin/api + apps/web/dist
```

DB URL default: `postgres://fvh:fvh_secret@localhost:5432/flash_voucher_hunter?sslmode=disable`

---

## 14. Catatan UI (dari CONTEXT.md)

- **Frontend Angular:** Desktop Web **1280px** & mobile-responsive **390px**.
- Format semua waktu ke **WIB** di UI dari Unix timestamp.
- My Vouchers: tab `ACTIVE` / `REDEEMED` / `EXPIRED`; QR = kode voucher teks.
- Login page punya tombol **Quick Demo Login** per role.
- Countdown & sisa kuota di detail campaign (`allocation - claimed_count`).
