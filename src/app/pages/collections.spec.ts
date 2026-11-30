/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';

describe('Collection pages', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  async function render(url: string): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness.routeNativeElement as HTMLElement;
  }

  it('PostPage links the author of the post', async () => {
    const root = await render('/2018/08/20/bananas.html');
    expect(root.querySelector('h1')?.textContent).toBe('Bananas');
    const link = root.querySelector('p a');
    expect(link?.getAttribute('href')).toBe('/authors/ted.html');
    expect(link?.textContent).toBe('Ted Doe');
  });

  it('AuthorPage lists the posts of the author newest first', async () => {
    const root = await render('/authors/jill.html');
    expect(root.querySelector('h1')?.textContent).toBe('Jill Smith');
    const posts = Array.from(root.querySelectorAll('li a')).map((a) => a.textContent);
    expect(posts).toEqual(['Carrots', 'Apples']);
  });

  it('shows the not-found content for unknown URLs', async () => {
    const root = await render('/does-not-exist');
    expect(root.querySelector('h1')?.textContent).toBe('Page not found');
  });
});
