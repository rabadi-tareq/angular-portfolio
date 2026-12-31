/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { mergeMap, of, throwError, timer } from 'rxjs';
import { GROUNDING_PAYLOAD } from '../../content/generated/grounding-payload';
import { JdMatchRequest, JdMatchResponse } from '../../models/jd-matcher.models';
import { JD_MATCH_ENDPOINT } from './jd-matcher.service';

export const MOCK_DELAY_MS = 1200;
export const MOCK_NON_JD = '[MOCK_NON_JD]';
export const MOCK_RATE_LIMIT = '[MOCK_RATE_LIMIT]';
export const MOCK_SERVER_ERROR = '[MOCK_SERVER_ERROR]';

/** Deliberately outside the allowlist so the UI sanitization path stays exercised. */
export const MOCK_INVALID_SLUG = 'definitely-not-a-real-project';

export function buildMockMatch(allowlist: readonly string[] = GROUNDING_PAYLOAD.repoSlugAllowlist) {
  const slug = (index: number) => allowlist[index] ?? null;
  const response: JdMatchResponse = {
    isJobDescription: true,
    rejectionReason: null,
    summary:
      'Strong fit for a senior full-stack role: 15+ years of .NET and Angular delivery, with hands-on cloud and data experience. Some specialized platform requirements are not covered directly.',
    directMatches: [
      {
        requirement: '10+ years of C# and ASP.NET Core experience',
        evidence: 'Built and maintain multiple ASP.NET Core Web API and Blazor showcase projects.',
        repoSlug: slug(0),
      },
      {
        requirement: 'Advanced T-SQL and relational data modeling',
        evidence: 'Window functions, CTEs, indexing and performance tuning across SQL Server work.',
        repoSlug: slug(1),
      },
    ],
    transferable: [
      {
        requirement: 'Experience with React',
        bridge: 'Deep Angular and TypeScript experience carries over to component-driven React.',
        repoSlug: slug(2),
      },
      {
        requirement: 'Kubernetes-based deployments',
        bridge: 'CI/CD and cloud hosting experience maps to container orchestration concepts.',
        repoSlug: MOCK_INVALID_SLUG,
      },
    ],
    gaps: [
      {
        requirement: 'Production Kafka operations',
        context: 'No hands-on production Kafka experience; strong with queues and async messaging.',
      },
    ],
  };
  return response;
}

export function buildMockNonJd(): JdMatchResponse {
  return {
    isJobDescription: false,
    rejectionReason:
      'This looks like general text rather than a job description. Paste the role responsibilities and requirements instead.',
    summary: null,
    directMatches: [],
    transferable: [],
    gaps: [],
  };
}

/** Answers POST /api/jd-match locally. Markers in the job description pick the scenario. */
export function createMockJdInterceptor(delayMs: number): HttpInterceptorFn {
  return (req, next) => {
    if (req.method !== 'POST' || !req.url.endsWith(JD_MATCH_ENDPOINT)) {
      return next(req);
    }
    const text = (req.body as Partial<JdMatchRequest> | null)?.jobDescription ?? '';
    const fail = (status: number, statusText: string) =>
      timer(delayMs).pipe(
        mergeMap(() =>
          throwError(() => new HttpErrorResponse({ url: req.url, status, statusText })),
        ),
      );

    if (text.includes(MOCK_RATE_LIMIT)) {
      return fail(429, 'Too Many Requests');
    }
    if (text.includes(MOCK_SERVER_ERROR)) {
      return fail(503, 'Service Unavailable');
    }
    const body = text.includes(MOCK_NON_JD) ? buildMockNonJd() : buildMockMatch();
    return timer(delayMs).pipe(
      mergeMap(() => of(new HttpResponse({ status: 200, url: req.url, body }))),
    );
  };
}

export const mockJdInterceptor = createMockJdInterceptor(MOCK_DELAY_MS);
