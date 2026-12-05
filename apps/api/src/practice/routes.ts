import type { FastifyInstance, FastifyReply, preHandlerHookHandler } from "fastify";
import { z } from "zod";
import { languageCodes, type LanguageCode } from "@testishlab/shared";
import type { PracticeRepository } from "./repository.js";

const uuidSchema = z.string().uuid();
const languageSchema = z.enum(languageCodes);
const attemptBodySchema = z.object({
  answers: z.array(z.object({
    questionId: uuidSchema,
    choiceId: uuidSchema.nullable()
  }).strict()).max(50)
}).strict();

type RouteOptions = {
  repository: PracticeRepository;
  authenticate: preHandlerHookHandler;
};

function validationError(reply: FastifyReply, message: string) {
  return reply.code(422).send({ success: false, error: { code: "VALIDATION_ERROR", message } });
}

function readLanguage(query: { language?: string }, reply: FastifyReply): LanguageCode | null {
  const parsed = languageSchema.safeParse(query.language ?? "uz");
  if (!parsed.success) {
    validationError(reply, "language must be kaa, uz, or ru.");
    return null;
  }
  return parsed.data;
}

export async function registerPracticeRoutes(app: FastifyInstance, options: RouteOptions): Promise<void> {
  const { repository, authenticate } = options;

  app.get<{ Params: { studentId: string }; Querystring: { language?: string } }>(
    "/api/v1/students/:studentId/practice",
    { preHandler: authenticate },
    async (request, reply) => {
      if (!uuidSchema.safeParse(request.params.studentId).success) return validationError(reply, "studentId must be a valid UUID.");
      const language = readLanguage(request.query, reply);
      if (!language) return;
      const student = await repository.getOwnedStudent(request.parentId!, request.params.studentId);
      if (!student) return reply.code(404).send({
        success: false, error: { code: "STUDENT_NOT_FOUND", message: "Student was not found for this parent." }
      });
      const data = await repository.listPractice(student.id, student.gradeNumber, language);
      return reply.send({ success: true, data });
    }
  );

  app.get<{ Params: { studentId: string; blockId: string }; Querystring: { language?: string } }>(
    "/api/v1/students/:studentId/blocks/:blockId",
    { preHandler: authenticate },
    async (request, reply) => {
      if (!uuidSchema.safeParse(request.params.studentId).success || !uuidSchema.safeParse(request.params.blockId).success) {
        return validationError(reply, "studentId and blockId must be valid UUIDs.");
      }
      const language = readLanguage(request.query, reply);
      if (!language) return;
      const student = await repository.getOwnedStudent(request.parentId!, request.params.studentId);
      if (!student) return reply.code(404).send({
        success: false, error: { code: "STUDENT_NOT_FOUND", message: "Student was not found for this parent." }
      });
      const data = await repository.getBlock(student.gradeNumber, request.params.blockId, language);
      if (!data) return reply.code(404).send({
        success: false, error: { code: "BLOCK_NOT_FOUND", message: "Practice block was not found for this grade." }
      });
      return reply.send({ success: true, data });
    }
  );

  app.post<{ Params: { studentId: string; blockId: string }; Querystring: { language?: string } }>(
    "/api/v1/students/:studentId/blocks/:blockId/attempts",
    { preHandler: authenticate },
    async (request, reply) => {
      if (!uuidSchema.safeParse(request.params.studentId).success || !uuidSchema.safeParse(request.params.blockId).success) {
        return validationError(reply, "studentId and blockId must be valid UUIDs.");
      }
      const language = readLanguage(request.query, reply);
      if (!language) return;
      const parsed = attemptBodySchema.safeParse(request.body);
      if (!parsed.success) return validationError(reply, "answers must list questionId and choiceId for each response.");
      const student = await repository.getOwnedStudent(request.parentId!, request.params.studentId);
      if (!student) return reply.code(404).send({
        success: false, error: { code: "STUDENT_NOT_FOUND", message: "Student was not found for this parent." }
      });
      const data = await repository.submitAttempt(
        student.id,
        student.gradeNumber,
        request.params.blockId,
        parsed.data.answers,
        language
      );
      if (!data) return reply.code(404).send({
        success: false, error: { code: "BLOCK_NOT_FOUND", message: "Practice block was not found for this grade." }
      });
      return reply.code(201).send({ success: true, data });
    }
  );

  app.get<{ Params: { studentId: string; attemptId: string }; Querystring: { language?: string } }>(
    "/api/v1/students/:studentId/attempts/:attemptId",
    { preHandler: authenticate },
    async (request, reply) => {
      if (!uuidSchema.safeParse(request.params.studentId).success || !uuidSchema.safeParse(request.params.attemptId).success) {
        return validationError(reply, "studentId and attemptId must be valid UUIDs.");
      }
      const language = readLanguage(request.query, reply);
      if (!language) return;
      const student = await repository.getOwnedStudent(request.parentId!, request.params.studentId);
      if (!student) return reply.code(404).send({
        success: false, error: { code: "STUDENT_NOT_FOUND", message: "Student was not found for this parent." }
      });
      const data = await repository.getAttempt(student.id, request.params.attemptId, language);
      if (!data) return reply.code(404).send({
        success: false, error: { code: "ATTEMPT_NOT_FOUND", message: "Practice attempt was not found." }
      });
      return reply.send({ success: true, data });
    }
  );
}
