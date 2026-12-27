"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

let lenis: Lenis | null = null;

/**
 * Smooth wheel/trackpad scrolling on desktop. Touch devices keep native momentum scrolling
 * (Lenis leaves touch alone by default) and users who prefer reduced motion get no smoothing.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  // Another language is another <html>, and React writes it without the class that the script in the layout put there. Without it
  // every fold and long list of a phone would stand open. This component is in the same layout, so it starts again with it.
  useLayoutEffect(() => {
    if (window.matchMedia("(max-width: 1279px)").matches) document.documentElement.classList.add("js");
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    lenis = new Lenis({ autoRaf: true, duration: 1.1, anchors: true }); // stops below the header: it reads scroll-padding-top from globals.css
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // The browser and Next.js place the new page (top, #section or the old position on Back). Lenis only has to
  // drop a scroll that is still gliding from the previous page and read the new position and height.
  useEffect(() => {
    lenis?.stop();
    lenis?.start();
    lenis?.resize();
  }, [pathname]);

  return null;
}
