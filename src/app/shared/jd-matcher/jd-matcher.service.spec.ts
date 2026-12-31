/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { JdMatchResponse } from '../../models/jd-matcher.models';
import {
  JD_MATCHER_STORAGE_KEY,
  JD_MATCH_ENDPOINT,
  JdMatcherService,
  isJdMatchResponse,
  sanitizeRepoSlugs,
  validateJobDescription,
} from './jd-matcher.service';

const VALID_JD = 'Senior engineer needed. '.repeat(5);

const RESPONSE: JdMatchResponse = {
  isJobDescription: true,
  rejectionReason: null,
  summary: 'Good fit.',
  directMatches: [
    { requirement: 'a', evidence: 'b', repoSlug: 'good-slug' },
    { requirement: 'c', evidence: 'd', repoSlug: 'bad-slug' },
  ],
  transferable: [{ requirement: 'e', bridge: 'f', repoSlug: null }],
  gaps: [{ requirement: 'g', context: 'h' }],
};

describe('validateJobDescription', () => {
  it('enforces the 50 to 12,000 character range on trimmed text', () => {
    expect(validateJobDescription('')).toBeTruthy();
    expect(validateJobDescription(' '.repeat(100))).toBeTruthy();
    expect(validateJobDescription('x'.repeat(49))).toBeTruthy();
    expect(validateJobDescription('x'.repeat(50))).toBeNull();
    expect(validateJobDescription('x'.repeat(12000))).toBeNull();
    expect(validateJobDescription('x'.repeat(12001))).toBeTruthy();
  });
});

describe('sanitizeRepoSlugs', () => {
  it('nulls slugs that are not on the allowlist', () => {
    const clean = sanitizeRepoSlugs(RESPONSE, ['good-slug']);
    expect(clean.directMatches.map((m) => m.repoSlug)).toEqual(['good-slug', null]);
    expect(clean.transferable[0].repoSlug).toBeNull();
  });
});

describe('isJdMatchResponse', () => {
  it('accepts valid payloads and rejects malformed ones', () => {
    expect(isJdMatchResponse(RESPONSE)).toBe(true);
    expect(isJdMatchResponse(null)).toBe(false);
    expect(isJdMatchResponse({ ...RESPONSE, gaps: 'nope' })).toBe(false);
    expect(isJdMatchResponse({ ...RESPONSE, isJobDescription: 'yes' })).toBe(false);
    expect(
      isJdMatchResponse({ ...RESPONSE, directMatches: [{ requirement: 'a', evidence: 1 }] }),
    ).toBe(false);
  });
});

describe('JdMatcherService', () => {
  let http: HttpTestingController;

  function setup(): JdMatcherService {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(JdMatcherService);
  }

  beforeEach(() => sessionStorage.clear());
  afterEach(() => http.verify());

  it('rejects invalid input without issuing a request', () => {
    const service = setup();
    expect(service.analyze('too short')).toBeTruthy();
    expect(service.status()).toBe('idle');
    http.expectNone(JD_MATCH_ENDPOINT);
  });

  it('posts the job description, sanitizes slugs and persists the result', () => {
    const service = setup();
    expect(service.analyze(`  ${VALID_JD}  `)).toBeNull();
    expect(service.status()).toBe('loading');

    const req = http.expectOne(JD_MATCH_ENDPOINT);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ jobDescription: VALID_JD.trim() });
    req.flush({
      ...RESPONSE,
      directMatches: [{ requirement: 'a', evidence: 'b', repoSlug: 'not-a-real-project' }],
    });

    expect(service.status()).toBe('success');
    expect(service.result()?.directMatches[0].repoSlug).toBeNull();
    const stored = JSON.parse(sessionStorage.getItem(JD_MATCHER_STORAGE_KEY) ?? 'null');
    expect(stored.summary).toBe('Good fit.');
  });

  it('hydrates the last result from sessionStorage', () => {
    sessionStorage.setItem(JD_MATCHER_STORAGE_KEY, JSON.stringify(RESPONSE));
    const service = setup();
    expect(service.status()).toBe('success');
    expect(service.result()?.summary).toBe('Good fit.');
  });

  it('discards corrupt stored data', () => {
    sessionStorage.setItem(JD_MATCHER_STORAGE_KEY, '{"nope":true}');
    const service = setup();
    expect(service.status()).toBe('idle');
    expect(sessionStorage.getItem(JD_MATCHER_STORAGE_KEY)).toBeNull();
  });

  it('maps 429, 503 and malformed bodies to errors, and retry re-sends', () => {
    const service = setup();

    service.analyze(VALID_JD);
    http.expectOne(JD_MATCH_ENDPOINT).flush('x', { status: 429, statusText: 'Too Many Requests' });
    expect(service.status()).toBe('error');
    expect(service.error()?.kind).toBe('rate-limit');

    expect(service.retry()).toBe(true);
    expect(service.status()).toBe('loading');
    http.expectOne(JD_MATCH_ENDPOINT).flush('x', { status: 503, statusText: 'Unavailable' });
    expect(service.error()?.kind).toBe('server');

    service.retry();
    http.expectOne(JD_MATCH_ENDPOINT).flush({ unexpected: true });
    expect(service.error()?.kind).toBe('malformed');
  });

  it('clear resets state and storage', () => {
    sessionStorage.setItem(JD_MATCHER_STORAGE_KEY, JSON.stringify(RESPONSE));
    const service = setup();
    service.clear();
    expect(service.status()).toBe('idle');
    expect(service.result()).toBeNull();
    expect(service.retry()).toBe(false);
    expect(sessionStorage.getItem(JD_MATCHER_STORAGE_KEY)).toBeNull();
  });
});
