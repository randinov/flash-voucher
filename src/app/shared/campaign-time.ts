import type { VoucherStatus } from '../types/voucher.types';

const DAY = 86_400;
const WIB_OFFSET = 7 * 3_600;

/** Unix seconds for 23:59:59 WIB on the WIB calendar day containing `epochSeconds`. */
export function wibEndOfDay(epochSeconds: number): number {
  const wib = epochSeconds + WIB_OFFSET;
  return Math.floor(wib / DAY) * DAY + DAY - 1 - WIB_OFFSET;
}

export function secondsUntil(targetEpoch: number, nowEpoch: number): number {
  return Math.max(0, targetEpoch - nowEpoch);
}

export function countdownParts(totalSeconds: number): {
  hrs: string;
  mins: string;
  secs: string;
  formatted: string;
} {
  const hrs = Math.floor(totalSeconds / 3_600);
  const mins = Math.floor((totalSeconds % 3_600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    hrs: pad(hrs),
    mins: pad(mins),
    secs: pad(secs),
    formatted: `${pad(hrs)}:${pad(mins)}:${pad(secs)}`,
  };
}

/** Contract rule: an ACTIVE voucher past `expires_at` reads as EXPIRED. */
export function effectiveVoucherStatus(
  status: VoucherStatus,
  expiresAt: number,
  nowEpoch: number
): VoucherStatus {
  return status === 'ACTIVE' && nowEpoch > expiresAt ? 'EXPIRED' : status;
}
