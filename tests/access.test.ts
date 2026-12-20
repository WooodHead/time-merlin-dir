import assert from "node:assert/strict";
import test from "node:test";
import { createApi, type Env } from "../src/worker/api";

function makeEnv(): Env {
  const stmt = {
    bind() { return stmt; },
    async all() { return { results: [] }; },
    async first() { return null; },
    async run() { return { success: true }; },
  };
  return {
    SITE_STAGE: "local",
    DB: { prepare: () => stmt } as unknown as D1Database,
  };
}

test("API enforces auth, CSRF origin, empty logout 200, and content-type 415", async () => {
  const api = createApi();
  const env = makeEnv();

  const h = await api.request("/api/health", {}, env);
  assert.equal(h.status, 200);
  const hj = (await h.json()) as { productId: string; count: number };
  assert.equal(hj.productId, "time-merlin-dir");
  assert.ok(hj.count >= 130);

  const cross = await api.request("/api/metrics", {
    method: "POST",
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    body: JSON.stringify({}),
  }, env);
  assert.equal(cross.status, 403);

  const badMime = await api.request("/api/metrics", {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: "hi",
  }, env);
  assert.equal(badMime.status, 415);

  const logout = await api.request("/api/account/logout", {
    method: "POST",
    headers: { Origin: "http://localhost" },
  }, env);
  assert.equal(logout.status, 200);

  const exp = await api.request("/api/export/workbook", {}, env);
  assert.equal(exp.status, 401);

  const sample = await api.request("/api/export/sample?staff=10&viewers=4&cycle=annual", {}, env);
  assert.equal(sample.status, 200);
});
