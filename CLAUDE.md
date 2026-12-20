# Music Game

Single-file static site (`index.html`) deployed on Vercel.

Live URL: https://music-game-iva.vercel.app/

## Deployment

- Hosted on **Vercel**, auto-deploys from `main`.
- Workflow: open a PR from the working branch, then **always merge to `main`** so Vercel publishes the change. Don't leave changes on feature branches.
- `vercel.json` sets the security headers (CSP is report-only); `index.html` is the entry point.
- GitHub Actions is not available on this account: run the tests locally before merging.

## Testing

- Run `node --test tests/*.mjs` (Node ≥ 20, no dependencies).
- The suite extracts the inline `<script>` from `index.html` and runs it in a
  `node:vm` sandbox with a stub DOM/canvas/audio, covering note frequencies,
  ring-slot geometry, projectile flight on both layouts, and static HTML checks
  (duplicate ids, dangling `getElementById` targets).
- There is intentionally no `package.json` — adding one could change how
  Vercel treats the static deployment.
- `tests/site.test.mjs` checks what is published beside the game: meta and
  share tags, icons, `robots.txt`/`sitemap.xml`, the headers in `vercel.json`,
  and that the page loads nothing from another origin and never reads the URL.

## Paid services

**The owner does not pay for any service, GitHub above all.** Never propose, set
up or depend on anything that costs money: no paid plans or upgrades, no billing
changes, no GitHub Actions minutes, no paid APIs or hosting tiers. Choose the
free option; if there is none, say so plainly instead of suggesting a purchase.

## Rules

- **This repository is public.** Nothing secret or personal goes into a file or
  a commit message — no keys, no email addresses, no phone numbers.
- **The page is self-contained.** No external scripts, fonts, images or
  requests, and no sound files: every tone is synthesised with Web Audio. Adding
  any third-party file means recording its origin and licence in `LICENSES.md`.
- **Nothing a visitor controls reaches `innerHTML`.** Every such assignment is
  fed from constants. Keep it so, or use `textContent`.
- **The live address is spelled in four places** — `index.html` (canonical and
  Open Graph), `robots.txt`, `sitemap.xml` and `tests/site.test.mjs`. Change
  them together.
- `WHAT-IS-LEFT.md` lists the manual steps left for the owner (in Bulgarian);
  `security/AUDIT_SUMMARY.md` is the security review.
