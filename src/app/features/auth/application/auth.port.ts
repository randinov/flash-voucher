import { AuthSession } from '../domain/auth.types';

export abstract class AuthPort {
  abstract login(username: string, password: string): Promise<AuthSession>;

  abstract demoLogin(demoCode: string): Promise<AuthSession>;
}
