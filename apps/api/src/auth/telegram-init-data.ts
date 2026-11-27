import { createHmac, timingSafeEqual } from "node:crypto";

export type TelegramWebAppUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
};

export type VerifiedTelegramInitData = {
  user: TelegramWebAppUser;
  authDate: Date;
  queryId?: string;
};

const MAX_INIT_DATA_AGE_SECONDS = 24 * 60 * 60;
const MAX_FUTURE_SKEW_SECONDS = 60;

function safeEqualHex(left: string, right: string): boolean {
  if (!/^[a-f0-9]{64}$/i.test(left) || !/^[a-f0-9]{64}$/i.test(right)) return false;
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Validates Telegram Mini App initData according to Telegram's Web Apps
 * authentication algorithm. Never trust initDataUnsafe on the client.
 */
export function verifyTelegramInitData(
  rawInitData: string,
  botToken: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): VerifiedTelegramInitData | null {
  if (!rawInitData || rawInitData.length > 16_384 || botToken.length < 20) return null;

  const params = new URLSearchParams(rawInitData);
  const hashes = params.getAll("hash");
  if (hashes.length !== 1 || !hashes[0]) return null;

  const entries = [...params.entries()].filter(([key]) => key !== "hash");
  if (entries.length !== params.size - 1) return null;
  const keys = entries.map(([key]) => key);
  if (new Set(keys).size !== keys.length) return null;

  const dataCheckString = entries
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const expectedHash = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
  if (!safeEqualHex(hashes[0], expectedHash)) return null;

  const authDates = params.getAll("auth_date");
  if (authDates.length !== 1 || !/^\d+$/.test(authDates[0] ?? "")) return null;
  const authDateSeconds = Number(authDates[0]);
  if (!Number.isSafeInteger(authDateSeconds)) return null;
  if (authDateSeconds > nowSeconds + MAX_FUTURE_SKEW_SECONDS) return null;
  if (nowSeconds - authDateSeconds > MAX_INIT_DATA_AGE_SECONDS) return null;

  const userValues = params.getAll("user");
  if (userValues.length !== 1 || !userValues[0]) return null;

  try {
    const parsed: unknown = JSON.parse(userValues[0]);
    if (typeof parsed !== "object" || parsed === null) return null;
    const candidate = parsed as Record<string, unknown>;
    if (
      typeof candidate.id !== "number" ||
      !Number.isSafeInteger(candidate.id) ||
      candidate.id <= 0 ||
      typeof candidate.first_name !== "string" ||
      candidate.first_name.length < 1 ||
      candidate.first_name.length > 256
    ) return null;

    const user: TelegramWebAppUser = {
      id: candidate.id,
      first_name: candidate.first_name
    };
    if (typeof candidate.last_name === "string") user.last_name = candidate.last_name;
    if (typeof candidate.username === "string") user.username = candidate.username;
    if (typeof candidate.language_code === "string") user.language_code = candidate.language_code;
    if (typeof candidate.is_premium === "boolean") user.is_premium = candidate.is_premium;

    return {
      user,
      authDate: new Date(authDateSeconds * 1000),
      ...(params.get("query_id") ? { queryId: params.get("query_id")! } : {})
    };
  } catch {
    return null;
  }
}
