/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ContentStore } from '../../content/content-store';
import { Project } from '../../content/content.models';

@Component({
  selector: 'app-project-card',
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCard {
  protected readonly store = inject(ContentStore);
  readonly project = input.required<Project>();
}
