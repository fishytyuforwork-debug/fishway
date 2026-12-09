/**
 * PDF 工具：
 * 1. 將 canvas 頁面砌成 PDF（自己寫 PDF 結構，唔使任何套件，中文用系統字體畫喺 canvas 上）
 * 2. 儲存檔案（喺 Claude artifact 用 downloads capability；喺一般網站用下載連結）
 * 3. 讀入學生自己嘅 JUPAS PDF，抽出 JUPAS Code（用 cdnjs 嘅 pdf.js）
 */
import { PROGRAMME_MAP } from "./engine";

const enc = new TextEncoder();

function b64ToBytes(b64: string) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** 每個 canvas = 一頁 A4（595 × 842 pt），以 JPEG 嵌入 */
export function canvasesToPdf(pages: HTMLCanvasElement[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let len = 0;
  const push = (c: Uint8Array | string) => { const b = typeof c === "string" ? enc.encode(c) : c; chunks.push(b); len += b.length; };
  const obj = (n: number, body: (string | Uint8Array)[]) => { offsets[n] = len; push(`${n} 0 obj\n`); body.forEach(push); push("\nendobj\n"); };

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const n = pages.length;
  // 1 catalog, 2 pages, then per page: page, image, contents
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  obj(1, ["<< /Type /Catalog /Pages 2 0 R >>"]);
  obj(2, [`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`]);
  pages.forEach((cv, i) => {
    const p = 3 + i * 3, im = p + 1, ct = p + 2;
    const jpg = b64ToBytes(cv.toDataURL("image/jpeg", 0.9).split(",")[1]);
    obj(p, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`]);
    obj(im, [`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, "\nendstream"]);
    const draw = "q 595 0 0 842 0 0 cm /Im0 Do Q";
    obj(ct, [`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`]);
  });
  const total = 3 + n * 3;
  const xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out = new Uint8Array(len);
  let o = 0;
  chunks.forEach((c) => { out.set(c, o); o += c.length; });
  return out;
}

type Downloads = { save: (r: { filename: string; data: Blob }) => Promise<{ status: string }> };
declare global { interface Window { claude?: { use: (n: string) => Promise<unknown> } } }

export const inClaudeArtifact = () => typeof window !== "undefined" && !!window.claude;

/** 回傳 "saved"／"declined"／"failed" */
export async function saveFile(filename: string, bytes: Uint8Array, mime = "application/pdf"): Promise<"saved" | "declined" | "failed"> {
  const blob = new Blob([bytes as BlobPart], { type: mime });
  if (window.claude) {
    try {
      const dl = (await window.claude.use("downloads")) as Downloads | null;
      if (!dl) return "failed";
      await dl.save({ filename, data: blob });
      return "saved";
    } catch (e) {
      return (e as { code?: string })?.code === "declined" ? "declined" : "failed";
    }
  }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return "saved";
  } catch { return "failed"; }
}

// ---------------- Import ----------------
const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
type PdfJs = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: Uint8Array }) => { promise: Promise<{ numPages: number; getPage: (i: number) => Promise<{ getTextContent: () => Promise<{ items: { str?: string }[] }> }> }> };
};

function loadScript(src: string) {
  return new Promise<void>((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) return res();
    const s = document.createElement("script");
    s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error("load"));
    document.head.appendChild(s);
  });
}

export async function pdfToText(file: File): Promise<string> {
  await loadScript(PDFJS);
  // 預先載入 worker 腳本：pdf.js 會直接喺主線程運行，避開跨網域 Worker 限制
  await loadScript(PDFJS_WORKER).catch(() => undefined);
  const lib = (window as unknown as { pdfjsLib: PdfJs }).pdfjsLib;
  lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    text += tc.items.map((it) => it.str ?? "").join(" ") + "\n";
  }
  return text;
}

/** 由文字抽出 JUPAS Code（保持原本次序，去重複）。接受 JS6456、JS 6456、JSSU40 等寫法 */
export function parseCodes(text: string): { known: string[]; unknown: string[] } {
  const seen = new Set<string>(), known: string[] = [], unknown: string[] = [];
  const re = /\bJS\s?([A-Z]{2}\d{2}|\d{4})\b/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const code = ("JS" + m[1]).toUpperCase();
    if (seen.has(code)) continue;
    seen.add(code);
    (PROGRAMME_MAP.has(code) ? known : unknown).push(code);
  }
  return { known, unknown };
}
