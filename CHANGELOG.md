# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-07

First tagged release. Brings the repo up to the createdbyjerry house standard. On desktop and tablet the prototype looks and behaves exactly as before (checked screen by screen, pixel for pixel).

### Added
- `tokens/tokens.json` (294 tokens in ten groups) and `scripts/build-tokens.mjs`, which writes `assets/css/tokens.css`. Every colour, size, radius, shadow, z-index and duration in the CSS is now a token.
- `.github/workflows/ci.yml`: checks `tokens.css`, rebuilds `assets/js/app.bundle.js` and fails if either is stale.
- `.github/workflows/pages.yml`: deploys `main` to GitHub Pages through GitHub Actions.
- `.gitignore` (restored after it was deleted), `.editorconfig`, `.nojekyll`, `.nvmrc` (Node 24), `LICENSE` (MIT) and this changelog.
- `docs/screenshot.png` and `docs/og-image.png`, plus meta description and Open Graph tags on every page.
- `assets/js/tokens.js`: reads tokens at runtime, so the severity colours, the map and the printed report follow `tokens.json`.
- Phone layout below 600px: the drawer fills the screen beside the rail, and drone cards, flight rows and tabs fit a 360px screen.
- Visible keyboard focus on every control, and no animation for `prefers-reduced-motion`.

### Changed
- Layout: `css/` and `js/` moved under `assets/`, and the logo and app icons moved to `assets/images/`.
- `css/app.css` split into `base.css`, `components.css` and `app.css`, loaded after the generated `tokens.css`. Old variable names follow the token prefixes (for example `--primary` → `--color-primary`, `--paper` → `--color-surface`, `--rail` → `--size-rail`).
- The design system page reads `tokens/tokens.json` and draws each component with the prototype's own classes and helpers, so it can't drift from the app. Its styles and script moved to `assets/css/design-system.css` and `assets/js/design-system.js`, with no inline styles.
- `sw.js`: caches the new paths; cache name bumped to `kalibr8-v5` so installed copies update.
- `manifest.webmanifest`: icon paths updated.
- `package.json`: house shape (license, author, repository, homepage, Node `>=22`, `"type": "module"`); standard `start`, `tokens:build`, `tokens:check` and `tokens:watch` scripts plus `build`. esbuild pinned to exactly 0.24.2.
- Page titles: `Kalibr8 (K8)` and `Design System | Kalibr8 (K8)`. The viewport no longer blocks pinch zoom.
- README rewritten to the house template.

### Removed
- `css/`, `js/` and the loose images in `assets/`, replaced by the paths above.
- The design system's own copy of the tokens, its hand-drawn component replicas and its web/Android switch. The Android sizes live on as the `android` token group and the Web and Android table.

[1.0.0]: https://github.com/createdbyjerry/kalibr8/releases/tag/v1.0.0
