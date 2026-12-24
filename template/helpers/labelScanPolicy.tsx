import { z } from "zod";
import type { WineInput } from "./inventoryPolicy";

export const labelFieldNames = ["producer", "wineName", "vintage", "country", "region", "subregion", "appellation", "grapeBlend", "colour", "wineStyle", "sweetness", "bottleSizeMl"] as const;
export type LabelField = typeof labelFieldNames[number];
const text = z.string().trim().min(1).max(300).nullable();
export const labelFieldsSchema = z.object({
  producer: text, wineName: text, vintage: text, country: text, region: text,
  subregion: text, appellation: text, grapeBlend: text, colour: text,
  wineStyle: text, sweetness: text, bottleSizeMl: z.number().int().min(1).max(30000).nullable(),
}).strict();
export const labelScanResultSchema = z.object({
  fields: labelFieldsSchema,
  warnings: z.array(z.string().trim().min(1).max(200)).max(4),
}).strict();
export type LabelScanResult = z.infer<typeof labelScanResultSchema>;
export type LabelFields = LabelScanResult["fields"];
export const labelScanInputSchema = z.object({
  requestId: z.string().uuid(),
  imageDataUrl: z.string().max(4_200_000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
  consent: z.literal(true),
}).strict();
export type LabelScanInput = z.infer<typeof labelScanInputSchema>;
export const DAILY_SCAN_LIMIT = 10;
export const MAX_SCAN_BODY_BYTES = 4_210_000;

export function mergeLabelFields(current: WineInput, fields: LabelFields, selected: readonly LabelField[]): WineInput {
  const next = { ...current };
  for (const key of labelFieldNames) {
    if (!selected.includes(key) || fields[key] === null) continue;
    if (key === "bottleSizeMl") next.bottleSizeMl = fields.bottleSizeMl!;
    else next[key] = fields[key]!;
  }
  return next;
}

export const labelOutputJsonSchema = {
  type: "object", additionalProperties: false, required: ["fields", "warnings"],
  properties: {
    fields: {
      type: "object", additionalProperties: false, required: [...labelFieldNames],
      properties: Object.fromEntries(labelFieldNames.map(key => [key,
        key === "bottleSizeMl" ? { type: ["integer", "null"] } : { type: ["string", "null"] },
      ])),
    },
    warnings: { type: "array", items: { type: "string" } },
  },
};
