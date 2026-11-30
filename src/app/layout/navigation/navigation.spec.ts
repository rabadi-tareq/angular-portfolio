/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navigation } from './navigation';

describe('Navigation', () => {
  let root: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navigation],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Navigation);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  });

  it('renders the download links with their exact hrefs', () => {
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('.left-nav a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/assets/downloads/Tareq Rabadi Resume.docx',
      '/assets/downloads/SkillSet.pdf',
    ]);
    expect(links.every((a) => a.target === '_blank')).toBe(true);
  });

  it('renders only the right navigation items flagged show: true', () => {
    const labels = Array.from(root.querySelectorAll('.right-nav a')).map((a) =>
      a.textContent?.trim(),
    );
    expect(labels).toEqual(['Home', 'Skills', 'Projects', 'Experience', 'Education']);
  });
});
