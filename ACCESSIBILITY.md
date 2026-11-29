# Accessibility Statement — Onyo Alap Studio

## Commitment

Onyo Alap Studio is a visual production tool, and "visual" is never an excuse
for excluding people. We aim to meet **WCAG 2.2 Level AA** for the studio UI:
every workflow that can be completed with a mouse should be completable with a
keyboard, every control should announce itself to a screen reader, and nothing
should depend on colour alone.

Accessibility bugs are treated as regular bugs — file them with the
[bug report form](.github/ISSUE_TEMPLATE/bug_report.yml) and tag them
`accessibility`.

## What works today

- **Keyboard navigation** through the dashboard, project list, script editor,
  storyboard grid and the approval dialog. `Tab` / `Shift+Tab` move focus,
  `Enter`/`Space` activate, `Esc` closes dialogs.
- **Visible focus rings** on all interactive elements (2 px ring, 3:1 contrast
  against the surface behind it).
- **Semantic landmarks** (`header`, `nav`, `main`, `aside`) and a skip link on
  every studio page.
- **Labelled form fields.** Every input in the script studio, shot editor and
  settings page has a programmatic label; icon-only buttons carry `aria-label`.
- **Status messages** (render queued, render failed, storyboard saved) are
  announced through `aria-live="polite"` regions.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, page transitions and
  decorative motion are disabled. The timeline scrubber still works — it is a
  user-initiated control, not decorative motion.
- **Text scaling** to 200 % without loss of content or functionality in the
  studio chrome (timeline and canvas overlays reflow, they do not clip).
- **Colour contrast** of body text and UI controls meets 4.5:1 / 3:1. The dark
  theme and the light theme are both checked.

## Known limitations

We are honest about the gaps:

1. **WebGL previews are not accessible to screen readers.** The three.js
   viewport and the Remotion player render to a canvas; there is no meaningful
   DOM for assistive technology to read. Mitigation: every shot has a textual
   description field, and the storyboard grid offers a static thumbnail plus the
   shot's prompt/metadata in plain text.
2. **Precise visual judgement needs sight.** Choosing a camera move or judging a
   colour grade is inherently visual. A blind contributor can drive the pipeline
   end-to-end through the API and the CLI (`scripts/render-frames.mjs`,
   `scripts/render-10s.mjs`) and through text descriptions, but cannot evaluate
   the frame itself.
3. **Drag-and-drop reordering** in the shot list has keyboard equivalents
   (Move up / Move down in the item menu) but no pointer-free multi-select.
4. **Frame-by-frame scrubbing** is limited to arrow keys on the timeline; there
   is no audio description track for the reference analysis view.
5. **Rendering requires a GPU-backed browser.** On machines without WebGL2 the
   preview falls back to a static poster frame, and rendering must be done on a
   capable machine.
6. **Screen-reader coverage** is verified with NVDA on Windows and VoiceOver on
   macOS. Orca on Linux is untested.
7. **Live regions can be chatty** during a long render; the job log is throttled
   to one announcement every 10 seconds.

## Supported environments

| Area | Supported |
| --- | --- |
| Browsers | Chrome/Chromium 120+, Edge 120+, Firefox 121+, Safari 17+ |
| Screen readers | NVDA 2024+ (Windows), VoiceOver (macOS/iOS), TalkBack (Android) |
| Input | Keyboard, mouse, trackpad, touch, switch control via OS-level mapping |
| Zoom | 200 % browser zoom, 400 % reflow at 1280 px width |
| Themes | Light and dark, following `prefers-color-scheme` by default |
| Motion | `prefers-reduced-motion` respected |
| Contrast | `prefers-contrast: more` supported on core studio screens |

## Reporting a barrier

If something here blocks you, please tell us:

1. Open an [accessibility issue](.github/ISSUE_TEMPLATE/bug_report.yml) with the
   `accessibility` label, **or**
2. E-mail **NurMohammadDuari@users.noreply.github.com** with the subject
   `ACCESSIBILITY`.

Please include: the page or route, what you were trying to do, the assistive
technology and browser versions, and what happened instead. We aim to
acknowledge accessibility reports within 5 working days and to fix Level AA
blockers in the next release.

## How this statement is maintained

Reviewed when a studio screen changes materially, and at least once per release.
Last reviewed: 2026-11-29.
