import { Injectable, inject } from '@angular/core';
import { ApiError, apiFetch } from '../../../shared/api-client';
import { AuthSessionStore } from '../../auth/application/auth-session.store';
import { MerchantAnalyticsPort } from '../application/analytics.port';
import {
  AnalyticsApiError,
  type MerchantAnalyticsResponse,
} from '../domain/analytics.types';

@Injectable({ providedIn: 'root' })
export class ApiMerchantAnalyticsAdapter extends MerchantAnalyticsPort {
  private readonly sessions = inject(AuthSessionStore);

  async getMerchantAnalytics(): Promise<MerchantAnalyticsResponse> {
    let payload: unknown;
    try {
      payload = await apiFetch({
        path: '/merchant/analytics',
        method: 'GET',
        bearerToken: this.sessions.bearerToken(),
      });
    } catch (err) {
      throw this.toAnalyticsError(err);
    }
    return payload as MerchantAnalyticsResponse;
  }

  private toAnalyticsError(err: unknown): AnalyticsApiError {
    if (err instanceof ApiError) {
      if (err.code === 'NETWORK_ERROR') {
        return new AnalyticsApiError({
          status: err.status,
          code: 'NETWORK_ERROR',
          message: err.message,
        });
      }
      if (err.status === 401) {
        return new AnalyticsApiError({
          status: 401,
          code: 'UNAUTHORIZED',
          message: 'Please login as Merchant Manager first.',
        });
      }
      if (err.status === 403) {
        return new AnalyticsApiError({
          status: 403,
          code: 'FORBIDDEN',
          message: 'Only Merchant Manager can view analytics.',
        });
      }
      return new AnalyticsApiError({
        status: err.status,
        code: 'INTERNAL_ERROR',
        message: err.message,
      });
    }
    return new AnalyticsApiError({
      status: 500,
      code: 'INTERNAL_ERROR',
      message: 'Analytics unavailable. Please try again.',
    });
  }
}
