/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { JD_MAX_LENGTH, JD_MIN_LENGTH } from '../../models/jd-matcher.models';
import { JdMatcherService, validateJobDescription } from './jd-matcher.service';

@Component({
  selector: 'app-jd-matcher',
  templateUrl: './jd-matcher.html',
  styleUrl: './jd-matcher.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JdMatcher {
  private readonly matcher = inject(JdMatcherService);
  private readonly router = inject(Router);

  protected readonly minLength = JD_MIN_LENGTH;
  protected readonly maxLength = JD_MAX_LENGTH;
  protected readonly text = signal('');
  protected readonly submitted = signal(false);
  protected readonly length = computed(() => this.text().trim().length);
  /** Too-short feedback waits for a submit attempt; too-long feedback is immediate. */
  protected readonly error = computed(() =>
    this.submitted() || this.length() > JD_MAX_LENGTH ? validateJobDescription(this.text()) : null,
  );

  protected onInput(event: Event): void {
    this.text.set((event.target as HTMLTextAreaElement).value);
  }

  protected async submit(): Promise<void> {
    this.submitted.set(true);
    if (this.matcher.analyze(this.text()) === null) {
      await this.router.navigateByUrl('/results');
    }
  }
}
