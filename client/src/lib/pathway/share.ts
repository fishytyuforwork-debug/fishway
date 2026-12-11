/**
 * 分享連結：將學生嘅成績＋選科壓縮入網址 # 後面（唔會經伺服器，冇資料上載）。
 * 格式：#plan=<base64url(JSON)>
 */
import type { Grades } from "./engine";
import type { SubjectKey } from "./subjects";

export type SharePlan = {
  v: 1;
  n: string;            // 名
  y?: string;           // F5／F6／重考
  s?: string;           // 學校
  f?: string[];         // 興趣範疇
  o?: string[];         // 考慮緊嘅出路
  g: Grades;
  c: boolean;           // 中學文憑 CSD
  d?: Partial<Record<SubjectKey, 1 | 2>>;
  ol?: string;          // 其他語言（Cat C）
  ap?: "d2" | "d1" | "at"; // 應用學習
  l: string[];          // JUPAS 次序
  h?: string[];         // 甘心讀
  e?: { i: string; t: string; st: string; s?: 1 }[]; // E-APP
  src?: string;         // 成績來源
  iv?: { t: string; i: string; d: string; tm?: string; m?: string; p?: string }[]; // 面試
};

function b64urlEncode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(s: string): string {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b + "===".slice((b.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
}

export function encodePlan(p: SharePlan): string {
  return b64urlEncode(JSON.stringify(p));
}

export function decodePlan(code: string): SharePlan | null {
  try {
    const o = JSON.parse(b64urlDecode(code.trim()));
    if (o && o.v === 1 && o.g && Array.isArray(o.l)) return o as SharePlan;
  } catch { /* bad code */ }
  return null;
}

/** 由網址或者貼上嘅文字搵 plan code */
export function planFromText(text: string): SharePlan | null {
  const m = text.match(/plan=([A-Za-z0-9_-]+)/);
  return decodePlan(m ? m[1] : text);
}

export function shareUrl(p: SharePlan): string {
  const base = typeof location !== "undefined" ? location.origin + location.pathname : "";
  return `${base}#plan=${encodePlan(p)}`;
}

export function planInHash(): SharePlan | null {
  if (typeof location === "undefined" || !location.hash.includes("plan=")) return null;
  return planFromText(location.hash);
}

export function clearHash() {
  try { history.replaceState(null, "", location.pathname + location.search); } catch { /* ignore */ }
}
