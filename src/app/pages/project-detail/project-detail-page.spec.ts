/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { SITE_CONTENT } from '../../content/generated/site-content';
import { ProjectDetailPage } from './project-detail-page';

describe('ProjectDetailPage', () => {
  const project = SITE_CONTENT.projects.find((p) => p.file === 'showcase-blazor')!;
  let fixture: ComponentFixture<ProjectDetailPage>;
  let root: HTMLElement;
  let scrollIntoView: ReturnType<typeof vi.fn>;

  async function render(file: string) {
    fixture = TestBed.createComponent(ProjectDetailPage);
    fixture.componentRef.setInput('file', file);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  }

  const sectionButton = (id: string) =>
    root.querySelector<HTMLButtonElement>(`#${id} .toggle`) as HTMLButtonElement;
  const tocLink = (label: string) =>
    Array.from(root.querySelectorAll<HTMLAnchorElement>('.toc a')).find(
      (a) => a.textContent?.trim() === label,
    ) as HTMLAnchorElement;

  beforeEach(async () => {
    scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView as unknown as Element['scrollIntoView'];
    await TestBed.configureTestingModule({
      imports: [ProjectDetailPage],
      providers: [provideRouter([])],
    }).compileComponents();
    await render(`${project.file}.html`);
  });

  afterEach(() => document.body.classList.remove('project-dark'));

  it('is routed at projects/:file', () => {
    expect(routes.find((r) => r.path === 'projects/:file')?.component).toBe(ProjectDetailPage);
    expect(project.url).toBe(`/projects/${project.file}.html`);
  });

  it('resolves the project from the route param and links back to the projects page', () => {
    expect(root.querySelector('h1')?.textContent).toBe(project.title);
    expect(root.querySelector('.back')?.textContent).toContain('Back to Projects');
    expect(root.querySelector('.back')?.getAttribute('href')).toBe('/pages/projects.html');
    expect(document.body.classList.contains('project-dark')).toBe(true);
  });

  it('shows the not-found page for an unknown project', async () => {
    await render('does-not-exist.html');
    expect(root.querySelector('app-not-found-page')).not.toBeNull();
    expect(root.querySelector('.page')).toBeNull();
    expect(document.body.classList.contains('project-dark')).toBe(false);
  });

  it('binds the real description, topics and GitHub link', () => {
    expect(root.querySelector('.description')?.textContent).toBe(project.description);
    const pills = Array.from(root.querySelectorAll('.stack li')).map((li) => li.textContent);
    expect(pills).toEqual(project.topics);

    const github = root.querySelector<HTMLAnchorElement>('.actions a') as HTMLAnchorElement;
    expect(github.textContent?.trim()).toBe('View GitHub');
    expect(github.href).toBe(project.github);
    expect(github.target).toBe('_blank');
    expect(github.rel).toBe('noopener noreferrer');
  });

  it('has an enabled, inert Launch Demo button', () => {
    const demo = root.querySelector<HTMLButtonElement>('.actions button') as HTMLButtonElement;
    expect(demo.textContent?.trim()).toBe('Launch Demo');
    expect(demo.type).toBe('button');
    expect(demo.disabled).toBe(false);
    demo.click();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('renders the Fast Track card with its three bullets', () => {
    const card = root.querySelector('#fast-track') as HTMLElement;
    expect(card.querySelector('h2')?.textContent).toBe('Fast Track');
    expect(card.textContent).not.toContain('Recruiter');
    const labels = Array.from(card.querySelectorAll('li strong')).map((s) => s.textContent);
    expect(labels).toEqual(['Challenge:', 'Outcome:', 'Business Impact:']);
  });

  it('lists the four sections in the table of contents with Overview active', () => {
    expect(root.querySelector('.toc h2')?.textContent).toBe('ON THIS PAGE');
    const links = Array.from(root.querySelectorAll('.toc a')).map((a) => a.textContent?.trim());
    expect(links).toEqual([
      'Overview',
      'Fast Track',
      'Architecture & Design',
      'Crucial Engineering Decisions',
    ]);
    expect(tocLink('Overview').classList.contains('active')).toBe(true);
  });

  it('expands a collapsed accordion before scrolling when its TOC link is clicked', async () => {
    expect(sectionButton('decisions').getAttribute('aria-expanded')).toBe('true');
    sectionButton('decisions').click();
    await fixture.whenStable();
    expect(sectionButton('decisions').getAttribute('aria-expanded')).toBe('false');

    tocLink('Crucial Engineering Decisions').click();
    await fixture.whenStable();

    expect(sectionButton('decisions').getAttribute('aria-expanded')).toBe('true');
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(tocLink('Crucial Engineering Decisions').classList.contains('active')).toBe(true);
  });

  it('keeps an open accordion open and scrolls to plain sections', async () => {
    tocLink('Architecture & Design').click();
    tocLink('Fast Track').click();
    await fixture.whenStable();

    expect(sectionButton('architecture').getAttribute('aria-expanded')).toBe('true');
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(tocLink('Fast Track').classList.contains('active')).toBe(true);
  });
});
