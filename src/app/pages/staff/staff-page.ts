/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentStore } from '../../content/content-store';

@Component({
  selector: 'app-staff-page',
  imports: [RouterLink],
  templateUrl: './staff-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffPage {
  protected readonly store = inject(ContentStore);
}
