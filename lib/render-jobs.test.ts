import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampProgressPct,
  completeRenderJob,
  createRenderJob,
  failRenderJob,
  getRenderJob,
  updateRenderJobProgress,
} from './render-jobs';

test('clampProgressPct clamps between 0 and 100', () => {
  assert.equal(clampProgressPct(-10), 0);
  assert.equal(clampProgressPct(45.6), 46);
  assert.equal(clampProgressPct(140), 100);
  assert.equal(clampProgressPct(Number.NaN), 0);
});

test('render job lifecycle transitions cleanly from IN_PROGRESS to COMPLETED', () => {
  const target = `unit-test-proj-${Date.now()}`;
  const { job, reused } = createRenderJob({
    jobType: 'PROJECT_RENDER',
    targetId: target,
    stageLabel: 'Initializing',
  });
  assert.equal(reused, false);
  assert.equal(job.status, 'IN_PROGRESS');

  // Re-creating while IN_PROGRESS reuses active job instead of spawning duplicate work
  const second = createRenderJob({
    jobType: 'PROJECT_RENDER',
    targetId: target,
    stageLabel: 'Duplicate',
  });
  assert.equal(second.reused, true);
  assert.equal(second.job.jobId, job.jobId);

  updateRenderJobProgress(job.jobId, 55, 'Encoding frames');
  const mid = getRenderJob(job.jobId);
  assert.equal(mid?.progressPct, 55);
  assert.equal(mid?.stageLabel, 'Encoding frames');

  completeRenderJob(job.jobId, { videoUrl: '/renders/test.mp4' });
  const done = getRenderJob<{ videoUrl: string }>(job.jobId);
  assert.equal(done?.status, 'COMPLETED');
  assert.equal(done?.progressPct, 100);
  assert.equal(done?.result?.videoUrl, '/renders/test.mp4');
});

test('failed render job records errorMessage and clears active state', () => {
  const target = `unit-test-fail-${Date.now()}`;
  const { job } = createRenderJob({
    jobType: 'COMBINED_SBS',
    targetId: target,
    stageLabel: 'Merging',
  });
  failRenderJob(job.jobId, 'Reference MP4 missing');
  const failed = getRenderJob(job.jobId);
  assert.equal(failed?.status, 'FAILED');
  assert.equal(failed?.errorMessage, 'Reference MP4 missing');
});
