/*
 * Copyright 2025 JamilWare Technologies
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Banner } from '../../layout/banner/banner';
import { ProjectsSection } from '../../shared/projects-section/projects-section';

@Component({
  selector: 'app-home-page',
  imports: [Banner, ProjectsSection],
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {}
