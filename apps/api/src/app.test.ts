import { emptyLayout } from "@breakline/schema";
import { afterAll, describe, expect, it } from "vitest";
import { buildApp } from "./app.js";

const app = buildApp();
afterAll(() => app.close());

describe("api", () => {
  it("reports health", async () => {
    const res = await app.inject({ method: "GET", url: "/healthz" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: "ok" });
  });

  it("accepts a valid layout", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/layouts/validate",
      payload: emptyLayout(),
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().valid).toBe(true);
  });

  it("explains an invalid layout", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/layouts/validate",
      payload: { schemaVersion: 99 },
    });
    expect(res.statusCode).toBe(422);
    expect(res.json().issues.length).toBeGreaterThan(0);
  });
});
