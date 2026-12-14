import type { AuthSession, UserRole } from '../domain/auth.types';

interface LoginUserDto {
  id: string;
  code: string;
  username: string;
  name: string;
  role: UserRole;
  merchant_id: string | null;
  outlet_name: string | null;
}

export interface LoginResponseDto {
  access_token: string;
  expires_at: number;
  user: LoginUserDto;
}

export function toAuthSession(dto: LoginResponseDto): AuthSession {
  const { user } = dto;
  return {
    accessToken: dto.access_token,
    expiresAt: dto.expires_at,
    user: {
      id: user.id,
      code: user.code,
      username: user.username,
      name: user.name,
      role: user.role,
      merchantId: user.merchant_id,
      outletName: user.outlet_name,
    },
  };
}
