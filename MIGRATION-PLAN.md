# MIGRATION-PLAN — Jekyll `portfolio` → Angular `angular-portolfio`

> **Audience:** an AI coding agent executing this plan one phase at a time.
> **Source (READ-ONLY):** `C:\Users\Tareq\Documents\dev\portfolio` — never modify, move, or delete anything there.
> **Target:** `C:\Users\Tareq\Documents\dev\angular-portolfio` (note the spelling `portolfio` — it is intentional; do **not** use the empty sibling folder `angular-portfolio`).
> **Live reference:** https://tareq-rabadi.com (current Jekyll build; use it for visual/behavioural parity checks).
> **Goal:** a static Angular site that provides the same functionality, content, URLs, look, and automated deployment as the Jekyll site.

**Ground rules for the executing agent**

1. Execute **one phase at a time**. Stop at the end of each phase, report results against that phase's acceptance criteria, and wait for the user's go-ahead.
2. Do not add features, redesign, or "fix" visuals unless this plan says so. Parity first.
3. Every path in this plan is relative to the target repo root unless it starts with `portfolio/` (the source repo).
4. Use the exact file names, class names, selectors, and route paths given here.
5. Windows dev machine (PowerShell 5.1 compatible commands); CI runs on `ubuntu-latest`. Scripts must be cross-platform (Node `.mjs`, `path.join`, no shell-specific globbing).

---

## 1. Architecture & Tech Stack Decisions

### 1.1 What the Jekyll site actually is (analysis findings)

| Area | Finding | Consequence for Angular |
|---|---|---|
| `_config.yml` | No `title`, `url`, `baseurl`, plugins, or permalink settings. Defines two collections (`authors`, `projects`, both `output: true`) and front-matter defaults (authors→`author` layout, posts→`post` layout, everything else→`default`). | Default Jekyll permalinks apply: posts `/:year/:month/:day/:title.html`, collections `/:collection/:path.html`, pages `/<path>.html`. Site is served at domain root (`CNAME` = `tareq-rabadi.com`), so `baseHref` is `/`. |
| Layouts | `default.html` (html shell + `<title>Tareq Rabadi - {{page.title}}</title>` + `navigation.html` include + content). `post.html`, `author.html`. | One root layout component (`App` shell) with `Navigation` + `<router-outlet>`. Post/author become page components. |
| Includes | `navigation.html`, `banner.html`, `projects.html`, `components/project-card.html`, `components/underline-title.html`. | One standalone component each. |
| `_data` | 5 YAML files: `bio_items`, `domains`, `left_navigation`, `right_navigation`, `tags` (a key→tooltip map). | Converted to typed TS at build time. |
| Collections | `_projects/*.md` (22 files, **front matter only, empty bodies**), `_authors/*.md` (2 demo authors), `_posts/*.md` (3 demo posts from the Jekyll tutorial). | Converted to typed TS at build time; Markdown bodies pre-rendered to HTML. |
| Pages | `index.html` (Home: banner + projects), `pages/about.md`, `pages/blog.html`, `pages/staff.html`, and empty placeholders `skills/projects/experience/certifications/education.html`. | One routed page component each, same URLs. |
| Styles | Sass partials in `_sass/` compiled via `assets/css/styles.scss` into one global `/assets/css/styles.css`. No CSS framework, no web fonts loaded, no icon font. Uses `@import` (deprecated in Dart Sass). | Component-scoped SCSS (one partial → one component) + tiny global `styles.scss`. Use `@use`, not `@import`. |
| JavaScript | **None** on the site. Tooltips are pure CSS (`::after` + `attr(data-tooltip)`). `package.json` only has Prettier + Liquid plugin. | No runtime libraries needed beyond Angular. |
| Automation | `.github/workflows/deploy.yml` runs on push to `main`, **daily cron**, and manual dispatch: runs `update_repos.py` (GitHub API → rewrites `date`, `description`, `topics` in `_projects/<repo-name>.md` front matter), commits changes, builds Jekyll, deploys to GitHub Pages. | The Markdown front-matter files **must remain the source of truth** in the new repo so the bot keeps working. Content is converted to TS at build time (not hand-copied into constants). |
| Rendering bugs on the live site | Every file whose first line is an HTML copyright comment *before* its `---` front matter is **not** processed by Jekyll: `pages/skills|projects|experience|certifications|education|blog|staff.html` are served as raw text (Liquid tags visible, no nav, no styles). `_layouts/post.html` and `_layouts/author.html` have the same issue, so post/author pages render without the default layout and show a literal `--- layout: default ---` line. Only `/` and `/pages/about.html` render correctly. | **Decision:** render these pages *as the author intended* (inside the default layout, Liquid logic implemented), not as the broken raw text. This is the only intentional behavioural deviation. |
| Visible UX today | Right navigation is `visibility: hidden` in CSS, so the only reachable UI is: left nav download links (Resume .docx, Skills .pdf), banner, and the project grid on `/`. Other pages are only reachable by typed URL. | Keep the right nav hidden (parity). All routes still exist. |

### 1.2 Stack

| Concern | Decision | Rationale |
|---|---|---|
| Framework | **Angular 22.x** (`@angular/cli@22`, current `latest` = 22.3.0), Node **24 LTS**, npm. | Current stable; matches the dev machine (Node v24.18.0). |
| Component model | **Standalone components only** (no NgModules), `ChangeDetectionStrategy.OnPush`, signal inputs (`input.required<T>()`), built-in control flow (`@for`, `@if`). Zoneless change detection (CLI default in v21+) — do not add `zone.js`. | Modern, minimal. |
| File naming | Angular v20+ style guide (no `.component` suffix): `navigation.ts` / `navigation.html` / `navigation.scss`, class `Navigation`, selector `app-navigation`. Pages use a `Page` suffix in class names (`HomePage`) to avoid collisions. | Matches what CLI 22 generates. |
| Routing | `provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' }))`. Route paths replicate Jekyll URLs **including the `.html` suffix** (e.g. `pages/about.html`). | URL parity (bookmarks, external links, search engines). |
| Rendering / hosting | **Static Site Generation**: `@angular/ssr` with `"outputMode": "static"` and `RenderMode.Prerender` for every route, plus `provideClientHydration(withEventReplay())`. A post-build script flattens `X.html/index.html` → `X.html` (see §4.3). | GitHub Pages is static-only. Prerendering gives real HTML per URL (SEO + no-JS parity with Jekyll). |
| Styling | **SCSS, component-scoped** (default emulated encapsulation). Each `_sass` partial moves verbatim into the matching component's `.scss`. Shared variables in `src/styles/_variables.scss`, consumed with `@use 'variables' as *;` via `stylePreprocessorOptions.includePaths: ["src/styles"]`. Global `src/styles.scss` holds only the `html`/`body` rules from `assets/css/styles.scss`. | 1:1 traceability, no global leakage, no framework (none exists today). |
| Content handling | **Build-time conversion** (Node script) of `content/**/*.md` + `content/data/*.yml` into a single generated, typed TS module `src/app/content/generated/site-content.ts`, imported statically. Markdown bodies are pre-rendered to HTML strings with **`marked`** + **`marked-smartypants`**. YAML parsed with **`js-yaml`**. | Rejected **ngx-markdown** (runtime parsing + HTTP fetches, extra bundle, worse prerender story; bodies are tiny). Rejected **hand-written TS constants** (would break the daily `update_repos.py` bot, which edits Markdown front matter). Build-time TS gives type safety, zero runtime cost, works offline and during prerender. |
| Date handling | Dates are parsed and **pre-formatted in the build script** (`dateIso` for sorting, `dateDisplay` for rendering). No `DatePipe` for content dates. | Front-matter dates are `dd/mm/yyyy` (Ruby parses them day-first; JS `new Date()` would parse month-first). Pre-formatting also removes timezone drift between prerender (UTC) and the browser. |
| Testing | Unit tests with the CLI default runner (**Vitest** via `ng test`) for components; Node's built-in test runner (`node --test`) for `scripts/*.mjs`. | Small, fast, no extra frameworks. |
| Lint/format | Prettier (already used in the source repo). `ng lint` is optional (add `@angular-eslint` only if the user asks). | Don't add tooling the source didn't have. |
| Deployment | GitHub Actions → GitHub Pages (artifact-based `actions/deploy-pages@v4`), same triggers as today (push to `main`, daily cron, manual). | Behavioural parity with the existing workflow. |
| Licence | Copy `portfolio/COPYING` (GPL-3.0). Keep the `Copyright 2025 JamilWare Technologies / SPDX-License-Identifier: gpl-3.0` header as a comment at the top of every `.ts`, `.scss`, and `.html` source file. | Preserve licensing. (Angular strips HTML comments from rendered output — that is acceptable.) |

