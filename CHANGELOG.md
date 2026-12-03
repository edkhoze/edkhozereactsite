# Changelog

Notable changes to edkhoze.com. Dates are when the change landed on `master`.

## [Unreleased]

### Changed
- The contact form now sends messages itself, through [Web3Forms](https://web3forms.com/) (free
  plan), instead of opening the visitor's email app (which failed silently for anyone without
  one set up). It shows sending / delivered / error states, keeps the text if sending fails and
  offers an email-app link as a fallback. Spam protection: hCaptcha (loaded only when a visitor
  starts on the form) plus a honeypot field. Labels are now properly linked to their fields.
- Fixed: the email-app link's subject wasn't URL-encoded.

### Added
- `tests/contact.spec.ts`: contact form tests against stand-ins for Web3Forms and hCaptcha.
- Umami event `contact-form-error`; `contact-form-submit` now fires only on delivery.
- Cookieless analytics with [Umami Cloud](https://umami.is/) (free Hobby plan): page views, plus
  click events for the "Get In Touch" button, the email/phone/LinkedIn links, the client cards
  and the contact form. Counts only the live domain; blocked in tests. See *Analytics* in the
  README.

## [2.1.0] — 2026-12-02 — Library upgrades, accessibility and link checks

### Upgraded
- React 18 → 19. The JS bundle grows from 244 to 328 KB because the React 19 runtime is bigger.
- Vite 7 → 8 (Rolldown): builds are about twice as fast. Switched from `@vitejs/plugin-react-swc`
  to `@vitejs/plugin-react`, as Vite 8 recommends.
- Tailwind CSS 3 → 4: the configuration moved from `tailwind.config.ts` into `src/index.css`
  (`@theme`), it now runs through the `@tailwindcss/vite` plugin (no PostCSS), and
  `tailwind-merge` went 2 → 3. Rendering is identical to v3.
- lucide-react 0.462 → 1.x. The LinkedIn icon is now a local component, because 1.0 removed
  brand icons.
- ESLint 9 → 10, eslint-plugin-react-hooks 7 (adds the React Compiler rules), globals 17.
- TypeScript 5.9 → 6.0 (removed the deprecated `baseUrl`); `@types/node` 22 → 24 to match Node.
- Held back: TypeScript 7 (not yet supported by typescript-eslint) and `@types/node` 25+.

### Added
- Accessibility tests with axe-core (WCAG 2.2 A/AA plus best practices) at all 7 screen sizes.
- On-demand broken link check: `npm run check:links`.

### Changed
- Brightened low-contrast text to at least 4.5:1: the footer copyright and "Status", the
  "7 CERTS" counter, and the code panel and 404 window titles. Decorative labels are marked
  `aria-hidden`.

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
