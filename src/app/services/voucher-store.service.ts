import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  SEED_MERCHANTS,
  SEED_MISSIONS,
  SEED_REDEMPTION_LOGS,
  SEED_VOUCHERS,
} from '../data/flash-voucher.data';
import { CampaignPort } from '../features/campaigns/application/campaign.port';
import {
  ActiveScreen,
  Campaign,
  ClaimedVoucher,
  ClaimResult,
  Merchant,
  MissionItem,
  RedemptionLog,
  UserRole,
  VoucherStatus,
} from '../types/voucher.types';
import {
  countdownParts,
  effectiveVoucherStatus,
  secondsUntil,
} from '../shared/campaign-time';

@Injectable({ providedIn: 'root' })
export class VoucherStoreService {
  private readonly router = inject(Router);
  private readonly campaignApi = inject(CampaignPort);

  readonly role = signal<UserRole>('customer');
  readonly activeScreen = signal<ActiveScreen>('home');
  readonly selectedLocation = signal<string>('Jakarta Selatan');
  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<string>('All');
  readonly selectedMerchantIds = signal<string[]>([]);
  readonly radiusFilter = signal<'5km' | '10km'>('5km');
  readonly sortBy = signal<'ending' | 'discount' | 'remaining'>('ending');

  readonly merchants = signal<Merchant[]>(structuredClone(SEED_MERCHANTS));
  /** Loaded through `CampaignPort` (in-memory mock or HTTP). */
  readonly campaigns = signal<Campaign[]>([]);
  readonly vouchers = signal<ClaimedVoucher[]>(structuredClone(SEED_VOUCHERS));
  readonly redemptionLogs = signal<RedemptionLog[]>(structuredClone(SEED_REDEMPTION_LOGS));
  readonly missions = signal<MissionItem[]>(structuredClone(SEED_MISSIONS));
  readonly loyaltyPoints = signal<number>(2450);

  readonly selectedCampaignId = signal<string>('550e8400-e29b-41d4-a716-446655440201');
  readonly selectedVoucherCode = signal<string>('KS-LAT1-3Z7P-9R2W');
  /** Demo clock in epoch seconds; drives countdowns and on-read voucher expiry. */
  readonly nowEpoch = signal<number>(Math.floor(Date.now() / 1000));

