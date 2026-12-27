"use client";

import { TIME_ZONE } from "@/lib/hours";
import { useNow } from "@/lib/use-now";

const format = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** The current time in Gevgelija. Starts from the time the page was made and keeps ticking in the browser. */
export default function LiveClock({ initial, className = "" }: { initial: Date; className?: string }) {
  const now = useNow();
  return <time className={className}>{format.format(now ?? initial)}</time>;
}
