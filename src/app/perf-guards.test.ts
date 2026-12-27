import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Guards for measured page-speed fixes (gdl-polish run 2026-11-26). Each one failing means a
// regression that Lighthouse mobile measured, not a style preference.
const app = join(process.cwd(), "src/app");

describe("page weight guards", () => {
  it("keeps the favicon small: every page downloads it", () => {
    const png = readFileSync(join(app, "icon.png"));
    // PNG IHDR: width and height are big-endian at bytes 16 and 20.
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    expect(png.length).toBeLessThan(64 * 1024); // was 610 KB at 4445x2778
    expect(width).toBeLessThanOrEqual(512);
    expect(height).toBe(width);
  });

  it("loads one typeface, in the three weights the site uses", () => {
    const layout = readFileSync(join(app, "[lang]/layout.tsx"), "utf8");
    expect(layout).toMatch(/import \{ Roboto \} from "next\/font\/google"/);
    expect(layout).toMatch(/weight: \["400", "500", "700"\]/);
  });
});
