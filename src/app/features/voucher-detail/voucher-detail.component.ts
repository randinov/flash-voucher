import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';

@Component({
  selector: 'app-voucher-detail',
  standalone: true,
  imports: [CommonModule, CampaignArtworkComponent],
  templateUrl: './voucher-detail.component.html',
  styleUrls: ['./voucher-detail.component.scss'],
})
export class VoucherDetailComponent {
  readonly store = inject(VoucherStoreService);
  favorited = false;
  feedbackMessage = '';

  get merchant() {
    return this.store.getMerchant(this.store.selectedCampaign().merchantId);
  }

  onClaim(campaignId: string): void {
    const res = this.store.claimVoucher(campaignId);
    this.feedbackMessage = res.message;
  }
}
