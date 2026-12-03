import { AuthSession } from '../domain/auth.types';

export abstract class AuthPort {
  abstract login(email: string, password: string): Promise<AuthSession>;
}