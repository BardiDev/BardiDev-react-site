import { useEffect } from 'react';

// Content is fully readable in the static HTML. Animate once as the section
// enters the viewport and never hide it while waiting for an observer.
export function useSectionEntrance(ref, selector, revision) {
  useEffect(() => {
    const parent = ref.current;
    if (!parent || !window.IntersectionObserver) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const elements = Array.from(parent.querySelectorAll(selector));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.dataset.sectionEntered = '';
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px -3% 0px'});
    elements.forEach(el => observer.observe(el));
    return () => { observer.disconnect(); elements.forEach(el => delete el.dataset.sectionEntered); };
  }, [ref, selector, revision]);
}
