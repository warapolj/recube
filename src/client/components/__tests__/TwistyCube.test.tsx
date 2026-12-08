import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

// Mock cubing/twisty with a realistic async custom element so tests verify StrictMode
// mounting, 2D/3D toggling, speed dropdown updates, and native bottom-row controls.
const createdPlayers: Array<Record<string, unknown>> = [];

vi.mock("cubing/twisty", async () => {
  await new Promise((r) => setTimeout(r, 15));
  class MockTwistyPlayer extends HTMLElement {
    puzzle = "";
    alg = "";
    experimentalSetupAlg = "";
    experimentalSetupAnchor = "start";
    visualization = "3D";
    controlPanel = "bottom-row";
    background = "none";
    tempoScale = 1.5;
    colorSchemeSet: string | null = null;
    experimentalModel = {
      twistySceneModel: {
        colorSchemeRequest: {
          set: (scheme: string) => {
            this.colorSchemeSet = scheme;
          },
        },
      },
    };

    constructor(config: Record<string, unknown> = {}) {
      super();
      Object.assign(this, config);
      createdPlayers.push(this as unknown as Record<string, unknown>);
    }

    jumpToStart() {}
    jumpToEnd() {}
    play() {}
    pause() {}
  }
  if (!customElements.get("twisty-player")) {
    customElements.define("twisty-player", MockTwistyPlayer);
  }
  return { TwistyPlayer: MockTwistyPlayer };
});

import { TwistyCube } from "../TwistyCube";

describe("TwistyCube reusable player", () => {
  it("mounts TwistyPlayer cleanly under StrictMode with unified 2D/3D and Speed controls", async () => {
    createdPlayers.length = 0;

    render(
      <StrictMode>
        <TwistyCube alg="R U R' U'" tempoScale={1.5} headerLeft={<span>Custom Label</span>} />
      </StrictMode>,
    );

    // Unified top toolbar renders headerLeft, 3D toggle, and Speed ModernSelect
    expect(screen.getByText("Custom Label")).toBeTruthy();
    const vizBtn = screen.getByRole("button", { name: /Toggle 2D or 3D view/i });
    expect(vizBtn.textContent).toBe("3D");
    const speedTrigger = screen.getByRole("combobox", { name: /Playback speed/i });
    expect(speedTrigger.textContent).toContain("1.5x");

    // Wait for async cubing/twisty import & StrictMode mount
    await waitFor(() => {
      expect(document.querySelector("twisty-player")).not.toBeNull();
    });

    const latest = createdPlayers[createdPlayers.length - 1];
    expect(latest.alg).toBe("R U R' U'");
    expect(latest.controlPanel).toBe("bottom-row");
    expect(latest.visualization).toBe("3D");
    expect(latest.colorSchemeSet).toBe("dark");

    // Toggle 3D -> 2D
    fireEvent.click(vizBtn);
    await waitFor(() => {
      expect(vizBtn.textContent).toBe("2D");
      expect(latest.visualization).toBe("2D");
    });

    // Change speed via ModernSelect dropdown
    fireEvent.click(speedTrigger);
    const opt2x = screen.getByRole("option", { name: "2.0x" });
    fireEvent.click(opt2x);
    await waitFor(() => {
      expect(latest.tempoScale).toBe(2);
    });
  });
});
