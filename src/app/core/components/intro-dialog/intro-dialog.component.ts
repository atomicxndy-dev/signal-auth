import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '@shared/utils/motion';
import { OPEN_DELAY_MS, SEEN_KEY } from '../../constants/intro-dialog.constants';

@Component({
  selector: 'app-intro-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './intro-dialog.component.html',
  styleUrl: './intro-dialog.component.scss',
})
export class IntroDialog {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly reducedMotion = prefersReducedMotion();

  constructor() {
    afterNextRender(() => {
      if (this.seen()) return;
      setTimeout(() => this.open(), this.reducedMotion ? 0 : OPEN_DELAY_MS);
    });
  }

  private seen(): boolean {
    try {
      return localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      // Storage can be blocked (e.g. private mode); then the popup simply shows.
      return false;
    }
  }

  private markSeen() {
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {}
  }

  private open() {
    const el = this.dialog().nativeElement;
    el.showModal();
    // Start focus on the dialog itself, not the button, so no focus ring shows until the user tabs.
    el.focus();
    this.markSeen();
    if (this.reducedMotion) return;
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 16, scale: 0.97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
    );
  }

  protected close() {
    const el = this.dialog().nativeElement;
    if (!el.open) return;
    if (this.reducedMotion) {
      el.close();
      return;
    }
    gsap.to(el, {
      autoAlpha: 0, y: 8, scale: 0.98, duration: 0.2, ease: 'power2.in',
      onComplete: () => {
        el.close();
        gsap.set(el, { clearProps: 'transform,opacity,visibility' });
      },
    });
  }

  /** A click on the <dialog> element itself (not its content) is on the backdrop. */
  protected onBackdropClick(e: MouseEvent) {
    if (e.target === this.dialog().nativeElement) this.close();
  }
}
