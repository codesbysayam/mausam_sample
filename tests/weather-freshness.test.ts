import assert from 'node:assert/strict';
import test from 'node:test';
import { WeatherNormalizer } from '../backend/normalization/weatherNormalizer';

test('future-dated observations are stale instead of being treated as live', () => {
  const future = new Date(Date.now() + 5 * 60_000).toISOString();
  const result = WeatherNormalizer.computeDataStatus(future);
  assert.equal(result.status, 'STALE');
  assert.equal(result.ageSeconds, 99999);
});

test('slightly delayed observations remain live', () => {
  const recent = new Date(Date.now() - 2 * 60_000).toISOString();
  assert.equal(WeatherNormalizer.computeDataStatus(recent).status, 'LIVE');
});

test('observations beyond the live window are recent', () => {
  const recent = new Date(Date.now() - 90 * 60_000).toISOString();
  assert.equal(WeatherNormalizer.computeDataStatus(recent).status, 'RECENT');
});
