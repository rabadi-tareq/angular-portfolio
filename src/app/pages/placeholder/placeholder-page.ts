/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Used for pages that are intentionally empty (skills, projects, experience, certifications, education). */
@Component({
  selector: 'app-placeholder-page',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholderPage {}
