import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Every size on the site is one of the names in globals.css (`--text-*`). The two store buttons are the stores' own artwork.
const src = join(process.cwd(), "src");
const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
const STORE_BUTTONS = /Download on the|Get it on|const name = "mt-0\.5 text-\[19px\]/;

describe("type scale", () => {
  it("has ten sizes and two fixed ones", () => {
    const css = readFileSync(join(src, "app/globals.css"), "utf8");
    const scale = css.slice(css.indexOf("--text-*: initial"));
    const names = [...scale.slice(0, scale.indexOf("}")).matchAll(/--text-(\w+):/g)].map((m) => m[1]);
    expect(names).toEqual(["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "field", "tab"]);
  });

  it("no component sets a size, a typeface or a weight of its own", () => {
    const own = /text-\[[\d.]+(px|rem|em)\]|text-[789]xl|font-(semibold|extrabold|black|display|\[)|fontSize|fontFamily/;
    const found = files.flatMap((f) => readFileSync(join(src, f), "utf8").split("\n").flatMap((line, i) => (own.test(line) && !STORE_BUTTONS.test(line) ? [`${f}:${i + 1}`] : [])));
    expect(found).toEqual([]);
  });
});
