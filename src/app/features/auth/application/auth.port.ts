import { AuthSession } from '../domain/auth.types';

export abstract class AuthPort {
  /** Standard login via username (identifier) + password. */
  abstract login(identifier: string, password: string): Promise<AuthSession>;

  /** 1-click Quick Demo Login via persona code (e.g. `U-2001`). */
  abstract demoLogin(demoCode: string): Promise<AuthSession>;
}
