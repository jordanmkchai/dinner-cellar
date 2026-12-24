import { beforeAll, beforeEach, afterAll, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import superjson from "superjson";
import { install, memory, reset } from "./testDatabase";
import { buildBootstrapSql, setupUrl } from "../tools/create-owner-setup.mjs";
vi.mock("../helpers/db", async () => ({ db: (await import("./testDatabase")).db }));
import { handle as setup } from "../endpoints/access/setup_POST";
import { handle as status } from "../endpoints/access/setup-status_GET";

beforeAll(install);
beforeEach(reset);
afterAll(() => memory.close());

it("installs 23 empty tables without records, credentials or destinations", async () => {
  const names = (await memory.query<{tablename:string}>("SELECT tablename FROM pg_tables WHERE schemaname='public'")).rows;
  expect(names).toHaveLength(23);
  for (const row of names) expect((await memory.query<{count:number}>(`SELECT count(*)::integer AS count FROM "${row.tablename}"`)).rows[0].count).toBe(0);
  expect(await (await status()).json()).toEqual({ ownerConfigured: false, setupCodeReady: false });
});

it("refuses blank installer on an existing schema without modifying it", async () => {
  const sql = await readFile(new URL("../database/001-empty-cellar.sql", import.meta.url), "utf8");
  await expect(memory.exec(sql)).rejects.toThrow(/new empty database/);
  expect((await memory.query("SELECT * FROM wines")).rows).toHaveLength(0);
});

it("validates setup destination and hash without generating real credentials", () => {
  expect(() => buildBootstrapSql("bad' value")).toThrow();
  expect(() => setupUrl("http://example.invalid", "A".repeat(43))).toThrow();
  expect(() => setupUrl("https://user:pass@example.invalid", "A".repeat(43))).toThrow();
  expect(setupUrl("https://example.invalid", "A".repeat(43))).toContain("/setup#token=");
});

it("claims one owner, rejects replay and protects owner from bootstrap replacement", async () => {
  const token = "A".repeat(43); // Synthetic fixture in an in-memory database only.
  const hash = createHash("sha256").update(token).digest("hex");
  await memory.exec(buildBootstrapSql(hash));
  expect(await (await status()).json()).toEqual({ ownerConfigured: false, setupCodeReady: true });
  const request = () => new Request("https://example.invalid/_api/access/setup", {
    method: "POST", headers: { origin: "https://example.invalid", "content-type": "application/json" },
    body: superjson.stringify({ token, email: "owner@example.invalid", displayName: "Fixture owner", password: "test-fixture-password-only" }),
  });
  expect((await setup(request())).status).toBe(200);
  expect((await setup(request())).status).toBe(403);
  await expect(memory.exec(buildBootstrapSql("b".repeat(64)))).rejects.toThrow(/Host already exists/);
  expect(await (await status()).json()).toEqual({ ownerConfigured: true, setupCodeReady: false });
  expect((await memory.query("SELECT * FROM users")).rows).toHaveLength(1);
  expect((await memory.query("SELECT * FROM wines")).rows).toHaveLength(0);
});

it("rejects wrong or expired codes without creating an owner", async () => {
  await memory.exec(buildBootstrapSql("b".repeat(64)));
  await memory.exec("UPDATE cellar_access_settings SET bootstrap_expires_at=now()-interval '1 second'");
  const response = await setup(new Request("https://example.invalid/_api/access/setup", { method: "POST",
    headers: { origin: "https://example.invalid", "content-type": "application/json" },
    body: superjson.stringify({ token:"A".repeat(43),email:"owner@example.invalid",displayName:"Fixture owner",password:"test-fixture-password-only" }) }));
  expect(response.status).toBe(403);
  expect((await memory.query("SELECT * FROM users")).rows).toHaveLength(0);
});
