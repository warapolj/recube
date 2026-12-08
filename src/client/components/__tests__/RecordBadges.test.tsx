import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { parseRecordTags, RecordBadges } from "../ui";

describe("parseRecordTags & RecordBadges", () => {
  it("parses WR, Former WR, NR, WB, and deduplicates specific continental records over generic CR", () => {
    expect(parseRecordTags('["WR"]')).toEqual([
      { label: "WR", title: "World Record", kind: "WR", former: false },
    ]);

    expect(parseRecordTags('["Former","WR"]')).toEqual([
      { label: "WR", title: "Former World Record", kind: "WR", former: true },
    ]);

    expect(parseRecordTags('["NAR","CR"]')).toEqual([
      { label: "NAR", title: "North American Record", kind: "CR", former: false },
    ]);

    expect(parseRecordTags('["ER",",","CR"]')).toEqual([
      { label: "ER", title: "European Record", kind: "CR", former: false },
    ]);

    expect(parseRecordTags('["ASR","CR"]')).toEqual([
      { label: "AsR", title: "Asian Record", kind: "CR", former: false },
    ]);

    expect(parseRecordTags('["NR"]')).toEqual([
      { label: "NR", title: "National Record", kind: "NR", former: false },
    ]);

    expect(parseRecordTags('["CR"]')).toEqual([
      { label: "CR", title: "Continental Record", kind: "CR", former: false },
    ]);

    expect(parseRecordTags('["+2","DNF","CrossOnLeft","CoL"]')).toEqual([]);
    expect(parseRecordTags(null)).toEqual([]);
  });

  it("renders badges for record tags and renders nothing for non-record tags", () => {
    const { container, rerender } = render(<RecordBadges tags='["Former","WR"]' size="sm" />);
    const badge = screen.getByText("WR");
    expect(badge).toBeTruthy();
    expect(badge.getAttribute("title")).toBe("Former World Record");

    rerender(<RecordBadges tags='["+2"]' size="xs" />);
    expect(container.firstChild).toBeNull();
  });
});
