/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { PageTitleStrategy } from './page-title-strategy';

@Component({ template: '' })
class Empty {}

describe('PageTitleStrategy', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: TitleStrategy, useClass: PageTitleStrategy },
      ],
    });
  });

  // RouterTestingHarness allows a single harness per test, so each test navigates once.
  async function titleAfterNavigating(url: string): Promise<string> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return TestBed.inject(Title).getTitle();
  }

  it('prefixes static page titles', async () => {
    expect(await titleAfterNavigating('/pages/about.html')).toBe('Tareq Rabadi - About');
  });

  it('resolves the title of a project', async () => {
    expect(await titleAfterNavigating('/projects/showcase-blazor.html')).toBe(
      'Tareq Rabadi - Showcase Blazor',
    );
  });

  it('resolves the title of a post', async () => {
    expect(await titleAfterNavigating('/2018/08/20/bananas.html')).toBe('Tareq Rabadi - Bananas');
  });

  it('resolves the title of an author', async () => {
    expect(await titleAfterNavigating('/authors/jill.html')).toBe('Tareq Rabadi - Jill Smith');
  });

  it('uses the not-found title for unknown documents', async () => {
    expect(await titleAfterNavigating('/projects/nope.html')).toBe('Tareq Rabadi - Page not found');
  });

  it('falls back to the bare site name when a route has no title', async () => {
    TestBed.inject(Router).resetConfig([{ path: 'x', component: Empty }]);
    expect(await titleAfterNavigating('/x')).toBe('Tareq Rabadi');
  });
});
