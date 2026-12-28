import assert from 'node:assert/strict';
import test from 'node:test';
import { WarningNormalizer } from '../backend/normalization/warningNormalizer';

test('CAP alert with a future explicit expiry is active', () => {
  assert.equal(WarningNormalizer.isAlertValidAndActive({
    expires: new Date(Date.now() + 60_000).toISOString(),
  }), true);
});

test('CAP alert with a past explicit expiry is inactive', () => {
  assert.equal(WarningNormalizer.isAlertValidAndActive({
    expires: new Date(Date.now() - 60_000).toISOString(),
  }), false);
});

test('CAP alert with malformed explicit expiry fails closed', () => {
  assert.equal(WarningNormalizer.isAlertValidAndActive({ expires: 'not-a-date' }), false);
});

test('CAP alert without expiry remains active only within 24 hours of issue time', () => {
  assert.equal(WarningNormalizer.isAlertValidAndActive({
    sent: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
  }), true);
  assert.equal(WarningNormalizer.isAlertValidAndActive({
    sent: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
  }), false);
});

test('CAP alert without expiry and without a trustworthy issue timestamp is inactive', () => {
  assert.equal(WarningNormalizer.isAlertValidAndActive({}), false);
  assert.equal(WarningNormalizer.isAlertValidAndActive({ sent: 'invalid-date' }), false);
});
