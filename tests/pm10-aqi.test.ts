import assert from 'node:assert/strict';
import test from 'node:test';
import { AqiNormalizer } from '../backend/normalization/aqiNormalizer';

test('PM10 sub-index follows CPCB breakpoints at each band boundary', () => {
  const cases: Array<[number, number]> = [
    [0, 0],
    [50, 50],
    [100, 100],
    [250, 200],
    [350, 300],
    [430, 400],
  ];

  for (const [concentration, expected] of cases) {
    assert.equal(
      AqiNormalizer.calculatePm10SubIndex(concentration),
      expected,
      `unexpected PM10 sub-index at ${concentration} µg/m³`,
    );
  }
});

test('PM10 sub-index interpolates within each CPCB band', () => {
  assert.equal(AqiNormalizer.calculatePm10SubIndex(75), 75);
  assert.equal(AqiNormalizer.calculatePm10SubIndex(175), 150);
  assert.equal(AqiNormalizer.calculatePm10SubIndex(300), 250);
  assert.equal(AqiNormalizer.calculatePm10SubIndex(390), 350);
});

test('PM10 sub-index remains numeric for concentrations above the final breakpoint', () => {
  const result = AqiNormalizer.calculatePm10SubIndex(510);
  assert.equal(Number.isFinite(result), true);
  assert.equal(result, 500);
});
