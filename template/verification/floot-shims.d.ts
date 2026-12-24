// Local verification declarations only. Floot must typecheck actual platform modules before release.
declare module "*.module.css" { const classes: Record<string, string>; export default classes; }
declare module "@floot/ai" {
  export class FlootAiOutOfCreditsError extends Error {}
  export class FlootAiRateLimitError extends Error {}
  export const flootAi: { chat(input: {
    model: string; reasoning?: { effort: string }; max_output_tokens?: number; instructions?: string;
    input: Array<{ type: "message"; role: "user"; content: Array<{ type: "input_text"; text: string } | { type: "input_image"; image_url: string }> }>;
    text?: { format: { type: "json_schema"; name: string; schema: unknown; strict: boolean } };
  }): Promise<{ status: string; output_text: string; flootCredits: { consumed: number } }> };
}
declare module "@floot/storage" {
  export function upload(input: {visibility: "public" | "private"; filename: string; contentType: string; sizeBytes: number}): Promise<{ ok: boolean; url: string; presignedUrl: string }>;
}
