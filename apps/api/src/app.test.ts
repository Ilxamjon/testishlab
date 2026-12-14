import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "./app.js";

describe("API health endpoints", () => {
  let app: Awaited<ReturnType<typeof buildApp>> | undefined;

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  it("returns service health", async () => {
    app = await buildApp();
    const response = await app.inject({ method: "GET", url: "/health" });
    expect(response.statusCode).toBe(200);
    expect(response.json().data.status).toBe("ok");
  });

  it("does not report readiness when database is not configured", async () => {
    app = await buildApp();
    const response = await app.inject({ method: "GET", url: "/health/ready" });
    expect(response.statusCode).toBe(503);
    expect(response.json().error.code).toBe("DATABASE_NOT_CONFIGURED");
  });

  it("allows the hosted mini app to call the API", async () => {
    app = await buildApp();
    const response = await app.inject({
      method: "GET",
      url: "/health",
      headers: { origin: "https://testishlab-miniapp.onrender.com" }
    });
    expect(response.headers["access-control-allow-origin"]).toBe("https://testishlab-miniapp.onrender.com");
  });

  it("returns a consistent 404 response", async () => {
    app = await buildApp();
    const response = await app.inject({ method: "GET", url: "/missing" });
    expect(response.statusCode).toBe(404);
    expect(response.json().error.code).toBe("NOT_FOUND");
  });
});
