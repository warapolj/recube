import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import { RecubeShowcaseReel } from "../RecubeShowcaseReel";

describe("RecubeShowcaseReel", () => {
  it("renders scenes, supports pause/play, and jumps between chapters", () => {
    render(
      <MemoryRouter>
        <RecubeShowcaseReel />
      </MemoryRouter>,
    );

    expect(screen.getByText("1,500+ Algorithms. 7 WCA Puzzles.")).toBeTruthy();

    // Pause and resume
    const pauseBtn = screen.getByRole("button", { name: /Pause reel/i });
    fireEvent.click(pauseBtn);
    expect(screen.getByRole("button", { name: /^Play reel$/i })).toBeTruthy();

    // Jump to Scene 2 (Trainer)
    const scene2Btn = screen.getByRole("button", { name: /Jump to Drill Cases/i });
    fireEvent.click(scene2Btn);
    expect(screen.getByText("Drill Cases. Break Your PB.")).toBeTruthy();
  });
});
