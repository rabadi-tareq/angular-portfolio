# Portfolio UI Restructure: Hand-off

This is the **only** document a chat needs. It replaces the earlier plan and review files; do not ask for them.

## 1. Prompt to paste into a new chat

```
Read C:\Users\Tareq\Documents\dev\angular-portfolio\portfolio_ui_handoff.md in full. It is the only document you need.
Find the current milestone in the Progress Log. Tell me in a few sentences which milestone you
are on and whether you have questions. Do not list the tasks. Do not change any code until I
say "go". Follow the Working Rules, and do the End-of-Milestone steps when you finish.
```

## 2. Progress Log

Status values: `Not started`, `Next`, `In progress`, `Waiting for review`, `Done`. Only the user's approval makes a milestone `Done`.

| # | Milestone | Status | Notes |
| --- | --- | --- | --- |
| 0 | Planning, tooling check, baseline | Done | Build and tests pass. Baseline screenshot: `Downloads\screenshots\portfolio-00-before-home.png` |
| 1 | Navigation and data foundations | Done | Approved. Screenshots: `Downloads\screenshots\portfolio-01-home.png`, `portfolio-01-projects.png` |
| 2 | Flexible project card and flagship row | Done | Approved. Screenshots: `Downloads\screenshots\portfolio-02-home.png`, `portfolio-02-projects.png` |
| 3 | Home page: compact banner, JD Matcher, no-scroll | Done | Approved. Final screenshots: `Downloads\screenshots\portfolio-03g-home.png`, `portfolio-03g-projects.png` |
| 4 | Projects page | Done | Approved. Hero art: isometric stack (`projects-hero-iso-stack.svg`). Screenshots: `Downloads\screenshots\portfolio-04h-home.png`, `portfolio-04h-projects.png`, `portfolio-hero-*.png` |
| 5 | Final verification | Done | Approved. Screenshots: `Downloads\screenshots\portfolio-05-home.png`, `portfolio-05-projects.png` |
| 6 | Single project detail page | Done | Approved. Cards open `/projects/<file>.html`; dark-slate page with header, Fast Track, accordions and sticky TOC. See Chat Notes. No screenshots (user's instruction). |
| 7 | Projects page: cool neutral slate colors | Done | Approved. Hero and filter sidebar recolored (`projects-page.scss` only); see Chat Notes. |
| 8 | JD Matcher: mocked vertical slice (plan Phases 1-2) | Waiting for review | Implemented from `Downloads\jd_matcher_implementation_plan.md`; Phase 3 (.NET backend) skipped. Not visually verified in a browser. See Chat Notes. |

## 3. Working Rules

- **One milestone per chat.** Do not start the next one. Small review fixes stay in the same chat.
- **No code changes until the user says "go".**
- **The user handles all git work** (branch, commit, push). Do not commit or push, and do not worry about committing as part of the flow. Git may be run if needed, but it is not on the PATH in the chat's shell. Pushing to `main` deploys the live site.
- **Save AI credits:** use the code map below instead of exploring the whole repo, avoid subagents, and keep replies short.
- A milestone is finished only when the tests and the build pass.
- **Whenever you make changes the user should review** (end of a milestone, review fixes, any visible change), automatically produce screenshots with the script in section 8 (`01b`, `01c` for revisions), stop the app, delete the script, and tell the user the file names. Do not wait to be asked.
- If a requirement cannot be met cleanly, say so and let the user decide. Do not silently change the design.

## 4. Objective

Restructure the portfolio around **progressive disclosure** for recruiters and hiring managers: show the minimum at each step, with clear paths to explore deeper. This phase is a **UI and navigation skeleton only**.

**Out of scope:** filtering, search and sort logic (including AND/OR multi-select and tech-stack classification), JD Matcher backend/AI and its results page, mobile and tablet breakpoints.

## 5. Requirements (all decisions already made)

### Top navigation
- Keep the existing structure and visual style.
- Make the right-side links visible. **Decision (M1):** show only Home and Projects. Skills, Experience and Education are set to `show: false` in `right_navigation.yml` until their pages exist; anything already hidden stays hidden. (The right nav was previously hidden by `.right-nav { visibility: hidden; }`, now removed.)

### Home page, top to bottom, no scrolling
1. **Compact hero banner:** same identity, icons and contact details. Show only the first two bio bullets (keep all five in `bio_items.yml`). Tighten vertical spacing. **Decision (M3 review):** the skill-area/domains row (Development, Architecture, Cloud...) is no longer rendered.
2. **JD Matcher skeleton:** a clean input to paste a job description plus a submit button, between the banner and the projects.
3. **Flagship projects:** one row of 4 cards. The **View All Projects** button (to `/pages/projects.html`) sits right-aligned directly under the JD Matcher box (under its far right edge, below the Run button) and above the cards.

### Projects page
Replace the placeholder at `/pages/projects.html` (keep it prerendered).
1. **Hero banner:** full width, `Projects` heading and a one-line description of the catalog.
2. **Two columns:**
   - **Left, filter sidebar:** `Filter` heading, a search input (placeholder "Find a topic") and a scrollable checkbox list of the real topics from the visible projects.
   - **Right:** search bar on top, result count, `Sort by` dropdown (Newest, Oldest, Name), then a **4-column grid** of cards.
3. **Catalog:** only projects with `show: true` (currently 8).

### Project card
- **One reusable component with flexible sizing:** larger on Home, smaller on Projects (the sidebar leaves less room). For example, a `size` input or CSS custom properties.
- Scale images and spacing and keep text readable. Images contain lettering (about 400x320), so avoid cropping it.
- Keep the card content and links as they are (`Read More` and `View Code` both go to GitHub).

### Flagship data
Add a `flagship: true` front-matter field to exactly these four in `content/projects/`:
`showcase-asp-net-core`, `data-structures-and-algorithms-in-c-sharp`, `showcase-blazor`, `11_aspnet-core-web-api`.

### Non-functional controls
JD submit, both search inputs, checkboxes and sort are **enabled but do nothing**. They must not reload the page (use `type="button"`, no native form submit).

## 6. Project facts

- **Path:** `C:\Users\Tareq\Documents\dev\angular-portfolio`
- **Stack:** Angular 22, standalone components, `OnPush`, SCSS, static prerender, Vitest. Node 24.18.0, npm 11.16.0; dependencies are installed.
- **Source of truth for content:** `content/`. `src/app/content/generated/site-content.ts` is generated; never edit it.
- **Component style budget:** warning at 4 kB, error at 8 kB per component.
- **Source files** start with an SPDX `gpl-3.0` header.
- A daily GitHub workflow runs `scripts/update_repos.py`, which rewrites only `date`, `description` and `topics` in project files. Cards must cope with longer descriptions or more topics.

### Code map

| Area | Files |
| --- | --- |
| App shell | `src/app/app.html` (navigation + router outlet), `src/styles.scss`, `src/styles/_variables.scss` |
| Routes | `src/app/app.routes.ts`, `app.routes.server.ts` (`**` is already prerendered) |
| Navigation | `src/app/layout/navigation/` (`.html/.scss/.ts/.spec.ts`), links in `content/data/*_navigation.yml` |
| Banner | `src/app/layout/banner/`, bullets in `content/data/bio_items.yml` |
| Home | `src/app/pages/home/` (banner + `app-jd-matcher` + `app-projects-section`; `home-page.scss` is the flex layout that positions them) |
| JD Matcher | `src/app/shared/jd-matcher/` (skeleton: textarea + `type="button"` Run button, does nothing) |
| Projects row | `src/app/shared/projects-section/` (used only by Home; flagship cards in one flex row + View All Projects link) |
| Projects page | `src/app/pages/projects/` (`projects-page.*`; hero, filter sidebar, search, count, 4-column grid of `fill` cards; all controls inert; no Sort by dropdown) |
| Card | `src/app/shared/project-card/` (`size` input `large`/`small`/`fill`; `detailed` input shows description, last-updated, topics, tags and buttons, otherwise they are `display: none` so Home stays compact; sizing via CSS custom properties `--card-width`, `--card-gap`, `--card-font-size`, `--card-description-lines`, `--card-topics-height`; last-updated, topics, tags and the Read More/View Code buttons are TEMPORARILY `display: none`, see section 11) |
| Data | `src/app/content/content-store.ts` (+ `content-store.spec.ts`), `content.models.ts`, `scripts/build-content.mjs` + `.test.mjs` |
| Project detail | `src/app/pages/project-detail/` (`project-detail-page` = layout, dark body class, scroll-spy, TOC wiring; `project-header`, `fast-track-card`, `deep-dive`, `accordion-section`, `project-toc`; dummy content in `project-detail-content.ts`) |
| Placeholder page | `src/app/pages/placeholder/` (still used by Skills, Experience, Certifications, Education) |
| Post-build check | `scripts/flatten-html-routes.mjs` (already expects `pages/projects.html`) |

### Tests likely to need updates
- `projects-section.spec.ts` expects the 4 flagship images and the View All link on Home.
- `project-card.spec.ts` checks tags, topics, date and links for both sizes (the markup is kept even though parts are hidden by CSS).
- `build-content.test.mjs` checks the visible project order and the flagship field.
- `navigation.spec.ts` expects the two links Home and Projects.
- Also present: `banner.spec.ts`, `jd-matcher.spec.ts`, `content-store.spec.ts`.

### Baseline at 1920x950 (before any change)

| Measurement | Value | Target |
| --- | --- | --- |
| Home page height | 3015px | 950px or less |
| Cards in first row | 3 | 4 |
| Card size | 420 x 761px | much smaller |
| Top of first card | 730px | about 450px or less |

Vertical space is very tight. A suggested budget is: navigation 70, banner 260, JD Matcher 110, cards 440, View All link 50 (930px total). This means reducing the navigation's `7rem` height and the large top margins.

The home page is 1922px wide (confirmed by measurement): the banner's `width: 100%` plus a 1px border overflows by 2px and cuts off its right border. Fix this in milestone 3.

## 7. Milestones

### M1. Navigation and data foundations
- Make the right navigation visible.
- Add `flagship` to the four project files, the `Project` model, `build-content.mjs` (boolean, default false) and `ContentStore` (for example `flagshipProjects`, limited to visible ones, newest first).
- Add a test for the flagship list. Mention `flagship` in the README's Content section.
- **Done when:** five nav links are visible and the store returns the four flagship projects.

### M2. Flexible project card and flagship row
- Give the card its two sizes.
- Home shows only the four flagship cards in one row, with **View All Projects** under it. Update tests.
- **Done when:** 4 cards are in the first row at 1920 wide with no horizontal scrolling.

### M3. Home page layout
- Compact banner (two bullets), tighter navigation and spacing, JD Matcher skeleton, banner border fix.
- **Done when:** Home page height is 950px or less at 1920x950. If that needs unreadable text, report it and decide together.

### M4. Projects page
- New page component, route replacement, hero, sidebar, search, count, sort, 4-column grid of the smaller cards. Add a test.
- **Done when:** 4 cards fit per row beside the sidebar at 1920 wide with no horizontal scrolling, and the build prerenders the page.

### M5. Final verification
- Tests and build pass with no budget warnings; both pages reviewed from screenshots; README accurate.

### M6. Single project detail page
Progressive disclosure for recruiters: executive summary first, expandable engineering detail below. **Out of scope:** site-wide theme toggle, real per-project Fast Track / Architecture / Decisions content (shared dummy content for now), mobile/tablet breakpoints.
- **Navigation:** clicking a project card on Home or Projects opens `/projects/<file>.html` (existing prerendered route `projects/:file`). `â† Back to Projects` links to `/pages/projects.html`.
- **Theme:** dark slate + teal (`#0f9d8f` / `#14b8a6`), scoped to the detail page. The shared navigation stays legible through a `project-dark` class on `<body>` that sets `--nav-*` CSS variables (defaults keep Home/Projects unchanged).
- **Layout (two columns):** Overview (real title, description, topics as pills, **View GitHub** external link, inert **Launch Demo** `type="button"`), **Fast Track** card (Challenge / Outcome / Business Impact, dummy), **Technical Deep Dive** with accordions *1. Architecture & Design* (open by default, node-flow diagram) and *2. Crucial Engineering Decisions* (open by default, changed after the M6 review; trade-off table), and a sticky right **ON THIS PAGE** TOC with scroll-spy, smooth scrolling and auto-expand of collapsed accordions.
- **Done when:** tests and build pass with no budget warnings and all project detail routes prerender.

## 8. Verifying each milestone

Run from the project folder:

```powershell
npm test -- --watch=false
npm run test:scripts
npm run build
```

### Screenshots and measurements

The chat **cannot open image files** itself. It saves screenshots to `Downloads\screenshots` and the user uploads them (up to three per message). Uploaded images may arrive scaled down, so use the measurements for exact sizes.

1. Start the app in the background with `npm start` (port 4200).
2. Save the script below as `%TEMP%\portfolio-shot.js`.
3. Run `node $env:TEMP\portfolio-shot.js 01` using the milestone number (`01b`, `01c` for revisions). It saves `portfolio-01-home.png` and `portfolio-01-projects.png` to `Downloads\screenshots`, never overwrites, and prints measurements.
4. Stop the app and delete the script.

Chrome runs headless with a temporary profile, so no window opens. The target is a 1920x950 visible area (a 1080p screen at 100% scaling).

```js
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const round = process.argv[2];
if (!round) throw new Error('Usage: node portfolio-shot.js <round> [outDir]');
const outDir = process.argv[3] || path.join(os.homedir(), 'Downloads', 'screenshots');
fs.mkdirSync(outDir, { recursive: true });
const shots = ['home', 'projects'].map((name) => ({
  url: 'http://localhost:4200/' + (name === 'home' ? '' : 'pages/projects.html'),
  file: path.join(outDir, `portfolio-${round}-${name}.png`),
  fullPage: name !== 'home',
}));
const taken = shots.find((s) => fs.existsSync(s.file));
if (taken) throw new Error(`Already exists: ${taken.file}`);

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-shot-'));
const chrome = path.join(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe');
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const measure = `(() => {
  const cards = [...document.querySelectorAll('.project-card-container')].map((c) => c.getBoundingClientRect());
  const top = cards.length ? Math.round(cards[0].top) : null;
  const nav = document.querySelector('.right-nav');
    const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return 'y' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' x' + Math.round(r.left) + '-' + Math.round(r.right); };
  return {
	page: location.pathname,
	viewport: innerWidth + 'x' + innerHeight,
	pageWidth: document.documentElement.scrollWidth,
	pageHeight: document.documentElement.scrollHeight,
	rightNav: nav ? getComputedStyle(nav).visibility : 'missing',
	cards: cards.length,
	cardsInFirstRow: cards.filter((c) => Math.round(c.top) === top).length,
	cardSize: cards.length ? Math.round(cards[0].width) + 'x' + Math.round(cards[0].height) : null,
	firstCardTop: top,
		cardHeights: [...new Set(cards.map((c) => Math.round(c.height)))],
		cardsBottom: cards.length ? Math.round(Math.max(...cards.map((c) => c.bottom))) : null,
		navBox: box('.nav-container'),
		bannerBox: box('.banner-container'),
		jdBox: box('.jd-matcher'),
		viewAllBox: box('.view-all'),
		projectsBox: box('.projects'),
  };
})()`;

async function main() {
  const port = await new Promise((resolve, reject) => {
	setTimeout(() => reject(new Error('Chrome did not start')), 30000).unref();
	proc.stderr.on('data', (d) => {
	  const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(d);
	  if (m) resolve(m[1]);
	});
  });
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
	const m = JSON.parse(e.data);
	pending.get(m.id)?.(m);
  };
  const send = (method, params = {}) =>
	new Promise((resolve, reject) => {
	  pending.set(++id, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)));
	  ws.send(JSON.stringify({ id, method, params }));
	});
  const evaluate = async (expression) =>
	(await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;

  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 950, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setScrollbarsHidden', { hidden: true });
  for (const shot of shots) {
	await send('Page.navigate', { url: shot.url });
	await sleep(3000);
	for (let i = 0; i < 60; i++) {
	  if (await evaluate(`document.readyState === 'complete' && [...document.images].every((x) => x.complete)`)) break;
	  await sleep(500);
	}
	const result = await evaluate(measure);
	console.log(result);
	const clip = { x: 0, y: 0, width: 1920, height: shot.fullPage ? Math.max(950, result.pageHeight) : 950, scale: 1 };
	const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
	fs.writeFileSync(shot.file, Buffer.from(data, 'base64'), { flag: 'wx' });
	console.log('Saved', shot.file);
  }
  await send('Browser.close');
}

main()
  .catch((e) => {
	console.error(e);
	process.exitCode = 1;
  })
  .finally(async () => {
	proc.kill();
	await sleep(1500);
	fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
	process.exit();
  });
```

