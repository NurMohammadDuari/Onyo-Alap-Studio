# Security Policy — Onyo Alap Studio

## Supported versions

The project ships from `main` only. Fixes land on `main` and are not backported
to older tags.

| Version | Supported |
| --- | --- |
| `main` (latest commit) | ✅ |
| any older commit / fork | ❌ |

## Reporting a vulnerability

**Please do not open a public issue for a security problem.**

Use GitHub's private reporting flow:

1. Go to the **Security** tab of this repository.
2. Click **Report a vulnerability** (GitHub Private Vulnerability Reporting).
3. Describe the issue, the affected route or package, and a reproduction.

If private reporting is unavailable, e-mail **NurMohammadDuari@users.noreply.github.com**
with `SECURITY` in the subject.

What to expect:

| Stage | Target |
| --- | --- |
| Acknowledgement | within 72 hours |
| Triage + severity assessment | within 7 days |
| Fix or mitigation plan | within 30 days for high/critical |
| Public disclosure | coordinated with you, after a fix ships |

Please give us a reasonable window before publishing details. We will credit
you in the release notes unless you ask us not to.

## In scope

- Server-side request handling in `app/api/**` (auth bypass, SSRF, injection,
  path traversal in render/job endpoints).
- The render-authorization gate: any way to produce an MP4 without an explicit
  `USER_APPROVED` / `FINAL_RENDER_AUTHORIZED` row on the latest storyboard
  version is a security bug, not a feature request.
- Secret leakage: `GEMINI_API_KEY`, tokens, `.env` values appearing in client
  bundles, logs, error pages, or committed files.
- Arbitrary command execution through the ffmpeg / puppeteer pipeline
  (unsanitised paths or shell interpolation).
- Stored XSS in project names, script text, shot notes, or knowledge-base
  entries.
- Dependency vulnerabilities reachable from the app's runtime paths.

## Out of scope

- Findings that require a already-compromised host or physical access.
- Missing security headers on a locally run dev server.
- Rate limiting / brute force on a deployment that is not public.
- Self-XSS, clickjacking on pages with no state-changing action, or reports
  produced solely by an automated scanner without a working proof of concept.
- The third-party reference media under `projects/`, `renders_tmp/` and
  `.aistudio/` — see the notice in [LICENSE](LICENSE).

## Security design notes

1. **Server-only secrets.** `GEMINI_API_KEY` is read exclusively in server-side
   Next.js API routes (`process.env.GEMINI_API_KEY`). Never prefix a secret with
   `NEXT_PUBLIC_`; those values are compiled into the client bundle.
2. **Credential hygiene.** Personal access tokens (`ghp_*`), SSH keys and `.env`
   files must never be stored in source files, commit history, build scripts or
   logs. This repository has no `.env` files committed — only `.env.example`.
3. **Render authorization guardrails.** Final H.264 synthesis validates explicit
   approval on the exact latest `storyboard_versions` row before invoking
   FFmpeg. Any new render entry point must go through
   `packages/storyboard-engine/src/approval-machine.ts`.
4. **Process isolation.** The frame renderer shells out to a local Chrome and
   ffmpeg. Treat every user-supplied string that reaches a child process as
   hostile: pass argv arrays, never concatenated shell strings.
5. **Media copyright and exclusion.** Downloaded third-party reference MP4s and
   large uncompressed PNG frame dumps are excluded from Git tracking and must
   not be republished as part of a release.

## If you have leaked a secret

1. Revoke it immediately at the provider (GitHub → Settings → Developer
   settings → Tokens; Google AI Studio → API keys).
2. Rotate it in your local `.env.local` and in any deployment environment.
3. Purge it from history with `git filter-repo` if it was committed — deleting
   the file in a new commit is not enough.
4. Tell us via the private reporting flow so we can rotate shared credentials.
