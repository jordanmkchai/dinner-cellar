import { PGlite } from "@electric-sql/pglite";
import { Kysely, CamelCasePlugin, PostgresAdapter, PostgresIntrospector, PostgresQueryCompiler } from "kysely";
import type { CompiledQuery, DatabaseConnection, Driver, QueryResult, TransactionSettings } from "kysely";
import { readFile } from "node:fs/promises";
import type { DB } from "../helpers/schema";

export let memory = new PGlite();
class MemoryConnection implements DatabaseConnection {
  async executeQuery<R>(compiled: CompiledQuery): Promise<QueryResult<R>> {
    const result = await memory.query(compiled.sql, [...compiled.parameters]);
    return { rows: result.rows as R[], numAffectedRows: BigInt(result.affectedRows ?? 0) };
  }
  async *streamQuery<R>(): AsyncIterableIterator<QueryResult<R>> { throw new Error("Not used"); }
}
class MemoryDriver implements Driver {
  private queue = Promise.resolve();
  private release = new Map<DatabaseConnection, () => void>();
  async init() {}
  async acquireConnection() {
    const previous = this.queue;
    let unlock!: () => void;
    this.queue = new Promise<void>(resolve => { unlock = resolve; });
    await previous;
    const connection = new MemoryConnection();
    this.release.set(connection, unlock);
    return connection;
  }
  async beginTransaction(_connection: DatabaseConnection, _settings: TransactionSettings) { await memory.exec("BEGIN"); }
  async commitTransaction() { await memory.exec("COMMIT"); }
  async rollbackTransaction() { await memory.exec("ROLLBACK"); }
  async releaseConnection(connection: DatabaseConnection) { this.release.get(connection)?.(); this.release.delete(connection); }
  async destroy() {}
}
export const db = new Kysely<DB>({
  dialect: { createAdapter: () => new PostgresAdapter(), createDriver: () => new MemoryDriver(),
    createIntrospector: database => new PostgresIntrospector(database), createQueryCompiler: () => new PostgresQueryCompiler() },
  plugins: [new CamelCasePlugin()],
});
export async function install() {
  const one = await readFile(new URL("../database/001-empty-cellar.sql", import.meta.url), "utf8");
  const two = await readFile(new URL("../database/002-optional-label-scanning.sql", import.meta.url), "utf8");
  await memory.exec("BEGIN;" + one + two + "COMMIT;");
}
export async function reset() {
  // Volatile synthetic test database only; never connects to a real server.
  const names = (await memory.query<{tablename:string}>("SELECT tablename FROM pg_tables WHERE schemaname='public'")).rows;
  if (names.length) await memory.exec("TRUNCATE " + names.map(n => '"'+n.tablename+'"').join(',') + " RESTART IDENTITY CASCADE");
}
export async function fixtureOwner() {
  return (await memory.query<{id:number}>("INSERT INTO users(email,display_name,role) VALUES('host@example.invalid','Test owner','admin') RETURNING id")).rows[0].id;
}
