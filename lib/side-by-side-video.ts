import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const COMBINED_SBS_FILENAME = 'police-ranks-1min-side-by-side_v1.mp4';
export const COMBINED_SBS_URL = `/renders/${COMBINED_SBS_FILENAME}`;
export const COMBINED_SBS_WIDTH = 1920;
export const COMBINED_SBS_HEIGHT = 660;
export const COMBINED_SBS_DURATION = 60.0;

export const FIVE_MINUTE_SBS_FILENAME = 'police-ranks-5min-side-by-side_v1.mp4';
export const FIVE_MINUTE_SBS_URL = `/renders/${FIVE_MINUTE_SBS_FILENAME}`;
export const FIVE_MINUTE_SBS_DURATION = 300.0;

export function buildSideBySideFilterComplex(options?: {
  durationSeconds?: number;
  footerLabel?: string;
}): string {
  const dur = options?.durationSeconds ?? COMBINED_SBS_DURATION;
  const footer =
    options?.footerLabel ??
    (dur > 100
      ? '5-Minute Side-by-Side Comparison (00\\:00 - 05\\:00)  |  30fps CFR'
      : '1-Minute Side-by-Side Comparison (00\\:00 - 01\\:00)  |  30fps CFR');

  return [
    `color=c=#0B1120:s=${COMBINED_SBS_WIDTH}x${COMBINED_SBS_HEIGHT}:r=30:d=${dur.toFixed(1)}[canvas]`,
    '[0:v]fps=30,scale=960:540:flags=lanczos,setsar=1[orig]',
    '[1:v]fps=30,scale=960:540:flags=lanczos,setsar=1[recon]',
    '[canvas][orig]overlay=0:60:shortest=1[left]',
    '[left][recon]overlay=960:60:shortest=1[paired]',
    [
      '[paired]',
      "drawbox=x=959:y=60:w=2:h=540:color=0x334155@1:t=fill,",
      "drawtext=text='ORIGINAL REFERENCE  |  Bangladesh Police Ranks (ukgbxNHllMY)':x=24:y=20:fontsize=20:fontcolor=0xF8FAFC,",
      "drawtext=text='ONYO ALAP RECONSTRUCTION  |  Three.js 3D + 2D Hybrid':x=984:y=20:fontsize=20:fontcolor=0x93C5FD,",
      `drawtext=text='${footer}':x=24:y=620:fontsize=18:fontcolor=0xCBD5E1,`,
      "drawtext=text='TIME %{pts\\:gmtime\\:0\\:%M\\\\\\:%S}':x=1720:y=620:fontsize=20:fontcolor=0xFACC15[vout]",
    ].join(''),
  ].join(';');
}

export function resolveSideBySidePaths(options?: {
  mode?: '1min' | '5min';
  referencePath?: string;
  reconstructedPath?: string;
  outputPath?: string;
}) {
  const mode = options?.mode ?? '1min';
  const is5Min = mode === '5min';
  const targetDur = is5Min ? FIVE_MINUTE_SBS_DURATION : COMBINED_SBS_DURATION;
  const targetFilename = is5Min ? FIVE_MINUTE_SBS_FILENAME : COMBINED_SBS_FILENAME;
  const targetPublicUrl = is5Min ? FIVE_MINUTE_SBS_URL : COMBINED_SBS_URL;

  const rendersDir = path.resolve(process.cwd(), 'public', 'renders');
  const referencePath =
    options?.referencePath ??
    path.join(
      rendersDir,
      is5Min ? 'reference_police_ranks_5min.mp4' : 'reference_police_ranks_1min.mp4'
    );
  const reconstructedPath =
    options?.reconstructedPath ??
    path.join(
      rendersDir,
      is5Min
        ? 'police-ranks-5min-reconstruction_v1.mp4'
        : 'police-ranks-1min-reconstruction_v1.mp4'
    );
  const outputPath = options?.outputPath ?? path.join(rendersDir, targetFilename);

  return {
    mode,
    is5Min,
    targetDur,
    targetFilename,
    targetPublicUrl,
    referencePath,
    reconstructedPath,
    outputPath,
  };
}

export async function generateCombinedSideBySideMp4(options?: {
  mode?: '1min' | '5min';
  referencePath?: string;
  reconstructedPath?: string;
  outputPath?: string;
}): Promise<{
  outputPath: string;
  publicUrl: string;
  duration: number;
  width: number;
  height: number;
  fps: string;
  audioCodec: string | null;
  sizeBytes: number;
}> {
  const {
    targetDur,
    targetPublicUrl,
    referencePath,
    reconstructedPath,
    outputPath,
  } = resolveSideBySidePaths(options);

  if (!fs.existsSync(referencePath)) {
    throw new Error(`Reference video missing: ${referencePath}`);
  }
  if (!fs.existsSync(reconstructedPath)) {
    throw new Error(`Reconstructed video missing: ${reconstructedPath}`);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const filterComplex = buildSideBySideFilterComplex({ durationSeconds: targetDur });

  await execFileAsync(
    'ffmpeg',
    [
      '-y',
      '-i',
      referencePath,
      '-i',
      reconstructedPath,
      '-filter_complex',
      filterComplex,
      '-map',
      '[vout]',
      '-map',
      '0:a:0',
      '-t',
      targetDur.toFixed(3),
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-ar',
      '44100',
      '-ac',
      '2',
      '-movflags',
      '+faststart',
      outputPath,
    ],
    { maxBuffer: 32 * 1024 * 1024 }
  );

  const { stdout: probeOut } = await execFileAsync(
    'ffprobe',
    [
      '-v',
      'quiet',
      '-print_format',
      'json',
      '-show_format',
      '-show_streams',
      outputPath,
    ],
    { maxBuffer: 8 * 1024 * 1024 }
  );
  const probe = JSON.parse(probeOut);
  const videoStream = probe.streams?.find((s: { codec_type: string }) => s.codec_type === 'video');
  const audioStream = probe.streams?.find((s: { codec_type: string }) => s.codec_type === 'audio');

  return {
    outputPath,
    publicUrl: targetPublicUrl,
    duration: parseFloat(probe.format?.duration ?? '0'),
    width: Number(videoStream?.width ?? COMBINED_SBS_WIDTH),
    height: Number(videoStream?.height ?? COMBINED_SBS_HEIGHT),
    fps: String(videoStream?.r_frame_rate ?? '30/1'),
    audioCodec: audioStream?.codec_name ? String(audioStream.codec_name) : null,
    sizeBytes: Number(probe.format?.size ?? fs.statSync(outputPath).size),
  };
}
