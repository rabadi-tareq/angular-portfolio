/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { mkdirSync, readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { load } from 'js-yaml';
import { marked } from 'marked';
import { markedSmartypants } from 'marked-smartypants';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = join(ROOT, 'content');
const GENERATED_DIR = join(ROOT, 'src', 'app', 'content', 'generated');
const OUTPUT_FILE = join(GENERATED_DIR, 'site-content.ts');
const GROUNDING_JSON_FILE = join(GENERATED_DIR, 'grounding-payload.json');
const GROUNDING_TS_FILE = join(GENERATED_DIR, 'grounding-payload.ts');

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

marked.use(markedSmartypants());

const pad2 = (n) => String(n).padStart(2, '0');

function toIso(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
}

/** Accepts a Date, "dd/mm/yyyy" (day first, as written by update_repos.py) or "yyyy-mm-dd". */
export function parseProjectDate(value, file = 'unknown file') {
  let iso = null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    iso = toIso(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate());
  } else if (typeof value === 'string') {
    const text = value.trim();
    let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
    if (m) {
      iso = toIso(Number(m[3]), Number(m[2]), Number(m[1]));
    } else {
      m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
      if (m) {
        iso = toIso(Number(m[1]), Number(m[2]), Number(m[3]));
      }
    }
  }
  if (!iso) {
    throw new Error(`Invalid or missing date in ${file}: ${JSON.stringify(value)}`);
  }
  return iso;
}

