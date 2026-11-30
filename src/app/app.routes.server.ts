/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { RenderMode, ServerRoute } from '@angular/ssr';
import { SITE_CONTENT } from './content/generated/site-content';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'projects/:file',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SITE_CONTENT.projects.map((p) => ({ file: `${p.file}.html` })),
  },
  {
    path: 'authors/:file',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SITE_CONTENT.authors.map((a) => ({ file: `${a.file}.html` })),
  },
  {
    path: ':year/:month/:day/:file',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      SITE_CONTENT.posts.map((p) => ({
        year: p.year,
        month: p.month,
        day: p.day,
        file: p.fileName,
      })),
  },
  { path: '**', renderMode: RenderMode.Prerender },
];
