import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";
import type { ParentStudentRepository } from "../parents/repository.js";
import { buildReview, publicBlock, type AttemptReview, type LoadedBlock } from "./present.js";
import type { PracticeRepository } from "./repository.js";
import { scoreAnswers } from "./score.js";

const SECRET = "test-only-secret-with-at-least-32-characters";
const PARENT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const OTHER_PARENT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const STUDENT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3";
const GRADE_FOUR_STUDENT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4";
const BLOCK_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5";
const TOPIC_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6";
const QUESTION_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa7";
const RIGHT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa8";
const WRONG_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa9";
const now = new Date("2026-01-01T00:00:00.000Z");

const loaded: LoadedBlock = {
  id: BLOCK_ID,
  topicId: TOPIC_ID,
  topicTitle: "Qo‘shish va ayirish",
  blockNumber: 1,
  questions: [{
    id: QUESTION_ID,
    prompt: "24 + 13 nechaga teng?",
    choices: [
      { id: RIGHT_ID, text: "37", isCorrect: true },
      { id: WRONG_ID, text: "36", isCorrect: false }
    ]
  }]
};

function tokenFor(parentId: string): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    sub: parentId,
    iss: "testishlab-api",
    aud: "testishlab-miniapp",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 300
  })).toString("base64url");
  const signature = createHmac("sha256", SECRET).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}

function parentRepository(): ParentStudentRepository {
  const record = {
    id: PARENT_ID,
    phoneNumber: null,
    preferredLanguage: "uz" as const,
    status: "active" as const,
    phoneVerifiedAt: now,
    createdAt: now,
    updatedAt: now
  };
  return {
    async getParent(id) {
      if (id !== PARENT_ID && id !== OTHER_PARENT_ID) return null;
      return { ...record, id };
    },
    async updateParentLanguage() { return null; },
    async listStudents() { return []; },
    async createStudent() { return null; },
    async updateStudent() { return null; },
    async deactivateStudent() { return false; },
    async listGrades() { return []; },
    async listSubjects() { return []; }
  };
}

function practiceRepository(): PracticeRepository {
  const attempts: AttemptReview[] = [];
  const keys = [{
    questionId: QUESTION_ID,
    correctChoiceId: RIGHT_ID,
    choiceIds: [RIGHT_ID, WRONG_ID]
  }];
  return {
    async getOwnedStudent(parentId, studentId) {
      if (parentId === PARENT_ID && studentId === STUDENT_ID) return { id: STUDENT_ID, gradeNumber: 3 };
      if (parentId === PARENT_ID && studentId === GRADE_FOUR_STUDENT_ID) return { id: GRADE_FOUR_STUDENT_ID, gradeNumber: 4 };
      return null;
    },
    async listPractice() {
      return {
        topics: [{
          id: TOPIC_ID,
          slug: "qoshish-ayirish",
          title: loaded.topicTitle,
          blocks: [{
            id: BLOCK_ID,
            number: 1,
            questionCount: 1,
            completed: attempts.length > 0,
            bestPercent: attempts.length ? Math.max(...attempts.map((item) => item.percent)) : null
          }]
        }],
        attempts: attempts.map((item) => ({
          id: item.id,
          topicId: item.topicId,
          topicTitle: item.topicTitle,
          blockId: item.blockId,
          blockNumber: item.blockNumber,
          correct: item.correct,
          total: item.total,
          percent: item.percent,
          createdAt: item.createdAt
        }))
      };
    },
    async getBlock(gradeNumber, blockId) {
      if (gradeNumber !== 3 || blockId !== BLOCK_ID) return null;
      return publicBlock(loaded);
    },
    async submitAttempt(_studentId, gradeNumber, blockId, answers) {
      if (gradeNumber !== 3 || blockId !== BLOCK_ID) return null;
      const scored = scoreAnswers(keys, answers);
      const review = buildReview(loaded, {
        id: crypto.randomUUID(),
        correct: scored.correct,
        total: scored.total,
        percent: scored.percent,
        createdAt: now.toISOString()
      }, new Map(scored.graded.map((item) => [item.questionId, {
        choiceId: item.selectedChoiceId,
        isCorrect: item.isCorrect
      }])));
      attempts.unshift(review);
      return review;
    },
    async getAttempt(_studentId, attemptId) {
      return attempts.find((item) => item.id === attemptId) ?? null;
    }
  };
}

describe("practice API", () => {
  let app: FastifyInstance | undefined;
  afterEach(async () => { await app?.close(); app = undefined; });

  function client() {
    return buildApp({
      repository: parentRepository(),
      practiceRepository: practiceRepository(),
      accessTokenSecret: SECRET
    });
  }

  it("requires a parent token", async () => {
    app = await client();
    const response = await app.inject({ method: "GET", url: `/api/v1/students/${STUDENT_ID}/practice` });
    expect(response.statusCode).toBe(401);
  });

  it("returns questions without the answer key and scores the submitted choices", async () => {
    app = await client();
    const headers = { authorization: `Bearer ${tokenFor(PARENT_ID)}` };
    const block = await app.inject({
      method: "GET",
      url: `/api/v1/students/${STUDENT_ID}/blocks/${BLOCK_ID}?language=uz`,
      headers
    });
    expect(block.statusCode).toBe(200);
    expect(block.body).not.toContain("isCorrect");
    expect(block.body).not.toContain("is_correct");
    expect(block.body).not.toContain("correctText");
    expect(block.json().data.questions[0].choices.map((choice: { text: string }) => choice.text)).toEqual(["37", "36"]);

    const submitted = await app.inject({
      method: "POST",
      url: `/api/v1/students/${STUDENT_ID}/blocks/${BLOCK_ID}/attempts`,
      headers,
      payload: { answers: [{ questionId: QUESTION_ID, choiceId: WRONG_ID }] }
    });
    expect(submitted.statusCode).toBe(201);
    expect(submitted.json().data).toMatchObject({ correct: 0, total: 1, percent: 0 });
    expect(submitted.json().data.questions[0]).toMatchObject({
      selectedText: "36",
      correctText: "37",
      isCorrect: false
    });

    const correct = await app.inject({
      method: "POST",
      url: `/api/v1/students/${STUDENT_ID}/blocks/${BLOCK_ID}/attempts`,
      headers,
      payload: { answers: [{ questionId: QUESTION_ID, choiceId: RIGHT_ID }] }
    });
    expect(correct.statusCode).toBe(201);
    expect(correct.json().data.percent).toBe(100);
    const attemptId = correct.json().data.id as string;
    const review = await app.inject({
      method: "GET",
      url: `/api/v1/students/${STUDENT_ID}/attempts/${attemptId}`,
      headers
    });
    expect(review.statusCode).toBe(200);
    expect(review.json().data.percent).toBe(100);
  });

  it("hides another parent's child and a block from the wrong grade", async () => {
    app = await client();
    const headers = { authorization: `Bearer ${tokenFor(OTHER_PARENT_ID)}` };
    const foreign = await app.inject({
      method: "GET",
      url: `/api/v1/students/${STUDENT_ID}/practice`,
      headers
    });
    expect(foreign.statusCode).toBe(404);
    expect(foreign.json().error.code).toBe("STUDENT_NOT_FOUND");

    const wrongGrade = await app.inject({
      method: "GET",
      url: `/api/v1/students/${GRADE_FOUR_STUDENT_ID}/blocks/${BLOCK_ID}`,
      headers: { authorization: `Bearer ${tokenFor(PARENT_ID)}` }
    });
    expect(wrongGrade.statusCode).toBe(404);
    expect(wrongGrade.json().error.code).toBe("BLOCK_NOT_FOUND");
  });
});
