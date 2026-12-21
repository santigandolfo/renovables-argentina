import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { logoSvg } from "../src/lib/logo";

describe("favicon", () => {
  const svg = readFileSync(new URL("../src/app/icon.svg", import.meta.url), "utf8");

  it("matches the shared logo geometry and colors", () => {
    expect(svg.trim()).toBe(logoSvg("Renovables Argentina"));
  });
});
