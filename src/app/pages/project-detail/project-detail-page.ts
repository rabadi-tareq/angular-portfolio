/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ContentStore } from '../../content/content-store';
import { NotFoundPage } from '../not-found/not-found-page';

@Component({
  selector: 'app-project-detail-page',
  imports: [NotFoundPage],
  templateUrl: './project-detail-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailPage {
  private readonly store = inject(ContentStore);

  /** Route param, includes the ".html" suffix. */
  readonly file = input.required<string>();
  protected readonly project = computed(() => this.store.projectByFile(this.file()));
}
