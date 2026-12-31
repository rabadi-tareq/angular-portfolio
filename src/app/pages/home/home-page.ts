/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Banner } from '../../layout/banner/banner';
import { JdMatcher } from '../../shared/jd-matcher/jd-matcher';
import { ProjectsSection } from '../../shared/projects-section/projects-section';

@Component({
  selector: 'app-home-page',
  imports: [Banner, JdMatcher, ProjectsSection],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {}
