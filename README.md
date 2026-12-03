# edkhoze.com — Edward Khoze CV / Resume site

Source for **[edkhoze.com](https://edkhoze.com/)**, a single-page CV site styled like an IDE/terminal
("The Compiled Architect" design system). Built with React + TypeScript + Vite + Tailwind CSS, and
hosted on GitHub Pages from the `gh-pages` branch.

## Tech stack

| Area        | What's used                                                             |
| ----------- | ----------------------------------------------------------------------- |
| Framework   | React 19, TypeScript 6, React Router 7                                  |
| Build       | Vite 8 (`@vitejs/plugin-react`), output to `build/`                     |
| Styling     | Tailwind CSS 4 (`@tailwindcss/vite`), theme and tokens in `src/index.css` |
| Components  | One shadcn/ui component (`Button`), `lucide-react` icons                |
| Tests       | Playwright: visual, behaviour, accessibility (axe-core), link check     |
| Hosting     | GitHub Pages (`gh-pages` branch) behind the custom domain `edkhoze.com` |
| Chat widget | [Chatbase](https://www.chatbase.co/) embed, loaded from `index.html`    |
| Analytics   | [Umami Cloud](https://umami.is/) (Hobby, free), cookieless, loaded from `index.html` |
| Contact form | [Web3Forms](https://web3forms.com/) (free) emails messages to jobs@edkhoze.com; hCaptcha spam check |

## Getting started

Requires Node.js 20.19+ or 22.12+ (developed on Node 24) and npm.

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
| `npm test`           | Build, then run the visual, behaviour and accessibility tests ([Testing](#testing)) |
| `npm run test:update`| Re-take all baseline screenshots after an intentional visual change            |
| `npm run test:report`| Open the HTML report of the last test run, with image diffs                    |
| `npm run check:links`| Check every external link on the site (run occasionally; see below)            |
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
Tailwind classes in its `@theme` block (e.g. `bg-surface-low`, `text-terminal-green`). Tailwind 4
has no `tailwind.config.ts`; the whole theme lives in that CSS file. The design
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
- **`tests/accessibility.spec.ts`: accessibility.** Runs [axe-core](https://github.com/dequelabs/axe-core)
  on the home and Not Found pages at every screen size, against WCAG 2.2 A/AA and axe's best
  practices: labels, alt text, headings, landmarks and colour contrast (at least 4.5:1 for
  normal text). Purely decorative labels are marked `aria-hidden="true" data-decorative` and
  excluded: the project cards' "ID: 0x…" and "01 /", and the rotated "Erudit Pty Ltd" timeline
  label. If you add a similar decorative element, mark it the same way. Anything a reader
  needs must pass.
- **`tests/contact.spec.ts`: contact form.** Sends a message and checks exactly what goes to
  Web3Forms, then the confirmation and "send another". Also: the human check is required, empty
  fields and bad emails don't send, rejected/busy/offline errors are explained with a working
  email fallback, hCaptcha only loads once the visitor uses the form, and the confirmation and
  error states pass axe. Web3Forms and hCaptcha are replaced by stand-ins (`mockWeb3Forms()` and
  `mockHCaptcha()` in `tests/helpers.ts`), so **no real email is ever sent**.

To keep screenshots identical between runs, the tests block the Chatbase widget, Umami analytics, Web3Forms and hCaptcha, freeze the clock
(so the footer year doesn't change), switch off CSS animations, wait for web fonts, and hide the
fixed nav bar in the section screenshots (`tests/hide-fixed-nav.css`). Chromium shades text edges
very slightly differently from run to run, so `playwright.config.ts` allows a small per-pixel
colour tolerance (`threshold: 0.35`). That absorbs the noise but still flags a changed letter, even in
low-contrast grey text. The trade-off: a moderate change of colour or opacity on its own can pass
unnoticed (the accessibility test still catches text that becomes too dim).

**When a test fails**, run `npm run test:report` to see the expected, actual and diff images
side by side.
- If the change was **unintended**, fix the code.
- If it was **intended** (you edited content or the design), run `npm run test:update`, check the
  new images in `tests/__screenshots__/`, and commit them with your change.

Baselines are **per operating system**, because fonts render slightly differently. The committed
ones are for Windows (`win32`). Running the tests on macOS, Linux or GitHub Actions for the first
time creates a separate set for that platform with `npm run test:update`.

Suggested routine before deploying: `npm run lint && npm test && npm run deploy`.

### Broken link check

`npm run check:links` checks every external link on the page: the client websites and LinkedIn.
It's separate from `npm test` because outside websites go down now and then, which would make
the normal tests fail at random. Run it every month or two, or before sending the CV out.

- **Broken** (fails the run): the site answered with an error (404, 410, 5xx), or the domain no
  longer exists.
- **Can't verify** (warning only): the site blocks automated requests. LinkedIn always does
  (status 999), and several corporate sites return 403 or don't answer. The check identifies
  itself honestly and doesn't try to get around bot protection, so open these in a browser to
  check them by hand.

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

## Contact form (Web3Forms)

The form in the contact section sends messages through [Web3Forms](https://web3forms.com/) (free
plan: 250 submissions a month), which emails them to **jobs@edkhoze.com**. Reply-To is set to the
sender's address, so you can just hit Reply. The subject is "New message from <name> via
edkhoze.com". Account details are kept outside this public repo.

- **Code:** `src/lib/contactForm.ts` (sending, and the email-app fallback link) and the form in
  `src/components/Contact.tsx`. The Web3Forms access key is public by design: it can only send
  to jobs@edkhoze.com.
- **Spam protection:** an hCaptcha "I am human" check (Web3Forms' shared free site key, rendered
  by `src/components/HCaptcha.tsx`) plus a hidden honeypot field. hCaptcha must also be switched
  on for the form in the [Web3Forms dashboard](https://app.web3forms.com/) (*Block Spam* setting),
  so the server rejects messages without it. The hCaptcha script loads only once a visitor starts
  on the form, so it isn't on the page for everyone else.
- **If sending fails** (service down, rate limit, offline), the form says so, keeps what was
  typed and offers a link that opens it in the visitor's email app instead.

## Analytics (Umami)

Visits and a few clicks are counted with [Umami Cloud](https://cloud.umami.is/) on the free Hobby
plan (about 100k events a month, 6 months of history). Umami sets no cookies and stores no
personal data, so the site needs no consent banner. The dashboard is at
[cloud.umami.is](https://cloud.umami.is/); account details are kept outside this public repo.

- **Script:** in the `<head>` of `index.html`. `data-website-id` identifies the site (it's public by
  design); `data-domains="edkhoze.com"` means only the live site is counted, never `localhost`,
  previews or test runs. The tests also block the script outright.
- **Events:** declared in markup with `data-umami-event` attributes, with extra details in
  `data-umami-event-<name>` attributes. Events that aren't a plain click use `trackEvent()` from
  `src/lib/analytics.ts`.

| Event                 | Fired when                                  | Details                          |
| --------------------- | ------------------------------------------- | -------------------------------- |
| `get-in-touch`        | Hero "Get In Touch" button clicked          |                                  |
| `contact-link`        | Email, phone or LinkedIn link clicked       | `type`: `email` / `phone` / `linkedin` |
| `client-site`         | A notable-projects card clicked             | `client`: the client's name      |
| `contact-form-submit` | Contact form message delivered              |                                  |
| `contact-form-error`  | Contact form couldn't send                  | `reason`: `rejected` / `rate-limited` / `network` |

Events show under *Events* in the dashboard. To remove analytics, delete the Umami `<script>` in
`index.html`.

## Maintenance

```bash
npm outdated       # see available updates
npm audit          # check for known vulnerabilities
npm update         # apply non-breaking (semver-compatible) updates
```

After updating, run `npm run lint` and `npm test` before deploying. Upgrade one major version at a
time and run the tests after each one; see `CHANGELOG.md` for past upgrades.

Deliberately held back:
- **TypeScript 7.** typescript-eslint, which `npm run lint` uses, supports TypeScript up to 6.0.
  Upgrade once it supports 7.
- **`@types/node` 25+.** The type definitions should match the Node version you run (24), not the
  newest release.

If `npm test` ever stops with "Found another Vite preview process", a preview server from an
earlier run is still running. The tests start their own server with `--bypass-lock`, but you can
also close the old one, or run on another port with `PW_PORT=4180 npm test`.

## Project layout

```
public/           Static files copied as-is (CNAME, favicon, robots.txt, client logos)
src/
  components/     Page sections (Hero, Skills, Experience, …) and ui/button.tsx
  lib/            utils.tsx (cn() Tailwind helper), analytics.ts (Umami), contactForm.ts (Web3Forms)
  pages/          Index (the CV page) and NotFound
  index.css       Tailwind layers + design tokens
tests/            Playwright tests (visual, smoke, accessibility, contact form) and baseline screenshots
tests/links/      Broken link check (own config: playwright.links.config.ts)
designs/          Design system docs and Stitch mock-ups
edkhozereactsite.esproj   Visual Studio project file (optional, for opening in VS)
```
