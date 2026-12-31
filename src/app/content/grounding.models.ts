/*
 * SPDX-License-Identifier: gpl-3.0
 */

export interface GroundingCandidate {
  yearsOfExperience: number | null;
  coreStack: string[];
  domains: string[];
  highlights: string[];
}

export interface GroundingProject {
  /** Project file name; the page lives at /projects/<slug>.html. */
  slug: string;
  title: string;
  description: string | null;
  techStack: string[];
  challenge: string | null;
  outcome: string | null;
  businessImpact: string | null;
}

/** Shape of the generated grounding-payload.json. */
export interface GroundingPayload {
  candidate: GroundingCandidate;
  projects: GroundingProject[];
  repoSlugAllowlist: string[];
}
