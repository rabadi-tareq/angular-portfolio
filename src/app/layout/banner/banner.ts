/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentStore } from '../../content/content-store';

@Component({
  selector: 'app-banner',
  templateUrl: './banner.html',
  styleUrl: './banner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Banner {
  protected readonly store = inject(ContentStore);
}
