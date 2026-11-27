import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { createParentAccessToken } from "./access-token.js";
import { verifyTelegramInitData } from "./telegram-init-data.js";
import { getOrCreateTelegramParent } from "./telegram-auth.js";

const bodySchema = z.object({ initData: z.string().min(1).max(16_384) }).strict();

export async function registerTelegramAuthRoute(
  app: FastifyInstance,
  options: { botToken: string; accessTokenSecret: string }
): Promise<void> {
  app.post("/api/v1/auth/telegram", {
    config: { rateLimit: { max: 10, timeWindow: "1 minute" } }
  }, async (request, reply) => {
    if (options.botToken.length < 20 || options.accessTokenSecret.length < 32) {
      return reply.code(503).send({
        success: false,
        error: { code: "AUTH_NOT_CONFIGURED", message: "Telegram authentication is not configured." }
      });
    }
    const body = bodySchema.safeParse(request.body);
    if (!body.success) return reply.code(422).send({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "A valid initData string is required." }
    });
    const identity = verifyTelegramInitData(body.data.initData, options.botToken);
    if (!identity) return reply.code(401).send({
      success: false,
      error: { code: "INVALID_TELEGRAM_INIT_DATA", message: "Telegram authentication data is invalid or expired." }
    });

    const parent = await getOrCreateTelegramParent(identity);
    if (parent.status !== "active") return reply.code(403).send({
      success: false,
      error: { code: "PARENT_BLOCKED", message: "This parent account is blocked." }
    });
    const accessToken = createParentAccessToken(parent.id, options.accessTokenSecret);
    return reply.send({
      success: true,
      data: {
        accessToken,
        tokenType: "Bearer",
        expiresIn: 3600,
        parent: { id: parent.id, preferredLanguage: parent.preferredLanguage }
      }
    });
  });
}
