import type { LabelScanResult, LabelScanInput } from "../../helpers/labelScanPolicy";
export { labelScanInputSchema as schema } from "../../helpers/labelScanPolicy";
export type InputType = LabelScanInput;
export type OutputType = LabelScanResult & { creditsUsed: number };
