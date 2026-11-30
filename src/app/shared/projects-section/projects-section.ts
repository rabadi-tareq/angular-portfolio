/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentStore } from '../../content/content-store';
import { ProjectCard } from '../project-card/project-card';
import { UnderlinedTitle } from '../underlined-title/underlined-title';

@Component({
  selector: 'app-projects-section',
  imports: [ProjectCard, UnderlinedTitle],
  templateUrl: './projects-section.html',
  styleUrl: './projects-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsSection {
  protected readonly store = inject(ContentStore);
}
