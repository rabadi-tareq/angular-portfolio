/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSiteContent } from './build-content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BROWSER_DIR = join(ROOT, 'dist', 'angular-portolfio', 'browser');

const rel = (p) => relative(BROWSER_DIR, p).split('\\').join('/');

/** Replaces every "<name>.html/index.html" directory with a plain "<name>.html" file. */
function flattenHtmlDirectories(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (!statSync(full).isDirectory()) {
      continue;
    }
    flattenHtmlDirectories(full);
    const index = join(full, 'index.html');
    if (entry.endsWith('.html') && existsSync(index)) {
      const html = readFileSync(index);
      rmSync(full, { recursive: true, force: true });
      writeFileSync(full, html);
      console.log(`flattened ${rel(full)}/index.html -> ${rel(full)}`);
    }
  }
}

function expectedFiles() {
  const site = buildSiteContent();
  const pages = [
    'about',
    'blog',
    'staff',
    'skills',
    'projects',
    'experience',
    'certifications',
    'education',
  ].map((name) => `pages/${name}.html`);
  return [
    'index.html',
    '404.html',
    'CNAME',
    ...pages,
    ...site.projects.map((p) => `projects/${p.file}.html`),
    ...site.authors.map((a) => `authors/${a.file}.html`),
    ...site.posts.map((p) => `${p.year}/${p.month}/${p.day}/${p.fileName}`),
  ];
}

function main() {
  if (!existsSync(BROWSER_DIR)) {
    throw new Error(`Build output not found: ${BROWSER_DIR}`);
  }

  flattenHtmlDirectories(BROWSER_DIR);

  const notFoundDir = join(BROWSER_DIR, '404');
  if (existsSync(join(notFoundDir, 'index.html'))) {
    writeFileSync(join(BROWSER_DIR, '404.html'), readFileSync(join(notFoundDir, 'index.html')));
    rmSync(notFoundDir, { recursive: true, force: true });
    console.log('moved 404/index.html -> 404.html');
  }

  const missing = expectedFiles().filter((file) => {
    const full = join(BROWSER_DIR, file);
    return !existsSync(full) || !statSync(full).isFile();
  });
  if (missing.length > 0) {
    console.error(`Missing expected output files:\n  ${missing.join('\n  ')}`);
    process.exit(1);
  }
  console.log('All expected static files are present.');
}

main();
