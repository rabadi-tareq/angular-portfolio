/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Project } from '../../content/content.models';

@Component({
  selector: 'app-project-header',
  templateUrl: './project-header.html',
  styleUrl: './project-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectHeader {
  readonly project = input.required<Project>();
}
