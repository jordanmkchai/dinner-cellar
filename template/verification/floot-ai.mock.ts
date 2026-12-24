import { vi } from "vitest";
export class FlootAiOutOfCreditsError extends Error {}
export class FlootAiRateLimitError extends Error {}
export const flootAi = { chat: vi.fn(async () => { throw new Error("No real AI calls permitted in verification"); }) };
