/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContentStore } from '../../content/content-store';
import { ProjectsPage } from './projects-page';

describe('ProjectsPage', () => {
  let root: HTMLElement;
  let store: ContentStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsPage],
      providers: [provideRouter([])],
    }).compileComponents();
    store = TestBed.inject(ContentStore);
    const fixture = TestBed.createComponent(ProjectsPage);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  });

  it('shows the hero, the filter sidebar and one full-width detailed card per visible project', () => {
    expect(root.querySelector('.hero h1')?.textContent).toBe('Projects');
    expect(root.querySelector('.hero .hero-art')?.getAttribute('alt')).toBe('');
    expect(root.querySelector('.filter h2')?.textContent).toBe('Filter');
    expect(root.querySelector('.filter .search')?.getAttribute('placeholder')).toBe('Find a topic');

    const cards = root.querySelectorAll('.grid .project-card-container');
    expect(cards.length).toBe(store.visibleProjects.length);
    expect(
      Array.from(cards).every(
        (c) => c.classList.contains('size-fill') && c.classList.contains('detailed'),
      ),
    ).toBe(true);
    expect(root.querySelector('.count')?.textContent).toContain(`${cards.length}`);
  });

  it('groups the filter into Technology, Languages and Domains checkboxes and has no sort dropdown', () => {
    const groups = Array.from(root.querySelectorAll('.filter .group')).map((g) => ({
      title: g.querySelector('h3')?.textContent,
      items: Array.from(g.querySelectorAll('label')).map((l) => l.textContent?.trim()),
    }));
    expect(groups.map((g) => g.title)).toEqual(['Technology', 'Languages', 'Domains']);
    expect(groups.map((g) => g.items.length)).toEqual([8, 5, 5]);
    expect(groups[0].items[0]).toBe('ASP.NET');
    expect(groups[2].items[4]).toBe('Visual Studio Extensions');
    expect(root.querySelectorAll('.filter input[type="checkbox"]').length).toBe(18);

    expect(root.querySelector('select')).toBeNull();
  });

  it('opens each project detail page from its card', () => {
    const hrefs = Array.from(root.querySelectorAll('.grid .card-link')).map((a) =>
      a.getAttribute('href'),
    );
    expect(hrefs).toEqual(store.visibleProjects.map((p) => p.url));
  });

  it('has no form, so the controls cannot reload the page', () => {
    expect(root.querySelector('form')).toBeNull();
  });
});
