/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Renderer2,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentStore } from '../../content/content-store';
import { NotFoundPage } from '../not-found/not-found-page';
import { DeepDive } from './deep-dive';
import { FastTrackCard } from './fast-track-card';
import { PAGE_SECTIONS } from './project-detail-content';
import { ProjectHeader } from './project-header';
import { ProjectToc } from './project-toc';

/** Class on <body> that switches the shared navigation to its dark-page colors (see styles.scss). */
const DARK_BODY_CLASS = 'project-dark';
/** A section counts as "current" once its top passes this distance from the viewport top. */
const SPY_OFFSET_PX = 140;

@Component({
  selector: 'app-project-detail-page',
  imports: [RouterLink, NotFoundPage, ProjectHeader, FastTrackCard, DeepDive, ProjectToc],
  templateUrl: './project-detail-page.html',
  styleUrl: './project-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:scroll)': 'updateActiveSection()' },
})
export class ProjectDetailPage {
  private readonly store = inject(ContentStore);
  private readonly document = inject(DOCUMENT);

  /** Route param, includes the ".html" suffix. */
  readonly file = input.required<string>();
  protected readonly project = computed(() => this.store.projectByFile(this.file()));

  protected readonly activeSection = signal(PAGE_SECTIONS[0].id);
  protected readonly architectureOpen = signal(true);
  protected readonly decisionsOpen = signal(false);

  constructor() {
    const renderer = inject(Renderer2);
    const body = this.document.body;
    effect(() => {
      if (this.project()) {
        renderer.addClass(body, DARK_BODY_CLASS);
      } else {
        renderer.removeClass(body, DARK_BODY_CLASS);
      }
    });
    inject(DestroyRef).onDestroy(() => renderer.removeClass(body, DARK_BODY_CLASS));
  }

  /** Expands a collapsed accordion first, then scrolls to the section. */
  protected goTo(id: string): void {
    if (id === 'architecture') {
      this.architectureOpen.set(true);
    } else if (id === 'decisions') {
      this.decisionsOpen.set(true);
    }
    this.activeSection.set(id);
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected updateActiveSection(): void {
    let current = PAGE_SECTIONS[0].id;
    for (const section of PAGE_SECTIONS) {
      const element = this.document.getElementById(section.id);
      if (element && element.getBoundingClientRect().top <= SPY_OFFSET_PX) {
        current = section.id;
      }
    }
    this.activeSection.set(current);
  }
}
