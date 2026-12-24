import { beforeAll, beforeEach, afterAll, expect, it, vi } from "vitest";
import { install, memory, reset, fixtureOwner } from "./testDatabase";
vi.mock("../helpers/db", async () => ({ db: (await import("./testDatabase")).db }));
import { createCheckoutPreview, commitCheckout, reverseCheckout } from "../helpers/checkoutServer";
import { getTelegramStatus } from "../helpers/telegramServer";

beforeAll(install);
beforeEach(async()=>{await reset();vi.stubGlobal("fetch",vi.fn(async()=>{throw new Error("No external requests in verification");}));});
afterAll(async()=>{vi.unstubAllGlobals();await memory.close();});

it("initializes disconnected Telegram settings on a new copy",async()=>{
  const userId=await fixtureOwner();
  const status=await getTelegramStatus({role:"host",userId});
  expect(status).toMatchObject({configured:false,connected:false,botUsername:null,deliveries:[]});
  const rows=(await memory.query("SELECT host_chat_id,nonce_hash FROM telegram_host_settings")).rows;
  expect(rows).toEqual([{host_chat_id:null,nonce_hash:null}]);
  expect(fetch).not.toHaveBeenCalled();
});
it("deducts once, returns fridge/shelf, reverses once, without sending messages",async()=>{
  const principal={role:"host" as const,userId:await fixtureOwner()};
  const wine=(await memory.query<{id:string}>("INSERT INTO wines(producer,wine_name,bottle_size_ml) VALUES('Fixture estate','Test wine',750) RETURNING id")).rows[0].id;
  const location=(await memory.query<{id:string}>("INSERT INTO locations(fridge,shelf) VALUES('Fridge A','Shelf 2') RETURNING id")).rows[0].id;
  await memory.query("INSERT INTO wine_stock(wine_id,location_id,quantity) VALUES($1,$2,3)",[wine,location]);
  await memory.exec("INSERT INTO contacts(display_name,phone_e164,is_host) VALUES('Fixture host','+12025550123',true)");
  const draft={lines:[{wineId:wine,quantity:2}],guestName:"Fixture guest",additionalRecipientIds:[]};
  const preview=await createCheckoutPreview(principal,draft);
  expect(preview.items[0]).toMatchObject({fridge:"Fridge A",shelf:"Shelf 2",quantity:2});
  const request={principal,operationId:"00000000-0000-4000-8000-000000000101",draft,previewHash:preview.previewHash};
  const receipt=await commitCheckout(request);
  expect((await commitCheckout(request)).id).toBe(receipt.id);
  expect((await memory.query<{quantity:number}>("SELECT quantity FROM wine_stock")).rows[0].quantity).toBe(1);
  const reversal={principal,operationId:"00000000-0000-4000-8000-000000000102",checkoutId:receipt.id};
  expect((await reverseCheckout(reversal)).status).toBe("reversed");
  await reverseCheckout(reversal);
  expect((await memory.query<{quantity:number}>("SELECT quantity FROM wine_stock")).rows[0].quantity).toBe(3);
  expect((await memory.query("SELECT * FROM stock_movements WHERE kind='reversal'")).rows).toHaveLength(1);
  expect(fetch).not.toHaveBeenCalled();
});
