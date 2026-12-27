"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Anonymous counting for the partner reports: how often a business, event or
 * promotion page was opened on the website and which contact buttons were used.
 *
 * - No cookie and nothing kept after the tab is closed. A random id lives in sessionStorage for
 *   the length of the visit, so the report can say "N visits" instead of counting one person's
 *   page opens N times. It is not linked to anything and is gone when the tab closes.
 * - Plain fetch to the Supabase RPCs (record_content_event / record_platform_event,
 *   migration 0022), so supabase-js is not shipped to the browser for this.
 * - Known crawlers and automated browsers are not counted.
 */

type ContentKind = "listing" | "event" | "promotion" | "blog";

const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|whatsapp/i;

/**
 * Only the real website counts. A `next dev` on a laptop or a Vercel preview talks to the same
 * database, and one automated test run once wrote 270 fake visits (2026-11-11).
 */
const PRODUCTION_HOSTS = new Set(["www.gogevgelija.com", "gogevgelija.com"]);

function isBot(): boolean {
  if (!PRODUCTION_HOSTS.has(window.location.hostname)) return true;
  return navigator.webdriver === true || BOT.test(navigator.userAgent);
}

const SESSION_KEY = "gg.session";

/** Random id for this tab's visit; null when the browser does not allow sessionStorage. */
function sessionId(): string | null {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

function rpc(name: string, body: Record<string, unknown>): void {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || isBot()) return;
  // keepalive lets the request finish when the click navigates away (tel:, maps)
  body = { ...body, p_visitor: sessionId() };
  fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  }).catch(() => {});
}

/** One "website visit" per page opened. Mounted once in the layout. */
export function TrackVisits({ lang }: { lang: string }) {
  const pathname = usePathname();
  useEffect(() => {
    rpc("record_platform_event", {
      p_kind: "web_visit",
      p_source: "web",
      p_platform: "web",
      p_path: pathname,
      // only the host: enough to tell Google from Instagram, nothing personal
      p_referrer: document.referrer ? safeHost(document.referrer) : null,
      p_lang: lang,
    });
  }, [pathname, lang]);
  return null;
}

function safeHost(url: string): string | null {
  try {
    const host = new URL(url).host;
    return host === window.location.host ? null : host;
  } catch {
    return null;
  }
}

/**
 * Put on a detail page. Counts the view, and counts clicks on any element
 * inside the page marked with data-track="call" | "directions" | "website" |
 * "instagram" | "facebook" | "menu" | "share".
 */
export function TrackContent({ kind, id }: { kind: ContentKind; id: number }) {
  useEffect(() => {
    const send = (event: string) =>
      rpc("record_content_event", { p_content_kind: kind, p_item_id: id, p_event: event, p_source: "web" });
    send("view");

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-track]");
      const event = el?.getAttribute("data-track");
      if (event) send(event);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [kind, id]);
  return null;
}
