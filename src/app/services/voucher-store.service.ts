import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  SEED_CAMPAIGNS,
  SEED_MERCHANTS,
  SEED_MISSIONS,
  SEED_REDEMPTION_LOGS,
  SEED_VOUCHERS,
} from '../data/flash-voucher.data';
import {
  ActiveScreen,
  Campaign,
  ClaimedVoucher,
  Merchant,
  MissionItem,
  RedemptionLog,
  UserRole,
} from '../types/voucher.types';

@Injectable({ providedIn: 'root' })
export class VoucherStoreService {
  private readonly router = inject(Router);

  readonly role = signal<UserRole>('customer');
  readonly activeScreen = signal<ActiveScreen>('home');
  readonly selectedLocation = signal<string>('Jakarta Selatan');
  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<string>('All');
  readonly selectedMerchantIds = signal<string[]>([]);
  readonly radiusFilter = signal<'5km' | '10km'>('5km');
  readonly sortBy = signal<'ending' | 'discount' | 'remaining'>('ending');

  readonly merchants = signal<Merchant[]>(structuredClone(SEED_MERCHANTS));
  readonly campaigns = signal<Campaign[]>(structuredClone(SEED_CAMPAIGNS));
  readonly vouchers = signal<ClaimedVoucher[]>(structuredClone(SEED_VOUCHERS));
  readonly redemptionLogs = signal<RedemptionLog[]>(structuredClone(SEED_REDEMPTION_LOGS));
  readonly missions = signal<MissionItem[]>(structuredClone(SEED_MISSIONS));
  readonly loyaltyPoints = signal<number>(2450);

  readonly selectedCampaignId = signal<string>('C-1001');
  readonly selectedVoucherCode = signal<string>('PZ-LR50-8F3K-2Q9X');
  readonly secondsLeft = signal<number>(12 * 60 + 48);

  private timerRef: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.startCountdown();
  }

  private startCountdown(): void {
    if (this.timerRef) clearInterval(this.timerRef);
    this.timerRef = setInterval(() => {
      this.secondsLeft.update((prev) => (prev > 0 ? prev - 1 : 12 * 60 + 48));
    }, 1000);
  }

  readonly countdownParts = computed(() => {
    const total = this.secondsLeft();
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return {
      hrs: String(hrs).padStart(2, '0'),
      mins: String(mins).padStart(2, '0'),
      secs: String(secs).padStart(2, '0'),
      formatted: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    };
  });

  readonly featuredCampaign = computed(
    () => this.campaigns().find((c) => c.id === 'C-1001') ?? this.campaigns()[0]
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

  claimVoucher(campaignId: string): { ok: boolean; message: string; code?: string } {
    const campaign = this.getCampaign(campaignId);
    if (!campaign) return { ok: false, message: 'Campaign not found.' };
    if (campaign.status !== 'LIVE') {
      return { ok: false, message: 'This flash campaign has not opened yet.' };
    }
    if (campaign.remaining <= 0) {
      return { ok: false, message: 'All vouchers in this allocation have been claimed.' };
    }

    const existing = this.vouchers().find(
      (v) => v.campaignId === campaignId && v.status === 'ACTIVE'
    );
    if (existing) {
      this.selectedVoucherCode.set(existing.code);
      return {
        ok: true,
        message: 'You already hold an active voucher for this campaign.',
        code: existing.code,
      };
    }

    const merchant = this.getMerchant(campaign.merchantId);
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    const newCode = `${merchant?.code ?? 'FV'}-FLSH-${randomPart}-9X2A`;

    this.campaigns.update((items) =>
      items.map((item) =>
        item.id === campaignId ? { ...item, remaining: item.remaining - 1 } : item
      )
    );

    const claimed: ClaimedVoucher = {
      code: newCode,
      campaignId,
      customerId: 'U-2001',
      customerName: 'Rani W.',
      claimedAt: 'Just now · WIB',
      status: 'ACTIVE',
      expiresAt: 'Today 23:59 WIB',
    };

    this.vouchers.update((list) => [claimed, ...list]);
    this.selectedVoucherCode.set(newCode);
    this.loyaltyPoints.update((pts) => pts + 20);
    return { ok: true, message: 'Voucher claimed! Added to My Vouchers.', code: newCode };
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
    if (voucher.status === 'REDEEMED') {
      return { valid: false, reason: 'Already used · Previously redeemed.', voucher, campaign };
    }
    if (voucher.status === 'EXPIRED') {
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
          ? { ...v, status: 'REDEEMED', redeemedAt: `Redeemed Today, ${timeStr}` }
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
    this.campaigns.set(structuredClone(SEED_CAMPAIGNS));
    this.vouchers.set(structuredClone(SEED_VOUCHERS));
    this.redemptionLogs.set(structuredClone(SEED_REDEMPTION_LOGS));
    this.missions.set(structuredClone(SEED_MISSIONS));
    this.loyaltyPoints.set(2450);
    this.secondsLeft.set(12 * 60 + 48);
    this.resetFilters();
  }
}