### 1.3 Target repository layout (final state)

```
angular-portolfio/
├─ MIGRATION-PLAN.md                     (this file)
├─ README.md
├─ COPYING                               (copied from portfolio/COPYING)
├─ .gitignore
├─ .prettierrc                           (optional, { "singleQuote": true })
├─ angular.json
├─ package.json
├─ tsconfig.json / tsconfig.app.json / tsconfig.spec.json
├─ .github/workflows/deploy.yml
├─ content/                              ← SOURCE OF TRUTH (copied from Jekyll, edited by the bot)
│  ├─ data/{bio_items,domains,left_navigation,right_navigation,tags}.yml
│  ├─ projects/*.md                      (22 files, identical names)
│  ├─ authors/{jill,ted}.md
│  ├─ posts/2018-08-2{0,1,2}-*.md
│  └─ pages/about.md
├─ scripts/
│  ├─ build-content.mjs                  (content/ → src/app/content/generated/site-content.ts)
│  ├─ build-content.test.mjs
│  ├─ flatten-html-routes.mjs            (post-build URL fix-up + 404.html)
│  └─ update_repos.py                    (ported bot script; PROJECTS_DIR = content/projects)
├─ public/                               (copied verbatim to the build root)
│  ├─ CNAME                              (tareq-rabadi.com)
│  └─ assets/
│     ├─ downloads/{SkillSet.pdf, "Tareq Rabadi Resume.docx"}
│     └─ images/{github.svg, linkedin.svg, forward-arrow-3.svg}
│        └─ projects/*.png (+ gatitta.PNG)
└─ src/
   ├─ index.html
   ├─ main.ts / main.server.ts / server.ts (CLI-generated)
   ├─ styles.scss                        (global html/body only)
   ├─ styles/_variables.scss
   └─ app/
      ├─ app.ts / app.html / app.scss    (shell = Jekyll default layout)
      ├─ app.config.ts / app.config.server.ts
      ├─ app.routes.ts / app.routes.server.ts
      ├─ core/
      │  └─ page-title-strategy.ts       (Tareq Rabadi - {title})
      ├─ content/
      │  ├─ content.models.ts            (interfaces)
      │  ├─ content-store.ts             (injectable facade over SITE_CONTENT)
      │  └─ generated/site-content.ts    (GENERATED, git-ignored)
      ├─ layout/
      │  ├─ navigation/navigation.{ts,html,scss}
      │  └─ banner/banner.{ts,html,scss}
      ├─ shared/
      │  ├─ underlined-title/underlined-title.{ts,html,scss}
      │  ├─ project-card/project-card.{ts,html,scss}
      │  └─ projects-section/projects-section.{ts,html,scss}
      └─ pages/
         ├─ home/home-page.{ts,html}
         ├─ about/about-page.{ts,html}
         ├─ blog/blog-page.{ts,html}
         ├─ staff/staff-page.{ts,html}
         ├─ placeholder/placeholder-page.{ts,html}   (skills, projects, experience, certifications, education)
         ├─ project-detail/project-detail-page.{ts,html}
         ├─ post/post-page.{ts,html}
         ├─ author/author-page.{ts,html}
         └─ not-found/not-found-page.{ts,html}
```

### 1.4 Content model (contract between `build-content.mjs` and the app)

`src/app/content/content.models.ts` — the generator must emit data that satisfies exactly these types:

```ts
export interface NavLink { name: string; link: string; }
export interface RightNavLink extends NavLink { show: boolean; }
export interface NamedItem { name: string; }

export interface Project {
  file: string;            // basename without extension, e.g. "showcase-blazor", "0000_portfolio"
  url: string;             // "/projects/<file>.html"
  title: string;           // front matter `title` ?? titleizeSlug(file)  (see §4, "titles")
  name: string;            // front matter `name` ?? ''
  description: string;
  github: string;
  topics: string[];        // front matter `topics` ?? []   (NOT `tech` — the card only renders `topics`)
  tech: string[];          // front matter `tech` ?? []     (kept for completeness, not rendered)
  tags: string[];
  image: string;
  show: boolean;
  dateIso: string;         // "YYYY-MM-DD"
  dateDisplay: string;     // Liquid `date: "%B %d, %Y"` → "July 03, 2026"
  contentHtml: string;     // rendered body (currently always "")
}

export interface Author {
  file: string;            // "jill"
  url: string;             // "/authors/jill.html"
  shortName: string;       // front matter short_name
  name: string;
  position: string;
  contentHtml: string;
}

export interface Post {
  slug: string;            // "bananas"
  url: string;             // "/2018/08/20/bananas.html"
  year: string; month: string; day: string; fileName: string; // "2018","08","20","bananas.html"
  title: string;           // front matter `title` ?? titleizeSlug(slug) → "Bananas"
  author: string;          // short name, e.g. "ted"
  layout: 'post';
  dateIso: string;         // from file name
  dateDisplay: string;     // Liquid `date_to_string` → "20 Aug 2018"
  excerptHtml: string;     // first rendered block (first <p>…</p>)
  contentHtml: string;
}

export interface MarkdownPage { title: string; contentHtml: string; }

export interface SiteContent {
  bioItems: NamedItem[];
  domains: NamedItem[];
  leftNavigation: NavLink[];
  rightNavigation: RightNavLink[];
  tags: Record<string, string>;
  projects: Project[];     // ALL projects, pre-sorted (see §4 "project ordering")
  authors: Author[];       // sorted by file name ascending
  posts: Post[];           // sorted newest first (Jekyll site.posts order)
  pages: { about: MarkdownPage };
}
```

---

## 2. Jekyll-to-Angular Mapping Table

### 2.1 Configuration, tooling, and repo files

| Jekyll source (`portfolio/…`) | Target (`angular-portolfio/…`) | Notes |
|---|---|---|
| `_config.yml` → `collections`, `defaults` | `src/app/app.routes.ts`, `src/app/app.routes.server.ts`, `scripts/build-content.mjs` | Collections become generated arrays; layout defaults become route→component mapping. |
| `_config.yml` (implicit permalinks) | `src/app/app.routes.ts` route paths | See §2.3. |
| `CNAME` | `public/CNAME` | Copied verbatim to build root. |
| `index.html` | `src/app/pages/home/home-page.*` | Route `''`. |
| `Gemfile`, `Gemfile.lock` | — (not migrated) | Ruby toolchain removed. |
| `package.json`, `package-lock.json` (Prettier + Liquid plugin) | `package.json` (Angular) | Keep `prettier` as devDependency; drop `@shopify/prettier-plugin-liquid`. |
| `.gitignore` | `.gitignore` | Replace Jekyll entries with Angular ones (`/dist`, `/node_modules`, `/.angular`, `src/app/content/generated/`). |
| `README.md` | `README.md` | Rewrite: describe Angular build commands (`npm start`, `npm run build`, `npm test`). |
| `COPYING` | `COPYING` | Verbatim. |
| `update_repos.py` | `scripts/update_repos.py` | Only change: `projects_dir = os.path.join("content", "projects")`. Logic unchanged. |
| `.github/workflows/deploy.yml` | `.github/workflows/deploy.yml` | Rewritten for Node/Angular (Phase 6). |
| `portfolio_main.venv/`, `protfolio_main.venv/` | — (not migrated) | Local Python virtualenvs; never copy. |

