# Contributing to Onyo Alap Studio

Thanks for wanting to help. This is a video-production studio built on Next.js,
React, SVG, Remotion and three.js, with a strict "nothing renders until a human
approves the storyboard" rule baked into the server. Contributions that respect
that architecture are very welcome.

- [Code of Conduct](CODE_OF_CONDUCT.md) — applies to every interaction here.
- [Security policy](SECURITY.md) — please do not open public issues for secrets.
- [Accessibility statement](ACCESSIBILITY.md) — accessibility bugs are real bugs.

## Quick start

```bash
git clone https://github.com/NurMohammadDuari/Onyo-Alap-Studio.git
cd Onyo-Alap-Studio

# Node 20.9+ is required (Next 15). bun 1.2+ works too.
npm install          # or: bun install

cp .env.example .env.local
# add GEMINI_API_KEY only if you need the AI Director

npm run dev          # http://localhost:3000
```

Checks before you push:

```bash
npm run lint
npm run build
npx --yes tsx --test \
  packages/storyboard-engine/src/approval-machine.test.ts \
  packages/script-engine/src/parser.test.ts \
  packages/knowledge-base/src/store.test.ts \
  packages/ai-director/src/director.test.ts
```

## Repository layout

| Path | What lives there |
| --- | --- |
| `app/` | Next.js App Router pages and API routes (one folder per studio stage) |
| `components/` | Shared React components and UI primitives |
| `lib/` | Server helpers: db, render jobs, video sync, the three.js render driver |
| `packages/*` | Framework-free domain packages (pure TS, unit-tested) |
| `packages/three-diorama/` | The 3D thana compound, characters, textures, camera rigs |
| `packages/remotion-engine/` | Remotion compositions for the 2D paper-craft look |
| `scripts/` | CLI pipelines: forensics, frame rendering, grading, stills |
| `workers/` | Background job runners |
| `docs/` | Deep-dive notes, including the 10-second cut pipeline |
| `projects/`, `renders_tmp/`, `.aistudio/` | Reference media and render artefacts (research only) |

## Rules of the house

1. **No secrets, ever.** `GEMINI_API_KEY` and any token stay in `.env.local` or
   AI Studio secrets. Nothing prefixed `NEXT_PUBLIC_` may hold a credential.
2. **The approval gate is sacred.** Do not add a code path that encodes an MP4
   without a `USER_APPROVED` / `FINAL_RENDER_AUTHORIZED` row for the *latest*
   storyboard version. If a refactor touches
   `packages/storyboard-engine/src/approval-machine.ts`, add a test.
3. **Determinism beats cleverness.** The director and renderer must produce the
   same output for the same seed and inputs. No `Math.random()` in render paths;
   use the seeded helpers in `packages/shared-types`.
4. **Keep packages pure.** Anything under `packages/` must run in plain Node
   with no `next/*`, `react` or DOM imports, so it stays unit-testable.
5. **Media stays out of git history** unless it is a deliverable. Large
   reference downloads belong in `.git/info/exclude`; anything over 50 MB that
   must be committed goes through Git LFS (`git lfs track`).
6. **Accessibility is part of done.** Any new interactive control needs a
   keyboard path, a visible focus ring, and an accessible name. See
   [ACCESSIBILITY.md](ACCESSIBILITY.md).

## Making a change

1. Open an issue first for anything larger than a bug fix, so we can agree on
   the approach before you spend a weekend on it.
2. Branch from `main`: `git switch -c feat/short-description`.
3. Keep commits focused and imperative: `Add jeep entry to shot 3 rig`,
   `Fix blink offset desync on the constable`.
4. Include a test when you touch `packages/` logic.
5. If you change visuals, attach a before/after still or a short clip in the PR.
6. Fill in the pull request template — the checklist is not decorative.

## Commit and PR conventions

- Conventional-ish prefixes are appreciated: `feat:`, `fix:`, `docs:`,
  `refactor:`, `perf:`, `chore:`, `test:`.
- Reference the issue: `fix: clamp jeep path to frame (#42)`.
- One logical change per PR. A 4,000-line PR that also reformats the repo will
  be asked to split.
- Do not commit `node_modules/`, `.next/`, browser profiles or `renders_tmp/`
  frame dumps unless the PR is explicitly about shipping those artefacts.

## Reporting bugs

Use the [bug report form](.github/ISSUE_TEMPLATE/bug_report.yml). Useful
details: the page/route, the shot and timestamp, browser + GPU, whether you ran
`npm run dev` or `next start`, and the console output. For rendering bugs,
include the `window.__renderFrameAt` quality string you used
(e.g. `dof=1&shadows=pcf1024&env=1`).

## Licensing of contributions

By opening a pull request you agree that your contribution is licensed under the
repository's [MIT license](LICENSE), and that you have the right to submit it.
Reference media under `projects/` and `renders_tmp/` is third-party material and
must not be relicensed.
