/*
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
  /** The home banner shows only the first two bio bullets; bio_items.yml keeps all of them. */
  protected readonly bioItems = this.store.site.bioItems.slice(0, 2);
}
