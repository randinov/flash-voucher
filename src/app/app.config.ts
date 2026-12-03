import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { AuthPort } from './features/auth/application/auth.port';
import { InMemoryAuthAdapter } from './features/auth/infrastructure/in-memory-auth.adapter';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    { provide: AuthPort, useClass: InMemoryAuthAdapter },
  ],
};
