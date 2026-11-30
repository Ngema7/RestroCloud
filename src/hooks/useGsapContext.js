import { useLayoutEffect } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

/**
 * Runs `setup` inside a scoped gsap.context and reverts everything
 * (tweens + ScrollTriggers) on unmount. Skips animation for reduced-motion users,
 * so content always stays visible.
 */
export default function useGsapContext(scopeRef, setup, deps = []) {
  useLayoutEffect(() => {
    if (!scopeRef.current || prefersReducedMotion()) return undefined;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => setup(mm), scopeRef);
    return () => {
      mm.revert();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
