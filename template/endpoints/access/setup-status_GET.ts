import { db } from "../../helpers/db";
import type { OutputType } from "./setup-status_GET.schema";

export async function handle() {
  const row = await db.selectFrom("cellarAccessSettings")
    .select(["ownerUserId", "bootstrapUsedAt", "bootstrapExpiresAt"])
    .where("id", "=", 1).executeTakeFirst();
  const output: OutputType = {
    ownerConfigured: row?.ownerUserId != null,
    setupCodeReady: !!row && row.ownerUserId === null && row.bootstrapUsedAt === null && row.bootstrapExpiresAt > new Date(),
  };
  return new Response(JSON.stringify(output), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
