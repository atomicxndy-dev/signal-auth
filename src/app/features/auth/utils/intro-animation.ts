import { gsap } from 'gsap';
import { INTRO_START } from '../constants/auth-page.constants';
import { prefersReducedMotion } from '@shared/utils/motion';

export function playIntro(root: HTMLElement) {
  if (prefersReducedMotion()) return;

  const blocks = root.querySelectorAll<HTMLElement>(
    '.content > h1, .content > .lede, .content > .tabs, .content form.stack, .content app-signal-inspector',
  );
  gsap.from(blocks, {
    y: 18,
    autoAlpha: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.06,
    delay: INTRO_START,
    clearProps: 'transform,opacity,visibility',
  });
}
