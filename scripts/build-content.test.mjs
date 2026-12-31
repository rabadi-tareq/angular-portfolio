/*
 * SPDX-License-Identifier: gpl-3.0
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildGroundingPayload,
  buildSiteContent,
  formatDateToString,
  formatLongDate,
  parseProjectDate,
  sortProjects,
  titleizeSlug,
  toPlainText,
} from './build-content.mjs';

test('parseProjectDate reads dd/mm/yyyy day first', () => {
  assert.equal(parseProjectDate('03/07/2026'), '2026-07-03');
  assert.equal(parseProjectDate('15/12/2025'), '2025-12-15');
});

test('parseProjectDate accepts ISO strings and Date objects', () => {
  assert.equal(parseProjectDate('2026-07-03'), '2026-07-03');
  assert.equal(parseProjectDate(new Date(Date.UTC(2026, 6, 3))), '2026-07-03');
});

test('parseProjectDate throws on invalid input', () => {
  assert.throws(() => parseProjectDate('31/02/2026', 'x.md'), /x\.md/);
  assert.throws(() => parseProjectDate(undefined, 'y.md'), /y\.md/);
});

test('date formatters mirror Liquid output', () => {
  assert.equal(formatLongDate('2026-07-03'), 'July 03, 2026');
  assert.equal(formatDateToString('2018-08-20'), '20 Aug 2018');
});

test('titleizeSlug only splits on hyphens', () => {
  assert.equal(titleizeSlug('showcase-blazor'), 'Showcase Blazor');
  assert.equal(titleizeSlug('0000_portfolio'), '0000_portfolio');
});

test('sortProjects is newest first and reverses file order on equal dates', () => {
  const sorted = sortProjects([
    { file: '0000_portfolio', dateIso: '2025-12-15' },
    { file: '04_advanced-csharp', dateIso: '2025-12-15' },
    { file: 'z-old', dateIso: '2020-01-01' },
    { file: 'new', dateIso: '2026-01-01' },
  ]);
  assert.deepEqual(
    sorted.map((p) => p.file),
    ['new', '04_advanced-csharp', '0000_portfolio', 'z-old'],
  );
});

test('buildSiteContent matches the repository content', () => {
  const content = buildSiteContent();
  assert.deepEqual(
    content.projects.filter((p) => p.show).map((p) => p.file),
    [
      'showcase-asp-net-core',
      'data-structures-and-algorithms-in-c-sharp',
      'showcase-blazor',
      '11_aspnet-core-web-api',
      '04_advanced-csharp',
      '0000_portfolio',
      '07_hacker-rank-and-leet-code-challenges',
      '05_advanced_t_sql',
    ],
  );
  const dsa = content.projects.find((p) => p.file === 'data-structures-and-algorithms-in-c-sharp');
  assert.deepEqual(
    content.projects.filter((p) => p.flagship).map((p) => p.file),
    [
      'showcase-asp-net-core',
      'data-structures-and-algorithms-in-c-sharp',
      'showcase-blazor',
      '11_aspnet-core-web-api',
    ],
  );
  assert.equal(dsa.dateDisplay, 'July 03, 2026');
  assert.equal(dsa.topics.length, 9);
  assert.deepEqual(content.projects.find((p) => p.file === '04_advanced-csharp').topics, []);
  assert.deepEqual(content.authors, []);
  assert.deepEqual(content.posts, []);
});

test('toPlainText strips markdown, images and HTML', () => {
  assert.equal(
    toPlainText(
      '# Title\n\nSome **bold** [link](http://x.y) text.\n\n![alt](/img.png)\n\n- one\n- two',
    ),
    'Title Some bold link text. one two',
  );
  assert.equal(toPlainText('Tom &amp; Jerry <b>x</b>'), 'Tom & Jerry x');
});

test('buildGroundingPayload only grounds visible projects and exposes their slugs', () => {
  const site = buildSiteContent();
  const payload = buildGroundingPayload(site);
  const visible = site.projects.filter((p) => p.show).map((p) => p.file);

  assert.deepEqual(payload.repoSlugAllowlist, visible);
  assert.deepEqual(
    payload.projects.map((p) => p.slug),
    visible,
  );
  assert.equal(payload.candidate.yearsOfExperience, 15);
  assert.ok(payload.candidate.coreStack.length > 0);
  assert.equal(
    new Set(payload.candidate.coreStack.map((t) => t.toLowerCase())).size,
    payload.candidate.coreStack.length,
  );
  assert.ok(payload.candidate.highlights.every((h) => !h.includes('<') && !h.includes('**')));
  for (const project of payload.projects) {
    assert.deepEqual(Object.keys(project), [
      'slug',
      'title',
      'description',
      'techStack',
      'challenge',
      'outcome',
      'businessImpact',
    ]);
  }
});
