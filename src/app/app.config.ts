import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { AuthPort } from './features/auth/application/auth.port';
import { InMemoryAuthAdapter } from './features/auth/infrastructure/in-memory-auth.adapter';
import { ClaimsPort } from './features/claims/application/claims.port';
import { InMemoryClaimsAdapter } from './features/claims/infrastructure/in-memory-claims.adapter';
import { MerchantAnalyticsPort } from './features/merchant-analytics/application/analytics.port';
import { InMemoryMerchantAnalyticsAdapter } from './features/merchant-analytics/infrastructure/in-memory-analytics.adapter';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    { provide: AuthPort, useClass: InMemoryAuthAdapter },
    { provide: ClaimsPort, useClass: InMemoryClaimsAdapter },
    { provide: MerchantAnalyticsPort, useClass: InMemoryMerchantAnalyticsAdapter },
  ],
};
