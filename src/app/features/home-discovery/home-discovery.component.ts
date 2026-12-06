import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';
import { VoucherCardComponent } from '../../shared/components/voucher-card/voucher-card.component';
import { ClaimsPort } from '../claims/application/claims.port';
import { ClaimApiError } from '../claims/domain/claim.types';
import { Campaign } from '../../types/voucher.types';

type ToastTone = 'purple' | 'orange' | 'success';

interface MobileToast {
  title: string;
  message: string;
  tone: ToastTone;
}

@Component({
  selector: 'app-home-discovery',
  standalone: true,
  imports: [CommonModule, FormsModule, CampaignArtworkComponent, VoucherCardComponent],
  templateUrl: './home-discovery.component.html',
  styleUrls: ['./home-discovery.component.scss'],
})
export class HomeDiscoveryComponent {
  readonly store = inject(VoucherStoreService);
  private readonly claims = inject(ClaimsPort);
  readonly categories = ['All', 'Food & Drink', 'Coffee & Tea', 'Fashion', 'Beauty'];
  readonly locations = ['Jakarta Selatan', 'Senayan City', 'Grand Indonesia', 'PIK Avenue'];
  alertsEnabled = false;
  readonly toast = signal<MobileToast | null>(null);
  readonly claimingFeatured = signal(false);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  get liveDeals() {
    const cat = this.store.selectedCategory();
    return this.store
      .campaigns()
      .filter((c) => c.status === 'LIVE' && (cat === 'All' || c.category === cat))
      .slice(0, 4);
  }

  get recommendedDeals() {
    return this.store.campaigns().slice(4, 8);
  }

  get mobileFlashDeals(): Campaign[] {
    const order = ['C-1002', 'C-1006', 'C-1001', 'C-1007'];
    const byId = new Map(this.store.campaigns().map((c) => [c.id, c]));
    return order.map((id) => byId.get(id)).filter((c): c is Campaign => Boolean(c));
  }

  featuredTitleParts(): [string, string] {
    const title = this.store.featuredCampaign()?.title ?? '';
    const dashIndex = title.indexOf('–');
    if (dashIndex === -1) {
      return [title, ''];
    }
    return [title.slice(0, dashIndex).trim(), title.slice(dashIndex + 1).trim()];
  }

  featuredBadgePeriod(): string {
    return (this.store.featuredCampaign()?.period ?? '').replace(' WIB', '');
  }

  remainingPct(campaign: Campaign): number {
    return Math.max(10, Math.round((campaign.remaining / campaign.allocation) * 100));
  }

  shortTime(campaign: Campaign): string {
    return campaign.timeLabel.replace(/^(Ends|Starts) /, '').replace(' WIB', '');
  }

  onMobileSearch(value: string): void {
    this.store.searchQuery.set(value);
  }

  onSearchSubmit(): void {
    if (this.store.searchQuery().trim()) {
      this.store.navigate('discover');
    }
  }

  cycleLocation(): void {
    const current = this.store.selectedLocation();
    const next = this.locations[(this.locations.indexOf(current) + 1) % this.locations.length];
    this.store.selectedLocation.set(next);
    this.showToast('Location Updated', `Browsing active flash drops in ${next}`, 'purple');
  }

  async claimFeaturedNow(): Promise<void> {
    const featured = this.store.featuredCampaign();
    if (!featured || this.claimingFeatured()) return;
    this.claimingFeatured.set(true);
    try {
      const voucher = await this.claims.claimCampaignVoucher(featured.id);
      this.showToast('Voucher Claimed', `Code ${voucher.code} added to My Vouchers.`, 'success');
    } catch (err) {
      if (err instanceof ClaimApiError) {
        this.showToast('Flash Voucher', err.message, 'orange');
      } else {
        this.showToast('Flash Voucher', 'Something went wrong while claiming.', 'orange');
      }
    } finally {
      this.claimingFeatured.set(false);
    }
  }

  showToast(title: string, message: string, tone: ToastTone = 'purple'): void {
    this.toast.set({ title, message, tone });
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 3200);
  }

  filterByMerchant(merchantId: string): void {
    this.store.selectedMerchantIds.set([merchantId]);
    this.store.navigate('discover');
  }
}
