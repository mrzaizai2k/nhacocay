import { useEffect, useRef, useState } from "react";

type Options = {
  threshold?: number;
  rootMargin?: string;
  /** Stop observing after the first time the element enters the viewport. */
  once?: boolean;
};

/**
 * Tracks whether an element has entered the viewport.
 * Starts `false` on the server/prerender, so the reveal CSS can hide content
 * (only when <html class="js">) and animate it in after hydration.
 */
export function useInView<T extends Element>({
  threshold = 0.2,
  rootMargin = "0px 0px -8% 0px",
  once = true,
}: Options = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, inView] as const;
}

/**
 * Props to spread on any element that should fade/slide in on scroll.
 * Pair with the global `.rv` class (styles/base.css).
 */
export function useReveal<T extends Element>(options?: Options) {
  const [ref, inView] = useInView<T>(options);
  return { ref, "data-inview": inView ? "true" : "false" } as const;
}
