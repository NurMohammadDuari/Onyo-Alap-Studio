<div align="center">

# Onyo Alap Studio

**A forensic reverse-engineering and production studio for the *Onyo Alap* visual language.**
Flat paper-craft characters standing inside a fully modelled 3D world — script in, graded MP4 out,
with a human approval gate that cannot be bypassed.

`Next.js 15` · `React 19` · `three.js` · `Remotion` · `SVG` · `TypeScript` · `FFmpeg`

</div>

---

## What this is

Onyo Alap Studio turns a written script into a finished short film in the style of the
*Bangladesh Police Ranks* reference: a colonial **thana** compound, emerald double doors,
cut-out characters with rivet-jointed limbs, saturated skies and a tilt-shifted, film-graded look.

It is not a prompt-to-video toy. It is a studio with stages, and every stage produces an artefact
you can inspect, edit and re-render:

| Stage | You get | Where |
| --- | --- | --- |
| 1. Reference analysis | Shot list, keyframes, loudness, SFX/narration catalogue | `/reference-analyzer` |
| 2. Visual DNA | Searchable recipes: palettes, components, motion rules, tied to frame IDs | `/frame-explorer` |
| 3. Script | Parsed Bengali/English/SRT script with timing and narration segments | `/script-studio` |
| 4. Storyboard | Opening / Action / Ending keyframe per shot, editable, versioned | `/storyboard` |
| 5. Approval | A hard, server-side lock on the latest storyboard version | `/storyboard` |
| 6. Render | 1080p frames → encode → grade → mux | `/render-stage`, `/rendering` |
| 7. QC | Loudness, shot boundaries, side-by-side against the reference | `/quality-control` |

The approval gate is the point of the whole design: **no MP4 is encoded until a human clicks
`APPROVE COMPLETE STORYBOARD & AUTHORIZE FINAL VIDEO RENDER`**, and that click is checked
server-side against the exact latest `storyboard_versions` row.

### The 10-second cut

`public/renders/onyo-alap-10s-cinematic.mp4` — 1920×1080, 30 fps, 10.000 s, H.264 + AAC:

| # | Window | Shot |
| --- | --- | --- |
| 1 | 0.000 – 3.767 s | Slow dolly-in on the thana: flag, rain tree, bench, noticeboard, constable at the gate |
| 2 | 3.767 – 9.233 s | Two-shot at the emerald double door — visitor with papers, inspector with tea |
| 3 | 9.233 – 10.000 s | The police jeep rolls in from screen-left, wide on the compound |

How it was built, frame by frame: [`docs/onyo-alap-10s.md`](docs/onyo-alap-10s.md).

---

## Quick start

```bash
# Node 20.9+ required (Next 15). bun 1.2+ also works.
git clone https://github.com/NurMohammadDuari/Onyo-Alap-Studio.git
cd Onyo-Alap-Studio

npm install                 # or: bun install
cp .env.example .env.local  # optional: add GEMINI_API_KEY for the AI Director

npm run dev                 # http://localhost:3000
```

That is it. The studio runs fully offline; the Gemini key is only needed for the
`gemini-4-hydrogen` AI Director mode.

> **Note on this repository:** it also ships `node_modules/`, `.next/` and the reference
> media. That makes the checkout heavy (~1 GB) but means the built app is reproducible
> without a network round-trip. Three files over 100 MB are stored in **Git LFS** — install
> `git-lfs` before cloning, or those three binaries arrive as pointer text.

### Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Dev server on :3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint over the whole repo |
| `npm run clean` | Clear the Next cache |

---

## How to use it

A full walkthrough lives in **[`docs/USAGE.md`](docs/USAGE.md)**. The short version:

1. **Open a project** — `/dashboard` → *New project*, or open one of the seeded
   police-reference projects.
2. **Analyse a reference** (optional) — `/reference-analyzer`, drop an MP4. You get shot
   boundaries (`ffmpeg scdet`), stream facts, EBU R128 loudness, and a keyframe sheet.
3. **Write or paste a script** — `/script-studio`. Bengali, English or SRT. The parser
   segments it; the director proposes shots and camera moves from the Visual DNA library.
4. **Review the storyboard** — `/storyboard`. Every shot has three keyframes. Edit a shot,
   and a new version row is written; nothing is overwritten silently.
5. **Approve** — press `APPROVE COMPLETE STORYBOARD & AUTHORIZE FINAL VIDEO RENDER`.
   This is the only thing that unlocks encoding.