### 2.2 Layouts, includes, and styles

| Jekyll source | Target | Selector / class | Notes |
|---|---|---|---|
| `_layouts/default.html` | `src/index.html` (`<head>`), `src/app/app.{ts,html,scss}` (body) | `app-root` / `App` | `<app-navigation />` + `<router-outlet />`. `<title>` handled by `PageTitleStrategy`. |
| `_layouts/post.html` | `src/app/pages/post/post-page.*` | `PostPage` | h1 title, date + author link, content. |
| `_layouts/author.html` | `src/app/pages/author/author-page.*` | `AuthorPage` | h1 name, h2 position, content, Resume link, author's posts. |
| `_includes/navigation.html` | `src/app/layout/navigation/navigation.*` | `app-navigation` / `Navigation` | Left: download links + inline SVG icon. Right: `show: true` items, `selected-link` vs `default-link`. |
| `_includes/banner.html` | `src/app/layout/banner/banner.*` | `app-banner` / `Banner` | Static text + `bioItems` + `domains`. |
| `_includes/projects.html` | `src/app/shared/projects-section/projects-section.*` | `app-projects-section` / `ProjectsSection` | Title + visible projects grid. |
| `_includes/components/project-card.html` | `src/app/shared/project-card/project-card.*` | `app-project-card` / `ProjectCard` | `project = input.required<Project>()`. |
| `_includes/components/underline-title.html` | `src/app/shared/underlined-title/underlined-title.*` | `app-underlined-title` / `UnderlinedTitle` | `header = input.required<string>()`. |
| `assets/css/styles.scss` (html/body rules) | `src/styles.scss` | — | Only the `html { … }` and `body { … }` blocks. |
| `assets/css/styles.scss` (`@import` list) | — | — | Replaced by component `styleUrl`s. |
| `_sass/_variables.scss` | `src/styles/_variables.scss` | — | `$link-font-size: 1.2rem;` |
| `_sass/_navigation.scss` | `src/app/layout/navigation/navigation.scss` | — | Add `@use 'variables' as *;` at top. |
| `_sass/_banner.scss` | `src/app/layout/banner/banner.scss` | — | Verbatim. |
| `_sass/_projects.scss` | `src/app/shared/projects-section/projects-section.scss` | — | Verbatim (includes local `$default-padding`). |
| `_sass/components/_project-card.scss` | `src/app/shared/project-card/project-card.scss` | — | Verbatim. |
| `_sass/components/_underlinedTitle.scss` | `src/app/shared/underlined-title/underlined-title.scss` | — | Verbatim. |

### 2.3 Pages and collection documents (routes)

| Jekyll source | URL (must match exactly) | Angular route `path` | Component | Page title (`Tareq Rabadi - …`) |
|---|---|---|---|---|
| `index.html` | `/` | `''` | `HomePage` | `Home` |
| `pages/about.md` | `/pages/about.html` | `pages/about.html` | `AboutPage` | `About` |
| `pages/blog.html` | `/pages/blog.html` | `pages/blog.html` | `BlogPage` | `Blogs` |
| `pages/staff.html` | `/pages/staff.html` | `pages/staff.html` | `StaffPage` | `Staff` |
| `pages/skills.html` | `/pages/skills.html` | `pages/skills.html` | `PlaceholderPage` | `Skills` |
| `pages/projects.html` | `/pages/projects.html` | `pages/projects.html` | `PlaceholderPage` | `Projects` |
| `pages/experience.html` | `/pages/experience.html` | `pages/experience.html` | `PlaceholderPage` | `Experience` |
| `pages/certifications.html` | `/pages/certifications.html` | `pages/certifications.html` | `PlaceholderPage` | `Certifications` |
| `pages/education.html` | `/pages/education.html` | `pages/education.html` | `PlaceholderPage` | `Education` |
| `_projects/<file>.md` (×22) | `/projects/<file>.html` | `projects/:file` | `ProjectDetailPage` | `project.title` |
| `_authors/<file>.md` (×2) | `/authors/<file>.html` | `authors/:file` | `AuthorPage` | `author.name` |
| `_posts/YYYY-MM-DD-<slug>.md` (×3) | `/YYYY/MM/DD/<slug>.html` | `:year/:month/:day/:file` | `PostPage` | `post.title` |
| *(GitHub Pages default 404)* | `/404.html` (served for any unknown URL) | `404` (prerendered) and `**` | `NotFoundPage` | `Page not found` |

`:file` params include the `.html` suffix (e.g. `showcase-blazor.html`); components look up content by `file + '.html'` (projects/authors) or `fileName` (posts). An unknown param renders `NotFoundPage` content inline.

### 2.4 Data files and collections (content pipeline)

| Jekyll source | Copied to (verbatim) | Generated field in `SITE_CONTENT` | Consumer |
|---|---|---|---|
| `_data/bio_items.yml` | `content/data/bio_items.yml` | `bioItems` | `Banner` |
| `_data/domains.yml` | `content/data/domains.yml` | `domains` | `Banner` |
| `_data/left_navigation.yml` | `content/data/left_navigation.yml` | `leftNavigation` | `Navigation` |
| `_data/right_navigation.yml` | `content/data/right_navigation.yml` | `rightNavigation` | `Navigation` |
| `_data/tags.yml` | `content/data/tags.yml` | `tags` | `ProjectCard` (tooltip text) |
| `_projects/*.md` (22 files, list below) | `content/projects/*.md` (same names) | `projects` | `ProjectsSection`, `ProjectDetailPage`, prerender params |
| `_authors/jill.md`, `_authors/ted.md` | `content/authors/` | `authors` | `StaffPage`, `AuthorPage`, `PostPage` |
| `_posts/2018-08-20-bananas.md`, `2018-08-21-apples.md`, `2018-08-22-carrots.md` | `content/posts/` | `posts` | `BlogPage`, `PostPage`, `AuthorPage` |
| `pages/about.md` | `content/pages/about.md` | `pages.about` | `AboutPage` |

The 22 project files (copy all, including `show: false` ones — they still get detail pages):
`0000_portfolio.md`, `00_angular-showcase.md`, `01_Azure-showcase.md`, `02_congo.md`, `03_dsa-in-csharp.md`, `04_advanced-csharp.md`, `05_advanced_t_sql.md`, `06__scenario-based-data-migration.md`, `07_hacker-rank-and-leet-code-challenges.md`, `08_gatita_sourdough.md`, `09_gatita_baker.md`, `11_aspnet-core-web-api.md`, `12_python-playground.md`, `13_react-showcase.md`, `14_ddd.md`, `15_design-patterns.md`, `16_Go-playground.md`, `17_jekyll-showcase.md`, `18_solid-principles.md`, `data-structures-and-algorithms-in-c-sharp.md`, `showcase-asp-net-core.md`, `showcase-blazor.md`.

> `content/projects` must contain exactly the same file names as `portfolio/_projects`; treat the directory listing as authoritative.

### 2.5 Static assets

