import { MerchantAnalyticsResponse } from '../domain/analytics.types';

export abstract class MerchantAnalyticsPort {
  abstract getMerchantAnalytics(): Promise<MerchantAnalyticsResponse>;
}
