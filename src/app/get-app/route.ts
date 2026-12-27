import { NextResponse, type NextRequest } from "next/server";
import { APP_STORE_URL, PLAY_STORE_URL, SITE_URL } from "@/lib/site";

/**
 * One link for every "get the app" QR code and button: phones go straight to their store,
 * everyone else to the home page. `?src=` is kept for analytics (e.g. "web-qr", "sticker").
 */
export function GET(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  const target = /android/i.test(ua)
    ? PLAY_STORE_URL
    : /iphone|ipad|ipod/i.test(ua)
      ? APP_STORE_URL
      : `${SITE_URL}/${/(^|,)\s*mk/i.test(request.headers.get("accept-language") ?? "") ? "mk" : "en"}`;
  return NextResponse.redirect(target, { status: 302, headers: { "Cache-Control": "no-store" } });
}
