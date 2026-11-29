import { NextRequest, NextResponse } from 'next/server';
import { getLatestStoryboard, getProject } from '../../../../../lib/db';
import { executeProjectRender } from '../../../../../lib/project-renderer';
import {
  findActiveRenderJob,
  getRenderJob,
  startBackgroundRenderJob,
} from '../../../../../lib/render-jobs';
import { canAuthorizeFinalRender } from '../../../../../packages/storyboard-engine/src/approval-machine';

const VALID_ID = /^[a-zA-Z0-9_-]{1,100}$/;

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await context.params;
    if (!VALID_ID.test(projectId)) {
      return NextResponse.json({ error: 'Invalid project identifier' }, { status: 400 });
    }

    const jobId = req.nextUrl.searchParams.get('jobId');
    if (jobId) {
      if (!VALID_ID.test(jobId)) {
        return NextResponse.json({ error: 'Invalid job identifier' }, { status: 400 });
      }
      const job = getRenderJob(jobId);
      if (!job || job.targetId !== projectId) {
        return NextResponse.json({ error: 'Render job not found' }, { status: 404 });
      }
      return NextResponse.json({ ok: true, job });
    }

    const activeJob = findActiveRenderJob('PROJECT_RENDER', projectId);
    return NextResponse.json({ ok: true, job: activeJob });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch render job status' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await context.params;
    if (!VALID_ID.test(projectId)) {
      return NextResponse.json({ error: 'Invalid project identifier' }, { status: 400 });
    }

    const project = getProject(projectId);
    const latest = getLatestStoryboard(projectId);
    if (!project || !latest) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const gate = canAuthorizeFinalRender({
      approvalState: project.approvalState,
      currentStoryboardVersion: project.currentStoryboardVersion,
      approvedVersionNumber: project.approvedVersionNumber,
    });

    if (!gate.allowed) {
      return NextResponse.json({ error: gate.reason, gate }, { status: 403 });
    }

    const body = (await req.json().catch(() => ({}))) as { async?: boolean };
    const wantAsync =
      body?.async === true || req.nextUrl.searchParams.get('async') === '1';

    if (wantAsync) {
      const { job, reused } = startBackgroundRenderJob({
        jobType: 'PROJECT_RENDER',
        targetId: projectId,
        initialStage: 'Queued for background render',
        runner: async (update) => {
          const out = await executeProjectRender({
            project,
            storyboard: latest,
            onProgress: update,
          });
          return out as unknown as Record<string, unknown>;
        },
      });

      return NextResponse.json(
        {
          ok: true,
          async: true,
          reused,
          job,
        },
        { status: 202 }
      );
    }

    const output = await executeProjectRender({
      project,
      storyboard: latest,
    });
    return NextResponse.json(output);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Final render failed' },
      { status: 500 }
    );
  }
}
