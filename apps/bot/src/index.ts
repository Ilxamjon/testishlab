import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { Bot, InlineKeyboard } from "grammy";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

const token = process.env.TELEGRAM_BOT_TOKEN;
const miniAppUrl = process.env.MINI_APP_URL ?? "http://localhost:5173";

if (!token) {
  console.info("TELEGRAM_BOT_TOKEN is empty. Bot startup skipped.");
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
  await bot.start();
}
