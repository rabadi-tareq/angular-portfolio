/*
 * SPDX-License-Identifier: gpl-3.0
 */

/** Placeholder content shared by every project until real per-project content exists. */
export const FAST_TRACK_ITEMS = [
  {
    label: 'Challenge',
    text: 'Legacy pipeline bottlenecked at 40% ingestion capacity, dropping critical sensor telemetry during high-load peaks.',
  },
  {
    label: 'Outcome',
    text: 'Scaled throughput to 10,000+ msgs/sec, reducing end-to-end processing latency to <50ms with zero data loss.',
  },
  {
    label: 'Business Impact',
    text: 'Enabled real-time predictive maintenance, cutting operational downtime by 35% and cloud infrastructure spend by 22%.',
  },
];

export const ARCHITECTURE_FLOW = [
  'Angular 22 UI',
  'Azure API Gateway',
  'Apache Kafka',
  '.NET 10 Workers',
  'Cosmos DB',
];

export const ENGINEERING_DECISIONS = [
  {
    choice: 'Messaging backbone',
    tech: 'Apache Kafka',
    rationale:
      'A durable, partitioned log gives replay and horizontal scale; it costs more to operate than a managed queue.',
  },
  {
    choice: 'Persistence',
    tech: 'Azure Cosmos DB',
    rationale:
      'Low-latency reads and elastic throughput; higher cost and request-unit tuning compared with a relational store.',
  },
  {
    choice: 'Processing model',
    tech: '.NET 10 worker services',
    rationale:
      'Strong typing and high async throughput; needs deliberate back-pressure and retry handling.',
  },
  {
    choice: 'API edge',
    tech: 'Azure API Gateway',
    rationale:
      'Central authentication, throttling and routing; adds one network hop to every request.',
  },
];

export interface PageSection {
  id: string;
  label: string;
}

export const PAGE_SECTIONS: PageSection[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'fast-track', label: 'Fast Track' },
  { id: 'architecture', label: 'Architecture & Design' },
  { id: 'decisions', label: 'Crucial Engineering Decisions' },
];
