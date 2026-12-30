import { useEffect, useRef } from "react";

const VISIBLE_SHARE = 0.25;

// Marks an element with data-appear="waiting" until it scrolls into view, then "shown". The styles animate between the
// two. Without JavaScript, or with reduced motion, there is no mark and everything is simply there.
export default function useAppear(onAppear) {
  const element = useRef(null);
  const latestOnAppear = useRef(onAppear);

  useEffect(() => {
    latestOnAppear.current = onAppear;
  });

  useEffect(() => {
    const target = element.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    target.dataset.appear = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        target.dataset.appear = "shown";
        latestOnAppear.current?.();
        observer.disconnect();
      },
      { threshold: VISIBLE_SHARE }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return element;
}
