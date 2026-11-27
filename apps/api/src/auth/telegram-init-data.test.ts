import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyTelegramInitData } from "./telegram-init-data.js";

const BOT_TOKEN = "123456789:abcdefghijklmnopqrstuvwxyz";
const NOW = 1_800_000_000;

function signedInitData(overrides: Record<string, string> = {}): string {
  const params = new URLSearchParams({
    auth_date: String(NOW),
    query_id: "AAE-test-query",
    user: JSON.stringify({ id: 123456789, first_name: "Ilhom", username: "parent_test" }),
    ...overrides
  });
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const secretKey = createHmac("sha256", "WebAppData").update(BOT_TOKEN).digest();
  const hash = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
  params.set("hash", hash);
  return params.toString();
}

describe("Telegram Mini App initData verification", () => {
  it("accepts correctly signed, fresh initData", () => {
    const result = verifyTelegramInitData(signedInitData(), BOT_TOKEN, NOW);
    expect(result?.user.id).toBe(123456789);
    expect(result?.user.first_name).toBe("Ilhom");
    expect(result?.authDate.toISOString()).toBe(new Date(NOW * 1000).toISOString());
  });

  it("rejects a forged or modified payload", () => {
    const raw = signedInitData().replace("Ilhom", "Boshqa");
    expect(verifyTelegramInitData(raw, BOT_TOKEN, NOW)).toBeNull();
  });

  it("rejects data signed with another bot token", () => {
    expect(verifyTelegramInitData(signedInitData(), "987654321:another_bot_token_value", NOW)).toBeNull();
  });

  it("rejects expired initData", () => {
    const old = signedInitData({ auth_date: String(NOW - 86_401) });
    expect(verifyTelegramInitData(old, BOT_TOKEN, NOW)).toBeNull();
  });

  it("rejects timestamps too far in the future", () => {
    const future = signedInitData({ auth_date: String(NOW + 61) });
    expect(verifyTelegramInitData(future, BOT_TOKEN, NOW)).toBeNull();
  });

  it("rejects duplicate hash parameters", () => {
    const raw = `${signedInitData()}&hash=${"a".repeat(64)}`;
    expect(verifyTelegramInitData(raw, BOT_TOKEN, NOW)).toBeNull();
  });

  it("rejects malformed user payloads", () => {
    const raw = signedInitData({ user: JSON.stringify({ id: "123", first_name: "Test" }) });
    expect(verifyTelegramInitData(raw, BOT_TOKEN, NOW)).toBeNull();
  });

  it("rejects empty and oversized input", () => {
    expect(verifyTelegramInitData("", BOT_TOKEN, NOW)).toBeNull();
    expect(verifyTelegramInitData("x".repeat(16_385), BOT_TOKEN, NOW)).toBeNull();
  });
});
