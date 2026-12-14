import { Injectable, inject } from '@angular/core';
import { ApiError, apiFetch } from '../../../shared/api-client';
import { AuthSessionStore } from '../../auth/application/auth-session.store';
import type { VoucherValidationBadge } from '../../../types/voucher.types';
import { MerchantRedemptionPort } from '../application/redemption.port';
import {
  badgeForErrorCode,
  toRedeemResult,
  toRedemptionLogRows,
  toRejectedState,
  toValidationState,
  type RedemptionsListDto,
  type RedeemOkDto,
  type ValidateOkDto,
} from '../domain/redemption.mapper';
import type {
  RedemptionLogEntry,
  RedemptionRedeemResult,
  RedemptionValidationState,
} from '../domain/redemption.types';

function badgeFrom(err: unknown): VoucherValidationBadge | null {
  return err instanceof ApiError ? badgeForErrorCode(err.code) : null;
}

function messageFrom(err: unknown): string {
  return err instanceof ApiError ? err.message : 'Request failed.';
}

@Injectable({ providedIn: 'root' })
export class ApiMerchantRedemptionAdapter extends MerchantRedemptionPort {
  private readonly sessions = inject(AuthSessionStore);

  async validateVoucher(
    voucherCode: string,
    billAmount: number
  ): Promise<RedemptionValidationState> {
    let payload: unknown;
    try {
      payload = await apiFetch({
        path: '/merchant/vouchers/validate',
        method: 'POST',
        bearerToken: this.sessions.bearerToken(),
        body: { voucher_code: voucherCode, bill_amount: billAmount },
      });
    } catch (err) {
      const badge = badgeFrom(err);
      if (badge) {
        return toRejectedState(badge, messageFrom(err));
      }
      throw err;
    }
    return toValidationState(payload as ValidateOkDto);
  }

  async redeemVoucher(voucherCode: string, billAmount: number): Promise<RedemptionRedeemResult> {
    let payload: unknown;
    try {
      payload = await apiFetch({
        path: '/merchant/vouchers/redeem',
        method: 'POST',
        bearerToken: this.sessions.bearerToken(),
        body: { voucher_code: voucherCode, bill_amount: billAmount },
      });
    } catch (err) {
      const badge = badgeFrom(err);
      if (badge) {
        return { ok: false, message: messageFrom(err) };
      }
      throw err;
    }
    return toRedeemResult(payload as RedeemOkDto);
  }

  async listRedemptions(): Promise<RedemptionLogEntry[]> {
    const payload = await apiFetch({
      path: '/merchant/redemptions?page=1&limit=50',
      method: 'GET',
      bearerToken: this.sessions.bearerToken(),
    });
    return toRedemptionLogRows(payload as RedemptionsListDto);
  }
}
