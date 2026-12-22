import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { logoSvg } from "../src/lib/logo";

describe("favicon", () => {
  it("is generated from the shared logo geometry", () => {
    const svg = readFileSync(new URL("../src/app/icon.svg", import.meta.url), "utf8");
    expect(svg).toBe(logoSvg("Renovables Argentina"));
  });
});
