/**
 * Renders the first 10 seconds of the reconstructed Bangladesh Police
 * "Onyo Alap" diorama at 1920x1080 / 30 fps, then grades and muxes it.
 *
 *   bun scripts/render-10s.mjs                # full render + grade + mux
 *   bun scripts/render-10s.mjs --grade-only   # re-grade the silent render
 *   bun scripts/render-10s.mjs --stills 1.2,4.6,7.9
 *
 * Requires `bun run dev` on PORT (default 3000) and ffmpeg on PATH.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderThreeDioramaVideo } from '../lib/render-three-video.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const WORK = path.join(ROOT, 'renders_tmp/onyo-alap-10s');
const OUT = path.join(ROOT, 'public/renders/onyo-alap-10s-cinematic.mp4');
const SILENT = path.join(WORK, 'silent_1080p.mp4');
const SCORE = path.join(WORK, 'score.wav');
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg';

const W = Number(process.env.W ?? 1920);
const H = Number(process.env.H ?? 1080);
const FPS = 30;
const DURATION = 10;

fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const argv = process.argv.slice(2);
const gradeOnly = argv.includes('--grade-only');

if (!gradeOnly) {
  const t0 = Date.now();
  let last = 0;
  await renderThreeDioramaVideo({
    workDir: WORK,
    silentOutPath: SILENT,
    totalDurationSeconds: DURATION,
    renderFps: FPS,
    outputFps: FPS,
    workers: 1,
    enableDof: true,
    shadowMode: 'pcf1024',
    enableEnv: true,
    captureWidth: W,
    captureHeight: H,
    baseUrl: `http://127.0.0.1:${process.env.PORT ?? 3000}`,
    skipExistingSegments: true,
    onProgress: (done, total) => {
      if (done - last >= 20 || done === total) {
        last = done;
        const s = (Date.now() - t0) / 1000;
        console.log(`  ${done}/${total} frames  ${s.toFixed(0)}s  (${(s / Math.max(1, done)).toFixed(2)}s/frame)`);
      }
    },
  });
  console.log('render done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
}

/* ---------------- grade: film look ---------------- */
const graded = path.join(WORK, 'graded.mp4');

// 1. gentle tilt-shift band (keeps faces sharp, softens foreground + sky)
// 2. bloom on highlights
// 3. warm film curves + saturation
// 4. vignette, grain, sharpen
const GRADE = [
  "[0:v]split=3[base][b1][b2]",
  // tilt-shift: keep faces/architecture razor sharp, soften only the near foreground floor
  "[b1]gblur=sigma=6[blur]",
  "[base][blur]blend=all_expr='A*(1-clip((Y-H*0.80)/(H*0.22),0,1))+B*clip((Y-H*0.80)/(H*0.22),0,1)'[dof]",
  "[b2]gblur=sigma=16,eq=brightness=0.05[glow]",
  "[dof][glow]blend=all_mode=screen:all_opacity=0.14[bloom]",
  "[bloom]eq=contrast=1.07:saturation=1.16:brightness=0.015",
  "curves=r='0/0.018 0.5/0.535 1/1.0':g='0/0.012 0.5/0.515 1/0.985':b='0/0.03 0.5/0.475 1/0.945'",
  "vignette=PI/9",
  "noise=alls=5:allf=t+u",
  "unsharp=5:5:0.32",
  "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p[out]",
].join(',');

execFileSync(
  FFMPEG,
  [
    '-y', '-loglevel', 'error',
    '-i', SILENT,
    '-filter_complex', GRADE,
    '-map', '[out]',
    '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    graded,
  ],
  { stdio: 'inherit' },
);

if (fs.existsSync(SCORE)) {
  execFileSync(
    FFMPEG,
    [
      '-y', '-loglevel', 'error',
      '-i', graded, '-i', SCORE,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
      '-t', DURATION.toFixed(3), '-shortest',
      '-movflags', '+faststart',
      OUT,
    ],
    { stdio: 'inherit' },
  );
} else {
  fs.copyFileSync(graded, OUT);
}
console.log('DONE ->', path.relative(ROOT, OUT));