6. **Render** — `/render-stage` drives the three.js diorama frame by frame, then FFmpeg
   encodes and the grade is applied.
7. **Check the result** — `/quality-control` compares your cut against the reference.

### Rendering from the CLI

The studio UI is optional for the render step:

```bash
# 1. production server (must stay up while frames render)
npm run build
PORT=3000 npx next start

# 2. 300 frames at 1080p, resumable
node scripts/render-frames.mjs renders_tmp/onyo-alap-10s/frames 30 0 300

# 3. encode + grade + mux the score
ffmpeg -y -framerate 30 -start_number 0 \
  -i renders_tmp/onyo-alap-10s/frames/f_%05d.jpg \
  -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -r 30 \
  renders_tmp/onyo-alap-10s/silent_1080p.mp4
node scripts/render-10s.mjs --grade-only
```

`render-frames.mjs` skips frames already on disk, so a crashed browser costs you nothing:
re-run it with the remaining range.

---

## Architecture

```
app/                     Next.js App Router — one folder per studio stage
  api/                   Route handlers (director, render jobs, reference, projects)
components/              Shared React + UI primitives
lib/                     Server helpers: db, render-jobs, video-sync, three render driver
packages/
  three-diorama/         The 3D world: thana geometry, characters, textures, camera rigs
  remotion-engine/       Remotion compositions for the 2D paper-craft look
  visual-dna/            Palette + component recipes extracted from the reference
  knowledge-base/        Searchable DNA store
  script-engine/         Bengali/English/SRT parser
  ai-director/           Deterministic shot planner (+ optional Gemini)
  storyboard-engine/     Versioning and the approval state machine
  schemas/ shared-types/ Zod contracts and seeded helpers
  visual-components/     The SVG epaulettes, placards, maps and props
scripts/                 CLI pipelines: forensics, frames, grade, stills
workers/                 Background job runners
docs/                    Deep dives, including the 10s cut
```

Everything under `packages/` is pure TypeScript — no `next/*`, no React, no DOM — so it is
unit-testable in plain Node.

### Camera rigs

Shot framing lives in `packages/three-diorama/src/timeline-math.ts`. Each shot is a `case`
with its own dolly path, look-at target and lens. Changing a shot means changing that file,
not hunting through components.

### Grade

`scripts/render-10s.mjs` applies, in order: foreground-only tilt-shift (sharp above ~80 % of
frame height so faces stay crisp), bloom screen-blend, warm curve lift, vignette, grain,
unsharp mask, and a BT.709 full→limited range conversion.

---

## Verification

```bash
npm run lint
npm run build
npx --yes tsx --test \
  packages/storyboard-engine/src/approval-machine.test.ts \
  packages/script-engine/src/parser.test.ts \
  packages/knowledge-base/src/store.test.ts \
  packages/ai-director/src/director.test.ts
```

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `next build` fails on `integrations/rea-video/adapter` | Missing upstream integration module | The repo ships a stub; keep it, or install `rea-video` |
| Render hangs at "pre-warming shaders" | The CDP driver under SwiftShader never resolves | Use `scripts/render-frames.mjs` (puppeteer path) |
| Frames render but the video is black | GPU process died mid-run | Re-run the renderer; it resumes from the last good frame |
| `ffmpeg: command not found` | FFmpeg not on `PATH` | `brew install ffmpeg` / `apt install ffmpeg`, or point `render-10s.mjs` at a binary |
| AI Director returns 500 | No `GEMINI_API_KEY` | Add it to `.env.local`; deterministic mode works without it |
| `git clone` gives tiny pointer files | Git LFS not installed | `git lfs install` then `git lfs pull` |

---

## Community

- [Contributing](CONTRIBUTING.md) — how to set up, branch, test and open a PR
- [Code of Conduct](CODE_OF_CONDUCT.md) — Contributor Covenant 2.1
- [Security policy](SECURITY.md) — private reporting, scope, disclosure timeline
- [Accessibility statement](ACCESSIBILITY.md) — commitment, supported environments, known gaps
- [Usage guide](docs/USAGE.md) — the long-form walkthrough

## License

[MIT](LICENSE) for the source code. Reference media under `projects/`, `renders_tmp/` and
`.aistudio/` is third-party research material and is **not** covered by that license — see the
notice at the bottom of the LICENSE file.
