/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FAST_TRACK_ITEMS } from './project-detail-content';

@Component({
  selector: 'app-fast-track-card',
  templateUrl: './fast-track-card.html',
  styleUrl: './fast-track-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FastTrackCard {
  protected readonly items = FAST_TRACK_ITEMS;
}
