/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { JdMatcher } from './jd-matcher';

describe('JdMatcher', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [JdMatcher],
      providers: [
        provideRouter([{ path: 'results', children: [] }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(JdMatcher);
    await fixture.whenStable();
    return fixture;
  }

  function type(root: HTMLElement, value: string) {
    const input = root.querySelector('textarea') as HTMLTextAreaElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('renders an enabled input and a non-submitting button', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement as HTMLElement;

    const input = root.querySelector('textarea') as HTMLTextAreaElement;
    const button = root.querySelector('button') as HTMLButtonElement;
    expect(input.disabled).toBe(false);
    expect(button.disabled).toBe(false);
    expect(button.type).toBe('button');
    expect(root.querySelector('form')).toBeNull();
  });

  it('shows inline validation for short input and does not navigate', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement as HTMLElement;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');

    type(root, 'too short');
    (root.querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(root.querySelector('[role="alert"]')?.textContent).toContain('at least 50');
    expect(navigate).not.toHaveBeenCalled();
    TestBed.inject(HttpTestingController).expectNone('/api/jd-match');
  });

  it('shows an error immediately when the text is too long', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement as HTMLElement;
    type(root, 'x'.repeat(12001));
    await fixture.whenStable();
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('12,000');
  });

  it('submits a valid job description and navigates to /results', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement as HTMLElement;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');

    type(root, 'Senior engineer needed. '.repeat(5));
    (root.querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();

    TestBed.inject(HttpTestingController).expectOne('/api/jd-match');
    expect(navigate).toHaveBeenCalledWith('/results');
  });
});
