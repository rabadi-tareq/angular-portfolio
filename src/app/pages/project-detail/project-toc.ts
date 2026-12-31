/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PAGE_SECTIONS } from './project-detail-content';

@Component({
  selector: 'app-project-toc',
  templateUrl: './project-toc.html',
  styleUrl: './project-toc.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectToc {
  /** Id of the section currently in view. */
  readonly active = input.required<string>();
  /** Path of the page, so each link keeps a working "#section" fallback under `<base href="/">`. */
  readonly pageUrl = input.required<string>();
  readonly selected = output<string>();

  protected readonly sections = PAGE_SECTIONS;

  protected select(event: Event, id: string): void {
    event.preventDefault();
    this.selected.emit(id);
  }
}
