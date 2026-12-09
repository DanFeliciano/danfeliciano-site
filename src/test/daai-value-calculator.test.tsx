import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DaaiValueCalculator } from "@/components/ui/daai-value-calculator";

describe("DAAI calculator UI", () => {
  it("has seven labelled sliders and precise inputs", () => {
    render(<DaaiValueCalculator />);
    expect(screen.getAllByRole("slider")).toHaveLength(7);
    expect(screen.getAllByRole("spinbutton")).toHaveLength(7);
    expect(screen.getByRole("slider", { name: "Monthly work volume" })).toBeInTheDocument();
    expect(screen.getByText("12.0 hrs")).toBeInTheDocument();
    expect(screen.getByText("$2,328")).toBeInTheDocument();
  });
  it("shows no payback if released capacity eliminates no expense", () => {
    render(<DaaiValueCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "What if no expenses are eliminated?" }));
    expect(screen.getByText("No payback")).toBeInTheDocument();
    expect(screen.getByText("12.0 hrs")).toBeInTheDocument();
    expect(screen.getByText("-$1,200")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset assumptions" }));
    expect(screen.getByText("$2,328")).toBeInTheDocument();
  });
});
