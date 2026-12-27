"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;
const listeners = new Set<() => void>();
let timer = 0;

const tick = () => listeners.forEach((l) => l());

// One timer for the whole page, however many badges are on it.
function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    timer = window.setInterval(tick, 5_000);
    document.addEventListener("visibilitychange", tick);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

/**
 * The visitor's current minute. null on the server and on the first render in the browser: the HTML is
 * cached, so whatever time it was made at says nothing about now.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, () => Math.floor(Date.now() / MINUTE), () => null);
  return minute == null ? null : new Date(minute * MINUTE);
}
