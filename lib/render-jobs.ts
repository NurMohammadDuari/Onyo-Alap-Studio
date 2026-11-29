import { randomUUID } from 'node:crypto';
import { getDb } from './db';

export type RenderJobType = 'PROJECT_RENDER' | 'COMBINED_SBS';
export type RenderJobStatus = 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

export interface RenderJobRecord<TResult = Record<string, unknown>> {
  jobId: string;
  jobType: RenderJobType;
  targetId: string;
  status: RenderJobStatus;
  progressPct: number;
  stageLabel: string;
  result: TResult | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

const globalForJobs = globalThis as unknown as {
  __onyoActiveRenderJobs?: Set<string>;
};

function getActiveJobSet(): Set<string> {
  if (!globalForJobs.__onyoActiveRenderJobs) {
    globalForJobs.__onyoActiveRenderJobs = new Set<string>();
  }
  return globalForJobs.__onyoActiveRenderJobs;
}

export function clampProgressPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function mapJobRow<TResult = Record<string, unknown>>(
  row: Record<string, unknown>
): RenderJobRecord<TResult> {
  let parsedResult: TResult | null = null;
  if (typeof row.result_json === 'string' && row.result_json.trim().length > 0) {
    try {
      parsedResult = JSON.parse(row.result_json) as TResult;
    } catch {
      parsedResult = null;
    }
  }
  return {
    jobId: String(row.job_id),
    jobType: String(row.job_type) as RenderJobType,
    targetId: String(row.target_id),
    status: String(row.status) as RenderJobStatus,
    progressPct: Number(row.progress_pct ?? 0),
    stageLabel: String(row.stage_label ?? ''),
    result: parsedResult,
    errorMessage: row.error_message ? String(row.error_message) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function findActiveRenderJob(
  jobType: RenderJobType,
  targetId: string
): RenderJobRecord | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT * FROM render_jobs
       WHERE job_type = ? AND target_id = ? AND status = 'IN_PROGRESS'
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(jobType, targetId) as Record<string, unknown> | undefined;

  if (!row) return null;
  const mapped = mapJobRow(row);
  const activeSet = getActiveJobSet();
  if (!activeSet.has(mapped.jobId)) {
    failRenderJob(mapped.jobId, 'Previous render process was interrupted by server restart.');
    return null;
  }
  return mapped;
}

export function createRenderJob(params: {
  jobType: RenderJobType;
  targetId: string;
  stageLabel: string;
}): { job: RenderJobRecord; reused: boolean } {
  const existing = findActiveRenderJob(params.jobType, params.targetId);
  if (existing) {
    return { job: existing, reused: true };
  }

  const db = getDb();
  const now = new Date().toISOString();
  const jobId = `job_${params.jobType.toLowerCase()}_${randomUUID().slice(0, 12)}`;
  getActiveJobSet().add(jobId);

  db.prepare(
    `INSERT INTO render_jobs (
      job_id, job_type, target_id, status, progress_pct, stage_label, result_json, error_message, created_at, updated_at
    ) VALUES (?, ?, ?, 'IN_PROGRESS', 2, ?, NULL, NULL, ?, ?)`
  ).run(jobId, params.jobType, params.targetId, params.stageLabel, now, now);

  return {
    job: getRenderJob(jobId)!,
    reused: false,
  };
}

export function updateRenderJobProgress(
  jobId: string,
  progressPct: number,
  stageLabel: string
): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE render_jobs
     SET progress_pct = ?, stage_label = ?, updated_at = ?
     WHERE job_id = ? AND status = 'IN_PROGRESS'`
  ).run(clampProgressPct(progressPct), stageLabel, now, jobId);
}

export function completeRenderJob(
  jobId: string,
  result: Record<string, unknown>,
  stageLabel = 'Completed'
): void {
  getActiveJobSet().delete(jobId);
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE render_jobs
     SET status = 'COMPLETED', progress_pct = 100, stage_label = ?, result_json = ?, error_message = NULL, updated_at = ?
     WHERE job_id = ?`
  ).run(stageLabel, JSON.stringify(result), now, jobId);
}

export function failRenderJob(jobId: string, errorMessage: string): void {
  getActiveJobSet().delete(jobId);
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE render_jobs
     SET status = 'FAILED', stage_label = 'Failed', error_message = ?, updated_at = ?
     WHERE job_id = ?`
  ).run(errorMessage, now, jobId);
}

export function getRenderJob<TResult = Record<string, unknown>>(
  jobId: string
): RenderJobRecord<TResult> | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM render_jobs WHERE job_id = ?`)
    .get(jobId) as Record<string, unknown> | undefined;
  if (!row) return null;
  const mapped = mapJobRow<TResult>(row);
  if (mapped.status === 'IN_PROGRESS' && !getActiveJobSet().has(mapped.jobId)) {
    failRenderJob(mapped.jobId, 'Render process was interrupted by server restart.');
    return getRenderJob<TResult>(jobId);
  }
  return mapped;
}

export function startBackgroundRenderJob(params: {
  jobType: RenderJobType;
  targetId: string;
  initialStage: string;
  runner: (update: (pct: number, stage: string) => void) => Promise<Record<string, unknown>>;
}): { job: RenderJobRecord; reused: boolean } {
  const { job, reused } = createRenderJob({
    jobType: params.jobType,
    targetId: params.targetId,
    stageLabel: params.initialStage,
  });

  if (reused) {
    return { job, reused: true };
  }

  const update = (pct: number, stage: string) => {
    updateRenderJobProgress(job.jobId, pct, stage);
  };

  void (async () => {
    try {
      const result = await params.runner(update);
      completeRenderJob(job.jobId, result);
    } catch (err) {
      failRenderJob(job.jobId, err instanceof Error ? err.message : 'Background job failed');
    }
  })();

  return { job, reused: false };
}
