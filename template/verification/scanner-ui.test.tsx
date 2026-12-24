// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { LabelScanner } from "../components/LabelScanner";
import { emptyWineInput } from "../helpers/inventoryPolicy";
import { labelFieldNames } from "../helpers/labelScanPolicy";

let enabled=false, scans=0;
const result={fields:Object.fromEntries(labelFieldNames.map(k=>[k,k==="producer"?"Example producer":null])),warnings:[],creditsUsed:1};
beforeEach(()=>{
  enabled=false;scans=0;
  vi.stubGlobal("fetch",vi.fn(async (url:string,init?:RequestInit)=>{
    if(url.endsWith("label-scan-settings")) { if(init?.method==="POST") enabled=JSON.parse(init.body as string).enabled; return new Response(JSON.stringify({enabled,dailyLimit:10,usedToday:scans}),{status:200}); }
    scans++;return new Response(JSON.stringify(result),{status:200});
  }));
  URL.createObjectURL=vi.fn(()=>"blob:fixture");URL.revokeObjectURL=vi.fn();
  Object.defineProperty(HTMLImageElement.prototype,"decode",{configurable:true,value:vi.fn(async()=>undefined)});
  vi.spyOn(HTMLImageElement.prototype,"naturalWidth","get").mockReturnValue(100);
  vi.spyOn(HTMLImageElement.prototype,"naturalHeight","get").mockReturnValue(100);
  vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue({fillStyle:"",fillRect(){},drawImage(){}} as never);
  vi.spyOn(HTMLCanvasElement.prototype,"toDataURL").mockReturnValue("data:image/jpeg;base64,/9j/AQIDBAUGBwgJ");
});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});

it("requires enabling, scans only on click, and applies only selected fields",async()=>{
  const apply=vi.fn();
  render(<LabelScanner active file={new File(["fixture"],"label.jpg",{type:"image/jpeg"})} disabled={false} wine={{...emptyWineInput(),producer:"Existing manual value"}} onApply={apply}/>);
  const enable=await screen.findByRole("button",{name:"Enable label scanning"});
  expect((enable as HTMLButtonElement).disabled).toBe(true);expect(scans).toBe(0);
  fireEvent.click(screen.getByRole("checkbox"));fireEvent.click(enable);
  const scan=await screen.findByRole("button",{name:"Scan selected photo"});expect(scans).toBe(0);
  fireEvent.click(scan);fireEvent.click(scan);
  await screen.findByText("Example producer");expect(scans).toBe(1);expect(apply).not.toHaveBeenCalled();
  const applyButton=screen.getByRole("button",{name:"Apply selected fields"});expect((applyButton as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText("Current: Existing manual value")).toBeTruthy();
  fireEvent.click(screen.getByRole("checkbox"));fireEvent.click(applyButton);
  expect(apply).toHaveBeenCalledWith(result.fields,["producer"]);
});
it("hides paid scanning controls from guest sessions",async()=>{
  vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({message:"Host access required"}),{status:403}));
  render(<LabelScanner active file={null} disabled={false} wine={emptyWineInput()} onApply={vi.fn()}/>);
  await waitFor(()=>expect(fetch).toHaveBeenCalled());
  expect(screen.queryByText("Enable label scanning")).toBeNull();expect(scans).toBe(0);
});
it("does not display an OUT_OF_CREDITS error or toast",async()=>{
  enabled=true;
  const original=fetch;
  vi.stubGlobal("fetch",vi.fn((url:string,init?:RequestInit)=>url.endsWith("/label-scan")?Promise.resolve(new Response(JSON.stringify({code:"OUT_OF_CREDITS",message:"Credit error should stay hidden"}),{status:503})):original(url,init)));
  render(<LabelScanner active file={new File(["fixture"],"label.jpg",{type:"image/jpeg"})} disabled={false} wine={emptyWineInput()} onApply={vi.fn()}/>);
  fireEvent.click(await screen.findByRole("button",{name:"Scan selected photo"}));
  await waitFor(()=>expect(vi.mocked(fetch).mock.calls.some(([url])=>String(url).endsWith("/label-scan"))).toBe(true));
  await waitFor(()=>expect(screen.queryByText("Working…")).toBeNull());
  expect(screen.queryByRole("alert")).toBeNull();
});
