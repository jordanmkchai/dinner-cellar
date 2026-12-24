import { beforeAll, beforeEach, afterAll, expect, it, vi } from "vitest";
import { install, memory, reset, fixtureOwner } from "./testDatabase";
vi.mock("../helpers/db", async () => ({ db: (await import("./testDatabase")).db }));
import { flootAi, FlootAiOutOfCreditsError } from "./floot-ai.mock";
import { scanLabel, getScanSettings, setScanEnabled, readScanJson } from "../helpers/labelScanServer";
import { labelFieldNames, mergeLabelFields, labelScanResultSchema } from "../helpers/labelScanPolicy";
import { emptyWineInput } from "../helpers/inventoryPolicy";
import { cellarAccess } from "../helpers/cellarAccess";
import { handle as scanEndpoint } from "../endpoints/host/label-scan_POST";
import { handle as settingsEndpoint } from "../endpoints/host/label-scan-settings_POST";

const fields = Object.fromEntries(labelFieldNames.map(k => [k, null]));
const result = { fields: { ...fields, producer: "Fixture estate", wineName: "Test label" }, warnings: ["Vintage not visible"] };
const output = { status: "completed", output_text: JSON.stringify(result), flootCredits: { consumed: 2 } };
// Magic bytes only: never sent to a real model. Inference is always mocked.
const imageDataUrl = "data:image/jpeg;base64," + Buffer.from([255,216,255,1,2,3,4,5,6,7,8,9]).toString("base64");
const input = (n=1) => ({ requestId: `00000000-0000-4000-8000-${String(n).padStart(12,"0")}`, imageDataUrl, consent: true as const });
let owner: number;
beforeAll(install);
beforeEach(async () => { await reset(); owner = await fixtureOwner(); vi.restoreAllMocks(); flootAi.chat.mockReset(); flootAi.chat.mockResolvedValue(output as never); });
afterAll(() => memory.close());

