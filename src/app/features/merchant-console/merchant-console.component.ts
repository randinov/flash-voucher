import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { WibTimePipe } from '../../shared/wib-time.pipe';

@Component({
  selector: 'app-merchant-console',
  standalone: true,
  imports: [CommonModule, FormsModule, WibTimePipe],
  templateUrl: './merchant-console.component.html',
  styleUrls: ['./merchant-console.component.scss'],
})
export class MerchantConsoleComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  codeInput = '';
  billAmount = 128000;
  posFeedback = '';
  showManual = false;
  showHistory = false;
  validationState = this.store.validateVoucherCode('');

  ngOnInit(): void {
    this.codeInput = this.store.selectedVoucherCode();
    this.onValidate();
  }

  onValidate(): void {
    this.validationState = this.store.validateVoucherCode(this.codeInput);
    this.posFeedback = '';
  }

  onConfirmRedemption(): void {
    const res = this.store.redeemVoucher(this.codeInput, Number(this.billAmount));
    this.posFeedback = res.message;
    this.validationState = this.store.validateVoucherCode(this.codeInput);
  }
}