## 9. Known issues (out of scope unless the user asks)

- `showcase-asp-net-core.md` has the title "Gatita Sourdough". It is a flagship project; the title shows on its detail page, not on the card.
- The Hacker Rank project has no title, so it shows as "07_hacker Rank And Leet Code Challenges" on its detail page.
- Skills, Experience and Education are empty placeholders; they are hidden in the navigation (`show: false`) and must stay hidden until real pages exist.
- `docs/portfolio-review.md` lists other content problems.

## 10. End-of-Milestone steps

1. Run the tests and the build; take screenshots.
2. **Update this file:** set the milestone to `Waiting for review` and add a short entry under Chat Notes (what changed, measurements, decisions, anything the next chat needs). Update the code map if files were added.
3. Report briefly and wait for the user to upload the screenshots.
4. When the user approves: mark it `Done`, mark the following milestone `Next`, and tell the user to start a new chat with the prompt in section 1.

If a chat gets long before the milestone is finished, mark it `In progress`, record what is left under Chat Notes, and tell the user to start a new chat.

## 11. Chat Notes

**Milestone 0:** No source files changed. Baseline `npm run build` passed (32 routes prerendered, initial bundle 318.75 kB); 11 Angular tests and 7 script tests passed. `.vs/` is untracked and not in `.gitignore`.