it("starts disabled and never invokes AI without enabled setting", async () => {
  expect(await getScanSettings(owner)).toEqual({ enabled: false, dailyLimit: 10, usedToday: 0 });
  await expect(scanLabel(owner,input())).rejects.toMatchObject({ code: "SCANNING_DISABLED" });
  expect(flootAi.chat).not.toHaveBeenCalled();
});
it("requires host access and same-origin requests before reading photos", async () => {
  vi.spyOn(cellarAccess,"requireHost").mockResolvedValue(null);
  const request = () => new Request("https://example.invalid/_api/host/label-scan", { method:"POST",headers:{origin:"https://example.invalid","content-type":"application/json"},body:JSON.stringify(input()) });
  expect((await scanEndpoint(request())).status).toBe(403);
  vi.mocked(cellarAccess.requireHost).mockResolvedValue({role:"host",userId:owner});
  expect((await scanEndpoint(new Request("https://example.invalid/_api/host/label-scan", { method:"POST",headers:{origin:"https://elsewhere.invalid"},body:"{}" }))).status).toBe(403);
  expect(flootAi.chat).not.toHaveBeenCalled();
});
it("requires cost consent to enable and makes no AI call while enabling", async () => {
  vi.spyOn(cellarAccess,"requireHost").mockResolvedValue({role:"host",userId:owner});
  const request = (acknowledgeCost:boolean) => new Request("https://example.invalid/_api/host/label-scan-settings",{method:"POST",headers:{origin:"https://example.invalid","content-type":"application/json"},body:JSON.stringify({enabled:true,acknowledgeCost})});
  expect((await settingsEndpoint(request(false))).status).toBe(400);
  expect((await settingsEndpoint(request(true))).status).toBe(200);
  expect((await getScanSettings(owner)).enabled).toBe(true);
  expect(flootAi.chat).not.toHaveBeenCalled();
});
it("returns cached results for retries, without changing inventory", async () => {
  await setScanEnabled(owner,true);
  const first = await scanLabel(owner,input());
  expect(first.fields.producer).toBe("Fixture estate");
  expect(await scanLabel(owner,input())).toEqual(first);
  expect(flootAi.chat).toHaveBeenCalledTimes(1);
  expect((await memory.query("SELECT * FROM wines")).rows).toHaveLength(0);
  expect((await memory.query("SELECT * FROM wine_stock")).rows).toHaveLength(0);
  expect((await getScanSettings(owner)).usedToday).toBe(1);
});
it("reserves a request before calling AI and prevents concurrent double charges", async () => {
  await setScanEnabled(owner,true);
  let complete!: (value:never)=>void;
  flootAi.chat.mockImplementation(() => new Promise(resolve => { complete=resolve; }));
  const first = scanLabel(owner,input());
  await vi.waitFor(() => expect(flootAi.chat).toHaveBeenCalledTimes(1));
  await expect(scanLabel(owner,input())).rejects.toMatchObject({ code:"SCAN_PENDING" });
  complete(output as never);
  await first;
  expect(flootAi.chat).toHaveBeenCalledTimes(1);
});
it("rejects changed payload under the same request ID", async () => {
  await setScanEnabled(owner,true); await scanLabel(owner,input());
  const otherImage = "data:image/jpeg;base64,"+Buffer.from([255,216,255,2,3,4,5,6,7,8,9,10]).toString("base64");
  await expect(scanLabel(owner,{...input(),imageDataUrl:otherImage})).rejects.toMatchObject({code:"SCAN_CONFLICT"});
  expect(flootAi.chat).toHaveBeenCalledTimes(1);
});
it("enforces per-minute and UTC-day attempt limits", async () => {
  await setScanEnabled(owner,true); await scanLabel(owner,input());
  await expect(scanLabel(owner,input(2))).rejects.toMatchObject({code:"SCAN_RATE_LIMIT"});
  await memory.exec("UPDATE label_scan_attempts SET created_at=now()-interval '2 minutes'");
  for(let n=2;n<=10;n++) await memory.query("INSERT INTO label_scan_attempts(id,owner_user_id,request_hash,status,created_at) VALUES($1,$2,$3,'failed',now()-interval '2 minutes')",[input(n).requestId,owner,"a".repeat(64)]);
  await expect(scanLabel(owner,input(11))).rejects.toMatchObject({code:"SCAN_DAILY_LIMIT"});
  expect(flootAi.chat).toHaveBeenCalledTimes(1);
});
it("returns OUT_OF_CREDITS and does not automatically retry failed calls", async () => {
  await setScanEnabled(owner,true);
  vi.spyOn(cellarAccess,"requireHost").mockResolvedValue({role:"host",userId:owner});
  flootAi.chat.mockRejectedValue(new FlootAiOutOfCreditsError());
  const response = await scanEndpoint(new Request("https://example.invalid/_api/host/label-scan",{method:"POST",headers:{origin:"https://example.invalid","content-type":"application/json"},body:JSON.stringify(input())}));
  expect(response.status).toBe(503); expect((await response.json()).code).toBe("OUT_OF_CREDITS");
  await expect(scanLabel(owner,input())).rejects.toMatchObject({code:"SCAN_FAILED"});
  expect(flootAi.chat).toHaveBeenCalledTimes(1);
});
it("rejects URLs, fake image types, oversized bodies and extra model fields", async () => {
  await setScanEnabled(owner,true);
  await expect(scanLabel(owner,{...input(),imageDataUrl:"https://example.invalid/photo.jpg"})).rejects.toThrow();
  await expect(scanLabel(owner,{...input(),imageDataUrl:imageDataUrl.replace("jpeg","png")})).rejects.toThrow();
  const large = new Request("https://example.invalid",{method:"POST",headers:{"content-type":"application/json"},body:"x".repeat(4_210_001)});
  await expect(readScanJson(large)).rejects.toMatchObject({status:413});
  expect(flootAi.chat).not.toHaveBeenCalled();
  expect(() => labelScanResultSchema.parse({...result,quantity:12})).toThrow();
});
it("only applies explicitly selected label fields and preserves other edits", () => {
  const parsed = labelScanResultSchema.parse(result);
  const current = {...emptyWineInput(),producer:"Manual producer",vintage:"2010",bottleSizeMl:1500};
  expect(mergeLabelFields(current,parsed.fields,[])).toEqual(current);
  const changed=mergeLabelFields(current,parsed.fields,["wineName"]);
  expect(changed).toMatchObject({producer:"Manual producer",vintage:"2010",bottleSizeMl:1500,wineName:"Test label"});
});
