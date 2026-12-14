import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { AuthPort } from './features/auth/application/auth.port';
import { ApiAuthAdapter } from './features/auth/infrastructure/api-auth.adapter';
import { InMemoryAuthAdapter } from './features/auth/infrastructure/in-memory-auth.adapter';
import { ClaimsPort } from './features/claims/application/claims.port';
import { InMemoryClaimsAdapter } from './features/claims/infrastructure/in-memory-claims.adapter';
import { MerchantAnalyticsPort } from './features/merchant-analytics/application/analytics.port';
import { ApiMerchantAnalyticsAdapter } from './features/merchant-analytics/infrastructure/api-analytics.adapter';
import { InMemoryMerchantAnalyticsAdapter } from './features/merchant-analytics/infrastructure/in-memory-analytics.adapter';
import { MerchantRedemptionPort } from './features/merchant-redemption/application/redemption.port';
import { ApiMerchantRedemptionAdapter } from './features/merchant-redemption/infrastructure/api-redemption.adapter';
import { InMemoryMerchantRedemptionAdapter } from './features/merchant-redemption/infrastructure/in-memory-redemption.adapter';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    {
      provide: AuthPort,
      useClass: environment.useMockAuth ? InMemoryAuthAdapter : ApiAuthAdapter,
    },
    { provide: ClaimsPort, useClass: InMemoryClaimsAdapter },
    {
      provide: MerchantRedemptionPort,
      useClass: environment.useMockMerchantData
        ? InMemoryMerchantRedemptionAdapter
        : ApiMerchantRedemptionAdapter,
    },
    {
      provide: MerchantAnalyticsPort,
      useClass: environment.useMockMerchantData
        ? InMemoryMerchantAnalyticsAdapter
        : ApiMerchantAnalyticsAdapter,
    },
  ],
};
