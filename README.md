# Tareq Rabadi - Portfolio (Angular)

Static Angular rebuild of the Jekyll portfolio at https://tareq-rabadi.com. It keeps the same pages, URLs (including the `.html` suffixes), content and look, and is deployed to GitHub Pages.

The migration plan this project follows is in [MIGRATION-PLAN.md](./MIGRATION-PLAN.md).

## Commands

| Command                | What it does                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `npm start`            | Regenerates content, then runs the dev server on http://localhost:4200                          |
| `npm run build`        | Regenerates content, prerenders every route, then flattens `X.html/index.html` into `X.html`    |
| `npm test`             | Regenerates content, then runs the Angular unit tests (Vitest)                                  |
| `npm run test:scripts` | Runs the Node tests for `scripts/build-content.mjs`                                             |
| `npm run content`      | Regenerates `src/app/content/generated/site-content.ts` from `content/`                         |
| `npm run serve:static` | Serves `dist/angular-portolfio/browser` on http://localhost:8080 (closest to GitHub Pages)      |

Build output is `dist/angular-portolfio/browser`.

> The Vite dev server may not fall back to `index.html` for deep links ending in `.html`. Verify deep links with `npm run build` and `npm run serve:static`.

## Content

`content/` is the source of truth; the generated TypeScript file is git-ignored.

- `content/data/*.yml` - banner text, navigation, tag tooltips
- `content/projects/*.md` - one file per project (front matter only). The file name must match the GitHub repository name for the daily bot to refresh it.
- `content/authors/*.md`, `content/posts/*.md`, `content/pages/about.md`

`scripts/update_repos.py` (run daily by the workflow) rewrites `date`, `description` and `topics` in `content/projects/<repo-name>.md` from the GitHub API. Dates are stored as `dd/mm/yyyy`.

GitHub disables scheduled workflows after 60 days without repository activity; the bot's own commits only count when something changed, so re-run the workflow manually if the schedule stops.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`, daily at midnight UTC, and on manual dispatch. It refreshes project data, tests, builds and publishes `dist/angular-portolfio/browser` to GitHub Pages.

### Cut-over checklist (manual)

1. Create the GitHub repo `rabadi-tareq/angular-portolfio` and push `main`.
2. Repo Settings > Pages > Source: **GitHub Actions**.
3. Run the workflow manually. A `*.github.io/angular-portolfio/` preview will look broken because the site is built for the domain root (`base href="/"`); that is expected.
4. In the **old** `portfolio` repo, Settings > Pages, remove the custom domain `tareq-rabadi.com` (a custom domain can belong to only one Pages site).
5. In the **new** repo, Settings > Pages, set the custom domain `tareq-rabadi.com`, wait for the DNS check and enable **Enforce HTTPS**.
6. Disable the old repo's workflow (or its cron) so two bots don't run.
7. Verify https://tareq-rabadi.com and these URLs: `/`, `/pages/about.html`, `/pages/blog.html`, `/pages/staff.html`, `/projects/showcase-blazor.html`, `/authors/jill.html`, `/2018/08/20/bananas.html`, and an unknown URL (404 page).

## Licence

GPL-3.0, see [COPYING](./COPYING).
