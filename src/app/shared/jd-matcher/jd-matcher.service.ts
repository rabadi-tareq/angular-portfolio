/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subscription } from 'rxjs';
import { GROUNDING_PAYLOAD } from '../../content/generated/grounding-payload';
import {
  JD_MAX_LENGTH,
  JD_MIN_LENGTH,
  JdMatchRequest,
  JdMatchResponse,
} from '../../models/jd-matcher.models';

export const JD_MATCH_ENDPOINT = '/api/jd-match';
export const JD_MATCHER_STORAGE_KEY = 'jd_matcher_last_result';

export type JdMatcherStatus = 'idle' | 'loading' | 'success' | 'error';
export type JdMatcherErrorKind = 'rate-limit' | 'server' | 'network' | 'malformed';

export interface JdMatcherError {
  kind: JdMatcherErrorKind;
  message: string;
}

/** Returns a user-facing message, or null when the text is acceptable. */
export function validateJobDescription(text: string): string | null {
  const length = text.trim().length;
  if (length < JD_MIN_LENGTH) {
    return `Please paste at least ${JD_MIN_LENGTH} characters of the job description.`;
  }
  if (length > JD_MAX_LENGTH) {
    return `The job description is limited to ${JD_MAX_LENGTH.toLocaleString('en-US')} characters.`;
  }
  return null;
}

const isString = (value: unknown): value is string => typeof value === 'string';
const isNullableString = (value: unknown): value is string | null =>
  value === null || isString(value);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function everyItem(value: unknown, check: (item: Record<string, unknown>) => boolean): boolean {
  return Array.isArray(value) && value.every((item) => isRecord(item) && check(item));
}

export function isJdMatchResponse(value: unknown): value is JdMatchResponse {
  return (
    isRecord(value) &&
    typeof value['isJobDescription'] === 'boolean' &&
    isNullableString(value['rejectionReason']) &&
    isNullableString(value['summary']) &&
    everyItem(
      value['directMatches'],
      (i) =>
        isString(i['requirement']) && isString(i['evidence']) && isNullableString(i['repoSlug']),
    ) &&
    everyItem(
      value['transferable'],
      (i) => isString(i['requirement']) && isString(i['bridge']) && isNullableString(i['repoSlug']),
    ) &&
    everyItem(value['gaps'], (i) => isString(i['requirement']) && isString(i['context']))
  );
}

/** Replaces any repoSlug outside the allowlist with null so a broken link can never render. */
export function sanitizeRepoSlugs(
  response: JdMatchResponse,
  allowlist: readonly string[] = GROUNDING_PAYLOAD.repoSlugAllowlist,
): JdMatchResponse {
  const clean = (slug: string | null) => (slug !== null && allowlist.includes(slug) ? slug : null);
  return {
    ...response,
    directMatches: response.directMatches.map((i) => ({ ...i, repoSlug: clean(i.repoSlug) })),
    transferable: response.transferable.map((i) => ({ ...i, repoSlug: clean(i.repoSlug) })),
  };
}

const ERROR_MESSAGES: Record<JdMatcherErrorKind, string> = {
  'rate-limit': 'Too many requests right now. Please wait a moment and try again.',
  server: 'The matcher is temporarily unavailable. Please try again shortly.',
  network: 'Could not reach the matcher. Check your connection and try again.',
  malformed: 'The matcher returned an unexpected response. Please try again.',
};

function toError(kind: JdMatcherErrorKind): JdMatcherError {
  return { kind, message: ERROR_MESSAGES[kind] };
}

function errorKindFor(error: unknown): JdMatcherErrorKind {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 429) {
      return 'rate-limit';
    }
    if (error.status === 0) {
      return 'network';
    }
  }
  return 'server';
}

@Injectable({ providedIn: 'root' })
export class JdMatcherService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _status = signal<JdMatcherStatus>('idle');
  private readonly _result = signal<JdMatchResponse | null>(null);
  private readonly _error = signal<JdMatcherError | null>(null);
  private lastJobDescription: string | null = null;
  private request: Subscription | null = null;

  readonly status = this._status.asReadonly();
  readonly result = this._result.asReadonly();
  readonly error = this._error.asReadonly();

  constructor() {
    this.hydrate();
  }

  /** Starts an analysis. Returns a validation message (and does nothing) if the text is invalid. */
  analyze(jobDescription: string): string | null {
    const validation = validateJobDescription(jobDescription);
    if (validation) {
      return validation;
    }
    this.lastJobDescription = jobDescription.trim();
    this.send(this.lastJobDescription);
    return null;
  }

  /** Re-sends the last valid job description from this session. */
  retry(): boolean {
    if (this.lastJobDescription === null) {
      return false;
    }
    this.send(this.lastJobDescription);
    return true;
  }

  clear(): void {
    this.request?.unsubscribe();
    this.request = null;
    this.lastJobDescription = null;
    this._status.set('idle');
    this._result.set(null);
    this._error.set(null);
    this.storage()?.removeItem(JD_MATCHER_STORAGE_KEY);
  }

  private send(jobDescription: string): void {
    this.request?.unsubscribe();
    this._status.set('loading');
    this._result.set(null);
    this._error.set(null);
    this.storage()?.removeItem(JD_MATCHER_STORAGE_KEY);
    const body: JdMatchRequest = { jobDescription };
    this.request = this.http.post<unknown>(JD_MATCH_ENDPOINT, body).subscribe({
      next: (response) => {
        if (!isJdMatchResponse(response)) {
          this.fail('malformed');
          return;
        }
        const result = sanitizeRepoSlugs(response);
        this._result.set(result);
        this._status.set('success');
        this.persist(result);
      },
      error: (error: unknown) => this.fail(errorKindFor(error)),
    });
  }

  private fail(kind: JdMatcherErrorKind): void {
    this._error.set(toError(kind));
    this._status.set('error');
  }

  private storage(): Storage | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      return sessionStorage;
    } catch {
      return null;
    }
  }

  private persist(result: JdMatchResponse): void {
    try {
      this.storage()?.setItem(JD_MATCHER_STORAGE_KEY, JSON.stringify(result));
    } catch {
      // Storage can be full or blocked; the in-memory result still works.
    }
  }

  private hydrate(): void {
    try {
      const raw = this.storage()?.getItem(JD_MATCHER_STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed: unknown = JSON.parse(raw);
      if (isJdMatchResponse(parsed)) {
        this._result.set(sanitizeRepoSlugs(parsed));
        this._status.set('success');
      } else {
        this.storage()?.removeItem(JD_MATCHER_STORAGE_KEY);
      }
    } catch {
      this.storage()?.removeItem(JD_MATCHER_STORAGE_KEY);
    }
  }
}
