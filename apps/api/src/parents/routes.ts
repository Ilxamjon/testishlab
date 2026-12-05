import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { languageCodes } from "@testishlab/shared";
import { verifyParentAccessToken } from "../auth/access-token.js";
import type { ParentStudentRepository, StudentInput } from "./repository.js";
import { registerPracticeRoutes } from "../practice/routes.js";
import { databasePracticeRepository, type PracticeRepository } from "../practice/repository.js";

const languageSchema = z.enum(languageCodes);
const studentSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  grade: z.union([z.literal(3), z.literal(4)]),
  language: languageSchema
}).strict();
const updateLanguageSchema = z.object({ language: languageSchema }).strict();
const uuidSchema = z.string().uuid();

type RouteOptions = {
  repository: ParentStudentRepository;
  accessTokenSecret: string;
  practiceRepository?: PracticeRepository;
};

declare module "fastify" {
  interface FastifyRequest {
    parentId: string | null;
  }
}

function sendValidationError(reply: FastifyReply, message: string) {
  return reply.code(422).send({
    success: false,
    error: { code: "VALIDATION_ERROR", message }
  });
}

export async function registerParentRoutes(app: FastifyInstance, options: RouteOptions): Promise<void> {
  const { repository, accessTokenSecret } = options;
  app.decorateRequest("parentId", null);

  const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
    if (accessTokenSecret.length < 32) {
      return reply.code(503).send({
        success: false,
        error: { code: "AUTH_NOT_CONFIGURED", message: "Parent authentication is not configured." }
      });
    }
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith("Bearer ")) {
      return reply.code(401).send({
        success: false,
        error: { code: "UNAUTHORIZED", message: "A valid access token is required." }
      });
    }
    const parentId = verifyParentAccessToken(authorization.slice(7), accessTokenSecret);
    if (!parentId) {
      return reply.code(401).send({
        success: false,
        error: { code: "INVALID_ACCESS_TOKEN", message: "The access token is invalid or expired." }
      });
    }
    const parent = await repository.getParent(parentId);
    if (!parent) {
      return reply.code(401).send({
        success: false,
        error: { code: "PARENT_NOT_FOUND", message: "The parent account was not found." }
      });
    }
    if (parent.status !== "active") {
      return reply.code(403).send({
        success: false,
        error: { code: "PARENT_BLOCKED", message: "This parent account is blocked." }
      });
    }
    request.parentId = parentId;
  };

  app.get("/api/v1/grades", async (_request, reply) => {
    const data = await repository.listGrades();
    return reply.send({ success: true, data });
  });

  app.get<{ Querystring: { grade?: string } }>("/api/v1/subjects", async (request, reply) => {
    let gradeNumber: number | undefined;
    if (request.query.grade !== undefined) {
      const parsed = z.coerce.number().int().min(3).max(4).safeParse(request.query.grade);
      if (!parsed.success) return sendValidationError(reply, "grade must be 3 or 4.");
      gradeNumber = parsed.data;
    }
    const data = await repository.listSubjects(gradeNumber);
    return reply.send({ success: true, data });
  });

  app.get("/api/v1/me", { preHandler: authenticate }, async (request, reply) => {
    const parent = await repository.getParent(request.parentId!);
    if (!parent) return reply.code(404).send({
      success: false, error: { code: "PARENT_NOT_FOUND", message: "Parent account was not found." }
    });
    return reply.send({
      success: true,
      data: {
        id: parent.id,
        phoneNumber: parent.phoneNumber,
        preferredLanguage: parent.preferredLanguage,
        phoneVerifiedAt: parent.phoneVerifiedAt,
        createdAt: parent.createdAt
      }
    });
  });

  app.patch("/api/v1/me", { preHandler: authenticate }, async (request, reply) => {
    const parsed = updateLanguageSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, "language must be kaa, uz, or ru.");
    const parent = await repository.updateParentLanguage(request.parentId!, parsed.data.language);
    if (!parent) return reply.code(404).send({
      success: false, error: { code: "PARENT_NOT_FOUND", message: "Parent account was not found." }
    });
    return reply.send({
      success: true,
      data: { id: parent.id, preferredLanguage: parent.preferredLanguage, updatedAt: parent.updatedAt }
    });
  });

  app.get("/api/v1/students", { preHandler: authenticate }, async (request, reply) => {
    const data = await repository.listStudents(request.parentId!);
    return reply.send({ success: true, data });
  });

  app.post("/api/v1/students", { preHandler: authenticate }, async (request, reply) => {
    const parsed = studentSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, "Provide fullName, grade (3 or 4), and language (kaa, uz, or ru).");
    const student = await repository.createStudent(request.parentId!, parsed.data as StudentInput);
    if (!student) return reply.code(422).send({
      success: false, error: { code: "GRADE_UNAVAILABLE", message: "The selected grade is unavailable." }
    });
    return reply.code(201).send({ success: true, data: student });
  });

  app.patch<{ Params: { studentId: string } }>("/api/v1/students/:studentId", { preHandler: authenticate }, async (request, reply) => {
    if (!uuidSchema.safeParse(request.params.studentId).success) return sendValidationError(reply, "studentId must be a valid UUID.");
    const parsed = studentSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, "Provide fullName, grade (3 or 4), and language (kaa, uz, or ru).");
    const student = await repository.updateStudent(request.parentId!, request.params.studentId, parsed.data as StudentInput);
    if (!student) return reply.code(404).send({
      success: false, error: { code: "STUDENT_NOT_FOUND", message: "Student was not found for this parent." }
    });
    return reply.send({ success: true, data: student });
  });

  app.delete<{ Params: { studentId: string } }>("/api/v1/students/:studentId", { preHandler: authenticate }, async (request, reply) => {
    if (!uuidSchema.safeParse(request.params.studentId).success) return sendValidationError(reply, "studentId must be a valid UUID.");
    const deactivated = await repository.deactivateStudent(request.parentId!, request.params.studentId);
    if (!deactivated) return reply.code(404).send({
      success: false, error: { code: "STUDENT_NOT_FOUND", message: "Student was not found for this parent." }
    });
    return reply.send({ success: true, data: { id: request.params.studentId, status: "inactive" } });
  });

  await registerPracticeRoutes(app, {
    repository: options.practiceRepository ?? databasePracticeRepository,
    authenticate
  });
}
