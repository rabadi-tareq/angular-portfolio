# Portfolio repo review: what could look bad to a hiring manager

Findings are ordered by importance.

## Fix before sharing

1. **Placeholder pages that render blank.** Skills, Projects, Experience, Certifications and Education all use the empty `src/app/pages/placeholder/placeholder-page.ts`.
   - In `content/data/right_navigation.yml`, **Skills, Projects, Experience and Education have `show: true`**, so they appear in the nav and open blank pages. This needs a decision: set them to `show: false` until they have content, or build them.
   - Certification (`show: false`), Blog (`show: false`) and Contact (`show: false`) are hidden.
   - To check yourself, open the live site and look at the right-hand nav.
2. **Copy-pasted project files.** About 12 files in `content/projects/` are duplicates of "Gatita Sourdough" / "Amazon-clone…". They have a filler `tech: [..., another, another, another…]` list and all point at the Congo repo. They're `show: false`, so visitors don't see them, but anyone browsing the repo will. Fix the real ones (angular-showcase, Azure-showcase, python, react, ddd, design-patterns, Go, solid, jekyll) or delete the rest.
   - `content/projects/showcase-asp-net-core.md` is visible but is titled "Gatita Sourdough".
   - `content/projects/02_congo.md` is named "Congo1" / "Congo Shopping p1".
3. **Stale portfolio entry.** `content/projects/0000_portfolio.md` says the site is "created with Jekyll" and links to the old repo. It is now an Angular site.
4. **About page text.** `content/pages/about.md` still holds the starter text ("About page / This page tells you a little bit about me."). The page isn't in the nav, but it deploys at `/pages/about.html`. Write real copy or remove the page and its route.
5. **Dead blog and staff code (optional).** The Blog, Staff, Author and Post pages and their routes remain, but there's no content for them. `/pages/blog.html` and `/pages/staff.html` render only a heading ("Latest Posts", "Staff"). They're not in the nav. Remove the code if you don't plan to blog.

## Smaller polish

- **Repo name typo.** The repo and folder are named "portolfio" instead of "portfolio". Renaming means renaming the GitHub repo and the local folder, and updating `angular-portolfio` in `angular.json`, `package.json` and the `dist/angular-portolfio/browser` paths in `.github/workflows/deploy.yml`, `scripts/flatten-html-routes.mjs` and `README.md`.
- **Generated title bug.** The Hacker Rank project's title comes out as "07_hacker Rank And Leet Code Challenges" because it has no `title`. The number prefix shows. Add a `title` to the project files that lack one.
- **Copyright line.** Every file says "Copyright 2025 JamilWare Technologies". Confirm that name is intentional. A company name that doesn't match your own name can confuse a reader.
- **Resume and skills files.** The `.docx` and `.pdf` in `public/assets/downloads/` could not be inspected, and they're publicly downloadable. Check they're current and don't contain a home address or phone number you don't want public.

## Looks fine

- No secrets, tokens or API keys were found. The update script uses only the public GitHub API.
- The tests and CI are solid, and `.gitignore` is clean.

Git history was not checked because `git` isn't available in the shell. If a secret was ever committed, it would still be in the history.
