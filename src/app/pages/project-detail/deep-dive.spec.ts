/*
 * SPDX-License-Identifier: gpl-3.0
 */
import { TestBed } from '@angular/core/testing';
import { DeepDive } from './deep-dive';

describe('DeepDive', () => {
  let root: HTMLElement;
  let fixture: ReturnType<typeof TestBed.createComponent<DeepDive>>;

  const toggle = (id: string) =>
    root.querySelector<HTMLButtonElement>(`#${id} .toggle`) as HTMLButtonElement;
  const body = (id: string) => root.querySelector(`#${id}-body`) as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DeepDive] }).compileComponents();
    fixture = TestBed.createComponent(DeepDive);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  });

  it('has the section heading and subtitle', () => {
    expect(root.querySelector('h2')?.textContent).toBe(
      'Technical Deep Dive (Expandable Engineering Dossier)',
    );
    expect(root.querySelector('.subtitle')?.textContent?.trim()).toBe(
      'Click to expand architectural details, trade-offs, and implementation metrics',
    );
  });

  it('opens Architecture & Design and collapses Crucial Engineering Decisions by default', () => {
    expect(toggle('architecture').textContent).toContain('1. Architecture & Design');
    expect(toggle('architecture').getAttribute('aria-expanded')).toBe('true');
    expect(body('architecture').classList.contains('open')).toBe(true);
    expect(root.querySelectorAll('.flow li').length).toBe(5);

    expect(toggle('decisions').textContent).toContain('2. Crucial Engineering Decisions');
    expect(toggle('decisions').getAttribute('aria-expanded')).toBe('false');
    expect(body('decisions').classList.contains('open')).toBe(false);
    expect(body('decisions').hasAttribute('inert')).toBe(true);
    expect(root.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('toggles an accordion open and closed from its header button', async () => {
    toggle('decisions').click();
    await fixture.whenStable();
    expect(toggle('decisions').getAttribute('aria-expanded')).toBe('true');
    expect(body('decisions').classList.contains('open')).toBe(true);
    expect(body('decisions').hasAttribute('inert')).toBe(false);

    toggle('decisions').click();
    await fixture.whenStable();
    expect(toggle('decisions').getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps the two accordions independent', async () => {
    toggle('architecture').click();
    await fixture.whenStable();
    expect(toggle('architecture').getAttribute('aria-expanded')).toBe('false');
    expect(toggle('decisions').getAttribute('aria-expanded')).toBe('false');
  });
});
