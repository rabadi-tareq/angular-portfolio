/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Project } from '../../content/content.models';
import { SITE_CONTENT } from '../../content/generated/site-content';
import { ProjectCard } from './project-card';

describe('ProjectCard', () => {
  const project = SITE_CONTENT.projects.find((p) => p.file === 'showcase-blazor') as Project;
  let root: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCard],
      providers: [provideRouter([])],
    }).compileComponents();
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

  it('is large by default and switches to the small size on request', async () => {
    const container = () => root.querySelector('.project-card-container');
    expect(container()?.classList.contains('size-small')).toBe(false);

    const fixture = TestBed.createComponent(ProjectCard);
    fixture.componentRef.setInput('project', project);
    fixture.componentRef.setInput('size', 'small');
    await fixture.whenStable();
    const small = fixture.nativeElement as HTMLElement;
    expect(small.querySelector('.project-card-container')?.classList.contains('size-small')).toBe(
      true,
    );
  });

  it('is compact by default and shows the details when `detailed` is set', async () => {
    const container = () => root.querySelector('.project-card-container');
    expect(container()?.classList.contains('detailed')).toBe(false);

    const fixture = TestBed.createComponent(ProjectCard);
    fixture.componentRef.setInput('project', project);
    fixture.componentRef.setInput('detailed', true);
    await fixture.whenStable();
    const detailed = fixture.nativeElement as HTMLElement;
    expect(detailed.querySelector('.project-card-container')?.classList.contains('detailed')).toBe(
      true,
    );
  });

  it('links the card to the project detail page (not GitHub)', () => {
    const link = root.querySelector<HTMLAnchorElement>('.card-link');
    expect(link?.getAttribute('href')).toBe(project.url);
    expect(link?.getAttribute('aria-label')).toBe(`View details: ${project.title}`);
    expect(link?.hasAttribute('target')).toBe(false);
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
