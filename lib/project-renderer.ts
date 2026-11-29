import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { ProjectRecord, StoryboardVersion } from '../packages/shared-types/src/types';
import { getDb } from './db';
import { ONE_MINUTE_PROJECT_ID } from './one-min-seed';
import { FIVE_MINUTE_PROJECT_ID } from './five-min-seed';
import { generateCombinedSideBySideMp4 } from './side-by-side-video';
import { renderThreeDioramaVideo } from './render-three-video';
import { renderShotFrameToSvg } from '../packages/remotion-engine/src/render-shot-svg';

const execFileAsync = promisify(execFile);

const OUTPUT_FPS = 30;
const REACT_KEYFRAME_FPS = 12;

export interface ProjectRenderOutput {
  ok: true;
  videoUrl: string;
  sideBySideUrl: string | null;
  probe: {
    duration: number;
    width: number | undefined;
    height: number | undefined;
    fps: string | undefined;
    audioCodec: string | undefined;
  };
  issues: Array<Record<string, unknown>>;
  qaMarkdown: string;
}

export async function executeProjectRender(params: {
  project: ProjectRecord;
  storyboard: StoryboardVersion;
  reuseExistingWorkDir?: boolean;
  onProgress?: (pct: number, stage: string) => void;
}): Promise<ProjectRenderOutput> {
  const { project, storyboard, reuseExistingWorkDir, onProgress } = params;
  const projectId = project.projectId;
  const safeId = projectId.replace(/[^a-zA-Z0-9_-]/g, '_');
  if (!safeId) {
    throw new Error('Invalid project identifier');
  }

  const workRoot = path.resolve(process.cwd(), 'renders_tmp');
  const workDir = path.resolve(workRoot, safeId);
  const publicDir = path.resolve(process.cwd(), 'public', 'renders');

  if (!workDir.startsWith(workRoot + path.sep)) {
    throw new Error('Invalid render work directory');
  }

  if (!reuseExistingWorkDir) {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
  fs.mkdirSync(workDir, { recursive: true });
  fs.mkdirSync(publicDir, { recursive: true });

  const silentOut = path.join(workDir, 'video_only.mp4');
  let engineLabel = `React SSR (ShotSceneRenderer) -> Animated SVG Sequence (${REACT_KEYFRAME_FPS}fps keyframed -> ${OUTPUT_FPS}fps H.264)`;

  onProgress?.(5, 'Initializing render stage');

  if (projectId === ONE_MINUTE_PROJECT_ID || projectId === FIVE_MINUTE_PROJECT_ID) {
    const isFiveMin = projectId === FIVE_MINUTE_PROJECT_ID;
    const threeRes = await renderThreeDioramaVideo({
      workDir,
      silentOutPath: silentOut,
      totalDurationSeconds: storyboard.totalDurationSeconds,
      renderFps: isFiveMin ? 12 : 16,
      outputFps: OUTPUT_FPS,
      workers: 1,
      enableDof: true,
      shadowMode: 'basic512',
      enableEnv: true,
      captureWidth: 960,
      captureHeight: 540,
      skipExistingSegments: Boolean(reuseExistingWorkDir),
      onProgress: (completed, total) => {
        const pct = 8 + Math.round((completed / Math.max(1, total)) * 67);
        onProgress?.(pct, `Rendering 3D frames (${completed.toLocaleString()} / ${total.toLocaleString()})`);
      },
    });
    engineLabel = `Three.js 3D + 2D Hybrid Diorama (${threeRes.renderFps}fps WebGL2 -> ${threeRes.outputFps}fps H.264)`;
  } else {
    const clipList: string[] = new Array(storyboard.shots.length);
    const CONCURRENCY = 7;

    for (let start = 0; start < storyboard.shots.length; start += CONCURRENCY) {
      const batch = storyboard.shots.slice(start, start + CONCURRENCY);
      await Promise.all(
        batch.map(async (shot, offset) => {
          const shotIdx = start + offset;
          const shotDir = path.join(workDir, shot.shotId);
          fs.mkdirSync(shotDir, { recursive: true });

          const sampleCount = Math.max(8, Math.round(shot.duration * REACT_KEYFRAME_FPS));
          const totalOutputFrames = Math.max(15, Math.round(shot.duration * OUTPUT_FPS));

          for (let i = 0; i < sampleCount; i++) {
            const mappedFrame = Math.round((i / Math.max(1, sampleCount - 1)) * (totalOutputFrames - 1));
            const svgContent = await renderShotFrameToSvg(shot, mappedFrame, totalOutputFrames, OUTPUT_FPS, true);
            const svgPath = path.join(shotDir, `frame_${String(i + 1).padStart(4, '0')}.svg`);
            fs.writeFileSync(svgPath, svgContent, 'utf8');
          }

          const clipPath = path.join(workDir, `${shot.shotId}.mp4`);
          const effectiveSampleRate = sampleCount / Math.max(0.5, shot.duration);

          await execFileAsync(
            'ffmpeg',
            [
              '-y',
              '-framerate',
              effectiveSampleRate.toFixed(6),
              '-i',
              path.join(shotDir, 'frame_%04d.svg'),
              '-vf',
              `tpad=stop_mode=clone:stop_duration=0.25,fps=${OUTPUT_FPS},scale=1280:720:flags=lanczos,format=yuv420p`,
              '-t',
              shot.duration.toFixed(3),
              '-c:v',
              'libx264',
              '-preset',
              'veryfast',
              '-crf',
              '18',
              '-pix_fmt',
              'yuv420p',
              clipPath,
            ],
            { maxBuffer: 32 * 1024 * 1024 }
          );
          clipList[shotIdx] = clipPath;
        })
      );
      const doneShots = Math.min(storyboard.shots.length, start + batch.length);
      const pct = 10 + Math.round((doneShots / Math.max(1, storyboard.shots.length)) * 60);
      onProgress?.(pct, `Encoding shot ${doneShots} / ${storyboard.shots.length}`);
    }

    const concatTxt = path.join(workDir, 'concat.txt');
    fs.writeFileSync(concatTxt, clipList.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));

    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        concatTxt,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '20',
        '-pix_fmt',
        'yuv420p',
        silentOut,
      ],
      { maxBuffer: 32 * 1024 * 1024 }
    );
  }

  onProgress?.(78, 'Muxing synchronized audio stream');

  const finalName = `${safeId}_v${storyboard.versionNumber}.mp4`;
  const finalPath = path.resolve(publicDir, finalName);
  if (!finalPath.startsWith(publicDir + path.sep)) {
    throw new Error('Invalid output video path');
  }
  const totalDur = storyboard.totalDurationSeconds;

  const projectRoot = path.resolve(process.cwd());
  const resolvedAudio = project.audioPath ? path.resolve(projectRoot, project.audioPath) : null;
  if (
    resolvedAudio &&
    resolvedAudio.startsWith(projectRoot + path.sep) &&
    fs.existsSync(resolvedAudio)
  ) {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        silentOut,
        '-i',
        resolvedAudio,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-t',
        totalDur.toFixed(3),
        '-movflags',
        '+faststart',
        finalPath,
      ],
      { maxBuffer: 32 * 1024 * 1024 }
    );
  } else {
    const beatExpr =
      '0.04*(0.5+0.5*cos(2*PI*1.6*t))*sin(2*PI*261.63*t)+0.028*(0.5+0.5*sin(2*PI*0.8*t))*sin(2*PI*329.63*t)+0.015*sin(2*PI*196.0*t)';
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        silentOut,
        '-f',
        'lavfi',
        '-i',
        `aevalsrc=${beatExpr}|${beatExpr}:s=44100:d=${totalDur.toFixed(3)}`,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-shortest',
        '-movflags',
        '+faststart',
        finalPath,
      ],
      { maxBuffer: 32 * 1024 * 1024 }
    );
  }

  onProgress?.(85, 'Running FFprobe & blackdetect QC');

  const { stdout: probeOut } = await execFileAsync(
    'ffprobe',
    [
      '-v',
      'quiet',
      '-print_format',
      'json',
      '-show_format',
      '-show_streams',
      finalPath,
    ],
    { maxBuffer: 8 * 1024 * 1024 }
  );
  const probe = JSON.parse(probeOut);

  const { stderr: blackErr } = await execFileAsync(
    'ffmpeg',
    [
      '-i',
      finalPath,
      '-vf',
      'blackdetect=d=0.2:pix_th=0.10',
      '-f',
      'null',
      '-',
    ],
    { maxBuffer: 32 * 1024 * 1024 }
  );
  const blackMatches = [...blackErr.matchAll(/black_start:([\d.]+)\s+black_end:([\d.]+)/g)];

  const videoStream = probe.streams?.find((s: { codec_type: string }) => s.codec_type === 'video');
  const audioStream = probe.streams?.find((s: { codec_type: string }) => s.codec_type === 'audio');
  const actualDuration = parseFloat(probe.format?.duration ?? '0');

  const issues: Array<Record<string, unknown>> = [];
  if (blackMatches.length > 0) {
    issues.push({
      issueId: 'QC_BLACK_01',
      sceneId: 'GLOBAL',
      timestamp: blackMatches[0][1],
      severity: 'warning',
      description: `Detected ${blackMatches.length} brief black interval(s)`,
      correction: 'Inspect fade transitions',
      verificationStatus: 'flagged',
    });
  }
  if (Math.abs(actualDuration - totalDur) > 1.5) {
    issues.push({
      issueId: 'QC_DUR_01',
      sceneId: 'GLOBAL',
      timestamp: actualDuration,
      severity: 'warning',
      description: `Rendered duration ${actualDuration.toFixed(2)}s differs from storyboard ${totalDur.toFixed(2)}s`,
      correction: 'Check last clip padding',
      verificationStatus: 'flagged',
    });
  }

  const qaMd = `# FINAL_VIDEO_QA_REPORT — ${project.title}
- Storyboard Version: v${storyboard.versionNumber} (USER_APPROVED)
- Render Engine: ${engineLabel}
- Output File: /renders/${finalName}
- Resolution: ${videoStream?.width}x${videoStream?.height} (${videoStream?.r_frame_rate})
- Duration: ${actualDuration.toFixed(3)}s (Target: ${totalDur.toFixed(3)}s)
- Audio Stream: ${audioStream ? `${audioStream.codec_name} ${audioStream.sample_rate}Hz stereo` : 'MISSING'}
- Black Frame Intervals: ${blackMatches.length}
- Verification Status: ${issues.length === 0 ? 'VERIFIED_COMPLETE' : 'NEEDS_REVIEW'}
`;

  const db = getDb();
  db.prepare(`
    UPDATE projects
    SET approval_state = 'FINAL_RENDER_AUTHORIZED', final_video_path = ?, updated_at = ?
    WHERE project_id = ?
  `).run(`/renders/${finalName}`, new Date().toISOString(), projectId);

  db.prepare(`
    INSERT OR REPLACE INTO qc_reports (report_id, project_id, version_number, status, issues_json, summary_md, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    `qc_${safeId}_v${storyboard.versionNumber}`,
    projectId,
    storyboard.versionNumber,
    issues.length === 0 ? 'VERIFIED_COMPLETE' : 'NEEDS_REVIEW',
    JSON.stringify(issues),
    qaMd,
    new Date().toISOString()
  );

  let sideBySideUrl: string | null = null;
  if (projectId === ONE_MINUTE_PROJECT_ID || projectId === FIVE_MINUTE_PROJECT_ID) {
    const mode = projectId === FIVE_MINUTE_PROJECT_ID ? '5min' : '1min';
    const refCandidate = path.resolve(
      process.cwd(),
      'public',
      'renders',
      mode === '5min' ? 'reference_police_ranks_5min.mp4' : 'reference_police_ranks_1min.mp4'
    );
    if (fs.existsSync(refCandidate)) {
      onProgress?.(92, 'Building side-by-side comparison MP4');
      const sbs = await generateCombinedSideBySideMp4({
        mode,
        reconstructedPath: finalPath,
      });
      sideBySideUrl = sbs.publicUrl;
    }
  }

  onProgress?.(99, 'Finalizing output');

  return {
    ok: true,
    videoUrl: `/renders/${finalName}`,
    sideBySideUrl,
    probe: {
      duration: actualDuration,
      width: videoStream?.width,
      height: videoStream?.height,
      fps: videoStream?.r_frame_rate,
      audioCodec: audioStream?.codec_name,
    },
    issues,
    qaMarkdown: qaMd,
  };
}
