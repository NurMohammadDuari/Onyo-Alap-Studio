# How to use Onyo Alap Studio

A complete walkthrough: from a bare clone to a graded MP4, plus the CLI path for when you
don't want to touch the UI.

- [0. Install](#0-install)
- [1. The dashboard](#1-the-dashboard)
- [2. Reference analysis](#2-reference-analysis)
- [3. Visual DNA](#3-visual-dna)
- [4. Script studio](#4-script-studio)
- [5. AI director](#5-ai-director)
- [6. Storyboard and the approval gate](#6-storyboard-and-the-approval-gate)
- [7. Rendering](#7-rendering)
- [8. Quality control](#8-quality-control)
- [9. Headless / CLI production](#9-headless--cli-production)
- [10. Environment variables](#10-environment-variables)
- [11. Troubleshooting](#11-troubleshooting)

---

## 0. Install

**Requirements**

| Tool | Version | Notes |
| --- | --- | --- |
| Node | ≥ 20.9 | Next 15 requires it. Node 22 is what this repo was built with. |
| bun | ≥ 1.2 | Optional; `bun.lock` is committed, npm works too. |
| FFmpeg | ≥ 6 | Only needed to encode and grade. `ffprobe` comes with it. |
| Chrome / Chromium | ≥ 120 | Only needed for headless frame rendering. |

```bash
git clone https://github.com/NurMohammadDuari/Onyo-Alap-Studio.git
cd Onyo-Alap-Studio

git lfs install            # three binaries in this repo live in LFS
npm install                # or: bun install
cp .env.example .env.local # then edit, see §10

npm run dev                # http://localhost:3000
```

The repo already contains `node_modules/` and `.next/`, so if the versions match you can skip
`npm install` and go straight to `npm run dev` (or `npm start` for the built app).

**Sanity check**

```bash
npm run lint
npm run build
```

---

## 1. The dashboard

`/dashboard` is the entry point. It lists projects with their current stage, the last render
status, and a thumbnail from the latest approved storyboard.

- **New project** creates an empty project row and takes you to the script studio.
- Clicking a project opens its storyboard.
- The stage chips (`Script → Storyboard → Approved → Rendered`) are read-only indicators; they
  are derived from the database, never set by hand.

Seeded projects (`lib/one-min-seed.ts`, `lib/five-min-seed.ts`) are useful as worked examples —
they contain a full script, shot list and storyboard for the police reference.

---

## 2. Reference analysis

`/reference-analyzer` — optional, but this is where the visual language comes from.

Drop an MP4 and the server runs:

| Step | Tool | Output |
| --- | --- | --- |
| Stream facts | `ffprobe` | resolution, frame count, CFR/VFR, codec, duration |
| Shot boundaries | `ffmpeg scdet` | shot list with in/out timecodes |
| Keyframes | `ffmpeg` | one still per shot, stored under `renders_tmp/` |
| Loudness | `ebur128` | integrated LUFS, true peak, LRA |
| Audio events | onset detection | SFX and narration segments |

The results land in the reference catalogue (`lib/full-reference-catalog.ts`) and feed the
Visual DNA store. For the shipped police reference the numbers are: 38,829 frames, 30/1 CFR,
1280×720, 97 detected shots grouped into 11 macro scenes, −14.1 LUFS.

**Tip:** analysis is idempotent. Re-analysing the same file replaces the catalogue entry rather
than duplicating it.

---

## 3. Visual DNA

`/frame-explorer` is the knowledge base: a searchable index of *recipes* extracted from the
reference — hex palettes, component descriptions (epaulettes, placards, arches, cutting mats),
and motion rules — each tied back to the frame ID and timestamp it came from.

Use it when you need to answer "what exactly is that green, and how fast does the camera move
in shot 12?". Every entry cites its source frame, so a claim is always checkable.

Data lives in `packages/visual-dna` (recipes) and `packages/knowledge-base` (the store and
query layer). Both are pure TS and unit-tested.

---

## 4. Script studio

`/script-studio` accepts:

- plain Bengali or English text,
- an SRT file (timings are preserved),
- pasted dialogue with speaker labels.

The parser (`packages/script-engine`) segments the script into narration beats and produces a
timing skeleton at the target duration. You can:

- set the target duration (e.g. `10s`, `60s`, `5m`),
- attach a voiceover file (the audio studio measures it and re-times the beats to fit),
- edit any segment inline; the skeleton re-flows.

Nothing is rendered here. The output is a script artefact with segments and timings.

---

## 5. AI director

`/ai-director` turns the script into a shot plan: how many shots, what each shot shows, which
camera rig, which palette, which props.

Two modes:

| Mode | Needs | Behaviour |
| --- | --- | --- |
| Deterministic | nothing | Rule-based planner over the Visual DNA library. Same input → same output, always. |
| `gemini-4-hydrogen` | `GEMINI_API_KEY` | The same planner, with Gemini proposing shot descriptions. Output is still validated against the schema and clamped to known rigs. |

The deterministic mode is the default and is what the shipped 10-second cut used. The AI mode
is a convenience for ideation, not a different renderer — it cannot invent geometry that the
engine does not have.

Every proposal is validated by Zod schemas in `packages/schemas` before it reaches the
storyboard, so a bad model response fails loudly instead of producing a broken shot.

---

## 6. Storyboard and the approval gate

`/storyboard` (or `/projects/<id>/storyboard`) shows one card per shot with three keyframes:

- **Opening** — the first frame of the shot,
- **Main action** — the moment the shot is about,
- **Ending react** — the last frame.

**Editing a shot** (prompt, rig, duration, palette, notes) writes a *new version row*. Old
versions stay in the table. Nothing is overwritten, so you can always diff or roll back.

**Approving** is the only way to unlock encoding. The button reads:

> `APPROVE COMPLETE STORYBOARD & AUTHORIZE FINAL VIDEO RENDER`

On click, the server:

1. loads the latest `storyboard_versions` row for the project,
2. checks that its status is `USER_APPROVED` / `FINAL_RENDER_AUTHORIZED`,
3. refuses the render if any shot changed after that approval.

That check is in `packages/storyboard-engine/src/approval-machine.ts` and is covered by
`approval-machine.test.ts`. It is not a UI-only guard — the API route enforces it too.

> If you edit a shot after approving, the approval is stale. The render endpoint will reject
> the job and the UI will ask you to re-approve. This is intentional.

---

## 7. Rendering

`/render-stage` is the live three.js viewport used for frame extraction. `/rendering` is the
job queue: queued, running, done, failed, with logs.

The pipeline:

```
storyboard (approved)
   → per-frame render   three.js diorama at 1920×1080
   → frames on disk     renders_tmp/<project>/frames/f_00000.jpg …
   → encode             ffmpeg libx264, crf 15, yuv420p
   → grade              tilt-shift, bloom, curves, vignette, grain, unsharp
   → mux                AAC stereo score
   → deliverable        public/renders/<project>.mp4
```

Frame extraction is **resumable**: frames already on disk above 20 kB are skipped. If the
browser dies at frame 217, restart from 217.

The viewport accepts a quality string via query params — for the 10-second cut the production
setting was `?dof=1&shadows=pcf1024&env=1`.

---

## 8. Quality control

`/quality-control` puts your cut next to the reference:

- loudness comparison (integrated LUFS, true peak) against the reference's −14.1 LUFS,
- shot-boundary diff (did you cut where the reference cut?),
- side-by-side playback (`lib/side-by-side-video.ts`).

`/reports` exports the analysis as a document for review.

---

## 9. Headless / CLI production

You do not need the UI to produce a video. This is the exact path used for the shipped
10-second cut.

### 9.1 Start the production server

```bash
npm run build
PORT=3000 npx next start
```

Keep it running in the same shell/session as the renderer — a detached server gets reaped on
some machines and the renderer will hang on its first navigation.

### 9.2 Render the frames

```bash
node scripts/render-frames.mjs <outDir> <fps> <startFrame> <endFrame>

# 10 s at 30 fps
node scripts/render-frames.mjs renders_tmp/onyo-alap-10s/frames 30 0 300
```

- Uses puppeteer against `/render-stage`, calling `window.__renderFrameAt(t, quality)`.
- Roughly 1.3–2.5 s per frame at 1080p on software rendering (SwiftShader).
- Restarts the browser every ~40 frames to bound memory.
- Resumable: re-run with the remaining range after a crash.

### 9.3 Encode

```bash
ffmpeg -y -framerate 30 -start_number 0 \
  -i renders_tmp/onyo-alap-10s/frames/f_%05d.jpg \
  -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -r 30 \
  renders_tmp/onyo-alap-10s/silent_1080p.mp4
```

### 9.4 Grade and mux

```bash
node scripts/render-10s.mjs --grade-only
```

Applies, in order: foreground-only tilt-shift (sharp above ~80 % of frame height), bloom
screen-blend, warm curve lift, vignette, grain, unsharp, and a BT.709 full→limited range
conversion; then muxes `score.wav` as AAC stereo.

The all-in-one CDP path (`node scripts/render-10s.mjs` without `--grade-only`) also exists, but
on software rendering it can stall during shader pre-warm. Prefer the puppeteer path above.

### 9.5 Other scripts

| Script | Purpose |
| --- | --- |
| `scripts/parse-police-forensics.mjs` | Full forensic pass over the reference (shots, keyframes, loudness) |
| `scripts/build-police-knowledge-and-records.mjs` | Rebuilds the Visual DNA catalogue from forensic output |
| `scripts/stills.mjs` | Grabs specific stills by timestamp |
| `scripts/probe-keyframes.ts` | Lists keyframe timestamps without extracting |
| `scripts/render-hybrid-videos.ts` | Renders the hybrid (3D set + 2D character) compositions |

---

## 10. Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | only for AI Director | Server-side key for `gemini-4-hydrogen`. Never prefix with `NEXT_PUBLIC_`. |
| `PORT` | no | Port for `next start` (default 3000). |
| `DATABASE_URL` | no | If you point the app at an external database instead of the bundled one. |

`.env.local` is git-ignored. `.env.example` documents the shape without secrets.

---

## 11. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `next build` fails resolving `integrations/rea-video/adapter` | Upstream integration missing | Keep the shipped stub, or install the real module |
| Renderer hangs at "pre-warming shaders" | CDP driver under SwiftShader | Use `scripts/render-frames.mjs` |
| Renderer navigates then times out | Production server was reaped | Run `next start` and the renderer in the same session |
| Black frames | GPU process crashed | Re-run; frames already written are skipped |
| `ffmpeg: command not found` | Not on `PATH` | Install FFmpeg or set the binary path in `scripts/render-10s.mjs` |
| Approval rejected after editing | The approval is stale by design | Re-approve the latest storyboard version |
| Clone yields 130-byte files | Git LFS not installed | `git lfs install && git lfs pull` |
| Slow first frame (~30 s) | Shader compilation | Expected; subsequent frames are ~1.3 s |
| `EADDRINUSE` on :3000 | Old server still alive | `lsof -i :3000` then stop it — do **not** `pkill -f next`, it can match your own shell |

---

## Where to go next

- [`docs/onyo-alap-10s.md`](onyo-alap-10s.md) — the shot-by-shot build log of the 10-second cut
- [`docs/FORENSIC_AND_PRODUCTION_AUDIT.md`](FORENSIC_AND_PRODUCTION_AUDIT.md) — the reference audit
- [`CONTRIBUTING.md`](../CONTRIBUTING.md) — how to change the engine without breaking determinism
