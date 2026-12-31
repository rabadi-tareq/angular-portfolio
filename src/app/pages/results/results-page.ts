/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GROUNDING_PAYLOAD } from '../../content/generated/grounding-payload';
import { JdMatcherService } from '../../shared/jd-matcher/jd-matcher.service';

@Component({
  selector: 'app-results-page',
  imports: [RouterLink],
  templateUrl: './results-page.html',
  styleUrl: './results-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsPage {
  private readonly router = inject(Router);
  protected readonly matcher = inject(JdMatcherService);

  /**
   * The page is prerendered without session state, so the first browser render must match
   * the skeleton; real state is only shown once the browser has rendered.
   */
  protected readonly ready = signal(false);

  constructor() {
    afterNextRender(() => {
      this.ready.set(true);
      if (this.matcher.status() === 'idle') {
        void this.router.navigateByUrl('/', { replaceUrl: true });
      }
    });
  }

  protected projectTitle(slug: string): string {
    return GROUNDING_PAYLOAD.projects.find((p) => p.slug === slug)?.title ?? slug;
  }

  protected projectLink(slug: string): string[] {
    return ['/projects', `${slug}.html`];
  }

  protected retry(): void {
    if (!this.matcher.retry()) {
      void this.router.navigateByUrl('/');
    }
  }

  protected tryAnother(): void {
    this.matcher.clear();
    void this.router.navigateByUrl('/');
  }
}
