import { describe, expect, it } from "vitest";
import { checkActivity, INACTIVE_LIMIT_MS } from "./activity";

const now = Date.UTC(2026, 11, 9, 12);
const DAY = 24 * 60 * 60 * 1000;

describe("checkActivity", () => {
  it("starts the clock when there is no value yet", () => {
    expect(checkActivity(undefined, now)).toBe("touch");
    expect(checkActivity("", now)).toBe("touch");
    expect(checkActivity("not a number", now)).toBe("touch");
  });

  it("leaves a recent visit alone", () => {
    expect(checkActivity(String(now - 5 * 60 * 1000), now)).toBe("fresh");
  });

  it("updates the time after an hour or more", () => {
    expect(checkActivity(String(now - 2 * 60 * 60 * 1000), now)).toBe("touch");
    expect(checkActivity(String(now - 29 * DAY), now)).toBe("touch");
  });

  it("keeps you signed in at exactly 30 days", () => {
    expect(checkActivity(String(now - INACTIVE_LIMIT_MS), now)).toBe("touch");
  });

  it("signs you out after more than 30 days away", () => {
    expect(checkActivity(String(now - INACTIVE_LIMIT_MS - 1), now)).toBe("expired");
    expect(checkActivity(String(now - 90 * DAY), now)).toBe("expired");
  });

  it("treats a time in the future as unreadable", () => {
    expect(checkActivity(String(now + DAY), now)).toBe("touch");
  });
});
