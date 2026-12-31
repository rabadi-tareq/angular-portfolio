/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { Banner } from './banner';

describe('Banner', () => {
  it('shows only the first two bio bullets', async () => {
    await TestBed.configureTestingModule({ imports: [Banner] }).compileComponents();
    const fixture = TestBed.createComponent(Banner);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.bio-row li').length).toBe(2);
  });
});
