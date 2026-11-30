import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { VoucherStatus } from '../../types/voucher.types';
import { CampaignArtworkComponent } from '../../shared/components/campaign-artwork/campaign-artwork.component';
import { QrMatrixComponent } from '../../shared/components/qr-matrix/qr-matrix.component';

@Component({
  selector: 'app-my-vouchers',
  standalone: true,
  imports: [CommonModule, CampaignArtworkComponent, QrMatrixComponent],
  templateUrl: './my-vouchers.component.html',
  styleUrls: ['./my-vouchers.component.scss'],
})
export class MyVouchersComponent {
  readonly store = inject(VoucherStoreService);
  activeTab: VoucherStatus = 'ACTIVE';

  get filteredVouchers() {
    return this.store.vouchers().filter((v) => v.status === this.activeTab);
  }

  countByStatus(status: VoucherStatus): number {
    return this.store.vouchers().filter((v) => v.status === status).length;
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
