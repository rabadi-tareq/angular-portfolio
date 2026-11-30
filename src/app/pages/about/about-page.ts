/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentStore } from '../../content/content-store';

@Component({
  selector: 'app-about-page',
  templateUrl: './about-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly store = inject(ContentStore);
}
