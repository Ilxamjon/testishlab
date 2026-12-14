import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { checkDatabaseConnection, isDatabaseConfigured } from "@testishlab/database";
import { env } from "./config/env.js";
import { registerParentRoutes } from "./parents/routes.js";
import { registerTelegramAuthRoute } from "./auth/telegram-route.js";
import { databaseParentStudentRepository, type ParentStudentRepository } from "./parents/repository.js";
import type { PracticeRepository } from "./practice/repository.js";

type BuildAppOptions = {
  repository?: ParentStudentRepository;
  practiceRepository?: PracticeRepository;
  accessTokenSecret?: string;
};

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { level: env.LOG_LEVEL },
    requestIdHeader: "x-request-id",
    genReqId: () => crypto.randomUUID()
  });

  await app.register(helmet);
  const allowedOrigins = env.CORS_ORIGIN.split(",").map((item) => item.trim()).filter(Boolean);
  for (const extra of [env.MINI_APP_URL, "https://testishlab-miniapp.onrender.com"]) {
    if (extra.startsWith("https://") && !allowedOrigins.includes(extra)) allowedOrigins.push(extra);
  }
  await app.register(cors, {
    origin: allowedOrigins,
    credentials: true
  });
  await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

  app.get("/health", async () => ({
    success: true,
    data: { status: "ok", service: "testishlab-api" }
  }));

  app.get("/health/ready", async (_request, reply) => {
    if (!isDatabaseConfigured()) {
      return reply.code(503).send({
        success: false,
        error: { code: "DATABASE_NOT_CONFIGURED", message: "Database connection is not configured." }
      });
    }
    const connected = await checkDatabaseConnection();
    if (!connected) {
      return reply.code(503).send({
        success: false,
        error: { code: "DATABASE_UNAVAILABLE", message: "Database connection is unavailable." }
      });
    }
    return { success: true, data: { status: "ready", database: "connected" } };
  });

  await registerTelegramAuthRoute(app, {
    botToken: env.TELEGRAM_BOT_TOKEN,
    accessTokenSecret: options.accessTokenSecret ?? env.JWT_ACCESS_SECRET
  });

  await registerParentRoutes(app, {
    repository: options.repository ?? databaseParentStudentRepository,
    accessTokenSecret: options.accessTokenSecret ?? env.JWT_ACCESS_SECRET,
    ...(options.practiceRepository ? { practiceRepository: options.practiceRepository } : {})
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send({
      success: false,
      error: { code: "NOT_FOUND", message: "The requested endpoint was not found." }
    });
  });

  app.setErrorHandler((error, request, reply) => {
    request.log.error({ err: error }, "Request failed");
    const details = (typeof error === "object" && error !== null ? error : {}) as {
      statusCode?: unknown;
      message?: unknown;
    };
    const statusCode =
      typeof details.statusCode === "number" && details.statusCode >= 400
        ? details.statusCode
        : 500;
    const message =
      typeof details.message === "string" ? details.message : "Unknown request error.";
    return reply.code(statusCode).send({
      success: false,
      error: {
        code: statusCode >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR",
        message: statusCode >= 500 ? "An unexpected error occurred." : message
      }
    });
  });

  return app;
}
