<!--
  Thanks for the PR. Keep it focused: one logical change, one PR.
  Delete sections that do not apply.
-->

## What this changes

<!-- One or two sentences. What behaviour is different after this PR? -->

## Why

<!-- The problem, the issue link, or the reference frame that motivated it. -->

Closes #

## Type

- [ ] Bug fix
- [ ] New feature
- [ ] Visual / animation change
- [ ] Performance
- [ ] Refactor (no behaviour change)
- [ ] Docs / tooling
- [ ] Accessibility

## Area touched

- [ ] `app/` routes or API
- [ ] `components/` UI
- [ ] `packages/` domain logic
- [ ] `packages/three-diorama/` (models, characters, textures, camera)
- [ ] `packages/remotion-engine/`
- [ ] `lib/` render pipeline
- [ ] `scripts/` CLI
- [ ] Docs

## How to verify

<!-- Exact steps a reviewer can follow. Include the command, the route, and what to look at. -->

```bash
npm run lint
npm run build
npx --yes tsx --test packages/storyboard-engine/src/approval-machine.test.ts
```

## Visual evidence

<!-- Required for anything that changes the look of a frame or the motion of a shot. -->
<!-- Before / after stills, or a short clip. Drag files into this box. -->

| Before | After |
| --- | --- |
|  |  |

## Checklist

- [ ] I read [CONTRIBUTING.md](../CONTRIBUTING.md) and the [Code of Conduct](../CODE_OF_CONDUCT.md).
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] Tests pass, and I added a test for new logic in `packages/`.
- [ ] **No secrets, tokens or `.env` contents** are in this diff.
- [ ] **The approval gate is intact** — no path renders an MP4 without an explicit
      `USER_APPROVED` / `FINAL_RENDER_AUTHORIZED` row on the latest storyboard version.
- [ ] No `node_modules/`, `.next/`, browser profiles or frame dumps were added,
      unless this PR is explicitly about shipping those artefacts.
- [ ] New interactive controls have a keyboard path, a visible focus ring and an
      accessible name (see [ACCESSIBILITY.md](../ACCESSIBILITY.md)).
- [ ] Render paths remain deterministic (seeded randomness only).
- [ ] Docs updated if behaviour or setup changed.

## Notes for reviewers

<!-- Trade-offs, follow-ups, anything you are unsure about. -->
