import { createServer } from "node:http";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { Bot, InlineKeyboard } from "grammy";
import { configureBotProfile, openButtonLabel, startMessage } from "./profile.js";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

const token = process.env.TELEGRAM_BOT_TOKEN;
const miniAppUrl = `${(process.env.MINI_APP_URL ?? "http://localhost:5173").replace(/\/$/, "")}?app=6`;
const logoPath = fileURLToPath(new URL("../assets/logo.jpg", import.meta.url));

if (process.env.RENDER === "true") {
  const port = Number(process.env.PORT || 10000);
  createServer((_request, response) => {
    response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ ok: true, service: "testishlab-bot" }));
  }).listen(port, "0.0.0.0", () => {
    console.info(`Bot health server listening on ${port}`);
  });
}

if (!token) {
  console.info("TELEGRAM_BOT_TOKEN is empty. Bot startup skipped.");
  if (process.env.RENDER === "true") await new Promise(() => undefined);
} else {
  const bot = new Bot(token);
  try {
    await configureBotProfile(bot.api, miniAppUrl, logoPath);
    console.info("Telegram bot profile updated.");
  } catch (error) {
    console.error("Telegram bot profile update failed:", error instanceof Error ? error.message : "unknown error");
    if (process.argv.includes("--profile-only")) process.exitCode = 1;
  }
  if (process.argv.includes("--profile-only")) process.exit(process.exitCode ?? 0);
  bot.command("start", async (ctx) => {
    const keyboard = new InlineKeyboard().webApp(openButtonLabel, miniAppUrl);
    await ctx.reply(startMessage, { reply_markup: keyboard });
  });
  bot.catch((error) => console.error("Telegram bot error:", error));
  console.info("Telegram bot listening");
  await bot.start();
}