| Jekyll source | Target | Migrate? |
|---|---|---|
| `assets/downloads/SkillSet.pdf` | `public/assets/downloads/SkillSet.pdf` | Yes |
| `assets/downloads/Tareq Rabadi Resume.docx` | `public/assets/downloads/Tareq Rabadi Resume.docx` | Yes — **keep the exact file name with spaces** (URL parity). |
| `assets/images/github.svg`, `linkedin.svg`, `forward-arrow-3.svg` | `public/assets/images/` | Yes (referenced). |
| `assets/images/projects/*` (24 files incl. `gatitta.PNG`) | `public/assets/images/projects/` | Yes — whole folder (referenced by project front matter, including hidden projects). |
| `assets/images/forward-arrow.svg`, `forward-arrow-2.svg`, `Go.png`, `python.png`, `python - Copy.png` | — | No (unreferenced). |
| `assets/downloads/images/**` (33 files) | — | No (unreferenced duplicates). |
| `projects/*.png` at repo root (24 files) | — | No (unreferenced duplicates). |
| `assets/css/styles.scss` | see §2.2 | Converted, not copied. |

---

## 3. Phased Implementation Checklist

Each phase ends with a **STOP** — report results and wait for approval.

### Phase 1 — Scaffolding, repo hygiene, global styles, static assets

**Tasks**

1. In `C:\Users\Tareq\Documents\dev\angular-portolfio` (already contains only `MIGRATION-PLAN.md`), scaffold in place:
   ```powershell
   npx -y @angular/cli@22 new angular-portolfio --directory . --style scss --ssr --skip-git --interactive false --ai-config none
   ```
   If the CLI refuses the non-empty directory, scaffold into a temp folder and move every generated file (including dotfiles) into the target, leaving `MIGRATION-PLAN.md` intact.
2. `git init -b main` in the target (if not already a repo). Do **not** push anywhere.
3. `angular.json` → `projects.angular-portolfio.architect.build.options`:
   - `"outputMode": "static"`
   - `"stylePreprocessorOptions": { "includePaths": ["src/styles"] }`
   - Confirm `"outputPath"` resolves to `dist/angular-portolfio` (browser output at `dist/angular-portolfio/browser`).
4. `src/index.html`: set `<html lang="en">`, `<title>Tareq Rabadi</title>`, keep `<base href="/">` and `<meta charset="utf-8">`. **Remove** the CLI's `<meta name="viewport">` and `<link rel="icon" …>` lines, and delete `public/favicon.ico` (the live site has neither — see §4.5).
5. Create `src/styles/_variables.scss` (copy of `_sass/_variables.scss`).
6. Replace `src/styles.scss` with the licence header + the `html` and `body` blocks from `portfolio/assets/css/styles.scss` (verbatim):
   ```scss
   html { font-size: 16px; font-family: sans-serif; }
   body { display: grid; margin: 0px; font-size: 1rem; }
   ```
7. Copy assets per §2.5 into `public/assets/…`. Copy `CNAME` → `public/CNAME`. Copy `COPYING`.
8. Replace `src/app/app.html` with a minimal `<router-outlet />` (navigation arrives in Phase 3). Remove the CLI welcome-page markup and its test assertions.
9. Update `.gitignore` (append `src/app/content/generated/`). Write the new `README.md`.

**Acceptance criteria**

- [ ] `npm run build` succeeds; `dist/angular-portolfio/browser/` contains `index.html`, `CNAME`, `assets/downloads/Tareq Rabadi Resume.docx`, `assets/images/projects/blazor-showcase.png`.
- [ ] No `favicon.ico`, no viewport meta in the built `index.html`; `<html lang="en">` present.
- [ ] `npm test` passes (CLI default spec adjusted to the new `app.html`).
- [ ] Nothing under `C:\Users\Tareq\Documents\dev\portfolio` was modified.

**STOP.**

---

### Phase 2 — Content pipeline (Markdown/YAML → typed TS) and bot port

**Tasks**

