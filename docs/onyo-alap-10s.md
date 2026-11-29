# Onyo Alap — 10-second cinematic cut

A 10-second, 1920×1080 / 30 fps short built from the `three-diorama` engine:
flat cut-out characters (2D) standing inside a fully modelled 3D thana compound.

## Output

| File | Notes |
| --- | --- |
| `public/renders/onyo-alap-10s-cinematic.mp4` | final graded cut, 10.000 s, H.264 + AAC |
| `renders_tmp/onyo-alap-10s/silent_1080p.mp4` | ungraded master |
| `renders_tmp/onyo-alap-10s/graded.mp4` | graded, no audio |
| `renders_tmp/onyo-alap-10s/frames/` | 300 source JPEG frames |

## Shot breakdown

| # | Window | Content |
| --- | --- | --- |
| 1 | 0.000 – 3.767 s | Establishing dolly-in on the unfolded thana: flag, rain tree, bench, noticeboard, constable at the gate. |
| 2 | 3.767 – 9.233 s | Two-shot at the emerald double door — visitor with papers, inspector sipping tea. |
| 3 | 9.233 – 10.000 s | The police jeep rolls in from screen-left, wide on the compound. |

Camera rigs live in `packages/three-diorama/src/timeline-math.ts` (`case 1`, `case 2`, `case 3`).

## Rendering

```bash
# 1. production server on :3000
bun run build
PORT=3000 bunx next start

# 2. 300 frames at 1080p (resumable, restarts the browser every 40 frames)
node scripts/render-frames.mjs renders_tmp/onyo-alap-10s/frames 30 0 300

# 3. encode the frames, then grade + mux the score
ffmpeg -y -framerate 30 -start_number 0 \
  -i renders_tmp/onyo-alap-10s/frames/f_%05d.jpg \
  -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -r 30 \
  renders_tmp/onyo-alap-10s/silent_1080p.mp4

node scripts/render-10s.mjs --grade-only
```

`render-frames.mjs` is resumable: frames already on disk (>20 kB) are skipped, so
after a browser crash just re-run it with the remaining range, e.g.
`node scripts/render-frames.mjs <outDir> 30 250 300`.

The production server must be started in the same shell as the renderer on this
machine — detached servers are reaped between tool calls.

`integrations/rea-video/adapter.ts` is a one-function stub; without it
`app/api/reference/route.ts` cannot resolve its import and `next build` fails.

`scripts/render-10s.mjs` also supports the original all-in-one CDP path
(`bun scripts/render-10s.mjs`), but on this machine that path stalls during the
shader pre-warm, so `scripts/render-frames.mjs` (puppeteer, one page, sequential
`window.__renderFrameAt`) is the supported route.

### Why puppeteer

`lib/render-three-video.ts` drives Chrome over raw CDP and chunks the timeline
into three segments. Under SwiftShader the pre-warm `Runtime.evaluate` never
resolves, so no ffmpeg process is ever spawned. The puppeteer path renders the
same `window.__renderFrameAt(t, quality)` entry point on `/render-stage` and is
roughly 1.3 s/frame at 1080p with `dof=1&shadows=pcf1024&env=1`.

## Grade

`scripts/render-10s.mjs` applies, in order: foreground-only tilt-shift
(sharp above 78 % of frame height so faces stay crisp), bloom screen-blend,
warm film curves, vignette, temporal grain and a light unsharp pass.

## Character / set notes

- `character-canvas.ts` — head is scaled 1.42× around the chin so the head reads
  as ~21 % of figure height, matching the reference; hairline raised to clear the
  brow, jaw tapered, ear reduced, neck narrowed, mustache thinned.
- `procedural-textures.ts` — dado bricks are 8 courses (0.085 m) instead of 4 so
  the plinth reads as brickwork, not cinder block; stucco warmed to `#EFDCA4`.
- `diorama-builders.ts` — emerald door deepened (`0x0a5c31` / `0x06401f`), two
  moulded recessed panels per leaf, narrower warm door recess.
