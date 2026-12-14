import { Injectable, signal } from '@angular/core';
import type { AuthSession } from '../domain/auth.types';

@Injectable({ providedIn: 'root' })
export class AuthSessionStore {
  private readonly currentSession = signal<AuthSession | null>(null);
  readonly session = this.currentSession.asReadonly();

  setSession(session: AuthSession): void {
    this.currentSession.set(session);
  }

  clearSession(): void {
    this.currentSession.set(null);
  }

  bearerToken(): string | null {
    const session = this.currentSession();
    if (!session || session.expiresAt * 1000 <= Date.now()) {
      return null;
    }
    return session.accessToken;
  }
}
