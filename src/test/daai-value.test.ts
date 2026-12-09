import { describe, expect, it } from "vitest";
import { calculateDaaiValue, daaiDefaults, normalizeDaaiInput } from "@/lib/daai-value";

describe("DAAI capacity-to-financial-benefit model", () => {
  it("reconciles the default scenario", () => {
    const r = calculateDaaiValue(daaiDefaults);
    expect(r.eligibleVolume).toBe(400);
    expect(r.hours).toBeCloseTo(12);
    expect(r.gross).toBeCloseTo(840);
    expect(r.potentialReduction).toBeCloseTo(294);
    expect(r.monthlyNet).toBeCloseTo(194);
    expect(r.annualNet).toBeCloseTo(2328);
    expect(r.firstYearNet).toBeCloseTo(-172);
    expect(r.payback).toBeCloseTo(2500/194);
  });
  it("never treats released hours as expense savings without realization", () => {
    const r = calculateDaaiValue({...daaiDefaults, realization: 0});
    expect(r.hours).toBe(12);
    expect(r.potentialReduction).toBe(0);
    expect(r.monthlyNet).toBe(-100);
    expect(r.payback).toBeNull();
  });
  it("handles zero volume, zero cost and zero investment", () => {
    const r = calculateDaaiValue({...daaiDefaults, volume: 0, monthlyCost: 0, investment: 0});
    expect(r.monthlyNet).toBe(0);
    expect(r.payback).toBeNull();
    expect(calculateDaaiValue({...daaiDefaults, investment: 0}).payback).toBe(0);
  });
  it("bounds invalid percentages and nonfinite values", () => {
    expect(normalizeDaaiInput("eligible", 200)).toBe(100);
    expect(normalizeDaaiInput("realization", -1)).toBe(0);
    expect(normalizeDaaiInput("minutes", Infinity)).toBe(0);
    expect(normalizeDaaiInput("minutes", 1.76)).toBe(1.8);
  });
});
