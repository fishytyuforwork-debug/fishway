import { useState } from "react";
import { X } from "lucide-react";
import { FEEDBACK, TOPICS, feedbackText, igUrl, waUrl, type Topic } from "@/lib/pathway/feedback";
import DS from "@/data/data_status.json";

/** 意見回饋：預填一段訊息，由你自己send。魚路唔收任何資料。 */
export default function Feedback({ open, onClose, page }: { open: boolean; onClose: () => void; page: string }) {
  const [topic, setTopic] = useState<Topic>("data");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  if (!open) return null;
  const text = feedbackText(topic, page, DS.updated) + (note ? ` ${note}` : "");
  const copy = async () => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
  const openIg = async () => { const ok = await copy(); setMsg(ok ? "已複製，喺 Instagram 貼上再 send 就得 ✓" : "複製唔到，請自己抄低上面文字"); window.open(igUrl(), "_blank", "noopener"); };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A2C3A]/40 sm:items-center print:hidden" onClick={onClose} role="dialog" aria-modal="true" aria-label="畀意見">
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><p className="text-[17px] font-black text-[#0F2D3B]">畀意見 Fish Sir</p><button type="button" onClick={onClose} aria-label="關閉" className="p-1 text-[#8A989D]"><X className="size-5" /></button></div>
        <p className="mt-1 text-[12px] leading-5 text-[#5B6F7C]">會預填一段訊息，你自己 send 去 Instagram{FEEDBACK.waNumber ? " 或者 WhatsApp" : ""}。魚路自己唔會收你嘅成績或者名。</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {TOPICS.map((t) => <button key={t.v} type="button" aria-pressed={topic === t.v} onClick={() => setTopic(t.v)} className={`rounded-full border px-3 py-1.5 text-[13px] font-bold ${topic === t.v ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] text-[#0E6188]"}`}>{t.label}</button>)}
        </div>
        <label className="mt-3 block text-[12px] font-bold text-[#4E6674]">你想講咩（選填）
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-[#D7E2E9] p-2 text-[14px] font-normal text-[#0F2D3B]" placeholder="例如：JS1234 嘅 Median 同官網唔同" />
        </label>
        <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-[#F5F9FC] p-3 text-[12px] leading-5 text-[#3F5566]">{text}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={openIg} className="rounded-full bg-[#0E6188] px-4 py-2 text-[14px] font-bold text-white">複製並開 Instagram</button>
          {FEEDBACK.waNumber && <a href={waUrl(FEEDBACK.waNumber, text)} target="_blank" rel="noreferrer" className="rounded-full border border-[#D7E2E9] px-4 py-2 text-[14px] font-bold text-[#0E6188]">開 WhatsApp</a>}
          <button type="button" onClick={async () => setMsg((await copy()) ? "已複製 ✓" : "複製唔到")} className="rounded-full border border-[#D7E2E9] px-4 py-2 text-[14px] font-bold text-[#0E6188]">只複製文字</button>
        </div>
        {msg && <p className="mt-2 text-[12px] text-[#2F6B45]">{msg}</p>}
      </div>
    </div>
  );
}