  private timerRef: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.startClock();
    void this.loadCampaigns();
  }

  private async loadCampaigns(): Promise<void> {
    try {
      this.campaigns.set(await this.campaignApi.list());
    } catch {
      // API mode with no server: leave the catalog empty rather than crash the shell.
    }
  }

  private startClock(): void {
    if (this.timerRef) clearInterval(this.timerRef);
    this.timerRef = setInterval(() => {
      this.nowEpoch.set(Math.floor(Date.now() / 1000));
    }, 1000);
  }

  /** Live HH:MM:SS until the campaign closes (WIB schedule, epoch-based). */
  countdownParts(campaign?: Campaign | null): ReturnType<typeof countdownParts> {
    const target = campaign ?? this.selectedCampaign();
    const endsAt = target.status === 'UPCOMING' ? target.startsAt : target.endsAt;
    return countdownParts(secondsUntil(endsAt, this.nowEpoch()));
  }

  effectiveStatus(voucher: ClaimedVoucher): VoucherStatus {
    return effectiveVoucherStatus(voucher.status, voucher.expiresAt, this.nowEpoch());
  }

  readonly featuredCampaign = computed(
    () => this.campaigns().find((c) => c.code === 'C-1001') ?? this.campaigns()[0]
  );

  readonly selectedCampaign = computed(
    () =>
      this.campaigns().find((c) => c.id === this.selectedCampaignId()) ??
      this.featuredCampaign()
  );

  readonly selectedVoucher = computed(
    () =>
      this.vouchers().find((v) => v.code === this.selectedVoucherCode()) ??
      this.vouchers()[0]
  );

  readonly filteredCampaigns = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const cat = this.selectedCategory();
    const merchantIds = this.selectedMerchantIds();
    const sort = this.sortBy();

    return this.campaigns()
      .filter((camp) => {
        const merchant = this.getMerchant(camp.merchantId);
        const matchesCat = cat === 'All' || camp.category === cat;
        const matchesMerchant =
          merchantIds.length === 0 || merchantIds.includes(camp.merchantId);
        const matchesQuery =
          !query ||
          camp.title.toLowerCase().includes(query) ||
          (merchant?.name.toLowerCase().includes(query) ?? false);
        return matchesCat && matchesMerchant && matchesQuery;
      })
      .sort((a, b) => {
        if (sort === 'remaining') return a.remaining - b.remaining;
        if (sort === 'discount') return b.badgeLabel.localeCompare(a.badgeLabel);
        return a.id.localeCompare(b.id);
      });
  });

  readonly redeemedCountTotal = computed(() => {
    const extraRedeemed = this.redemptionLogs().filter(
      (l) => l.result === 'REDEEMED' && !['R-01', 'R-02'].includes(l.id)
    ).length;
    return 64 + extraRedeemed;
  });

  getMerchant(merchantId: string): Merchant | undefined {
    return this.merchants().find((m) => m.id === merchantId);
  }

  getCampaign(campaignId: string): Campaign | undefined {
    return this.campaigns().find((c) => c.id === campaignId);
  }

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

  toggleMerchantFilter(merchantId: string): void {
    this.selectedMerchantIds.update((list) =>
      list.includes(merchantId)
        ? list.filter((id) => id !== merchantId)
        : [...list, merchantId]
    );
  }

  resetFilters(): void {
    this.selectedCategory.set('All');
    this.selectedMerchantIds.set([]);
    this.searchQuery.set('');
  }

  async claimVoucher(campaignId: string): Promise<ClaimResult> {
    const existing = this.vouchers().find((v) => v.campaignId === campaignId);
    if (existing) {
      this.selectedVoucherCode.set(existing.code);
      return {
        ok: false,
        error: 'ALREADY_CLAIMED',
        message: 'You already claimed this campaign (409 ALREADY_CLAIMED). Find it in My Vouchers.',
        code: existing.code,
      };
    }

    const result = await this.campaignApi.claim(campaignId);
    if (!result.ok || !result.code) return result;

    const campaign = this.getCampaign(campaignId);
    if (campaign) {
      this.campaigns.update((items) =>
        items.map((item) =>
          item.id === campaignId ? { ...item, remaining: Math.max(0, item.remaining - 1) } : item
        )
      );

      const claimed: ClaimedVoucher = {
        code: result.code,
        campaignId,
        customerId: 'U-2001',
        customerName: 'Rani W.',
        claimedAt: this.nowEpoch(),
        status: 'ACTIVE',
        expiresAt: campaign.expiresAt,
      };
      this.vouchers.update((list) => [claimed, ...list]);
    }

    this.selectedVoucherCode.set(result.code);
    this.loyaltyPoints.update((pts) => pts + 20);
    return result;
  }

  validateVoucherCode(rawCode: string): {
    valid: boolean;
    reason?: string;
    voucher?: ClaimedVoucher;
    campaign?: Campaign;
  } {
    const code = rawCode.trim().toUpperCase();
    const voucher = this.vouchers().find((v) => v.code.toUpperCase() === code);
    if (!voucher) {
      return { valid: false, reason: 'Invalid voucher code.' };
    }
    const campaign = this.getCampaign(voucher.campaignId);
    const status = this.effectiveStatus(voucher);
    if (status === 'REDEEMED') {
      return { valid: false, reason: 'Already used · Previously redeemed.', voucher, campaign };
    }
    if (status === 'EXPIRED') {
      return { valid: false, reason: 'Voucher has expired.', voucher, campaign };
    }
    return { valid: true, voucher, campaign };
  }

  redeemVoucher(rawCode: string, billAmount: number): { ok: boolean; message: string } {
    const check = this.validateVoucherCode(rawCode);
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    if (!check.valid || !check.voucher || !check.campaign) {
      if (check.voucher) {
        this.redemptionLogs.update((logs) => [
          {
            id: `R-${Date.now()}`,
            time: timeStr,
            voucherCode: check.voucher!.code,
            customerName: check.voucher!.customerName,
            billAmount: null,
            result: 'ALREADY USED',
          },
          ...logs,
        ]);
      }
      return { ok: false, message: check.reason ?? 'Cannot redeem voucher.' };
    }

    if (billAmount < check.campaign.minTransaction) {
      this.redemptionLogs.update((logs) => [
        {
          id: `R-${Date.now()}`,
          time: timeStr,
          voucherCode: check.voucher!.code,
          customerName: check.voucher!.customerName,
          billAmount,
          result: 'BELOW MIN.',
        },
        ...logs,
      ]);
      return {
        ok: false,
        message: `Bill IDR ${billAmount.toLocaleString('id-ID')} is below minimum IDR ${check.campaign.minTransaction.toLocaleString('id-ID')}.`,
      };
    }

    this.vouchers.update((list) =>
      list.map((v) =>
        v.code === check.voucher!.code
          ? { ...v, status: 'REDEEMED', redeemedAt: this.nowEpoch() }
          : v
      )
    );

    this.redemptionLogs.update((logs) => [
      {
        id: `R-${Date.now()}`,
        time: timeStr,
        voucherCode: check.voucher!.code,
        customerName: check.voucher!.customerName,
        billAmount,
        result: 'REDEEMED',
      },
      ...logs,
    ]);

    return { ok: true, message: 'Voucher successfully redeemed at Senayan City outlet!' };
  }

  resetDemo(): void {
    this.merchants.set(structuredClone(SEED_MERCHANTS));
    this.campaigns.set([]);
    void this.loadCampaigns();
    this.vouchers.set(structuredClone(SEED_VOUCHERS));
    this.redemptionLogs.set(structuredClone(SEED_REDEMPTION_LOGS));
    this.missions.set(structuredClone(SEED_MISSIONS));
    this.loyaltyPoints.set(2450);
    this.resetFilters();
  }
}
