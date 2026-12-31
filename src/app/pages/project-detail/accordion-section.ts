/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'app-accordion-section',
  templateUrl: './accordion-section.html',
  styleUrl: './accordion-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionSection {
  /** Also the anchor id used by the table of contents. */
  readonly sectionId = input.required<string>();
  readonly title = input.required<string>();
  readonly open = model(false);
}
