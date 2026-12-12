import { describe, it, expect } from "vitest";
import { validateSeam, solveSeamCollageLayout } from "../src/engine/layout.js";

describe("SeamCollage Overlap Validation", () => {
  it("strictly enforces 5% < seam < 15% rule", () => {
    const smallerDim = 400;

    // Exactly 5% (20px) must fail
    expect(validateSeam(20, smallerDim)).toBe(false);

    // Exactly 15% (60px) must fail
    expect(validateSeam(60, smallerDim)).toBe(false);

    // 10% (40px) must pass
    expect(validateSeam(40, smallerDim)).toBe(true);

    // 7.5% (30px) must pass
    expect(validateSeam(30, smallerDim)).toBe(true);
  });

  it("produces valid gap-free layouts for multi-image collages", () => {
    const plan = solveSeamCollageLayout(4, 1600, 1000);
    expect(plan.tiles.length).toBe(4);
    expect(plan.seams.length).toBeGreaterThan(0);
    expect(plan.valid).toBe(true);
  });

  it("handles single-image collage without seams", () => {
    const plan = solveSeamCollageLayout(1, 1200, 800);
    expect(plan.tiles.length).toBe(1);
    expect(plan.seams.length).toBe(0);
    expect(plan.valid).toBe(true);
  });
});
