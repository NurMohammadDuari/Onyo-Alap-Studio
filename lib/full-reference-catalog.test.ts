import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFullEnrichedShotCatalog,
  getReferenceChapterSummaries,
} from './full-reference-catalog';

test('getFullEnrichedShotCatalog returns all 97 contiguous shots across 0s-1294s with full cinematic metadata', () => {
  const shots = getFullEnrichedShotCatalog();
  assert.equal(shots.length, 97);
  assert.equal(shots[0].shotId, 'SHOT_001');
  assert.ok(shots[0].startSeconds >= 0 && shots[0].startSeconds < 0.1);
  assert.equal(shots[96].shotId, 'SHOT_097');
  assert.ok(shots[96].endSeconds > 1290);

  for (const shot of shots) {
    assert.ok(shot.sceneCluster.startsWith('SCENE_'));
    assert.ok(shot.sceneLabel.length > 0);
    assert.ok(shot.cameraMovement.length > 0);
    assert.ok(shot.lightingMood.length > 0);
    assert.ok(shot.dofProfile.length > 0);
    assert.ok(shot.thumbnailUrl === null || shot.thumbnailUrl.startsWith('/'));
  }

  // Late shots (> 771s) map to valid thumbnail API routes
  assert.ok(shots[90].thumbnailUrl?.startsWith('/api/reference/thumbnail?sec='));
});

test('getReferenceChapterSummaries covers all 11 macro chapters without dropping shots', () => {
  const chapters = getReferenceChapterSummaries();
  assert.equal(chapters.length, 11);
  const totalShots = chapters.reduce((acc, c) => acc + c.shotCount, 0);
  assert.equal(totalShots, 97);
});
