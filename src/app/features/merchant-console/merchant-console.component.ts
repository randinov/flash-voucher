import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoucherStoreService } from '../../services/voucher-store.service';
import { ApiError } from '../../shared/api-client';
import { formatWibTime } from '../../shared/wib-time';
import { WibTimePipe } from '../../shared/wib-time.pipe';
import { MerchantRedemptionPort } from '../merchant-redemption/application/redemption.port';
import type {
  RedemptionLogEntry,
  RedemptionValidationState,
} from '../merchant-redemption/domain/redemption.types';

const VALIDATE_DEBOUNCE_MS = 400;

@Component({
  selector: 'app-merchant-console',
  standalone: true,
  imports: [CommonModule, FormsModule, WibTimePipe],
  templateUrl: './merchant-console.component.html',
  styleUrls: ['./merchant-console.component.scss'],
})
export class MerchantConsoleComponent implements OnInit {
  readonly store = inject(VoucherStoreService);
  private readonly redemption = inject(MerchantRedemptionPort);

  codeInput = 'PZ-LR50-8F3K-2Q9X';
  billAmount = 128000;
  posFeedback = '';
  showManual = false;
  showHistory = false;
  busy = false;
  redemptionRows: RedemptionLogEntry[] = [];
  validationState: RedemptionValidationState = {
    valid: false,
    badge: 'NOT FOUND',
    reason: 'Enter a voucher code and bill amount, then validate.',
  };

  private validateSeq = 0;
  private validateDebounce: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.onValidate();
    void this.loadHistory();
  }

  onValidate(): void {
    this.posFeedback = '';
    if (this.validateDebounce) {
      clearTimeout(this.validateDebounce);
    }
    this.validateDebounce = setTimeout(() => {
      void this.refreshValidation();
    }, VALIDATE_DEBOUNCE_MS);
  }

  async onConfirmRedemption(): Promise<void> {
    this.posFeedback = '';
    this.busy = true;
    try {
      const result = await this.redemption.redeemVoucher(this.codeInput, Number(this.billAmount));
      this.posFeedback = result.message;
    } catch (err) {
      this.posFeedback = this.errorMessage(err);
    } finally {
      this.busy = false;
    }
    await this.loadHistory();
    await this.refreshValidation();
  }

  bannerTone(): 'valid' | 'danger' | 'warn' {
    if (this.validationState.valid) {
      return 'valid';
    }
    return this.validationState.badge === 'BELOW MIN.' || this.validationState.badge === 'ALREADY USED'
      ? 'danger'
      : 'warn';
  }

  verifiedWib(): string {
    return formatWibTime(this.validationState.serverTime ?? Math.floor(Date.now() / 1000));
  }

  private async refreshValidation(): Promise<void> {
    const seq = ++this.validateSeq;
    this.busy = true;
    try {
      const state = await this.redemption.validateVoucher(this.codeInput, Number(this.billAmount));
      if (seq === this.validateSeq) {
        this.validationState = state;
      }
    } catch (err) {
      if (seq === this.validateSeq) {
        this.posFeedback = this.errorMessage(err);
      }
    } finally {
      if (seq === this.validateSeq) {
        this.busy = false;
      }
    }
  }

  private async loadHistory(): Promise<void> {
    try {
      this.redemptionRows = await this.redemption.listRedemptions();
    } catch (err) {
      this.redemptionRows = [];
      this.posFeedback = this.errorMessage(err);
    }
  }

  private errorMessage(err: unknown): string {
    if (err instanceof ApiError) {
      if (err.status === 401) {
        return 'Please login first (Quick Demo Login) to use the cashier terminal.';
      }
      if (err.status === 0) {
        return 'Cannot reach the API server. Is the backend tunnel running?';
      }
      return `${err.message} (${err.code})`;
    }
    return 'Request failed. Please try again.';
  }
}
