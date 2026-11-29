import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const CHROME_SHELL_BIN =
  process.env.CHROME_HEADLESS_BIN ||
  '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      if (addr && typeof addr === 'object') {
        const port = addr.port;
        srv.close(() => resolve(port));
      } else {
        srv.close(() => reject(new Error('Failed to allocate port')));
      }
    });
  });
}

async function waitForCdpTargets(
  port: number,
  timeoutMs = 20000
): Promise<Array<{ id: string; type: string; webSocketDebuggerUrl?: string }>> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = (await res.json()) as Array<{
          id: string;
          type: string;
          webSocketDebuggerUrl?: string;
        }>;
        if (list.length > 0) return list;
      }
    } catch {
      // retry until Chrome debugger responds
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for headless Chromium CDP on port ${port}`);
}

class SimpleCdpClient {
  private ws: WebSocket;
  private nextId = 1;
  private pending = new Map<
    number,
    { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void }
  >();

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(String(ev.data)) as {
          id?: number;
          result?: Record<string, unknown>;
          error?: { message?: string };
        };
        if (typeof msg.id === 'number') {
          const entry = this.pending.get(msg.id);
          if (entry) {
            this.pending.delete(msg.id);
            if (msg.error) entry.reject(new Error(msg.error.message ?? 'CDP error'));
            else entry.resolve(msg.result ?? {});
          }
        }
      } catch {
        // ignore malformed events
      }
    });
  }

  static async connect(wsUrl: string): Promise<SimpleCdpClient> {
    const ws = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener('open', () => resolve(), { once: true });
      ws.addEventListener('error', () => reject(new Error(`CDP WebSocket failed: ${wsUrl}`)), {
        once: true,
      });
    });
    return new SimpleCdpClient(ws);
  }

  send(method: string, params: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate<T = unknown>(expression: string): Promise<T> {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    const exc = res.exceptionDetails as { text?: string } | undefined;
    if (exc) {
      throw new Error(`Page evaluate exception: ${exc.text ?? JSON.stringify(exc)}`);
    }
    const result = res.result as { value?: T } | undefined;
    return result?.value as T;
  }

  close(): void {
    this.pending.forEach((p) => p.reject(new Error('CDP client closed')));
    this.pending.clear();
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

interface RenderSegment {
  startSec: number;
  endSec: number;
  outClipPath: string;
}

async function runDedicatedWorkerChrome(opts: {
  workerIdx: number;
  workDir: string;
  stageUrl: string;
  captureWidth: number;
  captureHeight: number;
  segments: RenderSegment[];
  renderFps: number;
  outputFps: number;
  onFrameRendered?: () => void;
}): Promise<void> {
  if (opts.segments.length === 0) return;

  const port = await getFreePort();
  const userDataDir = path.join(opts.workDir, `chrome_profile_w${opts.workerIdx}`);
  fs.mkdirSync(userDataDir, { recursive: true });

  const chromeProc = spawn(
    CHROME_SHELL_BIN,
    [
      '--headless',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--num-raster-threads=1',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${opts.captureWidth},${opts.captureHeight}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp: SimpleCdpClient | null = null;
  let targetId: string | null = null;

  try {
    await waitForCdpTargets(port, 25000);

    const created = (await fetch(
      `http://127.0.0.1:${port}/json/new?${encodeURIComponent(opts.stageUrl)}`,
      { method: 'PUT' }
    ).then((r) => r.json())) as { webSocketDebuggerUrl?: string; id: string };

    if (!created.webSocketDebuggerUrl) {
      throw new Error(`Failed to create Chromium target tab for worker ${opts.workerIdx}`);
    }
    targetId = created.id;

    cdp = await SimpleCdpClient.connect(created.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: opts.captureWidth,
      height: opts.captureHeight,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: opts.stageUrl });

    const readyDeadline = Date.now() + 30000;
    while (Date.now() < readyDeadline) {
      const ready = await cdp.evaluate<boolean>(
        'Boolean(window.__dioramaReady && window.__renderFrameAt)'
      );
      if (ready) break;
      await new Promise((r) => setTimeout(r, 120));
    }

    const ready = await cdp.evaluate<boolean>(
      'Boolean(window.__dioramaReady && window.__renderFrameAt)'
    );
    if (!ready) {
      throw new Error(`3D render stage did not become ready at ${opts.stageUrl}`);
    }

    // Pre-warm shaders once on this worker tab before streaming segments
    await cdp.evaluate<number>(
      `window.__renderFrameAt(${opts.segments[0].startSec.toFixed(4)}, 0.85).then(s => s.length)`
    );

    for (const seg of opts.segments) {
      const dur = Math.max(0.1, seg.endSec - seg.startSec);
      const frameCount = Math.max(2, Math.round(dur * opts.renderFps));
      const effectiveRate = frameCount / dur;

      const ffmpegProc = spawn('ffmpeg', [
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-framerate',
        effectiveRate.toFixed(6),
        '-i',
        'pipe:0',
        '-vf',
        `tpad=stop_mode=clone:stop_duration=0.15,fps=${opts.outputFps},scale=${opts.captureWidth}:${opts.captureHeight}:flags=lanczos,format=yuv420p`,
        '-t',
        dur.toFixed(3),
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '18',
        '-threads',
        '1',
        '-pix_fmt',
        'yuv420p',
        seg.outClipPath,
      ]);

      let ffErr = '';
      ffmpegProc.stderr?.on('data', (chunk) => {
        ffErr += String(chunk);
      });

      const ffDone = new Promise<void>((resolve, reject) => {
        ffmpegProc.on('close', (code) => {
          if (code === 0) resolve();
          else reject(new Error(`FFmpeg segment exit ${code}: ${ffErr.slice(-500)}`));
        });
        ffmpegProc.on('error', reject);
      });

      try {
        for (let i = 0; i < frameCount; i++) {
          const t = seg.startSec + (i / frameCount) * dur;
          const dataUrl = await cdp.evaluate<string>(
            `window.__renderFrameAt(${t.toFixed(4)}, 0.90)`
          );
          const comma = dataUrl.indexOf(',');
          const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
          const buf = Buffer.from(b64, 'base64');
          if (!ffmpegProc.stdin.write(buf)) {
            await new Promise<void>((resolve) => ffmpegProc.stdin.once('drain', resolve));
          }
          opts.onFrameRendered?.();
        }
        ffmpegProc.stdin.end();
        await ffDone;
      } catch (err) {
        try {
          ffmpegProc.kill('SIGKILL');
        } catch {
          // ignore
        }
        throw err;
      }
    }
  } finally {
    if (cdp) {
      cdp.close();
    }
    if (targetId) {
      await fetch(`http://127.0.0.1:${port}/json/close/${targetId}`).catch(() => undefined);
    }
    try {
      chromeProc.kill('SIGKILL');
    } catch {
      // ignore
    }
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

export async function renderThreeDioramaVideo(options: {
  workDir: string;
  silentOutPath: string;
  totalDurationSeconds: number;
  renderFps?: number;
  outputFps?: number;
  workers?: number;
  enableDof?: boolean;
  shadowMode?: 'off' | 'basic512' | 'pcf512' | 'pcf1024';
  enableEnv?: boolean;
  captureWidth?: number;
  captureHeight?: number;
  baseUrl?: string;
  segmentIndices?: number[];
  skipAssemble?: boolean;
  skipExistingSegments?: boolean;
  onProgress?: (completedFrames: number, totalFrames: number) => void;
}): Promise<{ renderFps: number; outputFps: number; frameTotal: number }> {
  const renderFps = options.renderFps ?? 16;
  const outputFps = options.outputFps ?? 30;
  const workerCount = Math.max(1, Math.min(3, options.workers ?? 2));
  const captureWidth = options.captureWidth ?? 960;
  const captureHeight = options.captureHeight ?? 540;
  const defaultPort = process.env.PORT || '3000';
  const baseUrl = options.baseUrl ?? `http://127.0.0.1:${defaultPort}`;

  const shadowMode = options.shadowMode ?? 'basic512';
  const enableEnv = options.enableEnv ?? true;
  const enableDof = options.enableDof ?? true;

  const qs = new URLSearchParams({
    w: String(captureWidth),
    h: String(captureHeight),
    shadows: shadowMode,
    env: enableEnv ? '1' : '0',
  });
  if (enableDof) {
    qs.set('dof', '1');
  }
  const stageUrl = `${baseUrl}/render-stage?${qs.toString()}`;

  if (!fs.existsSync(CHROME_SHELL_BIN)) {
    throw new Error(`Headless Chromium binary missing at ${CHROME_SHELL_BIN}`);
  }

  fs.mkdirSync(options.workDir, { recursive: true });

  const targetChunkSec =
    options.totalDurationSeconds > 90
      ? 12.5
      : Math.min(10, Math.max(3.2, options.totalDurationSeconds / 3));
  const chunkCount = Math.max(
    workerCount,
    Math.ceil(options.totalDurationSeconds / targetChunkSec)
  );
  const segDur = options.totalDurationSeconds / chunkCount;
  const segments: RenderSegment[] = Array.from({ length: chunkCount }, (_, idx) => {
    const startSec = idx * segDur;
    const endSec = idx === chunkCount - 1 ? options.totalDurationSeconds : (idx + 1) * segDur;
    return {
      startSec,
      endSec,
      outClipPath: path.join(options.workDir, `seg_${String(idx).padStart(3, '0')}.mp4`),
    };
  });

  const requestedSegments = options.segmentIndices
    ? segments.filter((_, idx) => options.segmentIndices!.includes(idx))
    : segments;

  const activeSegments: RenderSegment[] = [];
  for (const seg of requestedSegments) {
    if (options.skipExistingSegments && fs.existsSync(seg.outClipPath) && fs.statSync(seg.outClipPath).size > 16384) {
      try {
        const { stdout } = await execFileAsync('ffprobe', [
          '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', seg.outClipPath
        ]);
        const probedDur = parseFloat(stdout.trim());
        const expectedDur = Math.max(0.1, seg.endSec - seg.startSec);
        if (Number.isFinite(probedDur) && Math.abs(probedDur - expectedDur) < 0.8) {
          continue;
        }
      } catch {
        // invalid/partial file, re-render
      }
    }
    activeSegments.push(seg);
  }

  const totalExpectedFrames = activeSegments.reduce((acc, seg) => {
    const dur = Math.max(0.1, seg.endSec - seg.startSec);
    return acc + Math.max(2, Math.round(dur * renderFps));
  }, 0);
  let completedFrames = 0;

  if (activeSegments.length > 0) {
    // Partition segments contiguously across dedicated Chrome workers so each worker
    // reuses one persistent WebGL tab without repeating shader compilation.
    const effectiveWorkers = Math.min(workerCount, activeSegments.length);
    const buckets: RenderSegment[][] = Array.from({ length: effectiveWorkers }, () => []);
    activeSegments.forEach((seg, idx) => {
      const workerIdx = Math.min(
        effectiveWorkers - 1,
        Math.floor((idx * effectiveWorkers) / activeSegments.length)
      );
      buckets[workerIdx].push(seg);
    });

    await Promise.all(
      buckets.map((workerSegments, workerIdx) =>
        runDedicatedWorkerChrome({
          workerIdx,
          workDir: options.workDir,
          stageUrl,
          captureWidth,
          captureHeight,
          segments: workerSegments,
          renderFps,
          outputFps,
          onFrameRendered: () => {
            completedFrames += 1;
            if (completedFrames % 12 === 0 || completedFrames === totalExpectedFrames) {
              options.onProgress?.(completedFrames, totalExpectedFrames);
            }
          },
        })
      )
    );
  }

  if (!options.skipAssemble) {
    const concatTxt = path.join(options.workDir, 'concat_3d.txt');
    fs.writeFileSync(
      concatTxt,
      segments.map((s) => `file '${s.outClipPath.replace(/'/g, "'\\''")}'`).join('\n')
    );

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
        '18',
        '-pix_fmt',
        'yuv420p',
        '-t',
        options.totalDurationSeconds.toFixed(3),
        options.silentOutPath,
      ],
      { maxBuffer: 32 * 1024 * 1024 }
    );
  }

  return {
    renderFps,
    outputFps,
    frameTotal: totalExpectedFrames,
  };
}
