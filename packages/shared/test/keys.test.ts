import { describe, expect, it } from "vitest";
import { CreateSubscriptionSchema, sectionPk, TermSchema } from "../src/index.js";

describe("keys and schemas", () => {
  it("builds section keys with normalized term", () => {
    expect(sectionPk("27w", "187093210")).toBe("SEC#27W#187093210");
  });
  it("normalizes terms and rejects bad ones", () => {
    expect(TermSchema.parse("27w")).toBe("27W");
    expect(() => TermSchema.parse("winter")).toThrow();
  });
  it("defaults to seat-opened events", () => {
    const s = CreateSubscriptionSchema.parse({ term: "27W", classId: "187093210", course: "COM SCI 31", email: "a@b.co" });
    expect(s.eventTypes).toEqual(["SEAT_OPENED"]);
  });
});
