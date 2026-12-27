#!/usr/bin/env node
// Responsive audit: loads key pages at phone, tablet and desktop widths and fails when
// a page scrolls sideways or a phone tap target is under 32px tall.
//
//   BASE_URL=http://localhost:3000 node scripts/responsive-audit.mjs
//
// Needs a running server (`npm run build && npm start`) and Chromium (`npx playwright install chromium`).
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const PAGES = [
  "/mk", "/en", "/mk/mesta", "/mk/kategorija/food", "/mk/mesta/pizza-capri", "/mk/otvoreno-sega",
  "/mk/nastani", "/mk/promocii", "/mk/blog", "/mk/partneri", "/mk/prebaruvanje?q=pizza",
];
const WIDTHS = [320, 390, 768, 1024, 1440];

const browser = await chromium.launch();
const failures = [];

for (const width of WIDTHS) {
  const mobile = width < 768;
  const context = await browser.newContext({ viewport: { width, height: mobile ? 800 : 900 }, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
  for (const path of PAGES) {
    const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
    if (!res || res.status() >= 400) {
      failures.push(`${width}px ${path}: HTTP ${res?.status() ?? "no response"}`);
      continue;
    }
    const r = await page.evaluate((vw) => {
      const clipped = (el) => {
        for (let a = el.parentElement; a; a = a.parentElement) {
          const o = getComputedStyle(a).overflowX;
          if (o === "auto" || o === "scroll" || o === "hidden") return true;
        }
        return false;
      };
      const wide = [...document.querySelectorAll("body *")]
        .filter((e) => getComputedStyle(e).position !== "fixed" && !clipped(e))
        .filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.right > vw + 1; })
        .slice(0, 3)
        .map((e) => `<${e.tagName.toLowerCase()} class="${String(e.className).slice(0, 50)}">`);
      const small = vw < 768
        ? [...document.querySelectorAll("a, button, input, summary")]
            .filter((e) => !e.closest("footer, nav[aria-label=Breadcrumb]") && !e.classList.contains("sr-only"))
            .filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.height < 32; })
            .slice(0, 3)
            .map((e) => `"${(e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(e.getBoundingClientRect().height)}px`)
        : [];
      return { layoutWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, wide, small };
    }, width);
    if (r.layoutWidth !== width || r.scrollWidth > width || r.wide.length) {
      failures.push(`${width}px ${path}: page is ${Math.max(r.layoutWidth, r.scrollWidth)}px wide ${r.wide.join(" ")}`);
    }
    if (r.small.length) failures.push(`${width}px ${path}: small tap targets ${r.small.join(", ")}`);
  }
  await context.close();
}
await browser.close();

if (failures.length) {
  console.error(`Responsive audit failed (${failures.length}):\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(`Responsive audit passed: ${PAGES.length} pages × ${WIDTHS.length} widths.`);
