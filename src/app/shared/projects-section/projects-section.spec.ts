/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProjectsSection } from './projects-section';

describe('ProjectsSection', () => {
  it('renders the four flagship projects and a link to all projects', async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsSection],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(ProjectsSection);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelectorAll('.project-card-container').length).toBe(4);
    const images = Array.from(root.querySelectorAll('.project-card-container .image img')).map(
      (img) => img.getAttribute('src'),
    );
    expect(images).toEqual([
      '/assets/images/projects/aspnet-core-showcase.png',
      '/assets/images/projects/dsa-in-csharp.png',
      '/assets/images/projects/blazor-showcase.png',
      '/assets/images/projects/web-api-showcase.png',
    ]);
    expect(root.querySelector('.project-card-container.size-small')).toBeNull();
    expect(root.querySelector('a.view-all')?.getAttribute('href')).toBe('/pages/projects.html');
  });
});
