/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { Injectable } from '@angular/core';
import { Author, Post, Project } from './content.models';
import { SITE_CONTENT } from './generated/site-content';

@Injectable({ providedIn: 'root' })
export class ContentStore {
  readonly site = SITE_CONTENT;
  readonly visibleProjects = SITE_CONTENT.projects.filter((p) => p.show);
  readonly flagshipProjects = this.visibleProjects.filter((p) => p.flagship);
  readonly visibleRightNav = SITE_CONTENT.rightNavigation.filter((i) => i.show);

  /** `file` includes the ".html" suffix, as it appears in the URL. */
  projectByFile(file: string): Project | undefined {
    return this.site.projects.find((p) => `${p.file}.html` === file);
  }

  authorByFile(file: string): Author | undefined {
    return this.site.authors.find((a) => `${a.file}.html` === file);
  }

  authorByShortName(shortName: string): Author | undefined {
    return this.site.authors.find((a) => a.shortName === shortName);
  }

  postByUrl(url: string): Post | undefined {
    return this.site.posts.find((p) => p.url === url);
  }

  postsByAuthor(shortName: string): Post[] {
    return this.site.posts.filter((p) => p.author === shortName);
  }

  tagTooltip(tag: string): string {
    return this.site.tags[tag] ?? '';
  }
}
