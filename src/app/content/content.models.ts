/*
 * SPDX-License-Identifier: gpl-3.0
 */

export interface NavLink {
  name: string;
  link: string;
}

export interface RightNavLink extends NavLink {
  show: boolean;
}

export interface NamedItem {
  name: string;
}

export interface Project {
  /** Basename without extension, e.g. "showcase-blazor". */
  file: string;
  /** "/projects/<file>.html" */
  url: string;
  title: string;
  name: string;
  description: string;
  github: string;
  /** Rendered on the project card. */
  topics: string[];
  /** Legacy front-matter field; kept for completeness, not rendered. */
  tech: string[];
  tags: string[];
  image: string;
  show: boolean;
  /** Featured in the Home page's flagship row. */
  flagship: boolean;
  /** "YYYY-MM-DD" */
  dateIso: string;
  /** e.g. "July 03, 2026" */
  dateDisplay: string;
  contentHtml: string;
}

export interface Author {
  file: string;
  url: string;
  shortName: string;
  name: string;
  position: string;
  contentHtml: string;
}

export interface Post {
  slug: string;
  url: string;
  year: string;
  month: string;
  day: string;
  /** "<slug>.html" */
  fileName: string;
  title: string;
  /** Author short name, e.g. "ted". */
  author: string;
  layout: 'post';
  dateIso: string;
  /** e.g. "20 Aug 2018" */
  dateDisplay: string;
  excerptHtml: string;
  contentHtml: string;
}

export interface MarkdownPage {
  title: string;
  contentHtml: string;
}

export interface SiteContent {
  bioItems: NamedItem[];
  domains: NamedItem[];
  leftNavigation: NavLink[];
  rightNavigation: RightNavLink[];
  tags: Record<string, string>;
  /** All projects, newest first. */
  projects: Project[];
  authors: Author[];
  /** Newest first. */
  posts: Post[];
  pages: { about: MarkdownPage };
}