**Milestone 1 (Done, approved):** Removed `visibility: hidden` from `.right-nav`; right nav now shows Home and Projects only (Skills, Experience, Education set to `show: false`; `navigation.spec.ts` updated to expect Home and Projects). Added `flagship` to the four project files, the `Project` model, `build-content.mjs` (boolean, default false) and `ContentStore.flagshipProjects` (visible only, newest first). Added `content-store.spec.ts` and a flagship assertion in `build-content.test.mjs`; README Content section mentions `flagship`; `.vs/` added to `.gitignore`. Result: 12 Angular tests and 7 script tests pass; build prerenders all routes. Screenshots at 1920x950 show `rightNav: visible`; Home is unchanged from baseline (3015px tall, 3 cards in first row, 1922px wide); Projects is still the placeholder. Decisions from the user: ignore flagship sort order, viewports other than 1920, and the known title problems; the other open points are handled in their own milestones (see below).

**Carry-over for later milestones (from the M1 review):**
- M2/M3: the 440px card budget is tight with uncropped ~400x320 images; decide how long descriptions and many topics are handled on the card (clamp, truncate or scroll) and report if the budget can't be met.
- M4: decide where the shared card sizing lives relative to the style budget (4 kB warning, 8 kB error per component) and what the Projects page test covers.
- The screenshot script's Projects shot shows the placeholder until M4. The script assumes Chrome at `Program Files\Google\Chrome`, which is confirmed present.
- New file added: `src/app/content/content-store.spec.ts` (store test).

