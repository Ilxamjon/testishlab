import { createServer } from "node:http";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { Bot, InlineKeyboard } from "grammy";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

const token = process.env.TELEGRAM_BOT_TOKEN;
const miniAppUrl = process.env.MINI_APP_URL ?? "http://localhost:5173";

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
  bot.command("start", async (ctx) => {
    const keyboard = new InlineKeyboard().webApp("Open Testishlab", miniAppUrl);
    await ctx.reply(
      "Testishlab platformasiga xush kelibsiz! Tilni Mini App ichida tanlashingiz mumkin.",
      { reply_markup: keyboard }
    );
  });
  bot.catch((error) => console.error("Telegram bot error:", error));
  console.info("Telegram bot listening");
  await bot.start();
}
