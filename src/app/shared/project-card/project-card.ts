/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentStore } from '../../content/content-store';
import { Project } from '../../content/content.models';

@Component({
  selector: 'app-project-card',
  imports: [RouterLink],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCard {
  protected readonly store = inject(ContentStore);
  readonly project = input.required<Project>();
  /** `large` on Home; `small` is fixed-width; `fill` takes its container's width (Projects page). */
  readonly size = input<'large' | 'small' | 'fill'>('large');
  /** Shows description, date, topics, tags and links; Home keeps the compact image-only card. */
  readonly detailed = input(false);
}
