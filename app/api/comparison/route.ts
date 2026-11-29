import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import {
  COMBINED_SBS_FILENAME,
  COMBINED_SBS_URL,
  FIVE_MINUTE_SBS_FILENAME,
  FIVE_MINUTE_SBS_URL,
  generateCombinedSideBySideMp4,
  resolveSideBySidePaths,
} from '@/lib/side-by-side-video';
import {
  findActiveRenderJob,
  getRenderJob,
  startBackgroundRenderJob,
} from '@/lib/render-jobs';
import { ONE_MINUTE_PROJECT_ID } from '@/lib/one-min-seed';
import { FIVE_MINUTE_PROJECT_ID } from '@/lib/five-min-seed';

const VALID_JOB_ID = /^[a-zA-Z0-9_-]{1,100}$/;

export async function GET(req: NextRequest) {
  const modeParam = req.nextUrl.searchParams.get('mode') === '5min' ? '5min' : '1min';
  const jobIdParam = req.nextUrl.searchParams.get('jobId');
  const is5Min = modeParam === '5min';
  const rendersDir = path.resolve(process.cwd(), 'public', 'renders');
  const sbsFilename = is5Min ? FIVE_MINUTE_SBS_FILENAME : COMBINED_SBS_FILENAME;
  const sbsUrl = is5Min ? FIVE_MINUTE_SBS_URL : COMBINED_SBS_URL;
  const reconFilename = is5Min
    ? 'police-ranks-5min-reconstruction_v1.mp4'
    : 'police-ranks-1min-reconstruction_v1.mp4';
  const refFilename = is5Min
    ? 'reference_police_ranks_5min.mp4'
    : 'reference_police_ranks_1min.mp4';

  const combinedPath = path.join(rendersDir, sbsFilename);
  const reconPath = path.join(rendersDir, reconFilename);
  const refPath = path.join(rendersDir, refFilename);

  const exists = fs.existsSync(combinedPath);
  const sizeBytes = exists ? fs.statSync(combinedPath).size : 0;
  const hasRecon = fs.existsSync(reconPath);

  let job = null;
  if (jobIdParam && VALID_JOB_ID.test(jobIdParam)) {
    job = getRenderJob(jobIdParam);
  } else {
    job = findActiveRenderJob('COMBINED_SBS', modeParam);
  }

  const projectId = is5Min ? FIVE_MINUTE_PROJECT_ID : ONE_MINUTE_PROJECT_ID;
  const renderJob = findActiveRenderJob('PROJECT_RENDER', projectId);

  return NextResponse.json({
    mode: modeParam,
    exists,
    combinedUrl: exists ? sbsUrl : null,
    sizeBytes,
    hasReference: fs.existsSync(refPath),
    referenceUrl: fs.existsSync(refPath) ? `/renders/${refFilename}` : null,
    hasReconstruction: hasRecon,
    reconstructionUrl: hasRecon ? `/renders/${reconFilename}` : null,
    fiveMinAvailable: fs.existsSync(path.join(rendersDir, 'police-ranks-5min-reconstruction_v1.mp4')),
    fiveMinCombinedAvailable: fs.existsSync(path.join(rendersDir, FIVE_MINUTE_SBS_FILENAME)),
    job,
    renderJob,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as { mode?: string; async?: boolean };
    const mode = body?.mode === '5min' ? '5min' : '1min';
    const wantAsync =
      body?.async === true || req.nextUrl.searchParams.get('async') === '1';

    const { referencePath, reconstructedPath } = resolveSideBySidePaths({ mode });
    if (!fs.existsSync(referencePath)) {
      return NextResponse.json(
        { error: `Reference video missing: ${path.basename(referencePath)}` },
        { status: 400 }
      );
    }
    if (!fs.existsSync(reconstructedPath)) {
      return NextResponse.json(
        { error: `Reconstructed ${mode} MP4 has not been rendered yet. Render the ${mode} MP4 first.` },
        { status: 400 }
      );
    }

    if (wantAsync) {
      const { job, reused } = startBackgroundRenderJob({
        jobType: 'COMBINED_SBS',
        targetId: mode,
        initialStage: `Merging ${mode} side-by-side MP4`,
        runner: async (update) => {
          update(20, `Compositing ${mode} split-screen FFmpeg stream`);
          const res = await generateCombinedSideBySideMp4({ mode });
          update(95, 'Finalizing side-by-side MP4');
          return res as unknown as Record<string, unknown>;
        },
      });
      return NextResponse.json(
        {
          ok: true,
          async: true,
          reused,
          mode,
          job,
        },
        { status: 202 }
      );
    }

    const result = await generateCombinedSideBySideMp4({ mode });
    return NextResponse.json({
      ok: true,
      mode,
      ...result,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to build side-by-side MP4' },
      { status: 500 }
    );
  }
}
