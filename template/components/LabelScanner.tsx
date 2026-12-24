import React, { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { labelFieldNames, labelScanResultSchema, type LabelField, type LabelFields, type LabelScanResult } from "../helpers/labelScanPolicy";
import type { WineInput } from "../helpers/inventoryPolicy";
import type { OutputType as Settings } from "../endpoints/host/label-scan-settings_GET.schema";
import styles from "./LabelScanner.module.css";

const labels: Record<LabelField, string> = {
  producer: "Producer", wineName: "Wine name", vintage: "Vintage", country: "Country", region: "Region",
  subregion: "Subregion", appellation: "Appellation", grapeBlend: "Grape / blend", colour: "Colour",
  wineStyle: "Wine style", sweetness: "Sweetness", bottleSizeMl: "Bottle size (ml)",
};
class ScanError extends Error {
  constructor(message: string, readonly code: string, readonly status: number) { super(message); }
}
async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/_api/host/${path}`, { ...init, credentials: "same-origin", cache: "no-store", headers: { "Content-Type": "application/json", ...init.headers } });
  const body = await response.json();
  if (!response.ok) throw new ScanError(body.message || "Scanning is unavailable.", body.code || "SCAN_UNAVAILABLE", response.status);
  return body as T;
}

async function photoDataUrl(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error("Choose a JPEG, PNG or WebP photo under 5 MB.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("Photo could not be opened.");
    const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Photo preparation is unavailable in this browser.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", 0.88);
    canvas.width = canvas.height = 0;
    if (data.length > 4_194_304) throw new Error("Photo is too large. Crop to the label and try again.");
    return data;
  } finally { URL.revokeObjectURL(url); }
}

type Props = {
  active: boolean;
  file: File | null;
  disabled: boolean;
  wine: WineInput;
  onApply: (fields: LabelFields, selected: LabelField[]) => void;
};

export function LabelScanner({ active, file, disabled, wine, onApply }: Props) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [result, setResult] = useState<LabelScanResult | null>(null);
  const [selected, setSelected] = useState<LabelField[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [pending, setPending] = useState(false);
  const generation = useRef(0);
  const requestId = useRef<string | null>(null);
  const prepared = useRef<string | null>(null);
  const inFlight = useRef(false);
  const current = useRef({ active, file, disabled });
  current.current = { active, file, disabled };

  useEffect(() => {
    const version = ++generation.current;
    requestId.current = null; prepared.current = null; inFlight.current = false;
    setResult(null); setSelected([]); setError(""); setNotice(""); setBusy(false); setPending(false);
    if (!active) { setSettings(null); setAcknowledged(false); return; }
    const controller = new AbortController();
    void api<Settings>("label-scan-settings", { signal: controller.signal }).then(value => {
      if (generation.current === version) setSettings(value);
    }).catch(() => { if (generation.current === version) setSettings(null); });
    return () => { controller.abort(); generation.current++; };
  }, [active, file]);

  useEffect(() => {
    if (!cooldownUntil) return;
    const timer = window.setTimeout(() => setCooldownUntil(0), Math.max(0, cooldownUntil - Date.now()));
    return () => window.clearTimeout(timer);
  }, [cooldownUntil]);

  async function changeEnabled(enabled: boolean) {
    if (inFlight.current || disabled || (enabled && !acknowledged)) return;
    const version = generation.current;
    inFlight.current = true; setBusy(true); setError("");
    try {
      const value = await api<Settings>("label-scan-settings", { method: "POST", body: JSON.stringify({ enabled, acknowledgeCost: acknowledged }) });
      if (version !== generation.current) return;
      setSettings(value); setResult(null); setSelected([]); setNotice("");
    } catch (failure) {
      if (version === generation.current) setError(failure instanceof Error ? failure.message : "Settings could not be saved.");
    } finally { if (version === generation.current) { inFlight.current = false; setBusy(false); } }
  }

  async function scan() {
    if (!file || !settings?.enabled || inFlight.current || disabled || cooldownUntil > Date.now()) return;
    const version = generation.current;
    const selectedFile = file;
    inFlight.current = true; setBusy(true); setError(""); setNotice("");
    try {
      const photo = prepared.current ?? await photoDataUrl(selectedFile);
      if (version !== generation.current || !current.current.active || current.current.file !== selectedFile || current.current.disabled) return;
      prepared.current = photo;
      if (!requestId.current) requestId.current = crypto.randomUUID();
      const data = await api<LabelScanResult & { creditsUsed: number }>("label-scan", {
        method: "POST", body: JSON.stringify({ requestId: requestId.current, imageDataUrl: prepared.current, consent: true }),
      });
      if (version !== generation.current || !current.current.active || current.current.file !== selectedFile) return;
      const parsed = labelScanResultSchema.parse({ fields: data.fields, warnings: data.warnings });
      setResult(parsed);
      // Leave every suggestion unselected. The owner chooses what to apply,
      // including any replacement for a field edited while scanning.
      setSelected([]); setPending(false);
      setNotice(`Review suggestions before applying. ${data.creditsUsed} credits used.`);
      void api<Settings>("label-scan-settings").then(s => { if (version === generation.current) setSettings(s); }).catch(() => undefined);
    } catch (failure) {
      if (version !== generation.current) return;
      if (failure instanceof ScanError && failure.code === "OUT_OF_CREDITS") {
        // Floot notifies the project owner; do not show an error or toast.
        setPending(false); return;
      }
      if (failure instanceof ScanError && failure.status === 429) setCooldownUntil(Date.now() + 60_000);
      setPending(!(failure instanceof ScanError) || failure.code === "SCAN_PENDING");
      setError(failure instanceof Error ? failure.message : "Photo could not be scanned.");
      if (failure instanceof ScanError && (failure.status === 401 || failure.status === 403)) { setSettings(null); setResult(null); }
    } finally { if (version === generation.current) { inFlight.current = false; setBusy(false); } }
  }

  if (!active || !settings) return null;
  const blocked = disabled || busy;
  return <section className={styles.panel} aria-label="Optional bottle label scanning">
    <h3>Read bottle label</h3>
    <p>Optional. Sends this photo to an AI service using this cellar owner’s Floot credits. Results need review.</p>
    {!settings.enabled ? <>
      <label className={styles.consent}><Checkbox checked={acknowledged} disabled={blocked} onChange={event => setAcknowledged(event.currentTarget.checked)} /> I agree to photo processing and credit use.</label>
      <Button type="button" variant="secondary" disabled={blocked || !acknowledged} onClick={() => void changeEnabled(true)}>Enable label scanning</Button>
    </> : <>
      <div className={styles.actions}>
        <Button type="button" disabled={blocked || !file || cooldownUntil > Date.now() || (!pending && settings.usedToday >= settings.dailyLimit)} onClick={() => void scan()}>{busy ? "Working…" : pending ? "Check pending scan" : "Scan selected photo"}</Button>
        <Button type="button" variant="ghost" disabled={blocked} onClick={() => void changeEnabled(false)}>Disable scanning</Button>
      </div>
      <p>{settings.usedToday}/{settings.dailyLimit} daily attempts used. Select a photo first. Clear front or back labels work best.</p>
    </>}
    {cooldownUntil > Date.now() && <p role="status">Wait one minute before trying again.</p>}
    {error && <p className={styles.error} role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {result && <div className={styles.review}>
      {result.warnings.map((warning, index) => <p key={index}>{warning}</p>)}
      {labelFieldNames.filter(key => result.fields[key] !== null).map(key => <label key={key} className={styles.suggestion}>
        <Checkbox disabled={blocked} checked={selected.includes(key)} onChange={event => { const checked = event.currentTarget.checked; setSelected(old => checked ? [...old.filter(item => item !== key), key] : old.filter(item => item !== key)); }} />
        <span><strong>{labels[key]}</strong><span>{String(result.fields[key])}</span>{wine[key] != null && wine[key] !== "" && <small>Current: {String(wine[key])}</small>}</span>
      </label>)}
      {!labelFieldNames.some(key => result.fields[key] !== null) && <p>No readable details found. Try a clearer label photo or enter fields manually.</p>}
      <p>Quantity, fridge and shelf always need your input.</p>
      <Button type="button" disabled={blocked || selected.length === 0} onClick={() => { onApply(result.fields, selected); setSelected([]); setNotice("Selected fields applied. Review wine details before saving."); }}>Apply selected fields</Button>
    </div>}
  </section>;
}
