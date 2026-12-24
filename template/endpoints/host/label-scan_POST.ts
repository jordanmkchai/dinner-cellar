import { cellarAccess } from "../../helpers/cellarAccess";
import { PolicyError } from "../../helpers/inventoryPolicy";
import { readScanJson, scanLabel } from "../../helpers/labelScanServer";

export async function handle(request: Request) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  const host = await cellarAccess.requireHost(request);
  if (!host || !cellarAccess.isSameOrigin(request)) return new Response(JSON.stringify({ message: "Host access required", code: "ACCESS_DENIED" }), { status: 403, headers });
  try {
    return new Response(JSON.stringify(await scanLabel(host.userId, await readScanJson(request))), { headers });
  } catch (error) {
    const known = error instanceof PolicyError;
    return new Response(JSON.stringify({ message: known ? error.message : "Scanning unavailable", code: known ? error.code : "SCAN_UNAVAILABLE" }), {
      status: known ? error.status : 503, headers: { ...headers, ...(known && error.status === 429 ? { "Retry-After": "60" } : {}) },
    });
  }
}
