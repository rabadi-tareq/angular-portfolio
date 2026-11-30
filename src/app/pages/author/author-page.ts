/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentStore } from '../../content/content-store';
import { NotFoundPage } from '../not-found/not-found-page';

@Component({
  selector: 'app-author-page',
  imports: [RouterLink, NotFoundPage],
  templateUrl: './author-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthorPage {
  private readonly store = inject(ContentStore);

  /** Route param, includes the ".html" suffix. */
  readonly file = input.required<string>();

  protected readonly author = computed(() => this.store.authorByFile(this.file()));
  protected readonly posts = computed(() => {
    const author = this.author();
    return author ? this.store.postsByAuthor(author.shortName) : [];
  });
}
