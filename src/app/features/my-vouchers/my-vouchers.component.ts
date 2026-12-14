import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { ClaimedVoucher, VoucherStatus } from '../../types/voucher.types';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';
import { QrMatrixComponent } from '../../shared/components/qr-matrix/qr-matrix.component';
import { WibTimePipe } from '../../shared/wib-time.pipe';
import { formatWibTime } from '../../shared/wib-time';

@Component({
  selector: 'app-my-vouchers',
  standalone: true,
  imports: [CommonModule, CampaignArtworkComponent, QrMatrixComponent, WibTimePipe],
  templateUrl: './my-vouchers.component.html',
  styleUrls: ['./my-vouchers.component.scss'],
})
export class MyVouchersComponent {
  readonly store = inject(VoucherStoreService);
  activeTab: VoucherStatus = 'ACTIVE';

  get filteredVouchers() {
    return this.store.vouchers().filter((v) => this.store.effectiveStatus(v) === this.activeTab);
  }

  countByStatus(status: VoucherStatus): number {
    return this.store.vouchers().filter((v) => this.store.effectiveStatus(v) === status).length;
  }

  voucherSubtitle(voucher: ClaimedVoucher): string {
    const status = this.store.effectiveStatus(voucher);
    if (status === 'REDEEMED' && voucher.redeemedAt) {
      return `Redeemed ${formatWibTime(voucher.redeemedAt)}`;
    }
    if (status === 'EXPIRED') {
      return `Expired ${formatWibTime(voucher.expiresAt)}`;
    }
    return `Expires ${formatWibTime(voucher.expiresAt)}`;
  }

  getMerchant(campaignId: string) {
    const camp = this.store.getCampaign(campaignId);
    return camp ? this.store.getMerchant(camp.merchantId) : undefined;
  }

  simulateAtCounter(code: string): void {
    this.store.selectedVoucherCode.set(code);
    this.store.setRole('merchant');
  }
}
