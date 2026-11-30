/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildSiteContent,
  formatDateToString,
  formatLongDate,
  parseProjectDate,
  sortProjects,
  titleizeSlug,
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
  assert.equal(dsa.dateDisplay, 'July 03, 2026');
  assert.equal(dsa.topics.length, 9);
  assert.deepEqual(content.projects.find((p) => p.file === '04_advanced-csharp').topics, []);
  assert.equal(content.posts[0].url, '/2018/08/22/carrots.html');
  const bananas = content.posts.find((p) => p.slug === 'bananas');
  assert.equal(bananas.title, 'Bananas');
  assert.equal(bananas.dateDisplay, '20 Aug 2018');
  assert.ok(bananas.contentHtml.includes('&#8220;plantains&#8221;'));
  assert.ok(bananas.contentHtml.includes('\u2013'));
});
