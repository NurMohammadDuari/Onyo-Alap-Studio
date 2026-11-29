/**
 * Frame-by-frame 1080p renderer driven by puppeteer (the CDP path in
 * lib/render-three-video.ts stalls on this machine). Writes JPEG frames to
 * <outDir>/frames and can resume. Restarts the browser every N frames because
 * long SwiftShader sessions eventually crash.
 *
 *   node scripts/render-frames.mjs <outDir> [fps] [fromFrame] [toFrame]
 */
import puppeteer from '/home/mint/Downloads/VidBee/onyo-alap-studio/.nm/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || '/home/mint/Downloads/VidBee/remix-full/renders_tmp/onyo-alap-10s/frames';
const FPS = Number(process.argv[3] || 30);
const FROM = Number(process.argv[4] || 0);
const TO = Number(process.argv[5] || 300);
const W = Number(process.env.W || 1920);
const H = Number(process.env.H || 1080);
const BATCH = Number(process.env.BATCH || 40);
const CHROME = process.env.CHROME_HEADLESS_BIN || '/usr/bin/google-chrome';
const BASE = process.env.BASE || 'http://127.0.0.1:3000';

fs.mkdirSync(OUT, { recursive: true });
const framePath = (i) => path.join(OUT, `f_${String(i).padStart(5, '0')}.jpg`);

async function openPage() {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    protocolTimeout: 600000,
    args: [
      '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-sandbox',
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
      '--hide-scrollbars', '--mute-audio', '--force-device-scale-factor=1',
    ],
  });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const q = `?w=${W}&h=${H}&dof=1&shadows=pcf1024&env=1`;
  await page.goto(`${BASE}/render-stage${q}`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction('Boolean(window.__dioramaReady && window.__renderFrameAt)', {
    timeout: 240000,
    polling: 300,
  });
  await page.evaluate((t) => window.__renderFrameAt(t, 0.6), FROM / FPS);
  return { browser, page };
}

let batchStart = FROM;
while (batchStart < TO) {
  const batchEnd = Math.min(TO, batchStart + BATCH);
  const { browser, page } = await openPage();
  for (let i = batchStart; i < batchEnd; i++) {
    const out = framePath(i);
    if (fs.existsSync(out) && fs.statSync(out).size > 20000) continue;
    const t0 = Date.now();
    const dataUrl = await page.evaluate((t) => window.__renderFrameAt(t, 0.95), i / FPS);
    const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
    fs.writeFileSync(out, buf);
    console.log(`frame ${i}/${TO} t=${(i / FPS).toFixed(3)} ${Date.now() - t0}ms ${(buf.length / 1024) | 0}KB`);
  }
  await browser.close();
  batchStart = batchEnd;
}
console.log('FRAMES_DONE');
