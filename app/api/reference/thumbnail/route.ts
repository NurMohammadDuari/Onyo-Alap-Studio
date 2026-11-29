import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

const SAMPLE_KEYFRAMES: Array<{ sec: number; file: string }> = [
  { sec: 2, file: 't_2.png' },
  { sec: 8, file: 't_8.png' },
  { sec: 25, file: 't_25.png' },
  { sec: 60, file: 't_60.png' },
  { sec: 95, file: 't_95.png' },
  { sec: 140, file: 't_140.png' },
  { sec: 255, file: 't_255.png' },
  { sec: 375, file: 't_375.png' },
  { sec: 540, file: 't_540.png' },
  { sec: 650, file: 't_650.png' },
  { sec: 870, file: 't_870.png' },
  { sec: 970, file: 't_970.png' },
  { sec: 1100, file: 't_1100.png' },
  { sec: 1210, file: 't_1210.png' },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawSec = Number(searchParams.get('sec') ?? '1');
  const sec = Number.isFinite(rawSec) ? Math.max(1, Math.min(1294, Math.round(rawSec))) : 1;

  const root = process.cwd();
  const fps1File = path.join(root, 'public', 'reference-frames', '1fps', `sec_${String(sec).padStart(4, '0')}.jpg`);
  if (fs.existsSync(fps1File)) {
    const buf = fs.readFileSync(fps1File);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  let nearest = SAMPLE_KEYFRAMES[0];
  let bestDist = Infinity;
  for (const k of SAMPLE_KEYFRAMES) {
    const d = Math.abs(k.sec - sec);
    if (d < bestDist) {
      bestDist = d;
      nearest = k;
    }
  }

  const samplePath = path.join(root, 'projects', 'police-reference', 'assets', 'sample_inspect', nearest.file);
  if (fs.existsSync(samplePath)) {
    const buf = fs.readFileSync(samplePath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  return NextResponse.json({ error: 'Thumbnail not found' }, { status: 404 });
}