**Milestone 2 (Done, approved):** `ProjectCard` now has a `size` input (`large` default, `small`) driven by CSS custom properties; fixed width/heights and the 5rem top padding are gone, the image scales to the card width without cropping (400x320 source), the description is line-clamped (2 lines large, 3 small) and the topics area has a max height so a longer description or more topics from the daily bot can't break the layout. `ProjectsSection` (table layout removed) now shows `ContentStore.flagshipProjects` in one flex row with a **View All Projects** `routerLink` to `/pages/projects.html`. Specs updated (`projects-section.spec.ts` expects the 4 flagship images and the link; `project-card.spec.ts` covers both sizes). Also added `box-sizing: border-box` to `.banner-container` (the M3 border-overflow fix, pulled forward because "no horizontal scrolling" needs it; M3 still owns the rest of the banner work). Result: 13 Angular tests and 7 script tests pass; build prerenders all routes with no budget warnings. Measurements at 1920x950: Home `pageWidth` 1920 (no horizontal scroll), 4 cards in the first row, card 336x447, first card top 661, page height 1198 (M3 must bring this to 950 or less).\n- M3 hint: the card is already about 447px tall; the remaining budget work is navigation (7rem), banner (bio bullets, spacing) and the JD Matcher.\n- Small cards for the Projects page (M4) are `size=\"small\"` (15.5rem wide); only visually unverified until M4.\n- Note: the edit tool refused `create_file` on removed .html/.scss files in the repo; recreating them needed a placeholder file first, then an edit.

