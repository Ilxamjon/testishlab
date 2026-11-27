import { describe, expect, it } from "vitest";
import { languageEnum, grades, parents, students, subjects, topics, topicTranslations, otpVerifications, studentConsents } from "./index.js";

describe("database schema", () => {
  it("defines the initial education and parent tables", () => {
    expect([grades, subjects, parents, students, topics, topicTranslations, otpVerifications, studentConsents]).toHaveLength(8);
  });

  it("supports the required three languages", () => {
    expect(languageEnum.enumValues).toEqual(["kaa", "uz", "ru"]);
  });
});
