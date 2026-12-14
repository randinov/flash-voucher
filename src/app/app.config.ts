import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { AuthPort } from './features/auth/application/auth.port';
import { InMemoryAuthAdapter } from './features/auth/infrastructure/in-memory-auth.adapter';
import { ApiAuthAdapter } from './features/auth/infrastructure/api-auth.adapter';
import { CampaignPort } from './features/campaigns/application/campaign.port';
import { InMemoryCampaignAdapter } from './features/campaigns/infrastructure/in-memory-campaign.adapter';
import { ApiCampaignAdapter } from './features/campaigns/infrastructure/api-campaign.adapter';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    { provide: AuthPort, useClass: environment.useMockAuth ? InMemoryAuthAdapter : ApiAuthAdapter },
    {
      provide: CampaignPort,
      useClass: environment.useMockCampaigns ? InMemoryCampaignAdapter : ApiCampaignAdapter,
    },
  ],
};
