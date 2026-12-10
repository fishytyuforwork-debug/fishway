import { useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { PROGRAMME_MAP } from "@/lib/pathway/engine";
import { uniName } from "@/lib/pathway/subjects";
import { parseCodes, pdfToText } from "@/lib/pathway/pdf";

/** 匯入學生自己嘅 JUPAS 排位（JUPAS 系統列印嘅 PDF、JUPASCal／學校表格 PDF，或者直接貼文字） */
export default function ImportPdf({ list, setList, onClose }: { list: string[]; setList: (l: string[]) => void; onClose: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [paste, setPaste] = useState("");
  const [found, setFound] = useState<{ known: string[]; unknown: string[] } | null>(null);

  const onFile = async (f?: File) => {
    if (!f) return;
    setErr(""); setBusy(true); setFound(null);
    try {
      const text = await pdfToText(f);
      const r = parseCodes(text);
      if (!r.known.length && !r.unknown.length) setErr("呢個 PDF 搵唔到 JUPAS Code（可能係相片／掃描檔）。可以喺下面直接貼上文字或者打 Code。");
      else setFound(r);
    } catch {
      setErr("讀唔到呢個 PDF。可以喺下面直接貼上文字或者打 Code（例如 JS6456 JS4513）。");
    }
    setBusy(false);
  };
  const apply = (mode: "replace" | "append") => {
    if (!found) return;
    const base = mode === "replace" ? [] : list;
    const merged = [...base, ...found.known.filter((c) => !base.includes(c))].slice(0, 20);
    setList(merged); onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A2C3A]/40 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div className="max-h-[88vh] w-full max-w-[560px] overflow-y-auto rounded-t-[24px] bg-[#F3F9FC] p-5 sm:rounded-[24px]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-black tracking-tight text-[#0F2D3B]">匯入我嘅 JUPAS 排位</h2>
            <p className="mt-1 text-[13px] leading-5 text-[#506878]">上載 JUPAS 系統列印出嚟嘅 Programme Choices PDF，或者任何列有 JUPAS Code 嘅 PDF（例如學校／JUPASCal 表格）。會按 PDF 入面嘅次序排。</p>
          </div>
          <button type="button" onClick={onClose} aria-label="關閉" className="rounded-lg p-1.5 text-[#8A989D] hover:bg-white"><X className="size-4" /></button>
        </div>

        <input ref={fileRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-[#0E6188]/25 bg-white py-6 text-[#0E6188] hover:border-[#1680B0]">
          <FileUp className="size-6" />
          <span className="text-sm font-bold">{busy ? "讀緊 PDF…" : "揀 PDF 檔案"}</span>
          <span className="text-[11px] text-[#8A989D]">檔案只喺你部機度讀，唔會上載去任何地方</span>
        </button>

        <details className="mt-3 rounded-2xl bg-white p-3" open={!!err}>
          <summary className="cursor-pointer text-sm font-bold text-[#0E6188]">或者貼上文字／打 Code</summary>
          <textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={4} placeholder={"例如：\nA1 JS3648\nA2 JS4513\nA3 JS6468"}
            className="mt-2 w-full rounded-xl border border-[#0E6188]/15 p-3 text-[16px] text-[#0E6188] outline-none focus:border-[#1680B0]" />
          <button type="button" disabled={!paste.trim()} onClick={() => { setErr(""); const r = parseCodes(paste); r.known.length || r.unknown.length ? setFound(r) : setErr("搵唔到 JUPAS Code，Code 係 JS 加四個字，例如 JS3648。"); }}
            className="mt-2 rounded-lg bg-[#0E6188] px-4 py-2 text-sm font-bold text-white disabled:opacity-30">讀取</button>
        </details>

        {err && <p className="mt-3 rounded-xl bg-[#FDE8E1] p-3 text-[13px] text-[#A24527]">{err}</p>}

        {found && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-bold text-[#0F2D3B]">搵到 {found.known.length} 個課程{found.unknown.length ? `（另外 ${found.unknown.length} 個 Code 未有數據）` : ""}</p>
            <ol className="max-h-[260px] space-y-1 overflow-y-auto rounded-2xl bg-white p-3">
              {found.known.map((c, i) => { const p = PROGRAMME_MAP.get(c)!; return (
                <li key={c} className="flex gap-2 text-[13px]"><span className="w-6 font-mono font-bold text-[#1680B0]">{i + 1}</span><span className="min-w-0 flex-1 truncate text-[#0F2D3B]">{uniName(p)} · {p.z || p.t}</span><span className="font-mono text-[#8A989D]">{c}</span></li>
              ); })}
              {found.unknown.map((c) => <li key={c} className="flex gap-2 text-[13px] text-[#8A989D]"><span className="w-6">–</span><span className="flex-1">{c}：資料庫未有（可能係新課程或者 SSSDP 院校），唔會匯入</span></li>)}
            </ol>
            {found.known.length > 20 && <p className="mt-1 text-[12px] text-[#A24527]">超過 20 個，只會匯入頭 20 個。</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" disabled={!found.known.length} onClick={() => apply("replace")} className="rounded-xl bg-[#1680B0] py-2.5 text-sm font-bold text-white disabled:opacity-30">取代我嘅清單</button>
              <button type="button" disabled={!found.known.length} onClick={() => apply("append")} className="rounded-xl border border-[#0E6188]/20 bg-white py-2.5 text-sm font-bold text-[#0E6188] disabled:opacity-30">加喺清單後面</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
