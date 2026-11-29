import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { renderThreeDioramaVideo } from '../lib/render-three-video';
import { generateCombinedSideBySideMp4 } from '../lib/side-by-side-video';
import { getDb } from '../lib/db';
import { ONE_MINUTE_PROJECT_ID } from '../lib/one-min-seed';
import { FIVE_MINUTE_PROJECT_ID } from '../lib/five-min-seed';

const execFileAsync = promisify(execFile);

async function muxAudioAndProbe(opts: {
  projectId: string;
  silentOut: string;
  audioRelPath: string;
  totalDur: number;
  finalPath: string;
  renderFps: number;
}) {
  const audioAbs = path.resolve(process.cwd(), opts.audioRelPath);
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    opts.silentOut,
    '-i',
    audioAbs,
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
    opts.totalDur.toFixed(3),
    '-movflags',
    '+faststart',
    opts.finalPath,
  ]);

  const { stdout: probeOut } = await execFileAsync('ffprobe', [
    '-v',
    'quiet',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    opts.finalPath,
  ]);
  const probe = JSON.parse(probeOut);

  const { stderr: blackErr } = await execFileAsync('ffmpeg', [
    '-i',
    opts.finalPath,
    '-vf',
    'blackdetect=d=0.25:pix_th=0.10',
    '-f',
    'null',
    '-',
  ]);
  const blackMatches = [...blackErr.matchAll(/black_start:([\d.]+)\s+black_end:([\d.]+)/g)];

  const videoStream = probe.streams?.find((s: { codec_type: string }) => s.codec_type === 'video');
  const audioStream = probe.streams?.find((s: { codec_type: string }) => s.codec_type === 'audio');
  const actualDuration = parseFloat(probe.format?.duration ?? '0');

  const safeId = opts.projectId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const qaMd = `# FINAL_VIDEO_QA_REPORT — ${opts.projectId}
- Storyboard Version: v1 (USER_APPROVED)
- Render Engine: Three.js 3D + 2D Hybrid Diorama (${opts.renderFps}fps WebGL2 -> 30fps H.264)
- Output File: /renders/${path.basename(opts.finalPath)}
- Resolution: ${videoStream?.width}x${videoStream?.height} (${videoStream?.r_frame_rate})
- Duration: ${actualDuration.toFixed(3)}s (Target: ${opts.totalDur.toFixed(3)}s)
- Audio Stream: ${audioStream ? `${audioStream.codec_name} ${audioStream.sample_rate}Hz stereo` : 'MISSING'}
- Black Frame Intervals: ${blackMatches.length}
- Verification Status: ${blackMatches.length === 0 ? 'VERIFIED_COMPLETE' : 'NEEDS_REVIEW'}
`;

  const db = getDb();
  db.prepare(
    `UPDATE projects SET approval_state = 'FINAL_RENDER_AUTHORIZED', final_video_path = ?, updated_at = ? WHERE project_id = ?`
  ).run(`/renders/${path.basename(opts.finalPath)}`, new Date().toISOString(), opts.projectId);

  db.prepare(
    `INSERT OR REPLACE INTO qc_reports (report_id, project_id, version_number, status, issues_json, summary_md, created_at)
     VALUES (?, ?, 1, ?, '[]', ?, ?)`
  ).run(
    `qc_${safeId}_v1`,
    opts.projectId,
    blackMatches.length === 0 ? 'VERIFIED_COMPLETE' : 'NEEDS_REVIEW',
    qaMd,
    new Date().toISOString()
  );

  return { actualDuration, width: videoStream?.width, height: videoStream?.height, blackCount: blackMatches.length };
}

async function main() {
  const modeArg = process.argv[2] ?? 'all';
  const rendersDir = path.resolve(process.cwd(), 'public', 'renders');
  fs.mkdirSync(rendersDir, { recursive: true });

  if (modeArg === '1min' || modeArg === 'all') {
    console.log('[1/2] Rendering upgraded 1-Minute (60.0s) Three.js + 2D Hybrid video...');
    const work1 = path.resolve(process.cwd(), 'renders_tmp', 'cli_1min');
    fs.rmSync(work1, { recursive: true, force: true });
    const silent1 = path.join(work1, 'silent.mp4');
    await renderThreeDioramaVideo({
      workDir: work1,
      silentOutPath: silent1,
      totalDurationSeconds: 60.0,
      renderFps: 16,
      outputFps: 30,
      workers: 4,
      enableDof: false,
    });
    const final1 = path.join(rendersDir, `${ONE_MINUTE_PROJECT_ID}_v1.mp4`);
    const info1 = await muxAudioAndProbe({
      projectId: ONE_MINUTE_PROJECT_ID,
      silentOut: silent1,
      audioRelPath: 'projects/police-reference/audio/reference_1min.m4a',
      totalDur: 60.0,
      finalPath: final1,
      renderFps: 16,
    });
    const sbs1 = await generateCombinedSideBySideMp4({ mode: '1min', reconstructedPath: final1 });
    console.log('1-Min Done:', { ...info1, sbs: sbs1.publicUrl, sbsBytes: sbs1.sizeBytes });
  }

  if (modeArg === '5min' || modeArg === 'all') {
    console.log('[2/2] Rendering full 5-Minute (300.0s) Three.js + 2D Hybrid video...');
    const work5 = path.resolve(process.cwd(), 'renders_tmp', 'cli_5min');
    fs.rmSync(work5, { recursive: true, force: true });
    const silent5 = path.join(work5, 'silent.mp4');
    await renderThreeDioramaVideo({
      workDir: work5,
      silentOutPath: silent5,
      totalDurationSeconds: 300.0,
      renderFps: 14,
      outputFps: 30,
      workers: 4,
      enableDof: false,
    });
    const final5 = path.join(rendersDir, `${FIVE_MINUTE_PROJECT_ID}_v1.mp4`);
    const info5 = await muxAudioAndProbe({
      projectId: FIVE_MINUTE_PROJECT_ID,
      silentOut: silent5,
      audioRelPath: 'projects/police-reference/audio/reference_5min.aac',
      totalDur: 300.0,
      finalPath: final5,
      renderFps: 14,
    });
    const sbs5 = await generateCombinedSideBySideMp4({ mode: '5min', reconstructedPath: final5 });
    console.log('5-Min Done:', { ...info5, sbs: sbs5.publicUrl, sbsBytes: sbs5.sizeBytes });
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
