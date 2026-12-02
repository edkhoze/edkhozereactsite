# edkhoze.com — Edward Khoze CV / Resume site

Source for **[edkhoze.com](https://edkhoze.com/)**, a single-page CV site styled like an IDE/terminal
("The Compiled Architect" design system). Built with React + TypeScript + Vite + Tailwind CSS, and
hosted on GitHub Pages from the `gh-pages` branch.

## Tech stack

| Area        | What's used                                                             |
| ----------- | ----------------------------------------------------------------------- |
| Framework   | React 18, TypeScript, React Router 7                                    |
| Build       | Vite 7 (`@vitejs/plugin-react-swc`), output to `build/`                 |
| Styling     | Tailwind CSS 3 + `tailwindcss-animate`, design tokens in `src/index.css` |
| Components  | One shadcn/ui component (`Button`), `lucide-react` icons                |
| Hosting     | GitHub Pages (`gh-pages` branch) behind the custom domain `edkhoze.com` |
| Chat widget | [Chatbase](https://www.chatbase.co/) embed, loaded from `index.html`    |

## Getting started

Requires Node.js 20.19+ (developed on Node 24) and npm.

```bash
npm install
npm run dev        # http://localhost:8080 (localhost only)
```

To test from a phone or another device on your network, expose the dev server explicitly:
`npm run dev -- --host`. Only do this on a trusted network.

### Scripts

| Script               | What it does                                                                   |
| -------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`        | Start the Vite dev server with hot reload                                      |
| `npm run build`      | Production build to `build/`, then copy `index.html` to `404.html` (see below) |
| `npm run build:dev`  | Build in development mode (for debugging)                                      |
| `npm run preview`    | Serve the contents of `build/` locally to check a production build             |
| `npm run lint`       | Run ESLint over the source                                                      |
| `npm test`           | Build, then run the Playwright visual + smoke tests (see [Testing](#testing))  |
| `npm run test:update`| Re-take all baseline screenshots after an intentional visual change            |
| `npm run test:report`| Open the HTML report of the last test run, with image diffs                    |
| `npm run deploy`     | Build, then publish `build/` to the `gh-pages` branch                          |

## Editing the CV content

All content lives in components under `src/components/`. Each section's data is defined in an
array/object at the top of its file, so most updates are just text edits.

| Section on the page            | File                                  | Anchor        |
| ------------------------------ | ------------------------------------- | ------------- |
| Top navigation + mobile menu   | `Navigation.tsx` (`navItems` array)   | —             |
| Hero (name, headline, code panel, certifications) | `Hero.tsx`         | —             |
| Skills                         | `Skills.tsx`                          | `#skills`     |
| Experience                     | `Experience.tsx`                      | `#experience` |
| Notable clients & projects     | `ClientsProjects.tsx` (logos in `public/logos/`) | `#clients` |
| Contact                        | `Contact.tsx`                         | `#contact`    |
| Footer                         | `src/pages/Index.tsx`                 | —             |

Some sections are currently **hidden** but kept for later: `About.tsx`, `Achievements.tsx` and
`Education.tsx`. To show one again, uncomment it in `src/pages/Index.tsx` (and add it to `navItems`
in `Navigation.tsx` if it needs a nav link).

### Client logos

The project cards show each client's logo from `public/logos/`, rendered in one colour (white at 70%,
brightening on hover) so every brand sits evenly on the dark cards. When adding a logo:

- Prefer **SVG**; otherwise a PNG with a **transparent background**, cropped tight (no padding).
- It must work as a **silhouette**. Anything white or light is turned white too, so a logo with
  white lettering on a coloured box needs a one-colour "knock-out" version, where the lettering is
  cut out of the box. See `cpa-australia.svg`, which uses an SVG mask.
- Name files in kebab-case (`stockland.svg`) and set `logo` on the client entry in
  `ClientsProjects.tsx`.

The "all images load" test fails if a logo path is wrong.

Page title, meta description and social-sharing (Open Graph / Twitter) tags are in `index.html`.

### Design system

Colours, fonts and surface tokens are defined as CSS variables in `src/index.css` and mapped to
Tailwind classes in `tailwind.config.ts` (e.g. `bg-surface-low`, `text-terminal-green`). The design
rationale and the original mock-ups (generated with Google Stitch) are in `designs/`:

- `designs/hero_and_about_me_section/DESIGN.md` — the full "Compiled Architect" design system
- `designs/skills_and_experience_section/`
- `designs/projects_and_contact_section/`

## Testing

There are [Playwright](https://playwright.dev/) tests in `tests/`, run against a production build
served by `vite preview` on port 4173, at 7 screen sizes. Each one is a Playwright "project":

| Project            | Device / size                   | Browser engine | Layout it covers                 |
| ------------------ | ------------------------------- | -------------- | -------------------------------- |
| `phone-small`      | iPhone SE (3rd gen), 375×667    | WebKit         | smallest common phone            |
| `iphone`           | iPhone 16, 393×659              | WebKit         | typical iPhone                   |
| `android`          | Pixel 7, 412×839                | Chromium       | typical Android phone            |
| `tablet-portrait`  | iPad Mini, 768×1024             | WebKit         | `md` breakpoint, hamburger menu  |
| `tablet-landscape` | iPad Mini landscape, 1024×768   | WebKit         | `lg` breakpoint, desktop nav     |
| `desktop`          | 1280×800                        | Chromium       | laptop                           |
| `desktop-wide`     | 1920×1080                       | Chromium       | large monitor (max-width layout) |

WebKit is the engine behind Safari, so the iPhone/iPad projects approximate Safari rendering.
They're close, but not identical to a real device.

```bash
npx playwright install chromium webkit   # once per machine: downloads the test browsers
npm test
npx playwright test --project=iphone     # just one screen size
```

- **`tests/visual.spec.ts`: visual regression.** Screenshots of the full page, the first screen,
  each section, the mobile menu and the Not Found page are compared pixel-for-pixel with the
  baselines in `tests/__screenshots__/<platform>/<project>/`. A one-letter text change fails the
  test.
- **`tests/smoke.spec.ts`: behaviour.** Title/meta tags, no console errors, all images load,
  nav links scroll to their sections, the mobile menu works, unknown URLs show Not Found, and the
  build contains `404.html` and `CNAME`. Also checks that no screen size scrolls sideways.

To keep screenshots identical between runs, the tests block the Chatbase widget, freeze the clock
(so the footer year doesn't change), switch off CSS animations, wait for web fonts, and hide the
fixed nav bar in the section screenshots (`tests/hide-fixed-nav.css`). Chromium shades text edges
very slightly differently from run to run, so `playwright.config.ts` allows a small per-pixel
colour tolerance (`threshold: 0.35`). That absorbs the noise but still flags a changed letter, even in
low-contrast grey text.

**When a test fails**, run `npm run test:report` to see the expected, actual and diff images
side by side.
- If the change was **unintended**, fix the code.
- If it was **intended** (you edited content or the design), run `npm run test:update`, check the
  new images in `tests/__screenshots__/`, and commit them with your change.

Baselines are **per operating system**, because fonts render slightly differently. The committed
ones are for Windows (`win32`). Running the tests on macOS, Linux or GitHub Actions for the first
time creates a separate set for that platform with `npm run test:update`.

Suggested routine before deploying: `npm run lint && npm test && npm run deploy`.

## Deployment

The site is deployed **manually** from your machine:

```bash
npm run deploy
```

This runs `npm run build` (via `predeploy`) and then uses the
[`gh-pages`](https://github.com/tschaub/gh-pages) package to push the `build/` folder to the
`gh-pages` branch. GitHub Pages serves that branch; changes go live within a minute or two.

Things that make this work, and shouldn't be removed:

- **`public/CNAME`** contains `edkhoze.com`. Vite copies it into `build/`, so every deploy keeps the
  custom domain. Without it, GitHub Pages would drop the domain setting on the next deploy.
- **`404.html`** — GitHub Pages has no SPA fallback. The `postbuild` script copies `index.html` to
  `404.html`, so unknown URLs load the app and show its own "Page not found" page.
- **`base: "/"`** in `vite.config.ts` — correct for a custom domain at the root. If the site were
  ever served from `edkhoze.github.io/edkhozereactsite/` instead, this would need to change.

GitHub settings: *Repository → Settings → Pages* should show **Source: Deploy from a branch**,
branch **`gh-pages` / root**, custom domain **`edkhoze.com`**, and **Enforce HTTPS** on.

DNS for `edkhoze.com` is managed at the domain registrar and points to GitHub Pages
([GitHub's instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)).

## Chatbase widget

The chat bubble on the site is a third-party [Chatbase](https://www.chatbase.co/) embed. The
loader script is at the bottom of `index.html`; its bot ID is the `script.id` value. The bot's
knowledge and behaviour are configured in the Chatbase dashboard, not in this repo. Remove that
`<script>` block to disable the widget.

## Maintenance

```bash
npm outdated       # see available updates
npm audit          # check for known vulnerabilities
npm update         # apply non-breaking (semver-compatible) updates
```

After updating, run `npm run lint` and `npm test` before deploying. Major-version upgrades (React 19, Tailwind 4, Vite 8, ESLint 10…) need individual
attention and testing; see `CHANGELOG.md` for what has been done so far.

## Project layout

```
public/           Static files copied as-is (CNAME, favicon, robots.txt, client logos)
src/
  components/     Page sections (Hero, Skills, Experience, …) and ui/button.tsx
  lib/utils.tsx   cn() helper for merging Tailwind classes
  pages/          Index (the CV page) and NotFound
  index.css       Tailwind layers + design tokens
tests/            Playwright visual + smoke tests and baseline screenshots
designs/          Design system docs and Stitch mock-ups
edkhozereactsite.esproj   Visual Studio project file (optional, for opening in VS)
```
