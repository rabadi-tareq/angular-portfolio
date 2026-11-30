/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { ProjectsSection } from './projects-section';

describe('ProjectsSection', () => {
  it('renders the visible projects newest first', async () => {
    await TestBed.configureTestingModule({ imports: [ProjectsSection] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectsSection);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('.underlined-title-container .title')?.textContent).toBe('Projects');
    const images = Array.from(root.querySelectorAll('.project-card-container .image img')).map(
      (img) => img.getAttribute('src'),
    );
    expect(images).toEqual([
      '/assets/images/projects/aspnet-core-showcase.png',
      '/assets/images/projects/dsa-in-csharp.png',
      '/assets/images/projects/blazor-showcase.png',
      '/assets/images/projects/web-api-showcase.png',
      '/assets/images/projects/advanced-csharp.png',
      '/assets/images/projects/porfolio.png',
      '/assets/images/projects/hacker-rank.png',
      '/assets/images/projects/advanced-sql.png',
    ]);
  });
});
