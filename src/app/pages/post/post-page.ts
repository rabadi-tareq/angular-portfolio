/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentStore } from '../../content/content-store';
import { NotFoundPage } from '../not-found/not-found-page';

@Component({
  selector: 'app-post-page',
  imports: [RouterLink, NotFoundPage],
  templateUrl: './post-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostPage {
  private readonly store = inject(ContentStore);

  readonly year = input.required<string>();
  readonly month = input.required<string>();
  readonly day = input.required<string>();
  /** Route param, includes the ".html" suffix. */
  readonly file = input.required<string>();

  protected readonly post = computed(() =>
    this.store.postByUrl(`/${this.year()}/${this.month()}/${this.day()}/${this.file()}`),
  );
  protected readonly author = computed(() => {
    const post = this.post();
    return post ? this.store.authorByShortName(post.author) : undefined;
  });
}
