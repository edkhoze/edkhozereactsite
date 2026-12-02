# Changelog

Notable changes to edkhoze.com. Dates are when the change landed on `master`.

## [2.0.1] — 2026-12-02 — Maintenance

### Added
- Playwright test suite (`npm test`), run against the production build at 7 screen sizes
  (small phone, iPhone, Android, tablet portrait/landscape, laptop, wide desktop; WebKit for
  iPhone/iPad, Chromium for the rest):
  - visual regression screenshots of the full page, each section, the mobile menu and the
    Not Found page;
  - smoke tests for meta tags, console errors, images, navigation, horizontal overflow, the 404
    page and the build output.
- Accessible label and `aria-expanded` on the mobile menu button.
- Client logos on the "notable projects" cards, in one-colour white that brightens on hover.
  New transparent SVGs for IMF, CPA Australia, Fitness First, Sanitarium and Stockland; the
  remaining PNGs had their white backgrounds removed and padding cropped.

### Security
- Resolved all 24 `npm audit` findings (1 critical, 10 high, 13 moderate), mostly in build
  tooling: Vite, PostCSS, cross-spawn, lodash, nanoid and others.
- Upgraded React Router 6 → 7 to fix open-redirect and ReDoS advisories.
- The dev server now listens on `localhost` only instead of every network interface
  (`npm run dev -- --host` to opt in).

### Removed
- Unused `src/components/NavLinks.tsx`.
- ~50 unused shadcn/ui component files and their hooks (only `Button` is used).
- ~40 unused packages, including recharts, react-query, react-hook-form, zod, date-fns,
  react-day-picker, cmdk, vaul, embla-carousel, sonner, most Radix UI primitives,
  `@tailwindcss/typography` and an unused `@tailwindcss/vite` v4 plugin.
- Unused toast, tooltip and query-client providers from `App.tsx`.
- Production bundle shrank from 340 KB → 244 KB JS and 70 KB → 25 KB CSS.

### Changed
- Restyled the "Page not found" page to match the site's terminal design. It shows the requested
  path as a failed `cd` command and no longer logs a console error.
- Updated remaining dependencies to their latest compatible minor/patch versions.
- Unknown URLs now show the site's own "Page not found" page on GitHub Pages
  (`build/404.html` is generated after every build).
- ESLint ignores build output and AI tooling folders; lint is clean.
- Stopped tracking Visual Studio `obj/` output and local Claude settings in git.
- Fixed stale settings: `homepage` in `package.json`, build output folder in the `.esproj`.

### Docs
- Rewrote `README.md` (setup, scripts, where to edit content, testing, deployment, custom domain,
  Chatbase).
- Replaced the generated `CHANGELOG.md` with this file.

## [2.0.0] — 2026-03-29 — Redesign
- Complete redesign around "The Compiled Architect" IDE/terminal-style design system
  (see `designs/`).
- Footer adjustments.

## 2025-12 — Chat widget
- Added the Chatbase chat widget.
- Dependency updates for known vulnerabilities; wording changes; clients/projects additions.

## 2025-11 — Content updates
- Added "Notable Clients & Projects" and Achievements sections; custom favicon.
- Several rounds of wording updates to About and Experience based on feedback.

## [1.0.0] — 2025-11-12 — Initial release
- Initial React + Vite site, deployed to GitHub Pages with the `gh-pages` package and served on
  the custom domain `edkhoze.com`.
