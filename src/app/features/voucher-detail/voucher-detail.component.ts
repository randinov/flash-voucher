import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';
import { ClaimsPort } from '../claims/application/claims.port';
import { ClaimApiError, ClaimErrorCode } from '../claims/domain/claim.types';
import { ClaimedVoucher } from '../../types/voucher.types';

interface ClaimFeedback {
  kind: ClaimErrorCode | 'CREATED';
  message: string;
  voucherCode?: string;
}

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
  private readonly claims = inject(ClaimsPort);

  favorited = false;
  feedbackMessage = '';
  readonly claiming = signal(false);
  readonly claimFeedback = signal<ClaimFeedback | null>(null);

  ngOnInit(): void {
    const campaignId = this.route.snapshot.paramMap.get('campaignId');
    if (campaignId) {
      this.store.selectedCampaignId.set(campaignId);
    }
  }

  get merchant() {
    return this.store.getMerchant(this.store.selectedCampaign().merchantId);
  }

  get activeVoucher(): ClaimedVoucher | undefined {
    const campaignId = this.store.selectedCampaign().id;
    return this.store.vouchers().find(
      (v) => v.campaignId === campaignId && v.status === 'ACTIVE'
    );
  }

  get campaignNotLive(): boolean {
    return this.store.selectedCampaign().status !== 'LIVE';
  }

  get soldOut(): boolean {
    return this.store.selectedCampaign().remaining <= 0;
  }

  get claimDisabled(): boolean {
    return this.claiming() || this.campaignNotLive || this.soldOut;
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
    if (this.claiming()) return;
    this.claiming.set(true);
    this.claimFeedback.set(null);
    try {
      const voucher = await this.claims.claimCampaignVoucher(campaignId);
      this.claimFeedback.set({
        kind: 'CREATED',
        message: 'Voucher claimed! Added to My Vouchers.',
        voucherCode: voucher.code,
      });
    } catch (err) {
      if (err instanceof ClaimApiError) {
        this.claimFeedback.set({
          kind: err.code,
          message: err.message,
          voucherCode: err.voucher?.code,
        });
      } else {
        this.claimFeedback.set({
          kind: 'NOT_FOUND',
          message: 'Something went wrong while claiming. Please try again.',
        });
      }
    } finally {
      this.claiming.set(false);
    }
  }

  openVoucherQr(code: string): void {
    this.store.openVoucherQr(code);
  }
}
