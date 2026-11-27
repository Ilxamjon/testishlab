import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";
import type {
  ParentRecord,
  ParentStudentRepository,
  StudentInput,
  StudentRecord
} from "./repository.js";

const SECRET = "test-only-secret-with-at-least-32-characters";
const PARENT_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_PARENT_ID = "22222222-2222-4222-8222-222222222222";
const STUDENT_ID = "33333333-3333-4333-8333-333333333333";
const now = new Date("2026-01-01T00:00:00.000Z");

function tokenFor(parentId: string, secret = SECRET): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    sub: parentId,
    iss: "testishlab-api",
    aud: "testishlab-miniapp",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 300
  })).toString("base64url");
  const signature = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}

function parent(id = PARENT_ID, status: "active" | "blocked" = "active"): ParentRecord {
  return {
    id, phoneNumber: "+998901234567", preferredLanguage: "uz", status,
    phoneVerifiedAt: now, createdAt: now, updatedAt: now
  };
}

function student(parentId: string, input: StudentInput): StudentRecord {
  return {
    id: STUDENT_ID, fullName: input.fullName, gradeId: input.grade,
    gradeNumber: input.grade, preferredLanguage: input.language, status: "active",
    createdAt: now, updatedAt: now
  };
}

function fakeRepository(
  ownerId = PARENT_ID,
  parentStatus: "active" | "blocked" = "active",
  additionalParentIds: string[] = []
) {
  const rows = new Map<string, StudentRecord>();
  const existingParents = new Set([ownerId, ...additionalParentIds]);
  const repository: ParentStudentRepository = {
    async getParent(id) {
      if (!existingParents.has(id)) return null;
      return parent(id, id === ownerId ? parentStatus : "active");
    },
    async updateParentLanguage(id, language) {
      return id === ownerId ? { ...parent(id), preferredLanguage: language } : null;
    },
    async listStudents(id) { return id === ownerId ? [...rows.values()] : []; },
    async createStudent(id, input) {
      if (id !== ownerId) return null;
      const record = student(id, input); rows.set(record.id, record); return record;
    },
    async updateStudent(id, studentId, input) {
      if (id !== ownerId || !rows.has(studentId)) return null;
      const record = { ...student(id, input), id: studentId }; rows.set(studentId, record); return record;
    },
    async deactivateStudent(id, studentId) {
      if (id !== ownerId || !rows.has(studentId)) return false;
      rows.delete(studentId); return true;
    },
    async listGrades() { return [{ id: 3, number: 3, title: "3-sinf" }, { id: 4, number: 4, title: "4-sinf" }]; },
    async listSubjects(gradeNumber) {
      return gradeNumber === undefined || gradeNumber === 3 || gradeNumber === 4
        ? [{ id: 1, code: "mathematics", name: "Matematika" }] : [];
    }
  };
  return repository;
}

describe("parent and student API", () => {
  let app: FastifyInstance | undefined;
  afterEach(async () => { await app?.close(); app = undefined; });

  it("serves public grade and subject catalog", async () => {
    app = await buildApp({ repository: fakeRepository(), accessTokenSecret: SECRET });
    const grades = await app.inject({ method: "GET", url: "/api/v1/grades" });
    const subjects = await app.inject({ method: "GET", url: "/api/v1/subjects?grade=3" });
    expect(grades.statusCode).toBe(200);
    expect(grades.json().data).toHaveLength(2);
    expect(subjects.statusCode).toBe(200);
    expect(subjects.json().data[0].code).toBe("mathematics");
  });

  it("rejects protected endpoints without a bearer token", async () => {
    app = await buildApp({ repository: fakeRepository(), accessTokenSecret: SECRET });
    const response = await app.inject({ method: "GET", url: "/api/v1/me" });
    expect(response.statusCode).toBe(401);
    expect(response.json().error.code).toBe("UNAUTHORIZED");
  });

  it("returns the authenticated parent's profile", async () => {
    app = await buildApp({ repository: fakeRepository(), accessTokenSecret: SECRET });
    const response = await app.inject({
      method: "GET", url: "/api/v1/me",
      headers: { authorization: `Bearer ${tokenFor(PARENT_ID)}` }
    });
    expect(response.statusCode).toBe(200);
    expect(response.json().data.id).toBe(PARENT_ID);
    expect(response.json().data.phoneNumber).toBe("+998901234567");
  });

  it("creates and lists a child under the authenticated parent", async () => {
    app = await buildApp({ repository: fakeRepository(), accessTokenSecret: SECRET });
    const headers = { authorization: `Bearer ${tokenFor(PARENT_ID)}` };
    const created = await app.inject({
      method: "POST", url: "/api/v1/students", headers,
      payload: { fullName: "Ali Valiyev", grade: 3, language: "kaa" }
    });
    expect(created.statusCode).toBe(201);
    expect(created.json().data.fullName).toBe("Ali Valiyev");
    const listed = await app.inject({ method: "GET", url: "/api/v1/students", headers });
    expect(listed.statusCode).toBe(200);
    expect(listed.json().data).toHaveLength(1);
  });

  it("rejects invalid student input", async () => {
    app = await buildApp({ repository: fakeRepository(), accessTokenSecret: SECRET });
    const response = await app.inject({
      method: "POST", url: "/api/v1/students",
      headers: { authorization: `Bearer ${tokenFor(PARENT_ID)}` },
      payload: { fullName: "A", grade: 9, language: "en" }
    });
    expect(response.statusCode).toBe(422);
    expect(response.json().error.code).toBe("VALIDATION_ERROR");
  });

  it("does not allow a token for a missing or blocked parent", async () => {
    app = await buildApp({ repository: fakeRepository(OTHER_PARENT_ID), accessTokenSecret: SECRET });
    const missing = await app.inject({
      method: "GET", url: "/api/v1/me",
      headers: { authorization: `Bearer ${tokenFor(PARENT_ID)}` }
    });
    expect(missing.statusCode).toBe(401);

    await app.close();
    app = await buildApp({ repository: fakeRepository(PARENT_ID, "blocked"), accessTokenSecret: SECRET });
    const blocked = await app.inject({
      method: "GET", url: "/api/v1/me",
      headers: { authorization: `Bearer ${tokenFor(PARENT_ID)}` }
    });
    expect(blocked.statusCode).toBe(403);
  });

  it("does not expose a student belonging to another parent", async () => {
    app = await buildApp({
      repository: fakeRepository(OTHER_PARENT_ID, "active", [PARENT_ID]),
      accessTokenSecret: SECRET
    });
    const response = await app.inject({
      method: "PATCH", url: `/api/v1/students/${STUDENT_ID}`,
      headers: { authorization: `Bearer ${tokenFor(PARENT_ID)}` },
      payload: { fullName: "Changed Name", grade: 4, language: "ru" }
    });
    expect(response.statusCode).toBe(404);
    expect(response.json().error.code).toBe("STUDENT_NOT_FOUND");
  });
});
