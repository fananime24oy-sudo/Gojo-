import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BIRTHDAY_CONFIG,
  buildSequenceTimeline,
  computeNextBookStep,
  computePrevBookStep,
  decodeConfigFromSearch,
  encodeConfigToShareUrl,
  generateHeartCollagePoints,
  sanitizeBirthdayConfig,
} from './birthdayLogic';

test('buildSequenceTimeline matches video countdown and wish word order', () => {
  const steps = buildSequenceTimeline({
    recipientName: 'Priya',
    introLine1: 'Happy',
    introLine2: 'Birthday',
  });

  assert.equal(steps.length, 7);
  assert.deepEqual(
    steps.map((s) => s.label),
    ['3', '2', '1', 'Happy', 'Birthday', 'Priya', '♥'],
  );
  assert.equal(steps[0].act, 'rain');
  assert.equal(steps[3].act, 'wish');
  assert.equal(steps[6].kind, 'heart');
});

test('buildSequenceTimeline falls back cleanly for blank names', () => {
  const steps = buildSequenceTimeline({
    recipientName: '   ',
    introLine1: '',
    introLine2: '',
  });
  assert.equal(steps[3].label, 'Happy');
  assert.equal(steps[4].label, 'Birthday');
  assert.equal(steps[5].label, 'You');
});

test('generateHeartCollagePoints returns symmetric bounded coordinates', () => {
  const slots = generateHeartCollagePoints(20);
  assert.equal(slots.length, 20);

  for (const slot of slots) {
    assert.ok(slot.xPercent > 10 && slot.xPercent < 90, `xPercent out of bounds: ${slot.xPercent}`);
    assert.ok(slot.yPercent > 8 && slot.yPercent < 92, `yPercent out of bounds: ${slot.yPercent}`);
  }

  // Left and right symmetry across x = 50%
  const leftMost = Math.min(...slots.map((s) => s.xPercent));
  const rightMost = Math.max(...slots.map((s) => s.xPercent));
  assert.ok(Math.abs((leftMost + rightMost) / 2 - 50) < 1);
});

test('computeNextBookStep and computePrevBookStep walk closed -> spreads -> closing -> done', () => {
  const s0 = { status: 'closed-front' as const, spreadIndex: 0 };
  const s1 = computeNextBookStep(s0, 2);
  assert.deepEqual(s1, { status: 'open-spread', spreadIndex: 0 });

  const s2 = computeNextBookStep(s1, 2);
  assert.deepEqual(s2, { status: 'open-spread', spreadIndex: 1 });

  const s3 = computeNextBookStep(s2, 2);
  assert.deepEqual(s3, { status: 'closing', spreadIndex: 1 });

  const s4 = computeNextBookStep(s3, 2);
  assert.equal(s4, 'done');

  assert.deepEqual(computePrevBookStep(s3), { status: 'open-spread', spreadIndex: 1 });
  assert.deepEqual(computePrevBookStep(s2), { status: 'open-spread', spreadIndex: 0 });
  assert.deepEqual(computePrevBookStep(s1), { status: 'closed-front', spreadIndex: 0 });
});

test('sanitizeBirthdayConfig normalizes invalid inputs safely', () => {
  const clean = sanitizeBirthdayConfig({
    recipientName: '   Aanya   ',
    themeId: 'invalid-theme',
    spreads: [{ id: 's1', message: '', leftPhotoId: 'missing', rightPhotoId: 'missing' }],
  });

  assert.equal(clean.recipientName, 'Aanya');
  assert.equal(clean.themeId, 'rose');
  assert.equal(clean.spreads.length, 1);
  assert.equal(clean.spreads[0].leftPhotoId, DEFAULT_BIRTHDAY_CONFIG.photos[0].id);
  assert.equal(clean.spreads[0].message, DEFAULT_BIRTHDAY_CONFIG.spreads[0].message);
});

test('encodeConfigToShareUrl and decodeConfigFromSearch round-trip cleanly', () => {
  const custom = {
    ...DEFAULT_BIRTHDAY_CONFIG,
    recipientName: 'Meera',
    senderName: 'Rohan',
    themeId: 'gold' as const,
  };
  const url = encodeConfigToShareUrl('https://example.com/?stage=heart', custom);
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('stage'), null);

  const decoded = decodeConfigFromSearch(parsed.search, DEFAULT_BIRTHDAY_CONFIG);
  assert.equal(decoded.config.recipientName, 'Meera');
  assert.equal(decoded.config.senderName, 'Rohan');
  assert.equal(decoded.config.themeId, 'gold');
  assert.equal(decoded.initialAct, 'rain');
});

test('decodeConfigFromSearch supports autostart and explicit stage override', () => {
  const auto = decodeConfigFromSearch('?autostart=1', DEFAULT_BIRTHDAY_CONFIG);
  assert.equal(auto.initialAct, 'card');
  assert.equal(auto.autoStartRequested, true);

  const explicit = decodeConfigFromSearch('?stage=heart', DEFAULT_BIRTHDAY_CONFIG);
  assert.equal(explicit.initialAct, 'heart');
});
