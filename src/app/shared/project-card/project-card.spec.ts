/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { Project } from '../../content/content.models';
import { SITE_CONTENT } from '../../content/generated/site-content';
import { ProjectCard } from './project-card';

describe('ProjectCard', () => {
  const project = SITE_CONTENT.projects.find((p) => p.file === 'showcase-blazor') as Project;
  let root: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProjectCard] }).compileComponents();
    const fixture = TestBed.createComponent(ProjectCard);
    fixture.componentRef.setInput('project', project);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  });

  it('renders tags with the tooltip text from tags.yml and the tag name as class', () => {
    const containers = root.querySelectorAll('.tooltip-container');
    expect(containers.length).toBe(2);
    expect(containers[0].getAttribute('data-tooltip')).toBe(SITE_CONTENT.tags['showcase']);
    expect(containers[0].querySelector('div')?.className).toContain('showcase');
    expect(containers[1].querySelector('div')?.textContent?.trim()).toBe('#openSource');
  });

  it('renders topics, the last-updated date and both action links', () => {
    expect(root.querySelectorAll('.topic .item').length).toBe(project.topics.length);
    expect(root.querySelector('.last-updated')?.textContent?.trim()).toBe(
      'Last Updated - June 01, 2026',
    );
    const buttons = root.querySelectorAll<HTMLAnchorElement>('.button-link');
    expect(buttons.length).toBe(2);
    expect(buttons[0].href).toBe(project.github);
  });
});
