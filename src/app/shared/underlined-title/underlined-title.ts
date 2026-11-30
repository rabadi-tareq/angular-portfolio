/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-underlined-title',
  templateUrl: './underlined-title.html',
  styleUrl: './underlined-title.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnderlinedTitle {
  readonly header = input.required<string>();
}
