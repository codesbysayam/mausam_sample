import assert from 'node:assert/strict';
import test from 'node:test';

import { AqiNormalizer } from '../backend/normalization/aqiNormalizer';
import { WeatherNormalizer } from '../backend/normalization/weatherNormalizer';
import { WarningNormalizer } from '../backend/normalization/warningNormalizer';
import type { GeoLocation } from '../backend/normalization/types';

const location: GeoLocation = {
  name: 'Bhubaneswar',
  city: 'Bhubaneswar',
  district: 'Khordha',
  state: 'Odisha',
  country: 'India',
  latitude: 20.2961,
  longitude: 85.8245,
};

test('Indian AQI categories respect CPCB boundary values', () => {
  assert.equal(AqiNormalizer.calculateIndianCategory(0), 'Good');
  assert.equal(AqiNormalizer.calculateIndianCategory(50), 'Good');
  assert.equal(AqiNormalizer.calculateIndianCategory(51), 'Satisfactory');
  assert.equal(AqiNormalizer.calculateIndianCategory(100), 'Satisfactory');
  assert.equal(AqiNormalizer.calculateIndianCategory(101), 'Moderate');
  assert.equal(AqiNormalizer.calculateIndianCategory(200), 'Moderate');
  assert.equal(AqiNormalizer.calculateIndianCategory(201), 'Poor');
  assert.equal(AqiNormalizer.calculateIndianCategory(300), 'Poor');
  assert.equal(AqiNormalizer.calculateIndianCategory(301), 'Very Poor');
  assert.equal(AqiNormalizer.calculateIndianCategory(400), 'Very Poor');
  assert.equal(AqiNormalizer.calculateIndianCategory(401), 'Severe');
});

test('pollutant sub-indices are continuous at PM2.5 breakpoints', () => {
  assert.equal(AqiNormalizer.calculatePm25SubIndex(30), 50);
  assert.equal(AqiNormalizer.calculatePm25SubIndex(60), 100);
  assert.equal(AqiNormalizer.calculatePm25SubIndex(90), 200);
  assert.equal(AqiNormalizer.calculatePm25SubIndex(120), 300);
  assert.equal(AqiNormalizer.calculatePm25SubIndex(250), 400);
});

test('overall AQI uses the highest available pollutant sub-index', () => {
  const result = AqiNormalizer.calculateOverallAqi({
    pm25: { code: 'PM2.5', label: 'PM2.5', concentration: 44, unit: 'µg/m³', subIndex: 120 },
    pm10: { code: 'PM10', label: 'PM10', concentration: 90, unit: 'µg/m³', subIndex: 160 },
    no2: undefined,
  });
  assert.deepEqual(result, { aqi: 160, dominant: 'PM10' });
});

test('overall AQI clamps the computed value to the supported 1–500 range', () => {
  assert.deepEqual(AqiNormalizer.calculateOverallAqi({}), { aqi: 1, dominant: 'PM2.5' });
  assert.equal(
    AqiNormalizer.calculateOverallAqi({
      pm25: { code: 'PM2.5', label: 'PM2.5', concentration: 999, unit: 'µg/m³', subIndex: 620 },
    }).aqi,
    500,
  );
});

test('weather observation freshness distinguishes live, recent, stale and invalid data', () => {
  const now = Date.now();
  assert.equal(WeatherNormalizer.computeDataStatus(new Date(now - 60_000).toISOString()).status, 'LIVE');
  assert.equal(WeatherNormalizer.computeDataStatus(new Date(now - 60 * 60_000).toISOString()).status, 'RECENT');
  assert.equal(WeatherNormalizer.computeDataStatus(new Date(now - 4 * 60 * 60_000).toISOString()).status, 'STALE');
  assert.equal(WeatherNormalizer.computeDataStatus('not-a-date').status, 'STALE');
});

test('WMO weather codes map known conditions and preserve an unknown fallback', () => {
  assert.equal(WeatherNormalizer.interpretWmoCode(0), 'Clear Sky');
  assert.equal(WeatherNormalizer.interpretWmoCode(61), 'Slight Rain');
  assert.equal(WeatherNormalizer.interpretWmoCode(95), 'Thunderstorm');
  assert.equal(WeatherNormalizer.interpretWmoCode(999), 'Observed Conditions');
});

test('wind direction wraps around 360 degrees and handles calm input', () => {
  assert.equal(WeatherNormalizer.degreesToCompass(0), 'N');
  assert.equal(WeatherNormalizer.degreesToCompass(90), 'E');
  assert.equal(WeatherNormalizer.degreesToCompass(180), 'S');
  assert.equal(WeatherNormalizer.degreesToCompass(270), 'W');
  assert.equal(WeatherNormalizer.degreesToCompass(360), 'N');
  assert.equal(WeatherNormalizer.degreesToCompass(null), 'CALM');
});

test('CAP alerts normalize severity, identifiers and location metadata', () => {
  const warning = WarningNormalizer.normalizeCapAlert({
    identifier: 'CAP-OD-001',
    event: 'Heavy Rain',
    severity: 'Severe',
    area_description: 'Khordha and nearby districts',
    description: 'Heavy rainfall expected in Khordha.',
    expires: '2035-01-01T00:00:00Z',
  }, location);

  assert.equal(warning.id, 'CAP-OD-001');
  assert.equal(warning.warningId, 'CAP-OD-001');
  assert.equal(warning.severity, 'RED');
  assert.equal(warning.severityLabel, 'RED ALERT');
  assert.equal(warning.hazard, 'Heavy Rain');
  assert.equal(warning.district, 'Khordha');
  assert.equal(warning.country, 'India');
  assert.equal(warning.isActive, true);
});

test('CAP location matching accepts district, city and statewide coverage', () => {
  assert.equal(WarningNormalizer.matchesLocation({ area_description: 'Khordha district' }, location), true);
  assert.equal(WarningNormalizer.matchesLocation({ area_description: 'Bhubaneswar urban area' }, location), true);
  assert.equal(WarningNormalizer.matchesLocation({ area_description: 'Odisha statewide alert' }, location), true);
  assert.equal(WarningNormalizer.matchesLocation({ area_description: 'Ganjam district' }, location), false);
});

test('expired CAP alerts are inactive while future or absent expiry remains valid', () => {
  assert.equal(WarningNormalizer.isAlertValidAndActive({ expires: '2000-01-01T00:00:00Z' }), false);
  assert.equal(WarningNormalizer.isAlertValidAndActive({ expires: '2035-01-01T00:00:00Z' }), true);
  assert.equal(WarningNormalizer.isAlertValidAndActive({}), true);
});
