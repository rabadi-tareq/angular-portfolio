/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { ContentStore } from './content-store';

describe('ContentStore', () => {
  it('returns the four visible flagship projects, newest first', () => {
    const store = TestBed.inject(ContentStore);
    expect(store.flagshipProjects.map((p) => p.file)).toEqual([
      'showcase-asp-net-core',
      'data-structures-and-algorithms-in-c-sharp',
      'showcase-blazor',
      '11_aspnet-core-web-api',
    ]);
    expect(store.flagshipProjects.every((p) => p.show && p.flagship)).toBe(true);
  });
});
