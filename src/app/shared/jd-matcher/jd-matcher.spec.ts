/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { JdMatcher } from './jd-matcher';

describe('JdMatcher', () => {
  it('renders an enabled input and a non-submitting button', async () => {
    await TestBed.configureTestingModule({ imports: [JdMatcher] }).compileComponents();
    const fixture = TestBed.createComponent(JdMatcher);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    const input = root.querySelector('textarea') as HTMLTextAreaElement;
    const button = root.querySelector('button') as HTMLButtonElement;
    expect(input.disabled).toBe(false);
    expect(button.disabled).toBe(false);
    expect(button.type).toBe('button');
    expect(root.querySelector('form')).toBeNull();
  });
});
