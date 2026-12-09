import { StrictMode } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const createdPlayers: Array<Record<string, unknown>> = [];

vi.mock("cubing/twisty", async () => {
  await new Promise((r) => setTimeout(r, 15));
  class MockTwistyPlayer extends HTMLElement {
    puzzle = "";
    alg = "";
    experimentalSetupAlg = "";
    experimentalSetupAnchor = "start";
    visualization = "3D";
    controlPanel = "none";
    background = "none";
    tempoScale = 1.5;
    playCalled = 0;

    controller = {
      togglePlay: () => {
        this.playCalled += 1;
      },
      jumpToStart: () => {},
      jumpToEnd: () => {},
      animationController: {
        play: () => {},
      },
    };

    experimentalModel = {
      timestampRequest: { set: () => {} },
      coarseTimelineInfo: {
        addFreshListener: (cb: (info: { playing: boolean; atStart: boolean; atEnd: boolean }) => void) => {
          cb({ playing: false, atStart: true, atEnd: false });
        },
      },
      detailedTimelineInfo: {
        addFreshListener: (cb: (info: { timestamp: number; timeRange: { start: number; end: number } }) => void) => {
          cb({ timestamp: 0, timeRange: { start: 0, end: 1000 } });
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

describe("TwistyCube custom Recube 3D player", () => {
  it("mounts TwistyPlayer cleanly under StrictMode with custom scrubber, Play/Step buttons, 2D/3D toggle, and Speed dropdown", async () => {
    createdPlayers.length = 0;

    render(
      <StrictMode>
        <TwistyCube alg="R U R' U'" tempoScale={1.5} headerLeft={<span>Custom Label</span>} />
      </StrictMode>,
    );

    expect(screen.getByText("Custom Label")).toBeTruthy();
    const btn2d = screen.getByRole("button", { name: /^2D view$/i });
    const speedTrigger = screen.getByRole("combobox", { name: /Playback speed/i });
    expect(speedTrigger.textContent).toContain("1.5x");
    expect(screen.getByRole("slider", { name: /Timeline scrubber/i })).toBeTruthy();

    await waitFor(() => {
      expect(document.querySelector("twisty-player")).not.toBeNull();
    });

    const latest = createdPlayers[createdPlayers.length - 1];
    expect(latest.alg).toBe("R U R' U'");
    expect(latest.controlPanel).toBe("none"); // uses Recube's custom dark-mode bar

    // Toggle 3D -> 2D (renders our custom ModernCube2D net for 3x3x3)
    fireEvent.click(btn2d);
    await waitFor(() => {
      expect(document.querySelector('[data-modern-cube-2d="3x3x3"]')).not.toBeNull();
    });

    // Step forward works on ModernCube2D and enables the Reset cube button
    fireEvent.click(screen.getByRole("button", { name: /^Step forward$/i }));
    const resetBtn = screen.getByRole("button", { name: /^Reset cube$/i }) as HTMLButtonElement;
    expect(resetBtn.disabled).toBe(false);
    fireEvent.click(resetBtn);
    expect(resetBtn.disabled).toBe(true);

    // Toggle back 2D -> 3D (in jsdom without WebGL, falls back to TwistyPlayer)
    fireEvent.click(screen.getByRole("button", { name: /^3D view$/i }));
    await waitFor(() => {
      expect(document.querySelector("twisty-player")).not.toBeNull();
    });

    const latestAfterToggle = createdPlayers[createdPlayers.length - 1];
    // Press Play
    fireEvent.click(screen.getByRole("button", { name: /^Play$/i }));
    expect(latestAfterToggle.playCalled).toBe(1);

    // Change speed via ModernSelect dropdown
    fireEvent.click(speedTrigger);
    fireEvent.click(screen.getByRole("option", { name: "2.0x" }));
    await waitFor(() => {
      expect(latestAfterToggle.tempoScale).toBe(2);
    });
  });

  it("keeps twisty-player as display: grid in index.css so controlPanel='none' never collapses canvas height to 0", () => {
    const css = readFileSync(resolve(process.cwd(), "src/client/index.css"), "utf8");
    const match = css.match(/twisty-player\s*\{[^}]*\}/);
    expect(match).not.toBeNull();
    expect(match![0]).toContain("display: grid");
    expect(match![0]).not.toContain("display: block");
  });
});
