import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';
import { WibTimePipe } from '../../shared/wib-time.pipe';

@Component({
  selector: 'app-voucher-detail',
  standalone: true,
  imports: [CommonModule, CampaignArtworkComponent, WibTimePipe],
  templateUrl: './voucher-detail.component.html',
  styleUrls: ['./voucher-detail.component.scss'],
})
export class VoucherDetailComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  private readonly route = inject(ActivatedRoute);
  favorited = false;
  feedbackMessage = '';
  feedbackTone: 'success' | 'error' = 'success';

  ngOnInit(): void {
    const campaignId = this.route.snapshot.paramMap.get('campaignId');
    if (campaignId) {
      this.store.selectedCampaignId.set(campaignId);
    }
  }

  get merchant() {
    return this.store.getMerchant(this.store.selectedCampaign().merchantId);
  }

  get alreadyClaimed(): boolean {
    const campaignId = this.store.selectedCampaign().id;
    return this.store.vouchers().some(
      (v) => v.campaignId === campaignId && v.status === 'ACTIVE'
    );
  }

  shareCampaign(): void {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => undefined);
    }
    this.feedbackMessage = 'Link copied to clipboard';
    setTimeout(() => (this.feedbackMessage = ''), 2500);
  }

  async onClaim(campaignId: string): Promise<void> {
    const res = await this.store.claimVoucher(campaignId);
    this.feedbackMessage = res.message;
    this.feedbackTone = res.ok ? 'success' : 'error';
    if (res.ok) {
      this.store.navigate('wallet');
    }
  }
}
