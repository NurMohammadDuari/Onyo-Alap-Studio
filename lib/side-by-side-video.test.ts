import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSideBySideFilterComplex,
  COMBINED_SBS_DURATION,
  COMBINED_SBS_HEIGHT,
  COMBINED_SBS_URL,
  COMBINED_SBS_WIDTH,
} from './side-by-side-video';

test('side-by-side comparison video specification uses even HD dimensions and 60s target', () => {
  assert.equal(COMBINED_SBS_WIDTH % 2, 0);
  assert.equal(COMBINED_SBS_HEIGHT % 2, 0);
  assert.equal(COMBINED_SBS_WIDTH, 1920);
  assert.equal(COMBINED_SBS_HEIGHT, 660);
  assert.equal(COMBINED_SBS_DURATION, 60.0);
  assert.equal(COMBINED_SBS_URL, '/renders/police-ranks-1min-side-by-side_v1.mp4');
});

test('buildSideBySideFilterComplex produces crisp 960x540 dual overlays and header/footer labels', () => {
  const fc = buildSideBySideFilterComplex();
  assert.ok(fc.includes('1920x660'));
  assert.ok(fc.includes('scale=960:540'));
  assert.ok(fc.includes('overlay=0:60'));
  assert.ok(fc.includes('overlay=960:60'));
  assert.ok(fc.includes('ORIGINAL REFERENCE'));
  assert.ok(fc.includes('ONYO ALAP RECONSTRUCTION'));
  assert.ok(fc.includes('[vout]'));
});
