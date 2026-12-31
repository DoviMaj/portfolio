import { useEffect, useRef } from "react";

const VISIBLE_SHARE = 0.25;

// Marks an element with data-appear="waiting" until it scrolls into view, then "shown". The styles animate between the
// two. Without JavaScript, or with reduced motion, there is no mark and everything is simply there.
export default function useAppear<ElementType extends HTMLElement>() {
  const element = useRef<ElementType>(null);

  useEffect(() => {
    const target = element.current;
    if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    target.dataset.appear = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        target.dataset.appear = "shown";
        observer.disconnect();
      },
      { threshold: VISIBLE_SHARE },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return element;
}
