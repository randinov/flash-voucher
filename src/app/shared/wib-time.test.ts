import { test } from 'node:test';
import assert from 'node:assert';
import { formatWibTime } from './wib-time.ts';

test('formats epoch seconds as HH:mm WIB', () => {
  assert.equal(formatWibTime(1796022000), '14:00 WIB');
});

test('converts midnight WIB correctly', () => {
  assert.equal(formatWibTime(1796058000), '00:00 WIB');
});

test('converts 23:59 WIB correctly', () => {
  assert.equal(formatWibTime(1796144340), '23:59 WIB');
});
