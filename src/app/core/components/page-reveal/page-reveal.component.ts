import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { IntroState } from '../../services/intro-state.service';
import { prefersReducedMotion } from '@shared/utils/motion';
import { STRIPS } from '../../constants/page-reveal.constants';

/** First-load black overlay revealed one vertical strip at a time. Skipped for reduced motion. */
@Component({
  selector: 'app-page-reveal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-reveal.component.html',
  styleUrl: './page-reveal.component.scss',
})
export class PageReveal {
  protected readonly strips = Array.from({ length: STRIPS }, (_, i) => i);
  protected readonly done = signal(false);
  private readonly overlay = viewChild<ElementRef<HTMLElement>>('overlay');
  private readonly intro = inject(IntroState);

  constructor() {
    afterNextRender(() => {
      const el = this.overlay()?.nativeElement;
      if (!el || prefersReducedMotion()) {
        this.finish();
        return;
      }
      // Slight overlap hides sub-pixel seams; cheaper than a box-shadow per strip (slow in Safari).
      gsap.set(el.children, { scaleX: 1.02, force3D: true });
      // Wait two frames so first-render work (e.g. shader compile) doesn't stutter the animation.
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          gsap.to(el.children, {
            yPercent: -100,
            duration: 0.8,
            ease: 'power4.inOut',
            stagger: { each: 0.04, from: 'start' },
            force3D: true,
            onComplete: () => this.finish(),
          }),
        ),
      );
    });
  }

  private finish() {
    this.done.set(true);
    this.intro.revealed.set(true);
  }
}
