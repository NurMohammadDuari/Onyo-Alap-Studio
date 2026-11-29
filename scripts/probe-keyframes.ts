import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const CHROME = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';

function getPort(): Promise<number> {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const a = s.address();
      if (a && typeof a === 'object') {
        const p = a.port;
        s.close(() => res(p));
      } else s.close(() => rej(new Error('port')));
    });
  });
}

async function main() {
  const outDir = path.resolve(process.cwd(), 'renders_tmp', 'probe_kf');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const profileDir = path.join(outDir, 'profile');
  fs.mkdirSync(profileDir, { recursive: true });

  const port = await getPort();
  const proc = spawn(
    CHROME,
    [
      '--headless',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      '--window-size=1280,720',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  try {
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/json/list`);
        if (r.ok) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }

    const tab = await fetch(
      `http://127.0.0.1:${port}/json/new?${encodeURIComponent('http://127.0.0.1:3000/render-stage')}`,
      { method: 'PUT' }
    ).then((r) => r.json() as Promise<{ webSocketDebuggerUrl: string }>);

    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise<void>((res, rej) => {
      ws.addEventListener('open', () => res(), { once: true });
      ws.addEventListener('error', () => rej(new Error('ws')), { once: true });
    });

    let id = 1;
    const call = (method: string, params: Record<string, unknown> = {}) =>
      new Promise<Record<string, unknown>>((resolve) => {
        const cid = id++;
        const onMsg = (ev: MessageEvent) => {
          const d = JSON.parse(String(ev.data));
          if (d.id === cid) {
            ws.removeEventListener('message', onMsg);
            resolve(d.result ?? {});
          }
        };
        ws.addEventListener('message', onMsg);
        ws.send(JSON.stringify({ id: cid, method, params }));
      });

    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: 'http://127.0.0.1:3000/render-stage' });

    for (let i = 0; i < 100; i++) {
      const res = await call('Runtime.evaluate', {
        expression: 'Boolean(window.__dioramaReady && window.__renderFrameAt)',
        returnByValue: true,
      });
      if ((res.result as { value?: boolean })?.value) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    const times = [2, 8, 26, 33, 52, 65, 95, 100, 111, 125, 140, 148, 156, 173, 188, 200, 210, 232, 238, 244, 255, 264, 278, 294];
    const files: string[] = [];
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      const evalRes = await call('Runtime.evaluate', {
        expression: `window.__renderFrameAt(${t}, 0.92)`,
        awaitPromise: true,
        returnByValue: true,
      });
      const url = String((evalRes.result as { value?: string })?.value ?? '');
      const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      const fp = path.join(outDir, `kf_${String(i + 1).padStart(2, '0')}_t${t}.jpg`);
      fs.writeFileSync(fp, buf);
      files.push(fp);
    }

    const listA = path.join(outDir, 'listA.txt');
    const listB = path.join(outDir, 'listB.txt');
    fs.writeFileSync(listA, files.slice(0, 12).map((f) => `file '${f}'`).join('\n'));
    fs.writeFileSync(listB, files.slice(12).map((f) => `file '${f}'`).join('\n'));

    await execFileAsync('ffmpeg', [
      '-y', '-f', 'concat', '-safe', '0', '-i', listA,
      '-vf', 'scale=426:240,tile=3x4', '-frames:v', '1', '-update', '1',
      path.join(outDir, 'sheet_a_000_148.jpg'),
    ]);
    await execFileAsync('ffmpeg', [
      '-y', '-f', 'concat', '-safe', '0', '-i', listB,
      '-vf', 'scale=426:240,tile=3x4', '-frames:v', '1', '-update', '1',
      path.join(outDir, 'sheet_b_156_294.jpg'),
    ]);
    console.log('Probe complete:', outDir);
    ws.close();
  } finally {
    proc.kill('SIGKILL');
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