**Milestone 3 (Done, approved):** Navigation height `7rem` -> `4.4rem` and its top margin removed (70px). Banner compacted (name 2.2rem, smaller paddings, 32px social icons); it shows only the first two bio bullets via `Banner.bioItems` (`bio_items.yml` still has all five); banner is now 250px tall and the border fix (`box-sizing: border-box`) from M2 stays. New `JdMatcher` component (`src/app/shared/jd-matcher/`): label, textarea, `type=\"button\"` Match button, no `<form>`, enabled but inert; 78px tall, placed between banner and projects in `home-page.html`. Flagship row: `ProjectsSection` margins tightened, **the \"Projects\" underlined title was removed from the section to fit the height budget** (it cost about 65px), the large card is now `20rem` wide with topics limited to two lines (`--card-topics-max-height: 3.7rem`). Tests: new `banner.spec.ts` (2 bullets) and `jd-matcher.spec.ts`; `projects-section.spec.ts` no longer asserts the title. Result: 15 Angular tests and 7 script tests pass; build OK, no budget warnings. Measurements at 1920x950: page 1920x950 (no scroll either way), nav 0-70, banner 70-320, JD Matcher 330-408, cards 429-863 (320x434 first card, tallest card about 477px with its padding), View All 906-941. Home height is exactly 950px, so there is no spare room: any extra content on Home will need another trade-off.
- Review fix (03b): the **View All Projects** button moved from below the cards to right-aligned under the JD Matcher (`.view-all-row`, same 70% width as the JD box, right edge x=1632). Home is still 1920x950; cards now start at about 457 and end by 927.
- Review fixes (03c): screenshots now go to `Downloads\screenshots` (script default updated in section 8). The \"JD Matcher\" label was removed (the textarea has `aria-label=\"Job description\"`), placeholder is now \"Paste a job description to see how I can and can't help you, please make sure you're clear on what's required and what's preferred\", the button reads **Run**. The banner's domains row (Development, Architecture, Cloud...) is no longer rendered (data kept in `domains.yml`; its CSS removed). Project cards now have a fixed height: description (`--card-description-lines` x 1.4em), topics (`--card-topics-height`, extra topics clipped) and tags rows are fixed, so every card is the same height (473px on Home). Measurements at 1920x950: page 1920x950, banner 70-290, JD box 300-378, View All 384-419, cards 427-900.
- Review fixes (03d): the **Read More / View Code** buttons are TEMPORARILY hidden with `display: none` on `.action-buttons` in `project-card.scss` (markup and tests kept; remove that line to restore them). Spacing between the major Home components was increased: gap above the JD box 1.5rem, View All button 0.75rem below it, cards start 3.4rem below the button row. Measurements at 1920x950: page 1920x950, banner 70-290, JD 314-392, View All 404-439, cards 494-923 (430px tall, 27px from the bottom). Screenshots: `Downloads\screenshots\portfolio-03d-home.png`, `portfolio-03d-projects.png`. Restoring the buttons adds about 43px to the cards, so the spacing will need a re-trade-off.
- Review fixes (03e): the card's **last-updated line, topics and tags** are now also TEMPORARILY hidden (`display: none` on `.last-updated`, `.topic`, `.tags` in `project-card.scss`; markup and tests kept; remove those lines, and the one on `.action-buttons`, to restore). Home layout is now flex: new `home-page.scss` makes the page at least `100vh - 4.4rem` tall and `app-jd-matcher` has `margin-block: auto`, so the JD box sits centered in the free space between the banner and the View All button, the View All button sits 24px above the cards, and the cards sit 24px from the bottom. Measurements at 1920x950: page 1920x950, banner 70-290, JD 386-464 (was 314-392), View All 560-594, cards 618-926 (308px tall). Screenshots: `Downloads\\screenshots\\portfolio-03e-home.png`, `portfolio-03e-projects.png`. Restoring the hidden card parts adds about 115px to the cards, so the spacing will need a new trade-off.
- Review fix (03f): the JD Matcher was lowered further: `app-jd-matcher` in `home-page.scss` now has `margin-top: auto; margin-bottom: 3.5rem` (replacing `margin-block: auto`), so it takes the free space above it and keeps a fixed gap above the View All button. Measurements at 1920x950: page 1920x950, banner 70-290, JD 425-504 (was 386-464), View All 560-594, cards 618-926. Screenshots: `Downloads\\screenshots\\portfolio-03f-home.png`, `portfolio-03f-projects.png`.
- Review fix (03g): the hero banner was lowered: `app-banner { margin-top: 2.5rem }` in `home-page.scss` (the JD box keeps its position because its `margin-top: auto` absorbs the change). Measurements at 1920x950: page 1920x950, banner 110-330 (was 70-290), JD 425-504 (unchanged), gap banner-to-JD 95px (was 135px), View All 560-594, cards 618-926.
- **M3 final state (approved by the user):** at 1920x950 Home is exactly 950px tall (banner 110-330, JD box 425-504, View All 560-594, cards 618-926, 4 in one row, no horizontal scroll). `home-page.scss`: `:host` is a flex column with `min-height: calc(100vh - 4.4rem)`; `app-banner { margin-top: 2.5rem }`; `app-jd-matcher { margin-top: auto; margin-bottom: 3.5rem }`. Last verified: 15 Angular tests and 7 script tests pass, build prerenders 32 routes with no budget warnings.

**Milestone 4 (Waiting for review):** New `ProjectsPage` (`src/app/pages/projects/`) replaces the placeholder at `/pages/projects.html` (prerendered; build prerenders 32 routes, no budget warnings). Hero (`Projects` + one-line description), left sidebar (`Filter`, "Find a topic" search, scrollable checkbox list of topics), right column (search bar, `N projects` count, `Sort by` select Newest/Oldest/Name, 4-column grid of `size="small"` cards for the 8 visible projects). All controls are inert (no `<form>`). `ContentStore.projectTopics` (unique, alphabetical topics of visible projects) feeds the checkboxes. `ProjectCard` got a `detailed` input: Home cards stay compact (image only, **description now hidden on Home too, per the user**); Projects cards show description, last-updated, topics, tags and Read More/View Code. The old "TEMPORARILY HIDDEN" CSS is now the default, overridden by `.detailed`. Tests: new `projects-page.spec.ts`, plus `detailed` case in `project-card.spec.ts` and topics case in `content-store.spec.ts`; 20 Angular and 7 script tests pass. Measurements at 1920x950: Home 1920x950 (4 cards in one row, 320x259, cards 667-926); Projects pageWidth 1920 (no horizontal scroll), 8 cards, 4 in the first row, card 248x412, page height 1174.
- Review fixes (04b): **Sort by dropdown removed** from the Projects page. Cards use a new `size="fill"` (width 100% of the grid cell) and the grid gap is 5px, so cards are about 385-388px wide. **Topics (tech stack) and the Read More/View Code buttons are TEMPORARILY hidden on every card** (to restore, add `.topic` and `.action-buttons` back to the `&.detailed` block at the end of `project-card.scss`); description, last-updated and tags show on the Projects page only. Hero padding is `8rem` vertical so the second row of cards starts below the fold. Measurements at 1920x950: Home unchanged (950 tall, 4 cards); Projects pageWidth 1920, 4 cards in the first row (388x437), row 1 about 514-948, row 2 starts about 953, page height 1417. 20 Angular and 7 script tests pass; build prerenders 32 routes, no warnings.

