import { createHmac, timingSafeEqual } from "node:crypto";

const ISSUER = "testishlab-api";
const AUDIENCE = "testishlab-miniapp";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type AccessTokenPayload = {
  sub?: unknown;
  iss?: unknown;
  aud?: unknown;
  exp?: unknown;
  iat?: unknown;
};

function decodeBase64Url(value: string): string | null {
  try {
    return Buffer.from(value, "base64url").toString("utf8");
  } catch {
    return null;
  }
}


export function createParentAccessToken(parentId: string, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): string {
  if (secret.length < 32) throw new Error("JWT access secret must contain at least 32 characters.");
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    sub: parentId, iss: ISSUER, aud: AUDIENCE, iat: nowSeconds, exp: nowSeconds + 60 * 60
  })).toString("base64url");
  const input = `${header}.${payload}`;
  const signature = createHmac("sha256", secret).update(input).digest("base64url");
  return `${input}.${signature}`;
}

export function verifyParentAccessToken(
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): string | null {
  if (secret.length < 32) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSignature) return null;

  const headerText = decodeBase64Url(encodedHeader);
  const payloadText = decodeBase64Url(encodedPayload);
  if (!headerText || !payloadText) return null;

  let header: unknown;
  let payload: AccessTokenPayload;
  try {
    header = JSON.parse(headerText) as unknown;
    payload = JSON.parse(payloadText) as AccessTokenPayload;
  } catch {
    return null;
  }

  if (
    typeof header !== "object" ||
    header === null ||
    !("alg" in header) ||
    header.alg !== "HS256" ||
    !("typ" in header) ||
    header.typ !== "JWT"
  ) return null;

  const expected = createHmac("sha256", secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest();
  const supplied = Buffer.from(encodedSignature, "base64url");
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;

  if (payload.iss !== ISSUER || payload.aud !== AUDIENCE) return null;
  if (typeof payload.sub !== "string" || !UUID_PATTERN.test(payload.sub)) return null;
  if (typeof payload.exp !== "number" || !Number.isInteger(payload.exp) || payload.exp <= nowSeconds) return null;
  if (typeof payload.iat !== "number" || !Number.isInteger(payload.iat) || payload.iat > nowSeconds + 60) return null;

  return payload.sub;
}

export const accessTokenContract = {
  issuer: ISSUER,
  audience: AUDIENCE,
  algorithm: "HS256",
  subject: "parent UUID",
  requiredClaims: ["sub", "iss", "aud", "iat", "exp"] as const
};
