import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { render, screen } from "@testing-library/react";
import { ALG_SETS } from "../../../shared/cubing/algSets";

vi.mock("cubing/twisty", () => {
  class MockTwistyPlayer extends HTMLElement {
    constructor() {
      super();
    }
  }
  if (!customElements.get("twisty-player")) {
    customElements.define("twisty-player", MockTwistyPlayer);
  }
  return { TwistyPlayer: MockTwistyPlayer };
});

// jsdom does not implement HTMLDialogElement.prototype.showModal
if (typeof HTMLDialogElement !== "undefined" && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
}

import { AlgCaseDrawer } from "../AlgCaseDrawer";

describe("AlgCaseDrawer", () => {
  it("renders all algorithm variants and links Train button to the specific case", () => {
    const pllMeta = ALG_SETS.find((s) => s.id === "pll")!;
    render(
      <MemoryRouter>
        <AlgCaseDrawer
          algCase={{
            id: "pll-t",
            set: "pll",
            group: "Adjacent Corner Swap",
            name: "T Perm",
            algs: ["R U R' U' R' F R2 U' R' U' R U R' F'", "R2 u R2 u' R2"],
            diagramMode: "PLL",
            proCategory: "PLL",
            proCaseName: "T Perm",
          }}
          setMeta={pllMeta}
          onClose={() => {}}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("T Perm")).toBeTruthy();
    expect(screen.getByText("R U R' U' R' F R2 U' R' U' R U R' F'")).toBeTruthy();
    expect(screen.getByText("R2 u R2 u' R2")).toBeTruthy();

    const trainLink = screen.getByRole("link", { name: /Train this case in Trainer/i });
    expect(trainLink.getAttribute("href")).toBe("/trainer?set=pll&case=pll-t");
  });
});