- Review fixes (04b): **Sort by dropdown removed** from the Projects page. Cards use a new `size="fill"` (width 100% of the grid cell) and the grid gap is 5px, so cards are about 385-388px wide. **Topics (tech stack) and the Read More/View Code buttons are TEMPORARILY hidden on every card** (to restore, add `.topic` and `.action-buttons` back to the `&.detailed` block at the end of `project-card.scss`); description, last-updated and tags show on the Projects page only. Hero padding is `8rem` vertical so the second row of cards starts below the fold. Measurements at 1920x950: Home unchanged (950 tall, 4 cards); Projects pageWidth 1920, 4 cards in the first row (388x437), row 1 about 514-948, row 2 starts about 953, page height 1417. 20 Angular and 7 script tests pass; build prerenders 32 routes, no warnings.

- Review fix (04c): proportions. Projects hero padding `8rem` -> `5.5rem` (hero 244px tall), filter sidebar `16rem` -> `22rem` (352px), so the results area and the `fill` cards are smaller (364x418, 5px gaps). The "second row below the fold" aim of 04b no longer holds: at 1920x950 row 1 is about 434-852 and row 2 starts about 857. Projects pageWidth 1920, page height 1299; Home unchanged. 20 Angular and 7 script tests pass; build OK.

- Review fix (04d): the filter sidebar is now flush with the left edge of the screen (layout `padding-left: 0`, square left corners), its text is one notch larger (`1.1rem`, heading `1.45rem`), and its inner scroll (`max-height`/`overflow`) was removed so it grows with its 18 topics (615px tall, no scroll). Cards are now 372x424. At 1920x950: pageWidth 1920, 4 cards per row, page height 1312. Screenshots `portfolio-04d-*.png`. Tests and build pass.

- Review fix (04e): the filter box background is now the hero's `#f0fefc`; checkboxes are custom-styled (`appearance: none`, 1.25rem rounded square, teal `#0f9d8f` when checked with a white check mark, hover and keyboard-focus states). Still inert. Tests and build pass. Screenshots `portfolio-04e-*.png`.