1. Copy content verbatim (byte-for-byte, keep UTF-8, keep file names) per §2.4 into `content/`. Verify the file list matches the source directory listings.
2. `npm i -D js-yaml marked marked-smartypants` (and `@types/js-yaml`).
3. Create `src/app/content/content.models.ts` exactly as in §1.4.
4. Create `scripts/build-content.mjs` that:
   - Reads every file as UTF-8, strips a leading BOM, splits front matter with
     `/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/` (same contract as `update_repos.py`). A file without front matter is a **build error**.
   - Parses YAML with `js-yaml` (`load`, default schema). Note: a `date` value may arrive as a JS `Date` (if ISO formatted) or a string `dd/mm/yyyy`.
   - **`parseProjectDate(value)`**: accepts `Date` → ISO; string `^(\d{1,2})/(\d{1,2})/(\d{4})$` → **day/month/year**; string `^\d{4}-\d{2}-\d{2}` → ISO. Anything else → throw with the file name. Compute in UTC only.
   - **`formatLongDate(iso)`** → `"July 03, 2026"` (full English month, **zero-padded** day, 4-digit year) — mirrors Liquid `%B %d, %Y`. Implement manually with a month-name array (no `Intl`, to avoid locale/ICU differences).
   - **`formatDateToString(iso)`** → `"20 Aug 2018"` — mirrors Liquid `date_to_string` (non-padded day, 3-letter month).
   - **`titleizeSlug(slug)`** → `slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')` (Jekyll `Utils.titleize_slug`; underscores are **not** split: `0000_portfolio` → `0000_portfolio`, `showcase-blazor` → `Showcase Blazor`).
   - Markdown → HTML: `marked.use(markedSmartypants())`; `marked.parse(body, { gfm: true })`. Trim; empty body → `""`.
   - Post excerpt: first top-level block of rendered HTML (Jekyll's default `excerpt_separator` is `\n\n`) — i.e. the first `<p>…</p>`.
   - Post file name pattern `^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$`; URL `/${y}/${m}/${d}/${slug}.html`.
   - **Project ordering**: sort ascending by `dateIso`, ties by `file` ascending using plain code-unit comparison (`a < b`, **not** `localeCompare`), then reverse the whole array. Result = newest first; equal dates → larger file name first. (Reproduces Jekyll `sort: "date" | reverse` on a path-ordered collection; verified against live site: `04_advanced-csharp` renders before `0000_portfolio`, both `15/12/2025`.)
   - Posts sorted newest first (tie → slug descending). Authors sorted by file ascending.
   - Missing optional fields default as in §1.4 (`topics: []`, `tech: []`, `tags: []`, `show: false`, `name: ''`). `show` must be a real boolean.
   - Writes `src/app/content/generated/site-content.ts`:
     ```ts
     // AUTO-GENERATED by scripts/build-content.mjs — DO NOT EDIT.
     import type { SiteContent } from '../content.models';
     export const SITE_CONTENT: SiteContent = { /* JSON.stringify(data, null, 2) */ };
     ```
     Only write the file if its content changed (prevents watch loops).
   - Export the pure helpers (`parseProjectDate`, `formatLongDate`, `formatDateToString`, `titleizeSlug`, `sortProjects`) and only run the CLI part when executed directly (`import.meta.url === pathToFileURL(process.argv[1]).href`).
5. Create `scripts/build-content.test.mjs` (`node:test` + `node:assert`) covering: `"03/07/2026"` → `2026-07-03`; `formatLongDate('2026-07-03')` → `July 03, 2026`; `formatDateToString('2018-08-20')` → `20 Aug 2018`; `titleizeSlug` both examples above; project tie ordering (`04_advanced-csharp` before `0000_portfolio`); invalid date throws.
6. `package.json` scripts:
   ```json
   "content": "node scripts/build-content.mjs",
   "test:scripts": "node --test scripts/",
   "prestart": "npm run content",
   "prebuild": "npm run content",
   "pretest": "npm run content"
   ```
7. Create `src/app/content/content-store.ts`:
   ```ts
   @Injectable({ providedIn: 'root' })
   export class ContentStore {
     readonly site = SITE_CONTENT;
     readonly visibleProjects = SITE_CONTENT.projects.filter(p => p.show);
     readonly visibleRightNav = SITE_CONTENT.rightNavigation.filter(i => i.show);
     projectByFile(file: string): Project | undefined   // file = "<name>.html"
     authorByFile(file: string): Author | undefined
     authorByShortName(shortName: string): Author | undefined
     postByUrl(url: string): Post | undefined
     postsByAuthor(shortName: string): Post[]          // preserves newest-first order
     tagTooltip(tag: string): string                    // '' when unknown
   }
   ```
8. Port `update_repos.py` → `scripts/update_repos.py`, changing only `projects_dir` to `os.path.join("content", "projects")`. Keep the `USERNAME`, regexes, and `dd/mm/yyyy` output format unchanged (the content script depends on it).

**Acceptance criteria**

- [ ] `npm run content` generates `site-content.ts`; `npx tsc -p tsconfig.app.json --noEmit` passes.
- [ ] Generated `projects` has one entry per source file; `projects.filter(p => p.show).map(p => p.file)` equals, in order (for the current local snapshot):
      `showcase-asp-net-core, data-structures-and-algorithms-in-c-sharp, showcase-blazor, 11_aspnet-core-web-api, 04_advanced-csharp, 0000_portfolio, 07_hacker-rank-and-leet-code-challenges, 05_advanced_t_sql`.
- [ ] `data-structures-and-algorithms-in-c-sharp` → `dateDisplay: "July 03, 2026"`, 9 topics; `04_advanced-csharp` → `topics: []` (it only has `tech`).
- [ ] `posts[0].url === "/2018/08/22/carrots.html"`, `posts` bananas `dateDisplay === "20 Aug 2018"`, title `"Bananas"`; bananas HTML contains `–` and curly quotes `“plantains”`.
- [ ] `npm run test:scripts` passes.
- [ ] Running `python scripts/update_repos.py` locally (optional, needs network) only touches `content/projects/*.md`.

**STOP.**

---

### Phase 3 — Shared layout & UI components

All components: standalone, `changeDetection: ChangeDetectionStrategy.OnPush`, licence header, template in `.html`, styles in `.scss`. Templates must reproduce the Jekyll markup **element-for-element and class-for-class** (styles depend on structure), with the corrections listed per component.

1. **`Navigation`** — `src/app/layout/navigation/navigation.{ts,html,scss}`, selector `app-navigation`.
   - Port `_includes/navigation.html`. **Add explicit `<tbody>`** inside `<table class="nav-container">` (see §4.4).
   - Left nav: `@for (item of store.site.leftNavigation; track item.link)` → `<a [href]="item.link" class="top-left-downloads" target="_blank" rel="noopener">{{ item.name }} <svg …>…</svg></a>`. Copy the inline SVG verbatim (`fill="blue"`, class `download-icon`). Use plain `href`, **not** `routerLink` (these are file downloads).
   - Right nav: `@for (item of store.visibleRightNav; track item.link)` → `<a [routerLink]="item.link" routerLinkActive #rla="routerLinkActive" [routerLinkActiveOptions]="{ exact: true }" [class.selected-link]="rla.isActive" [class.default-link]="!rla.isActive">{{ item.name }}</a>`.
   - SCSS: `@use 'variables' as *;` + verbatim `_navigation.scss` (keeps `.right-nav { visibility: hidden; }`).
2. **`Banner`** — `src/app/layout/banner/banner.*`, selector `app-banner`.
   - Port `_includes/banner.html` verbatim incl. static text (`TAREQ RABADI`, `U.S Citizen`, `rabadi.tareq@gmail.com`, `Wixom, MI`, `Software Engineer`), empty `.certifications` div, and the social links (`target="_blank" rel="noopener"`).
   - Fix image paths: `\assets\images\linkedin.svg` → `/assets/images/linkedin.svg` (same for github). Keep the `alt` texts (`linked profile`, `github profile`).
   - Add `<tbody>`. Loop `bioItems` into `<li><pre>{{ item.name }}</pre></li>` and `domains` into `<td>{{ item.name }}</td>`.
   - Drop the commented-out `Lead | Architect` cells (HTML comments are not rendered anyway).
   - SCSS: verbatim `_banner.scss`.
3. **`UnderlinedTitle`** — `src/app/shared/underlined-title/underlined-title.*`, selector `app-underlined-title`, `header = input.required<string>()`. Verbatim markup (six `*-section` divs) + `_underlinedTitle.scss`.
4. **`ProjectCard`** — `src/app/shared/project-card/project-card.*`, selector `app-project-card`, `project = input.required<Project>()`.
   - Port markup verbatim with quoted bindings: `<a [href]="project().github" target="_blank" rel="noopener"><img [src]="project().image" alt="" /></a>`.
   - Description: `{{ project().description }}` (plain text, no HTML).
   - `Last Updated - {{ project().dateDisplay }}`.
   - Topics: `@for (topic of project().topics; track $index) { <div class="item">{{ topic }}</div> }`.
   - Tags: `<div class="tooltip-container" [attr.data-tooltip]="store.tagTooltip(tag)"><div [class]="tag">#{{ tag }}</div></div>`.
   - Action buttons: both "Read More" (`/assets/images/forward-arrow-3.svg`, alt `view more`) and "View Code" (`/assets/images/github.svg`, alt `github profile`) link to `project().github` — **same as today**.
   - SCSS: verbatim `_project-card.scss`.
5. **`ProjectsSection`** — `src/app/shared/projects-section/projects-section.*`, selector `app-projects-section`.
   - Port `_includes/projects.html` with `<tbody>` added to both tables; `<app-underlined-title header="Projects" />`; `@for (project of store.visibleProjects; track project.file) { <div><app-project-card [project]="project" /></div> }`.
   - SCSS: verbatim `_projects.scss`.
6. **App shell** — `src/app/app.html`: `<app-navigation />` then `<router-outlet />`. `app.scss` empty (licence header only). Do not add host display rules yet; layout is verified in Phase 5 (see §4.4).
7. Component specs (Vitest, `*.spec.ts` next to each component), minimal:
   - `Navigation`: renders 2 left links with exact hrefs; renders only `show: true` right links (5: Home, Skills, Projects, Experience, Education).
   - `ProjectCard`: renders tags with `data-tooltip` from `tags.yml`, tag CSS class equals tag name, topics count, `Last Updated - …` text.
   - `ProjectsSection`: renders 8 cards in the order listed in Phase 2.

**Acceptance criteria**

- [ ] `npm test` passes.
- [ ] Every class name from the Jekyll includes appears in the corresponding Angular template (spot-check with grep).
- [ ] No `<table>` in any template lacks an explicit `<tbody>`.
- [ ] No backslash paths (`\assets`) anywhere in `src/`.

**STOP.**

---

### Phase 4 — Pages, routing, and titles

1. **`PageTitleStrategy`** — `src/app/core/page-title-strategy.ts`: extends `TitleStrategy`; `updateTitle(snapshot)` sets `Tareq Rabadi - ${title}` when `buildTitle()` returns a value, else `Tareq Rabadi`. Register in `app.config.ts`: `{ provide: TitleStrategy, useClass: PageTitleStrategy }`. For dynamic pages (project/post/author) use a `ResolveFn<string>` as the route `title` (looks up the item via `ContentStore`; falls back to `Page not found`).
2. **Pages** (`src/app/pages/…`, all standalone + OnPush):
   - `HomePage` — `<app-banner /><app-projects-section />`.
   - `AboutPage` — `<div [innerHTML]="store.site.pages.about.contentHtml"></div>` (renders `<h1>About page</h1><p>This page tells you a little bit about me.</p>`).
   - `BlogPage` — port `pages/blog.html` intent: `<h1>Latest Posts</h1><ul>@for posts → <li><h2><a [routerLink]="post.url">{{ post.title }} - {{ post.author }} - {{ post.layout }}</a></h2><div [innerHTML]="post.excerptHtml"></div></li></ul>`. (Yes, the odd `title - author - layout` text is what the source template says; keep it.)
   - `StaffPage` — port `pages/staff.html`: `<h1>Staff</h1><ul>` per author: `<h2><a [routerLink]="author.url">{{ author.name }}</a></h2><h3>{{ author.position }}</h3><div [innerHTML]="author.contentHtml"></div>`. (Jekyll wraps `markdownify` output in `<p>`, producing nested `<p><p>`; use a `<div>` instead — see §4.2.)
   - `PlaceholderPage` — renders nothing (empty template). Reused for skills/projects/experience/certifications/education; the title comes from route data.
   - `ProjectDetailPage` — `file = input.required<string>()` (component input binding); looks up `store.projectByFile(file())`; renders `<div [innerHTML]="project.contentHtml"></div>` (currently empty — Jekyll renders nav + empty body) or `<app-not-found-page />` content when unknown.
   - `PostPage` — inputs `year`, `month`, `day`, `file`; builds `/${year}/${month}/${day}/${file}` and calls `store.postByUrl`. Renders `<h1>{{ post.title }}</h1><p>{{ post.dateDisplay }} @if (author) { - <a [routerLink]="author.url">{{ author.name }}</a> }</p><div [innerHTML]="post.contentHtml"></div>`.
   - `AuthorPage` — input `file`; renders `<h1>{{ author.name }}</h1><h2>{{ author.position }}</h2><div [innerHTML]="author.contentHtml"></div><a href="/assets/downloads/Tareq Rabadi Resume.docx">Resume</a><h2>Posts</h2><ul>@for (post of store.postsByAuthor(author.shortName)) <li><a [routerLink]="post.url">{{ post.title }}</a></li></ul>`.
   - `NotFoundPage` — `<h1>Page not found</h1><p><a routerLink="/">Back to home</a></p>`.
3. **`src/app/app.routes.ts`** — in this order:
   ```ts
   { path: '', component: HomePage, title: 'Home' },
   { path: 'pages/about.html', component: AboutPage, title: 'About' },
   { path: 'pages/blog.html', component: BlogPage, title: 'Blogs' },
   { path: 'pages/staff.html', component: StaffPage, title: 'Staff' },
   { path: 'pages/skills.html', component: PlaceholderPage, title: 'Skills' },
   { path: 'pages/projects.html', component: PlaceholderPage, title: 'Projects' },
   { path: 'pages/experience.html', component: PlaceholderPage, title: 'Experience' },
   { path: 'pages/certifications.html', component: PlaceholderPage, title: 'Certifications' },
   { path: 'pages/education.html', component: PlaceholderPage, title: 'Education' },
   { path: 'projects/:file', component: ProjectDetailPage, title: projectTitleResolver },
   { path: 'authors/:file', component: AuthorPage, title: authorTitleResolver },
   { path: ':year/:month/:day/:file', component: PostPage, title: postTitleResolver },
   { path: '404', component: NotFoundPage, title: 'Page not found' },
   { path: '**', component: NotFoundPage, title: 'Page not found' },
   ```
   Use eager component imports (site is tiny; lazy loading adds prerender/hydration complexity for no gain).
4. **`src/app/app.config.ts`**: `provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' }))`, `provideClientHydration(withEventReplay())`, `provideZonelessChangeDetection()` if the CLI did not already add it (CLI 22 default is zoneless — don't duplicate), and the `TitleStrategy` provider.
5. Specs: `PageTitleStrategy` produces `Tareq Rabadi - Home`; `PostPage` renders author link for bananas (`/authors/ted.html`, `Ted Doe`); `AuthorPage` for jill lists `Carrots`, `Apples` in that order.

**Acceptance criteria**

- [ ] `npm start`, then navigating in-app shows the home page identical in structure to the live site; `document.title === 'Tareq Rabadi - Home'`.
- [ ] Deep links in the dev server work for `/pages/about.html`, `/projects/showcase-blazor.html`, `/2018/08/20/bananas.html`, `/authors/jill.html` (if the dev server refuses `.html` deep links, verify these in Phase 5 against the static build instead and note it — see §4.3).
- [ ] Unknown URL `/does-not-exist` renders `NotFoundPage`.
- [ ] `npm test` passes.

**STOP.**

---

### Phase 5 — Static prerendering, URL flattening, parity verification

1. **`src/app/app.routes.server.ts`**:
   ```ts
   export const serverRoutes: ServerRoute[] = [
     { path: 'projects/:file', renderMode: RenderMode.Prerender,
       getPrerenderParams: async () => SITE_CONTENT.projects.map(p => ({ file: `${p.file}.html` })) },
     { path: 'authors/:file', renderMode: RenderMode.Prerender,
       getPrerenderParams: async () => SITE_CONTENT.authors.map(a => ({ file: `${a.file}.html` })) },
     { path: ':year/:month/:day/:file', renderMode: RenderMode.Prerender,
       getPrerenderParams: async () => SITE_CONTENT.posts.map(p => ({ year: p.year, month: p.month, day: p.day, file: p.fileName })) },
     { path: '**', renderMode: RenderMode.Prerender },
   ];
   ```
   (`**` prerenders all remaining static paths, including `404`.)
2. **`scripts/flatten-html-routes.mjs`** (run as `"postbuild": "node scripts/flatten-html-routes.mjs"`), operating on `dist/angular-portolfio/browser`:
   - Recursively find every **directory** whose name ends in `.html` and contains `index.html`. For each: read `index.html`, delete the directory, write the content to a **file** with the directory's name. (E.g. `pages/about.html/index.html` → `pages/about.html`.)
   - Copy `404/index.html` → `404.html` at the browser root, then delete the `404/` directory.
   - Fail (non-zero exit) if any expected file from the list below is missing.
   - Log every move.
3. Add `"serve:static": "npx -y http-server dist/angular-portolfio/browser -p 8080 -c-1"` to `package.json` (http-server serves `foo.html` as-is and uses `404.html` for unknown paths — close to GitHub Pages behaviour; do **not** use `serve`, whose clean-URL redirects differ).
4. Parity verification against https://tareq-rabadi.com (side-by-side in a browser at the same window width, e.g. 1920×1080 and 1366×768):
   - Home: nav download links (red text, blue icons), banner colours/fonts, bio `<pre>` lines, domains bullet row, "Projects" title with 6-colour underline, 8 cards in the same order with identical image, description, date, topics, tag colours and hover tooltip text, buttons.
   - Hover effects: card image lift, tag tooltip fade-in, left-nav link turns green.
   - Links: Resume downloads `.docx`, Skills opens PDF in a new tab, LinkedIn/GitHub/project links open in a new tab.
   - Known intentional differences: pages under §1.1 "Rendering bugs" now render properly; card dates may differ if the live repo's bot updated content after the local snapshot (see §4.6).

**Acceptance criteria**

- [ ] `npm run build` produces in `dist/angular-portolfio/browser/`: `index.html`, `404.html`, `pages/{about,blog,staff,skills,projects,experience,certifications,education}.html`, `projects/<file>.html` for every project, `authors/{jill,ted}.html`, `2018/08/{20/bananas,21/apples,22/carrots}.html`, `CNAME`, `assets/**`. **No** directory names ending in `.html` remain.
- [ ] Each prerendered file contains its real content in the HTML source (e.g. `projects` card markup appears in `index.html` without JS; `Tareq Rabadi - About` appears in `pages/about.html`).
- [ ] With `npm run serve:static`: all URLs above load with HTTP 200 and **no hydration errors/warnings** in the browser console (check for `NG0500`–`NG0507`); `/nope` shows the not-found page.
- [ ] Visual parity checklist above passes (attach screenshots of live vs new for Home).

**STOP.**

---

### Phase 6 — GitHub Actions deployment & cut-over

1. Create `.github/workflows/deploy.yml`:
   ```yaml
   name: Build Data and Deploy Angular
   on:
     push:
       branches: [main]
     schedule:
       - cron: '0 0 * * *'
     workflow_dispatch:
   permissions:
     contents: write
     pages: write
     id-token: write
   concurrency:
     group: pages
     cancel-in-progress: true
   jobs:
     build-and-deploy:
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-python@v5
           with: { python-version: '3.x' }
         - name: Update project data from GitHub API
           run: python scripts/update_repos.py
         - name: Commit updated data
           run: |
             git config --global user.name "github-actions[bot]"
             git config --global user.email "41898283+github-actions[bot]@users.noreply.github.com"
             git add content/projects/*.md
             if git diff --staged --quiet; then
               echo "No changes detected in repository data. Skipping commit."
             else
               git commit -m "Automated update of GitHub project timestamps [skip ci]"
               git push
             fi
         - uses: actions/setup-node@v4
           with: { node-version: '24', cache: npm }
         - run: npm ci
         - run: npm run test:scripts
         - run: npm test -- --watch=false
         - run: npm run build
         - uses: actions/configure-pages@v5
         - uses: actions/upload-pages-artifact@v3
           with: { path: dist/angular-portolfio/browser }
         - id: deployment
           uses: actions/deploy-pages@v4
   ```
   (Removed: `pip install requests` — the script uses only the standard library. Fixed the malformed bot e-mail `github-actions[bot]@://github.com`.)
2. Document the **cut-over** steps in `README.md` (manual, performed by the user — the agent must not perform them):
   1. Create GitHub repo `rabadi-tareq/angular-portolfio`, push `main`.
   2. Repo Settings → Pages → Source: **GitHub Actions**.
   3. Run the workflow manually; verify the `*.github.io/angular-portolfio/` preview *will look broken* (base href `/` vs project sub-path) — this is expected; verify via the artifact or skip.
   4. In the **old** `portfolio` repo Settings → Pages, remove the custom domain `tareq-rabadi.com` (a custom domain can only be attached to one Pages site).
   5. In the **new** repo Settings → Pages, set custom domain `tareq-rabadi.com`, wait for DNS check, enable **Enforce HTTPS**.
   6. Disable the old repo's workflow (or its cron) so two bots don't run.
   7. Verify https://tareq-rabadi.com and the URL list from Phase 5 in production.

**Acceptance criteria**

- [ ] Workflow YAML passes `actionlint` (if available) or a dry review; paths match the actual build output folder.
- [ ] A local run of all workflow commands in order (`python scripts/update_repos.py` optional, `npm ci`, `npm run test:scripts`, `npm test -- --watch=false`, `npm run build`) succeeds.
- [ ] README contains the cut-over checklist.

**STOP — migration complete.**

---

## 4. Edge Cases & Gotchas

### 4.1 Jekyll / Liquid constructs and their Angular equivalents

| Liquid construct (where) | Behaviour to reproduce | Angular implementation |
|---|---|---|
| `{% include x.html param=value %}` / `include.param` (`projects.html`, `project-card.html`, `underline-title.html`) | Parameterised partials | Standalone component with signal `input.required()` |
| `{% for item in site.data.X %}` | Iterate data | `@for (…; track …)` over `ContentStore` |
| `{% if item.show %}` (right nav), `{% if project.show %}` (projects) | Hide items with `show: false` | Pre-filtered arrays `visibleRightNav`, `visibleProjects` |
| `{% if page.url == item.link %}` (navigation) | Active link class | `routerLinkActive` with `exact: true` toggling `selected-link`/`default-link` |
| `site.projects \| sort: "date" \| reverse` | Newest first; ties keep reversed path order | Sorted at build time (§Phase 2 "Project ordering") |
| `date: "%B %d, %Y"` (project card) | `July 03, 2026` (zero-padded day) | `dateDisplay` pre-formatted at build time |
| `date_to_string` (post layout) | `20 Aug 2018` | `dateDisplay` on posts |
| `site.data.tags[tagItem]` (project card) | Hash lookup; unknown key → empty string | `ContentStore.tagTooltip(tag)` returns `''` for unknown |
| `site.authors \| where: 'short_name', page.author \| first` (post layout) | Find author or nothing | `authorByShortName()`; `@if (author)` guard |
| `site.posts \| where: 'author', page.short_name` (author layout) | Author's posts, newest first | `postsByAuthor()` |
| `site.posts` (blog) | Reverse-chronological | `posts` pre-sorted newest first |
| `post.excerpt` (blog) | First paragraph | `excerptHtml` |
| `author.content \| markdownify` (staff) | Markdown → HTML | `contentHtml` pre-rendered |
| Implicit `page.title` for collection docs/posts without `title:` | Titleized slug (`showcase-blazor` → `Showcase Blazor`; underscores untouched) | `titleizeSlug()` in build script |
| `{{ content }}` in `default.html` | Page body injection | `<router-outlet />` |
| Kramdown typography | `"` → curly quotes, `--` / `–` preserved | `marked-smartypants` |

### 4.2 HTML/markup quirks in the source

- **Comment-before-front-matter bug** (most `pages/*.html`, `_layouts/post.html`, `_layouts/author.html`): Jekyll treats these as static files / ignores their front matter. The Angular app renders them correctly (§1.1 decision). Do not reproduce raw Liquid text.
- **Backslash URLs** `\assets\images\…` in `banner.html` and `project-card.html`: browsers normalise them, but they are invalid URLs. Use forward slashes.
- **Unquoted attributes** `href= {{ include.project.github }}` / `src= {{ … }}`: use property bindings `[href]`, `[src]`.
- **`<p>{{ author.content | markdownify }}</p>`** yields invalid nested `<p>`. Use `<div [innerHTML]>` — and avoid `<p>` around any `[innerHTML]` containing block elements (otherwise the browser re-parents nodes and hydration fails).
- **`[innerHTML]` sanitisation**: Angular sanitises bound HTML. The current Markdown is plain paragraphs/headings, so nothing is stripped. If future Markdown includes `<iframe>`, `style`, or scripts, they will be removed — do not bypass with `bypassSecurityTrustHtml` unless the user approves.
- **Whitespace**: Angular removes insignificant whitespace (`preserveWhitespaces: false`) but keeps it inside `<pre>`. Banner bio lines use `<pre>` (no wrapping → long lines overflow horizontally, as on the live site — keep it). Ensure the literal space in `Last Updated - ` and between the link text and the SVG survives (keep them on the same line in the template or use `&nbsp;`/explicit text nodes).
- **Tag CSS classes** are camelCase tag names (`openSource`, `businessValue`). Use `[class]="tag"` exactly; do not kebab-case.
- **`data-tooltip`** is read by CSS `attr()`; it must be a real DOM attribute → `[attr.data-tooltip]`, not a property binding.
- **`tech` vs `topics`**: older project files use `tech:` (never rendered); the bot renames `tech` → `topics` on matching files. The card renders **only** `topics`. Keep both fields in the model; don't merge them.
- **Placeholder/demo content**: `_authors` (Jill/Ted), `_posts` (bananas/apples/carrots — "carrots" contains banana text) and `pages/staff.html` are Jekyll-tutorial leftovers. They are migrated for parity; list them in the final report as candidates for deletion (do not delete without approval).
- **Hidden projects with duplicated placeholder data** (`show: false`, "Gatita Sourdough"/Congo text): still generate detail pages (`/projects/<file>.html`), exactly like Jekyll's `output: true`.

### 4.3 URLs, routing, and hosting

- **`.html` route paths**: Angular prerender writes `pages/about.html/index.html`; GitHub Pages would serve that only at `/pages/about.html/`. `flatten-html-routes.mjs` (Phase 5) is mandatory. Never configure `trailingSlash` or redirects that change the URL shape.
- **Extensionless access**: GitHub Pages serves `/pages/about` → `pages/about.html` automatically; Angular's router, after hydration, will see `/pages/about` (no match) → shows `NotFoundPage` client-side. Mitigation: add redirect routes `{ path: 'pages/about', redirectTo: 'pages/about.html', pathMatch: 'full' }` for each `pages/*` entry **only if** that URL style is observed to be used; otherwise leave it (Jekyll had the same server behaviour without a router, so test it in Phase 5 and record the result).
- **Dev server and `.html` deep links**: the Vite-based `ng serve` may treat paths ending in `.html` as static file requests and 404 instead of falling back to `index.html`. Always validate deep links on the static build (`npm run serve:static`).
- **Base href**: `/` because of the custom domain. A `*.github.io/angular-portolfio/` preview will have broken asset/route URLs — expected; do not change `baseHref` to fix the preview.
- **CNAME** must be in `public/` so it lands in the artifact root; the Pages custom domain setting must also be configured (Phase 6 cut-over). Only one repo can own `tareq-rabadi.com` at a time.
- **`.nojekyll`**: not needed with artifact-based `deploy-pages` (Jekyll is not run). Do not add unless deploying from a branch.
- **Filename with spaces**: `Tareq Rabadi Resume.docx` is linked with a literal space (browsers encode it to `%20`). Keep the file name and the `link` value in YAML unchanged; Angular's `[href]` binding does not alter it.
- **Case sensitivity**: GitHub Pages is case-sensitive (`gatitta.PNG`, `16_Go-playground.md`). Windows is not — don't "fix" case, and don't rely on case-insensitive lookups in scripts.
- **Root-level `projects/` image folder** in the Jekyll repo is unreferenced and intentionally not migrated; it would otherwise share the `/projects/` URL space with project detail pages.

### 4.4 Rendering, hydration, and layout

- **Tables need `<tbody>`**: the Jekyll HTML relies on the browser inserting `<tbody>`. Angular creates DOM directly (no implicit `<tbody>`), but the prerendered HTML is re-parsed by the browser (which *does* insert it) → DOM mismatch → hydration error (NG0500 family). Every `<table>` in templates must contain an explicit `<tbody>` wrapping its `<tr>`s. Existing CSS (`.header-row { display: flex }` on `<tr>`) is unaffected.
- **Component host elements**: Angular inserts `<app-…>` elements that Jekyll's includes did not. Places where this can affect CSS:
  - `body { display: grid }` → children are now `<app-root>` only (one grid item), whose children are `<app-navigation>`, routed page host, etc. Compare page layout with live at Phase 5; if spacing differs, add `:host { display: block; }` (or `display: contents`) to the offending component — prefer the smallest fix and record it.
  - `ProjectCard` sits inside the original wrapper `<div>` in `.projects` (flex container) — keep the wrapper `<div>` so the flex item is unchanged.
  - `UnderlinedTitle` sits inside a `<td>` — default inline host is fine; verify.
- **CSS order**: the original comment says partial order matters (`variables, navigation, banner, projects, underlinedTitle, project-card`). With component encapsulation each block is scoped, so ordering conflicts disappear, but selectors like `.title`, `.table` exist in multiple partials — they must stay inside their component to avoid collisions (never move them to `styles.scss`).
- **Sass `@import` deprecation**: use `@use 'variables' as *;` only in `navigation.scss` (the only consumer of `$link-font-size`).
- **Fonts**: `"Open Sans"`, `"inter"`, `Trebuchet MS`, `Cambria`, `Courier New`, `Segoe UI` are referenced but **no web fonts are loaded** — rendering depends on locally installed fonts. Don't add Google Fonts (would change appearance).
- **No viewport meta** on the live site: mobile browsers render it zoomed-out at desktop width. Keeping parity means *no* viewport meta (Phase 1). Adding one would make fixed widths (`420px` cards, `12rem` margins) overflow on phones. Flag as an optional follow-up ("responsive pass").
- **Right nav hidden** via `visibility: hidden` (space is still reserved). Keep exactly; don't switch to `display: none`.
- **Zoneless**: no `setTimeout`-driven updates are needed; all data is synchronous. Don't add `zone.js`.

### 4.5 SEO, meta, and head tags

- The live site has **only** `<meta charset>` and `<title>Tareq Rabadi - {page.title}</title>`; no description, Open Graph, Twitter, canonical, favicon, `lang`, sitemap, or robots.txt (no `jekyll-seo-tag`/`jekyll-sitemap` plugins). Parity = title only. Adding `lang="en"` is safe (no visual change) and is included in Phase 1.
- Titles are set by `PageTitleStrategy` and are present in the prerendered HTML (verify in Phase 5 by viewing source, not DevTools).
- Delete the CLI's default favicon — otherwise the Angular logo would appear in browser tabs where there was none.
- Optional follow-ups (only on request): `Meta` service descriptions, OG image, `sitemap.xml` generated from the same route list as prerendering, canonical links.

### 4.6 Content freshness and the daily bot

- `update_repos.py` matches **GitHub repo name ⇄ file name** (`content/projects/<repo-name>.md`). Today only `data-structures-and-algorithms-in-c-sharp.md`, `showcase-asp-net-core.md`, and `showcase-blazor.md` match. Never rename project files.
- The bot writes dates as `dd/mm/yyyy` and descriptions as JSON-quoted strings; `build-content.mjs` must keep accepting both quoted and unquoted YAML values.
- The local `portfolio` snapshot may lag the remote (the live site already shows `showcase-asp-net-core` as "November 06, 2026" while the local file says `05/07/2026`). The first CI run of `update_repos.py` in the new repo refreshes matching files automatically. Optionally ask the user to `git pull` the old repo **before** Phase 2's copy — the agent must not run git commands in `portfolio`.
- The bot's commit uses `[skip ci]`; commits pushed with `GITHUB_TOKEN` also don't trigger new workflow runs. The same job continues to build with the updated files, so the deploy includes fresh data.
- GitHub disables scheduled workflows after 60 days without repository activity; the bot's own commits count as activity only when there are changes. Note this in the README.

### 4.7 Encoding

- Posts contain `–` (en dash) and straight quotes; files are UTF-8. Always read/write with explicit `utf8`. (PowerShell 5.1 `Get-Content` without `-Encoding UTF8` shows mojibake like `â€“` — do not copy content through PowerShell string pipelines; use `Copy-Item` or Node `fs.copyFile`.)
- Generated TS uses `JSON.stringify` — non-ASCII characters are kept as-is (valid in TS source).

### 4.8 Open decisions (defaults applied unless the user says otherwise)

| # | Question | Default in this plan |
|---|---|---|
| 1 | Reproduce broken raw-text pages, or render them properly? | Render properly. |
| 2 | Keep Jekyll-tutorial demo content (authors, fruit posts, staff page)? | Keep for parity; propose deletion in final report. |
| 3 | Add viewport meta / responsive styles? | No (parity). |
| 4 | Make right nav visible / fill placeholder pages (Skills, Experience, Education…)? | No (parity). |
| 5 | Migrate unreferenced assets (`assets/downloads/images`, root `projects/`, unused SVG/PNGs)? | No. |
| 6 | Target folder spelling `angular-portolfio` vs existing empty `angular-portfolio`? | Use `angular-portolfio` as specified. |
