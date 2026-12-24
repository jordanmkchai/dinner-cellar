import { cellarAccess } from "../../helpers/cellarAccess";
import { setScanEnabled } from "../../helpers/labelScanServer";
import { schema } from "./label-scan-settings_POST.schema";
export async function handle(request: Request) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  const host = await cellarAccess.requireHost(request);
  if (!host || !cellarAccess.isSameOrigin(request)) return new Response(JSON.stringify({ message: "Host access required" }), { status: 403, headers });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return new Response(JSON.stringify({ message: "Invalid settings" }), { status: 400, headers });
  const text = await request.text();
  if (text.length > 512) return new Response(JSON.stringify({ message: "Invalid settings" }), { status: 400, headers });
  let input;
  try { input = schema.parse(JSON.parse(text)); } catch { return new Response(JSON.stringify({ message: "Confirm photo processing and credit use before enabling." }), { status: 400, headers }); }
  return new Response(JSON.stringify(await setScanEnabled(host.userId, input.enabled)), { headers });
}
