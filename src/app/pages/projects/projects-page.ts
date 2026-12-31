/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentStore } from '../../content/content-store';
import { ProjectCard } from '../../shared/project-card/project-card';

/** Filter groups shown in the sidebar (labels only; nothing is filtered yet). */
const FILTER_GROUPS = [
  {
    title: 'Technology',
    items: [
      'ASP.NET',
      'Angular',
      'React/NextJs',
      'Azure',
      'Blazor',
      'Razor Pages',
      'Web API',
      'Entity Framework',
    ],
  },
  { title: 'Languages', items: ['C#', 'T-SQL', 'Typescript', 'Go', 'UML'] },
  {
    title: 'Domains',
    items: [
      'Event Driven Architecture',
      'Cloud',
      'Artificial Intelligence',
      'Code analyzers',
      'Visual Studio Extensions',
    ],
  },
];

/** Catalog layout only: the search, filter checkboxes and sort controls are inert for now. */
@Component({
  selector: 'app-projects-page',
  imports: [ProjectCard],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsPage {
  protected readonly store = inject(ContentStore);
  protected readonly filterGroups = FILTER_GROUPS;
}