/** Mirrors Liquid `date: "%B %d, %Y"`, e.g. "July 03, 2026". */
export function formatLongDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${pad2(d)}, ${y}`;
}

/** Mirrors Liquid `date_to_string`, e.g. "20 Aug 2018". */
export function formatDateToString(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

/** Mirrors Jekyll's titleize_slug: only hyphens split words. */
export function titleizeSlug(slug) {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/** Newest first; equal dates keep reversed ascending file order (Jekyll `sort: "date" | reverse`). */
export function sortProjects(projects) {
  return [...projects]
    .sort((a, b) => {
      if (a.dateIso !== b.dateIso) {
        return a.dateIso < b.dateIso ? -1 : 1;
      }
      if (a.file === b.file) {
        return 0;
      }
      return a.file < b.file ? -1 : 1;
    })
    .reverse();
}

const FRONT_MATTER = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function readDocument(filePath) {
  const raw = readFileSync(filePath, 'utf8');
  const match = FRONT_MATTER.exec(raw);
  if (!match) {
    throw new Error(`Missing front matter: ${filePath}`);
  }
  const data = load(match[1]) ?? {};
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`Front matter must be a mapping: ${filePath}`);
  }
  return { data, body: match[2] };
}

function renderMarkdown(body) {
  const trimmed = body.trim();
  return trimmed ? marked.parse(trimmed, { gfm: true, async: false }).trim() : '';
}

function readYaml(name) {
  return load(readFileSync(join(CONTENT_DIR, 'data', `${name}.yml`), 'utf8'));
}

function listFiles(dir, extension) {
  const path = join(CONTENT_DIR, dir);
  if (!existsSync(path)) {
    return [];
  }
  return readdirSync(path)
    .filter((name) => name.endsWith(extension))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

const asStringArray = (value) => (Array.isArray(value) ? value.map((v) => String(v).trim()) : []);

function buildProjects() {
  const projects = listFiles('projects', '.md').map((fileName) => {
    const file = basename(fileName, '.md');
    const { data, body } = readDocument(join(CONTENT_DIR, 'projects', fileName));
    const dateIso = parseProjectDate(data.date, fileName);
    return {
      file,
      url: `/projects/${file}.html`,
      title: data.title ? String(data.title) : titleizeSlug(file),
      name: data.name ? String(data.name) : '',
      description: data.description ? String(data.description) : '',
      github: data.github ? String(data.github) : '',
      topics: asStringArray(data.topics),
      tech: asStringArray(data.tech),
      tags: asStringArray(data.tags),
      image: data.image ? String(data.image) : '',
      show: data.show === true,
      flagship: data.flagship === true,
      dateIso,
      dateDisplay: formatLongDate(dateIso),
      contentHtml: renderMarkdown(body),
    };
  });
  return sortProjects(projects);
}

function buildAuthors() {
  return listFiles('authors', '.md').map((fileName) => {
    const file = basename(fileName, '.md');
    const { data, body } = readDocument(join(CONTENT_DIR, 'authors', fileName));
    return {
      file,
      url: `/authors/${file}.html`,
      shortName: String(data.short_name ?? file),
      name: String(data.name ?? titleizeSlug(file)),
      position: data.position ? String(data.position) : '',
      contentHtml: renderMarkdown(body),
    };
  });
}

function buildPosts() {
  const posts = listFiles('posts', '.md').map((fileName) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/.exec(fileName);
    if (!m) {
      throw new Error(`Post file name must be YYYY-MM-DD-slug.md: ${fileName}`);
    }
    const [, year, month, day, slug] = m;
    const dateIso = toIso(Number(year), Number(month), Number(day));
    if (!dateIso) {
      throw new Error(`Invalid date in post file name: ${fileName}`);
    }
    const { data, body } = readDocument(join(CONTENT_DIR, 'posts', fileName));
    const contentHtml = renderMarkdown(body);
    const firstBlock = /^[\s\S]*?<\/p>/.exec(contentHtml);
    return {
      slug,
      url: `/${year}/${month}/${day}/${slug}.html`,
      year,
      month,
      day,
      fileName: `${slug}.html`,
      title: data.title ? String(data.title) : titleizeSlug(slug),
      author: data.author ? String(data.author) : '',
      layout: 'post',
      dateIso,
      dateDisplay: formatDateToString(dateIso),
      excerptHtml: firstBlock ? firstBlock[0] : contentHtml,
      contentHtml,
    };
  });
  return posts.sort((a, b) => {
    if (a.dateIso !== b.dateIso) {
      return a.dateIso < b.dateIso ? 1 : -1;
    }
    return a.slug < b.slug ? 1 : a.slug > b.slug ? -1 : 0;
  });
}

function buildMarkdownPage(name) {
  const { data, body } = readDocument(join(CONTENT_DIR, 'pages', `${name}.md`));
  return {
    title: data.title ? String(data.title) : titleizeSlug(name),
    contentHtml: renderMarkdown(body),
  };
}

export function buildSiteContent() {
  return {
    bioItems: readYaml('bio_items'),
    domains: readYaml('domains'),
    leftNavigation: readYaml('left_navigation'),
    rightNavigation: readYaml('right_navigation').map((item) => ({
      ...item,
      show: item.show === true,
    })),
    tags: readYaml('tags'),
    projects: buildProjects(),
    authors: buildAuthors(),
    posts: buildPosts(),
    pages: { about: buildMarkdownPage('about') },
  };
}

const HTML_ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

/** Plain text for LLM grounding: no markdown syntax, images, or HTML. */
export function toPlainText(markdown) {
  const html = renderMarkdown(markdown);
  return html
    .replace(/<img[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => HTML_ENTITIES[entity])
    .replace(/\s+/g, ' ')
    .trim();
}

const optionalText = (value) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text ? text : null;
};

function dedupe(values) {
  const seen = new Set();
  return values.filter((value) => {
    const key = value.toLowerCase();
    if (!value || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/** Tech names ordered by how many projects use them, then alphabetically. */
function rankTech(projects) {
  const counts = new Map();
  for (const project of projects) {
    for (const tech of project.techStack) {
      const key = tech.toLowerCase();
      const entry = counts.get(key) ?? { name: tech, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .map((entry) => entry.name);
}

/**
 * Compact, UI-free facts for the JD matcher prompt. Only projects shown on the site are
 * included; their slugs (the file name used in /projects/<slug>.html) form the repoSlug allowlist.
 * challenge/outcome/business_impact are optional project front-matter keys.
 */
export function buildGroundingPayload(site = buildSiteContent()) {
  const projects = site.projects
    .filter((p) => p.show)
    .map((p) => {
      const { data } = readDocument(join(CONTENT_DIR, 'projects', `${p.file}.md`));
      return {
        slug: p.file,
        title: p.title,
        description: optionalText(p.description),
        techStack: dedupe(p.tech),
        challenge: optionalText(data.challenge),
        outcome: optionalText(data.outcome),
        businessImpact: optionalText(data.business_impact),
      };
    });
  const highlights = site.bioItems.map((item) => toPlainText(item.name));
  const years = highlights.map((text) => /(\d+)\+?\s*years/i.exec(text)).find(Boolean);
  return {
    candidate: {
      yearsOfExperience: years ? Number(years[1]) : null,
      coreStack: rankTech(projects),
      domains: site.domains.map((d) => d.name),
      highlights,
    },
    projects,
    repoSlugAllowlist: projects.map((p) => p.slug),
  };
}

function writeIfChanged(filePath, text) {
  if (existsSync(filePath) && readFileSync(filePath, 'utf8') === text) {
    return false;
  }
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, text, 'utf8');
  return true;
}

function main() {
  const content = buildSiteContent();
  const source =
    '// AUTO-GENERATED by scripts/build-content.mjs - DO NOT EDIT.\n' +
    "import type { SiteContent } from '../content.models';\n\n" +
    `export const SITE_CONTENT: SiteContent = ${JSON.stringify(content, null, 2)};\n`;
  const changed = writeIfChanged(OUTPUT_FILE, source);
  const grounding = buildGroundingPayload(content);
  const groundingJson = JSON.stringify(grounding, null, 2);
  writeIfChanged(GROUNDING_JSON_FILE, `${groundingJson}\n`);
  writeIfChanged(
    GROUNDING_TS_FILE,
    '// AUTO-GENERATED by scripts/build-content.mjs - DO NOT EDIT.\n' +
      "import type { GroundingPayload } from '../grounding.models';\n\n" +
      `export const GROUNDING_PAYLOAD: GroundingPayload = ${groundingJson};\n`,
  );
  console.log(
    `${changed ? 'Generated' : 'Up to date'}: ${content.projects.length} projects, ` +
      `${content.authors.length} authors, ${content.posts.length} posts, ` +
      `${grounding.repoSlugAllowlist.length} grounded projects.`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
