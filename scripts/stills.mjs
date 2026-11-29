import puppeteer from '/home/mint/Downloads/VidBee/onyo-alap-studio/.nm/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs';

const times = (process.argv[2] || '1.2,4.6,7.9').split(',').map(Number);
const out = process.argv[3] || '/home/mint/.cache/onyo/st';
const W = Number(process.env.W || 1920), H = Number(process.env.H || 1080);
fs.mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  protocolTimeout: 300000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu-sandbox',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist',
    '--hide-scrollbars', '--mute-audio', '--force-device-scale-factor=1'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
const q = `?w=${W}&h=${H}&dof=1&shadows=pcf1024&env=1`;
await page.goto(`http://127.0.0.1:3000/render-stage${q}`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction('Boolean(window.__dioramaReady && window.__renderFrameAt)', { timeout: 180000, polling: 300 });
// warm up shaders
await page.evaluate(() => window.__renderFrameAt(0.9, 0.8));
for (const t of times) {
  const t0 = Date.now();
  const dataUrl = await page.evaluate((tt) => window.__renderFrameAt(tt, 0.95), t);
  const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  fs.writeFileSync(`${out}/t_${t.toFixed(2)}.png`, buf);
  console.log(`t=${t} ${Date.now() - t0}ms`);
}
await browser.close();
console.log('ok');
