import { Component, computed, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { MerchantAnalyticsPort } from '../merchant-analytics/application/analytics.port';
import {
  AnalyticsApiError,
  MerchantAnalyticsCampaign,
  MerchantAnalyticsResponse,
} from '../merchant-analytics/domain/analytics.types';

const HISTORY_LIMIT = 15;

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './manager-dashboard.component.html',
  styleUrls: ['./manager-dashboard.component.scss'],
})
export class ManagerDashboardComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  private readonly analytics = inject(MerchantAnalyticsPort);

  readonly loading = signal(true);
  readonly error = signal('');
  readonly analyticsData = signal<MerchantAnalyticsResponse | null>(null);

  private readonly historyAnchor = viewChild<ElementRef<HTMLElement>>('historyAnchor');

  readonly recentHistory = computed(() => this.store.redemptionLogs().slice(0, HISTORY_LIMIT));
  readonly totalHistoryCount = computed(() => this.store.redemptionLogs().length);

  async ngOnInit(): Promise<void> {
    await this.loadAnalytics();
  }

  async loadAnalytics(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const data = await this.analytics.getMerchantAnalytics();
      this.analyticsData.set(data);
    } catch (err) {
      this.error.set(
        err instanceof AnalyticsApiError
          ? `${err.message} (${err.code})`
          : 'Analytics unavailable. Please try again.'
      );
    } finally {
      this.loading.set(false);
    }
  }

  outletCount(data: MerchantAnalyticsResponse): number {
    return this.store.getMerchant(data.merchant.id)?.outletsCount ?? 0;
  }

  headerSubtitle(): string {
    const data = this.analyticsData();
    if (!data) {
      return 'Allocated vs claimed vs redeemed across all outlets';
    }
    return `Allocated vs claimed vs redeemed · ${this.outletCount(data)} outlets of ${data.merchant.name}`;
  }

  scrollToHistory(): void {
    this.historyAnchor()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  updatedWib(): string {
    const serverTime = this.analyticsData()?.server_time;
    if (!serverTime) return '';
    const time = new Date(serverTime * 1000).toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${time} WIB`;
  }

  claimSharePercent(data: MerchantAnalyticsResponse): number {
    const { total_allocated: allocated, total_claimed: claimed } = data.summary;
    return allocated > 0 ? Math.round((claimed / allocated) * 100) : 0;
  }

  redeemedSharePercent(data: MerchantAnalyticsResponse): number {
    const { total_claimed: claimed, total_redeemed: redeemed } = data.summary;
    return claimed > 0 ? Math.round((redeemed / claimed) * 100) : 0;
  }

  campaignStatus(campaign: MerchantAnalyticsCampaign): string {
    return this.store.getCampaign(campaign.id)?.status ?? 'ENDED';
  }

  claimedPct(campaign: MerchantAnalyticsCampaign): number {
    return campaign.allocation > 0
      ? Math.round((campaign.claimed_count / campaign.allocation) * 100)
      : 0;
  }

  campaignConversion(campaign: MerchantAnalyticsCampaign): string {
    return campaign.claimed_count > 0 ? `${campaign.conversion_rate_percent}%` : '—';
  }
}
