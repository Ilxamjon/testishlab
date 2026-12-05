import { describe, expect, it } from "vitest";
import { publicBlock, type LoadedBlock } from "./present.js";
import { scoreAnswers } from "./score.js";

const block: LoadedBlock = {
  id: "block",
  topicId: "topic",
  topicTitle: "Qo‘shish va ayirish",
  blockNumber: 1,
  questions: [{
    id: "q1",
    prompt: "24 + 13 nechaga teng?",
    choices: [
      { id: "right", text: "37", isCorrect: true },
      { id: "wrong", text: "36", isCorrect: false }
    ]
  }]
};

describe("practice scoring", () => {
  it("counts only a choice that belongs to the question", () => {
    const keys = [{
      questionId: "q1",
      correctChoiceId: "right",
      choiceIds: ["right", "wrong"]
    }];
    expect(scoreAnswers(keys, [{ questionId: "q1", choiceId: "right" }])).toMatchObject({
      correct: 1, total: 1, percent: 100
    });
    expect(scoreAnswers(keys, [{ questionId: "q1", choiceId: "wrong" }]).correct).toBe(0);
    expect(scoreAnswers(keys, [{ questionId: "q1", choiceId: "other-question" }]).graded[0]?.selectedChoiceId).toBeNull();
    expect(scoreAnswers(keys, []).graded[0]?.isCorrect).toBe(false);
  });

  it("does not put the answer key on the public block", () => {
    const view = publicBlock(block);
    const encoded = JSON.stringify(view);
    expect(encoded).not.toContain("isCorrect");
    expect(encoded).not.toContain("is_correct");
    expect(encoded).not.toContain("correctChoice");
    expect(view.questions[0]?.choices).toEqual([
      { id: "right", text: "37" },
      { id: "wrong", text: "36" }
    ]);
  });
});
