/*
 * SPDX-License-Identifier: gpl-3.0
 */
import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { GROUNDING_PAYLOAD } from '../../content/generated/grounding-payload';
import { JdMatchResponse } from '../../models/jd-matcher.models';
import { JD_MATCH_ENDPOINT, isJdMatchResponse, sanitizeRepoSlugs } from './jd-matcher.service';
import {
  MOCK_INVALID_SLUG,
  MOCK_NON_JD,
  MOCK_RATE_LIMIT,
  MOCK_SERVER_ERROR,
  createMockJdInterceptor,
} from './jd-mock.interceptor';

const BASE_JD = 'Senior engineer needed with strong C# and Angular skills. '.repeat(2);

describe('mock JD interceptor', () => {
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([createMockJdInterceptor(0)]))],
    });
    http = TestBed.inject(HttpClient);
  });

  const post = (jobDescription: string) =>
    firstValueFrom(http.post<JdMatchResponse>(JD_MATCH_ENDPOINT, { jobDescription }));

  it('returns a full match with valid slugs and one invalid slug by default', async () => {
    const body = await post(BASE_JD);
    expect(isJdMatchResponse(body)).toBe(true);
    expect(body.isJobDescription).toBe(true);
    const slugs = [...body.directMatches, ...body.transferable].map((i) => i.repoSlug);
    expect(slugs).toContain(MOCK_INVALID_SLUG);
    expect(slugs.filter((s) => s && s !== MOCK_INVALID_SLUG).length).toBeGreaterThan(0);

    const clean = sanitizeRepoSlugs(body);
    for (const slug of [...clean.directMatches, ...clean.transferable].map((i) => i.repoSlug)) {
      expect(slug === null || GROUNDING_PAYLOAD.repoSlugAllowlist.includes(slug)).toBe(true);
    }
  });

  it('returns a rejection for [MOCK_NON_JD]', async () => {
    const body = await post(`${BASE_JD} ${MOCK_NON_JD}`);
    expect(body.isJobDescription).toBe(false);
    expect(body.rejectionReason).toBeTruthy();
  });

  it('fails with 429 for [MOCK_RATE_LIMIT]', async () => {
    const error = await post(`${BASE_JD} ${MOCK_RATE_LIMIT}`).catch((e) => e);
    expect(error).toBeInstanceOf(HttpErrorResponse);
    expect(error.status).toBe(429);
  });

  it('fails with 503 for [MOCK_SERVER_ERROR]', async () => {
    const error = await post(`${BASE_JD} ${MOCK_SERVER_ERROR}`).catch((e) => e);
    expect(error.status).toBe(503);
  });
});
