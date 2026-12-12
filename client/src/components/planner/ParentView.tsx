import { ArrowRight } from "lucide-react";
import { FishwayMark } from "./Logo";
import { Card, VerdictPill } from "./ui";
import { parentSummary } from "@/lib/pathway/parent";
import { fmtDateTime, RESULTS_EVENTS } from "@/lib/pathway/dates";
import type { SharePlan } from "@/lib/pathway/share";

const KEY_EVENTS = ["dse-results", "jupas-modify", "jupas-offer", "jupas-accept"];

/** 家長摘要：由分享連結計出，淨係睇，唔儲存。 */
export default function ParentView({ plan, onOpenFull, onClose }: { plan: SharePlan; onOpenFull: () => void; onClose: () => void }) {
  const s = parentSummary(plan);
  const events = RESULTS_EVENTS.filter((e) => KEY_EVENTS.includes(e.id));
  return (
    <div className="min-h-screen bg-[#F3F9FC] text-[#0F2D3B]">
      <header className="border-b border-[#E3EAEF] bg-white">
        <div className="mx-auto flex max-w-[680px] items-center gap-2 px-4 py-3"><FishwayMark size={30} id="fw-parent" /><span className="text-[17px] font-black text-[#0E6188]">魚路 Fishway</span><span className="ml-auto rounded-full bg-[#EAF5FA] px-2.5 py-1 text-[11px] font-bold text-[#0E6188]">家長摘要</span></div>
      </header>
      <main className="mx-auto max-w-[680px] space-y-4 px-4 pb-16 pt-6">
        <div>
          <p className="text-[12px] font-bold text-[#1680B0]">魚路 › 家長摘要</p>
          <h1 className="mt-1 text-[28px] font-black leading-tight">{s.name || "同學"} 嘅升學計劃</h1>
          <p className="mt-1 text-[14px] leading-6 text-[#4E6674]">一頁睇晒重點。呢頁只喺你部機計出，唔會上載。</p>
        </div>

        <Card className="!p-4">
          <p className="text-[17px] font-black">而家嘅位置</p>
          <p className="mt-1 text-[13px] leading-6 text-[#506878]">{s.best5 !== null ? `最佳五科原始分 ${s.best5}（預估或者已入嘅成績，唔係各大學嘅換算分）。` : "未入夠成績。"}JUPAS 排咗 {s.total} 個 choice{s.eapp.total ? `，E-APP ${s.eapp.total} 個` : ""}{s.eapp.offers ? `，有 ${s.eapp.offers} 個有條件取錄` : ""}{s.eapp.deposits ? `，${s.eapp.deposits} 個已留位` : ""}。</p>
          {s.bandA.length > 0 && (
            <ul className="mt-3 divide-y divide-[#EEF2F5]">
              {s.bandA.map((c) => (
                <li key={c.code} className="flex items-center gap-3 py-2">
                  <span className="w-7 shrink-0 text-[13px] font-black text-[#0E6188]">{c.pos}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-bold">{c.title}</p><p className="text-[12px] text-[#6B7C88]">{c.uni} · {c.code}</p></div>
                  <VerdictPill v={c.verdict} label={c.label} />
                </li>
              ))}
            </ul>
          )}
          {s.notes.map((n) => <p key={n} className="mt-3 rounded-xl bg-[#F5F9FC] px-3 py-2 text-[13px] leading-6 text-[#3F5566]">{n}</p>)}
          <p className="mt-3 text-[11px] leading-5 text-[#8A989D]">此乃根據往年收生分數自動估算，僅供參考，並非保證——實際取錄機會仍視乎學額、面試及其他申請人的情況。</p>
        </Card>

        <Card className="!p-4">
          <p className="text-[17px] font-black">放榜期要記住嘅日子</p>
          <ul className="mt-2 space-y-2">
            {events.map((e) => (
              <li key={e.id} className="flex gap-3 rounded-xl bg-[#F3F9FC] px-3 py-2">
                <span className="w-[78px] shrink-0 text-[12px] font-bold leading-5 text-[#0E6188]">{fmtDateTime(e.start)}{e.end && <><br /><span className="font-semibold text-[#6B7C88]">至 {fmtDateTime(e.end)}</span></>}</span>
                <span className="text-[13px] leading-5"><b>{e.title}</b><br /><span className="text-[#506878]">{e.note}</span></span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-[#8A989D]">以 JUPAS 官方公布為準。放榜後有面試嘅課程可能一兩日內來電，電話同 email 要開住。</p>
        </Card>

        <Card className="!p-4">
          <p className="text-[17px] font-black">家長可以點支持</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] leading-6 text-[#3F5566]">
            <li>見到子女心情差，唔使急住講道理或者提意見。好多時淨係坐喺身邊，已經好有用。</li>
            <li>「支持」係話畀佢知：「無論考成點，我都陪你搵出路」。「加壓」係不斷比較、質問點解會考成咁。</li>
            <li>將焦點放喺「下一步點行」：JUPAS 改選、副學位、重讀都係路，唔使一日內決定晒。</li>
            <li>你自己都徬徨嘅話，搵朋友或者學校老師傾下。你嘅情緒好易感染埋子女。</li>
          </ul>
          <p className="mt-2 text-[11px] text-[#8A989D]">參考 Fish《DSE 放榜急救包》家長篇。</p>
        </Card>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onOpenFull} className="inline-flex items-center gap-1.5 rounded-full bg-[#0E6188] px-5 py-2.5 text-[14px] font-bold text-white">打開完整計劃<ArrowRight className="size-4" /></button>
          <button type="button" onClick={onClose} className="rounded-full border border-[#D7E2E9] bg-white px-5 py-2.5 text-[14px] font-bold text-[#0E6188]">返去我自己嘅</button>
        </div>
      </main>
    </div>
  );
}