- Review fix (04f): the filter sidebar is now three fixed groups chosen by the user (labels hardcoded in `FILTER_GROUPS` in `projects-page.ts`, not derived from project topics): **Technology** (ASP.NET, Angular, React/NextJs, Azure, Blazor, Razor Pages, Web API, Entity Framework), **Languages** (C#, T-SQL, Typescript, Go, UML), **Domains** (Event Driven Architecture, Cloud, Artificial Intelligence, Code analyzers, Visual Studio Extensions), under the `Filter` heading and the "Find a topic" search. `ContentStore.projectTopics` and its test were removed (no longer used). Checkboxes are still inert. 19 Angular tests pass, build OK. Screenshots `portfolio-04f-*.png`.

- Review fix (04g): Projects page restyled after the user's Microsoft Learn reference screenshot (light-theme version). Hero: black border removed, replaced by a soft teal gradient (`#d9f6f1` to white) with a 1px `#cfe7e3` bottom line, full-bleed directly under the nav (top margin removed), bold 2.6rem heading, 1.15rem description (max 48rem), text left-aligned with the filter content (1.5rem). Filter: no outline, keeps the `#f0fefc` background, bigger `Filter` heading (1.75rem) with a divider line under it, group headings 1.25rem, more padding. Results: larger search input (1.1rem, 4px radius), bold 1.15rem count with more breathing room, column gap 3rem; the 5px card gaps and the removed Sort by were kept. Not copied from the reference: dark theme, hero illustration, Search button, Sort by. At 1920x950: pageWidth 1920, 4 cards per row (368x421), first card top 461, page height 1332; Home unchanged. 19 Angular tests pass, build OK.

- Review fix (04h): hero art added on the right of the Projects hero: a self-made SVG (`public/assets/images/projects-hero.svg`, stack of three isometric tiles in teal and violet, floating squares, circuit lines), shown as `<img class="hero-art" alt="">` absolutely positioned (right 4rem, full hero height, `pointer-events: none`, hidden below 1100px wide). Hero height and layout are unchanged (page 1920x1332, first card top 461). 19 Angular tests pass, build OK.

- Review fix (04i): the user is viewing changes live and asked to **stop producing screenshots for now**. The Projects hero now shows hero art option 2, a tech-tile collage (`public/assets/images/projects-hero-tech.svg`: .NET, C#, Ng, Az, Bz, TS, Go, SQL, API, AI as text badges, not logos). Option 1 (`projects-hero.svg`, isometric tiles) is kept; switch by changing the `src` of `.hero-art` in `projects-page.html`. 19 Angular tests pass.

- Review fix (04j): the user disliked the tech-tile collage (file `projects-hero-tech.svg` deleted). The Projects hero now shows option 3, a mosaic of the four flagship project images (`.hero-mosaic` in `projects-page.html/.scss`: four 10.5rem images, white border, shadow, tilted -8/4/-4/7 degrees, overlapping, right 3rem, `aria-hidden`, hidden below 1100px). `projects-hero.svg` (option 1) is still in `public/assets/images/` and unused. Remaining unbuilt ideas offered: architecture diagram, code window, abstract waves, dashboard cards, own photo.

- Review fix (04k): hero art option 6, an architecture diagram SVG (`public/assets/images/projects-hero-diagram.svg`: Client, Web API, Event Bus, Service, SQL inside a dashed Cloud boundary), shown as `<img class="hero-art" alt="">`. The mosaic (option 3) the user liked was removed from the page; its code is saved in the session folder `files/hero-mosaic-option3.md` so it can be restored. `projects-hero.svg` (option 1) is unused but kept.

- Review fix (04l): at the user's request the hero shows option 1 again (`projects-hero.svg`, isometric tiles); the diagram (`projects-hero-diagram.svg`) is kept and unused. Switch by changing the `src` of `.hero-art` in `projects-page.html`.

- Review fix (04m): all 8 hero art options were applied one at a time and screenshotted to `Downloads\screenshots\portfolio-hero-<n>-<name>.png` (1 isometric tiles `projects-hero.svg`, 2 tech collage `projects-hero-collage.svg`, 3 screenshot mosaic (page HTML/SCSS, not a file), 4 photo placeholder `projects-hero-photo.svg` (needs a real photo), 5 code `projects-hero-code.svg`, 6 diagram `projects-hero-diagram.svg`, 7 waves `projects-hero-waves.svg`, 8 dashboard `projects-hero-dashboard.svg`). Afterwards the page was restored to option 1 and the temporary mosaic markup/SCSS removed. The session-folder mosaic note mentioned in 04k no longer exists; to restore the mosaic: absolutely positioned `.hero-mosaic` (right 3rem, 26rem wide) with an `@for` over `store.flagshipProjects` rendering 4 rotated, white-bordered `<img [src]="project.image">`.



- Review fix (04n): the user chose the isometric-tiles idea and asked for two more variants that are bigger. Added `projects-hero-iso-stack.svg` (B: exploded stack of four extruded slabs with a dashed guide line, currently applied) and `projects-hero-iso-steps.svg` (C: five extruded blocks climbing like steps). Both fill the full hero height (the original `projects-hero.svg` draws smaller tiles). Switch by changing the `src` of `.hero-art` in `projects-page.html`.

**Carry-over for Milestone 4 (historical, done):**
- The Projects page still shows the placeholder component at `/pages/projects.html`; replace it (keep it prerendered; `scripts/flatten-html-routes.mjs` already expects the file). Home's View All button links there.
- Reuse `ProjectCard` with `size="small"` (15.5rem wide, `.size-small` in `project-card.scss`). The Home flagship row uses `size="large"` (20rem wide, fixed heights for description/topics/tags rows).
- **Temporarily hidden on every card (user's request, Home layout):** `.last-updated`, `.topic`, `.tags` and `.action-buttons` have `display: none` in `project-card.scss`, each marked with a comment; markup and tests are kept. The Projects page cards will therefore show only image, title and description unless the user decides otherwise. Ask the user whether the Projects page should show them (for example via a card input rather than removing the CSS globally, since Home must stay at 950px). Do not restore them on Home without re-balancing the spacing (about 115px).
- Data for the page: `ContentStore` in `src/app/content/content-store.ts` (visible projects, `flagshipProjects`); topics come from the visible projects' `topics`. Filtering, search and sort are out of scope (inert controls, `type="button"`, no `<form>`).
- Style budget: 4 kB warning / 8 kB error per component; keep shared card sizing in `project-card.scss`, not duplicated in the page.
- The nav shows only Home and Projects (Skills, Experience, Education stay `show: false`). Nothing was changed in the Projects page by M1-M3.
- Screenshot script (section 8, now with box measurements): start `npm start`, save the script to a NEW filename under `%TEMP%` (the edit tool fails if you recreate a file that was deleted outside it), run `node $env:TEMP\<file>.js 04`, then stop the server by its listening PID on port 4200 and delete the script. The Projects screenshot is full-page, so also check `pageWidth` is 1920 and the first row has 4 cards.
- Tool quirk: `grep` and `get_file` can return stale text after edits; confirm on-disk content with PowerShell `Get-Content` or `Select-String`. Screenshots: `Downloads\\screenshots\\portfolio-03g-home.png`, `portfolio-03g-projects.png`.
- For M4: the removed section title means the Projects page hero (`Projects` heading) is the only "Projects" heading; the small card (`size="small"`, 15.5rem) is still unverified visually until the page exists.

**Milestone 5 (Done, approved):** Final verification only; no feature changes. 19 Angular tests and 7 script tests pass; `npm run build` prerenders 32 routes with no WARNING/ERROR/budget output. README updated: nav shows Home and Projects (others `show: false`), the Projects page lists all visible projects with a filter and search that are layout only, and `/pages/projects.html` was added to the cut-over verification URLs. Screenshots at 1920x950 (`portfolio-05-home.png`, `portfolio-05-projects.png`): Home is 1920x950 (no scroll), 4 cards in one row (320x259), View All under them; Projects is 1920 wide with no horizontal scroll, 8 cards in 4 per row (368x421), page height 1332. On approval, mark M5 `Done`; all milestones are then complete.


**Milestone 6 (Done, approved):** Single project detail page. `ProjectCard`'s image link is now a stretched `routerLink` to `project().url` (whole card clickable, keyboard focus ring, `aria-label`); Read More / View Code stay hidden (`.action-buttons` got `position: relative` for when they return). The existing `ProjectDetailPage` placeholder was replaced (route `projects/:file` and prerender config already existed; no routing files changed). New components in `pages/project-detail/`: `ProjectHeader`, `FastTrackCard`, `AccordionSection` (grid-rows height animation, `aria-expanded`, `inert` when collapsed), `DeepDive`, `ProjectToc`. The page sets `project-dark` on `<body>` (`styles.scss`) which sets `--nav-*` variables read by `navigation.scss` (defaults unchanged). TOC: scroll-spy via `window:scroll` (section top <= 140px), click expands a collapsed accordion then smooth-scrolls; page has `60vh` bottom padding so the last sections can reach the top. Tests: new `project-detail-page.spec.ts` and `deep-dive.spec.ts`, card link test, Projects page card-link test; `provideRouter([])` added to card/Projects specs. Result: 34 Angular and 7 script tests pass; build prerenders 32 routes, no budget warnings; prerendered `projects/showcase-blazor.html` contains the page and the `project-dark` body class. **Not visually verified** (no screenshots, per the user).

**Milestone 7 (Done, approved):** Projects page recolored to Cool Neutral Slate (spec: `Downloads\projects_page_cool_neutral_slate_color_update.md`), only `src/app/pages/projects/projects-page.scss` changed. Hero: gradient `#f8fafc` -> `#f1f5f9`, bottom border `#e2e8f0`, heading `#0f172a`, subtitle `#475569`. Filter sidebar: background `#f8fafc`, 1px `#e2e8f0` border on top, right and bottom (none on the left, which is flush with the screen edge), heading divider `#e2e8f0`; checkboxes unchanged. Hero art SVG unchanged. The Home banner still uses `#f0fefc` (out of scope). 34 Angular and 7 script tests pass; build prerenders 32 routes with no budget warnings.

- M6 review fix: *Crucial Engineering Decisions* now opens by default (both accordions open on load; `decisionsOpen` defaults to `true` in `project-detail-page.ts` and `deep-dive.ts`). Tests updated; 34 Angular tests pass, build OK.

**Milestone 8 (Waiting for review):** JD Matcher mocked vertical slice, Phases 1 and 2 of `Downloads\jd_matcher_implementation_plan.md`. Before starting I asked 10 questions; the user did not answer them individually, so the defaults below were adopted (each is easy to change).

*Defaults adopted:*
- **Hosting:** the site is static/prerendered, so `/results` is a normal prerendered route (not client-only). It renders a skeleton first and reads `sessionStorage` only after the first browser render (`afterNextRender`), which avoids hydration mismatches. If nothing is stored it redirects to `/` with `replaceUrl`.
- **Route path:** `/results` (as in the plan), not a Jekyll-style `.html` path. `scripts/flatten-html-routes.mjs` now expects `results/index.html`.
- **Mock flag:** new `src/environments/environment.ts` (`useMockJdMatcher: false`) and `environment.development.ts` (`true`), swapped through `fileReplacements` in the development configuration of `angular.json`. Consequence: the production site calls a real `/api/jd-match`, which 404s on the static host until a backend exists (the UI shows the generic server-error state). The mock code still ships in the production bundle (not tree-shaken) but is never registered.
- **Existing UI:** the existing `shared/jd-matcher` component was wired up rather than replaced; the Run button stays `type="button"` with no `<form>`. Only a feedback line (`role="alert"` when invalid) and `flex-wrap` were added. Too-short feedback appears only after a submit attempt; too-long (over 12,000) shows immediately.
- **Candidate data:** no new data file. `candidate` is derived from existing content: `yearsOfExperience` from the "15+ years" bio item, `coreStack` from project `tech` ranked by use, `domains` from `domains.yml`, `highlights` from all `bio_items.yml` entries (plain text).
- **Project fields:** only projects with `show: true` are grounded (8). `slug` is the project file name (page is `/projects/<slug>.html`). `challenge`, `outcome` and `businessImpact` come from optional front-matter keys `challenge`, `outcome`, `business_impact`; no project has them yet, so they are all `null` (the Fast Track text on the detail page is still shared dummy content).
- **Output location:** `grounding-payload.json` and a typed `grounding-payload.ts` (used by the Angular app for the allowlist) are written to `src/app/content/generated/`, which is gitignored. Nothing is copied to `public/` or `contracts/`.
- **Phase 3:** skipped (optional in the plan). **Git:** nothing committed.

*What was built:*
- `contracts/jd-matcher.schema.json` (root is the response, strict-structured-output friendly; request in `$defs.JdMatchRequest`; `summary` is nullable so rejections need no placeholder text), `src/app/models/jd-matcher.models.ts`, `src/app/content/grounding.models.ts`.
- `scripts/build-content.mjs`: new exports `toPlainText` and `buildGroundingPayload`; `npm run content` also writes the grounding files.
- `shared/jd-matcher/jd-matcher.service.ts`: Signals (`status`, `result`, `error`), validation 50-12,000 characters (trimmed), `POST /api/jd-match`, response shape guard (malformed -> error), `repoSlug` sanitization against the allowlist (also applied when hydrating from storage), `sessionStorage` key `jd_matcher_last_result` (cleared when a new request starts), `retry()` and `clear()`. 429 -> rate-limit, status 0 -> network, anything else -> server.
- `shared/jd-matcher/jd-mock.interceptor.ts`: 1200 ms delay; `[MOCK_NON_JD]` -> `isJobDescription: false`, `[MOCK_RATE_LIMIT]` -> 429, `[MOCK_SERVER_ERROR]` -> 503, otherwise a full fixture using the first allowlist slugs plus one deliberately invalid slug. `app.config.ts` adds `provideHttpClient(withFetch(), withInterceptors(...))`, registering the mock only when the flag is on.
- `pages/results/` (`ResultsPage`): skeleton cards (loading and pre-hydration), Executive summary, Direct match, Transferable, Gaps / Where I can't help, project links only for valid slugs, rejection banner with **Try another JD**, error banner with **Retry**, empty-state fallback.
- Tests: new `jd-matcher.service.spec.ts`, `jd-mock.interceptor.spec.ts`, `results-page.spec.ts`; `jd-matcher.spec.ts` rewritten (needs `provideRouter` with a `results` route and the HTTP testing providers); two new tests in `build-content.test.mjs`.
- Result: 56 Angular and 9 script tests pass; `npm run build` succeeds, prerenders 33 routes, `results/index.html` present, no budget warnings. **Not visually verified** in a browser.

*Caveats:* `coreStack` is noisy because project `tech` lists contain filler like "another" and topic-like terms. Home height was not re-measured after adding the feedback line to the JD Matcher (it sits in `margin-top: auto` space, but confirm Home is still 950px at 1920x950). Running Prettier over all of `src/app` by mistake reformatted unrelated files; they were reverted with `git checkout`, so only M8 files differ.
