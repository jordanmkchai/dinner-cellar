import { z } from "zod";
export const schema = z.object({ enabled: z.boolean(), acknowledgeCost: z.boolean() }).strict().refine(v => !v.enabled || v.acknowledgeCost);
export type InputType = z.infer<typeof schema>;
export type OutputType = { enabled: boolean; dailyLimit: number; usedToday: number };
