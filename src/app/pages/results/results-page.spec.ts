/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { JdMatchResponse } from '../../models/jd-matcher.models';
import {
  JD_MATCHER_STORAGE_KEY,
  JdMatcherService,
} from '../../shared/jd-matcher/jd-matcher.service';
import { ResultsPage } from './results-page';

const SUCCESS: JdMatchResponse = {
  isJobDescription: true,
  rejectionReason: null,
  summary: 'Great fit overall.',
  directMatches: [{ requirement: 'C#', evidence: 'Ten years', repoSlug: null }],
  transferable: [{ requirement: 'React', bridge: 'Angular', repoSlug: null }],
  gaps: [{ requirement: 'Kafka', context: 'No production use' }],
};

describe('ResultsPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [ResultsPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(ResultsPage);
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the summary and all three sections from stored results', async () => {
    sessionStorage.setItem(JD_MATCHER_STORAGE_KEY, JSON.stringify(SUCCESS));
    const root = await render();
    const text = root.textContent ?? '';
    expect(text).toContain('Great fit overall.');
    expect(text).toContain('Direct match');
    expect(text).toContain('Transferable');
    expect(text).toContain("Gaps / Where I can't help");
    expect(root.querySelector('a.project-link')).toBeNull();
  });

  it('only links projects with a valid slug', async () => {
    const slug = (await import('../../content/generated/grounding-payload')).GROUNDING_PAYLOAD
      .repoSlugAllowlist[0];
    sessionStorage.setItem(
      JD_MATCHER_STORAGE_KEY,
      JSON.stringify({
        ...SUCCESS,
        directMatches: [
          { requirement: 'a', evidence: 'b', repoSlug: slug },
          { requirement: 'c', evidence: 'd', repoSlug: 'bogus-slug' },
        ],
      }),
    );
    const root = await render();
    const links = root.querySelectorAll('a.project-link');
    expect(links.length).toBe(1);
    expect(links[0].getAttribute('href')).toBe(`/projects/${slug}.html`);
  });

  it('shows the rejection banner with a Try another JD action', async () => {
    sessionStorage.setItem(
      JD_MATCHER_STORAGE_KEY,
      JSON.stringify({
        ...SUCCESS,
        isJobDescription: false,
        rejectionReason: 'Not a job description.',
        summary: null,
        directMatches: [],
        transferable: [],
        gaps: [],
      }),
    );
    const root = await render();
    expect(root.querySelector('.banner.rejection')?.textContent).toContain(
      'Not a job description.',
    );
    expect(root.textContent).toContain('Try another JD');
  });

  it('shows a skeleton while loading', async () => {
    const service = TestBed.inject(JdMatcherService);
    service.analyze('Senior engineer needed. '.repeat(5));
    const root = await render();
    expect(root.querySelector('.skeleton[aria-busy="true"]')).not.toBeNull();
  });

  it('shows an error with Retry on failures', async () => {
    const service = TestBed.inject(JdMatcherService);
    service.analyze('Senior engineer needed. '.repeat(5));
    const { HttpTestingController } = await import('@angular/common/http/testing');
    TestBed.inject(HttpTestingController)
      .expectOne('/api/jd-match')
      .flush('x', { status: 503, statusText: 'Unavailable' });
    const root = await render();
    expect(root.querySelector('.banner.error')).not.toBeNull();
    expect(Array.from(root.querySelectorAll('button')).map((b) => b.textContent?.trim())).toContain(
      'Retry',
    );
  });

  it('redirects to / when there is nothing to show', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    await render();
    expect(navigate).toHaveBeenCalledWith('/', { replaceUrl: true });
  });
});
