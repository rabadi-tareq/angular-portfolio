/*
 * SPDX-License-Identifier: gpl-3.0
 */

/** Mirrors contracts/jd-matcher.schema.json; keep the two in sync. */
export const JD_MIN_LENGTH = 50;
export const JD_MAX_LENGTH = 12000;

export interface JdMatchRequest {
  jobDescription: string;
}

export interface DirectMatchItem {
  requirement: string;
  evidence: string;
  repoSlug: string | null;
}

export interface TransferableItem {
  requirement: string;
  bridge: string;
  repoSlug: string | null;
}

export interface GapItem {
  requirement: string;
  context: string;
}

export interface JdMatchResponse {
  isJobDescription: boolean;
  rejectionReason: string | null;
  summary: string | null;
  directMatches: DirectMatchItem[];
  transferable: TransferableItem[];
  gaps: GapItem[];
}
