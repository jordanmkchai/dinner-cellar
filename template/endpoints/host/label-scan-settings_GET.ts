import { cellarAccess } from "../../helpers/cellarAccess";
import { getScanSettings } from "../../helpers/labelScanServer";
export async function handle(request: Request) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  const host = await cellarAccess.requireHost(request);
  if (!host) return new Response(JSON.stringify({ message: "Host access required" }), { status: 403, headers });
  return new Response(JSON.stringify(await getScanSettings(host.userId)), { headers });
}
