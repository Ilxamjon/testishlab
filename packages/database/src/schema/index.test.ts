import { describe, expect, it } from "vitest";
import {
  languageEnum,
  grades,
  parents,
  students,
  subjects,
  topics,
  topicTranslations,
  otpVerifications,
  studentConsents,
  practiceBlocks,
  practiceQuestions,
  practiceQuestionTranslations,
  practiceChoices,
  practiceChoiceTranslations,
  practiceAttempts,
  practiceAttemptAnswers
} from "./index.js";

describe("database schema", () => {
  it("defines the initial education and parent tables", () => {
    expect([
      grades,
      subjects,
      parents,
      students,
      topics,
      topicTranslations,
      otpVerifications,
      studentConsents,
      practiceBlocks,
      practiceQuestions,
      practiceQuestionTranslations,
      practiceChoices,
      practiceChoiceTranslations,
      practiceAttempts,
      practiceAttemptAnswers
    ]).toHaveLength(15);
  });

  it("supports the required three languages", () => {
    expect(languageEnum.enumValues).toEqual(["kaa", "uz", "ru"]);
  });
});
