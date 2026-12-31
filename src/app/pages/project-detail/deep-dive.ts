/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { AccordionSection } from './accordion-section';
import { ARCHITECTURE_FLOW, ENGINEERING_DECISIONS } from './project-detail-content';

@Component({
  selector: 'app-deep-dive',
  imports: [AccordionSection],
  templateUrl: './deep-dive.html',
  styleUrl: './deep-dive.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeepDive {
  readonly architectureOpen = model(true);
  readonly decisionsOpen = model(false);

  protected readonly flow = ARCHITECTURE_FLOW;
  protected readonly decisions = ENGINEERING_DECISIONS;
}
