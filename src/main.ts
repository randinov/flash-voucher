import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { InMemoryAuthAdapter } from './app/features/auth/infrastructure/in-memory-auth.adapter';
import { AuthPort } from './app/features/auth/application/auth.port';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    { provide: AuthPort, useClass: InMemoryAuthAdapter },
  ],
}).catch((err) => console.error(err));
