import { test } from 'node:test';
import assert from 'node:assert';
import {
  countdownParts,
  effectiveVoucherStatus,
  secondsUntil,
  wibEndOfDay,
} from './campaign-time.ts';

test('wibEndOfDay lands on 23:59:59 WIB of the same WIB day', () => {
  // 1796022000 = 2026-12-01 14:00 WIB
  assert.equal(wibEndOfDay(1796022000), 1796057999);
});

test('secondsUntil never goes negative', () => {
  assert.equal(secondsUntil(100, 40), 60);
  assert.equal(secondsUntil(100, 140), 0);
});

test('countdownParts formats HH:MM:SS', () => {
  assert.deepEqual(countdownParts(768), {
    hrs: '00',
    mins: '12',
    secs: '48',
    formatted: '00:12:48',
  });
  assert.equal(countdownParts(3661).formatted, '01:01:01');
});

test('ACTIVE voucher past expiry reads as EXPIRED', () => {
  assert.equal(effectiveVoucherStatus('ACTIVE', 100, 101), 'EXPIRED');
  assert.equal(effectiveVoucherStatus('ACTIVE', 100, 100), 'ACTIVE');
  assert.equal(effectiveVoucherStatus('REDEEMED', 100, 101), 'REDEEMED');
});
