import { describe, expect, it } from "vitest";
import { openButtonLabel, profileCopy, startMessage } from "./profile.js";

describe("bot profile copy", () => {
  it("keeps Telegram name, description, and button limits", () => {
    for (const name of Object.values(profileCopy.names)) expect(name.length).toBeLessThanOrEqual(64);
    for (const text of Object.values(profileCopy.shortDescriptions)) expect(text.length).toBeLessThanOrEqual(120);
    for (const text of Object.values(profileCopy.descriptions)) expect(text.length).toBeLessThanOrEqual(512);
    expect(openButtonLabel.length).toBeGreaterThan(0);
    expect(openButtonLabel.length).toBeLessThanOrEqual(64);
    expect(startMessage).toContain("Testishlab");
  });
});
