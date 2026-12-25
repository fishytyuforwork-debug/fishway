/** E-APP 清單：類型、狀態標籤、檢查（唔使載入成個 E-APP 課程目錄都用得） */
import { pathways, type Student } from "./engine";
import { EAPP_MAIN_END, fmtDate } from "./dates";

export type EAppStatus = "plan" | "applied" | "interview" | "offer" | "deposit";
export type EAppChoice = { id: string; inst: string; title: string; status: EAppStatus; sssdp?: boolean };
export const STATUS: { v: EAppStatus; label: string; cls: string }[] = [
  { v: "plan", label: "想報", cls: "bg-[#ECEFF3] text-[#4E6674]" },
  { v: "applied", label: "已報", cls: "bg-[#DCEEF6] text-[#0E6188]" },
  { v: "interview", label: "面試", cls: "bg-[#FFF4D9] text-[#7A5A12]" },
  { v: "offer", label: "有條件取錄", cls: "bg-[#E7F1E5] text-[#2F5B3E]" },
  { v: "deposit", label: "已留位", cls: "bg-[#0E6188] text-white" },
];

export function eappChecks(st: Student, list: EAppChoice[]) {
  const ad = pathways(st).find((p) => p.key === "subdeg")!.status === "open";
  const hkcc = list.filter((c) => /Community College/.test(c.inst) && /Polytechnic/.test(c.inst)).length;
  const deposits = list.filter((c) => c.status === "deposit").length;
  const out: { ok: boolean; text: string }[] = [
    { ok: list.length > 0, text: "至少揀一兩個 E-APP 課程做 Shield（唔好等放榜先撲）" },
    { ok: list.length === 0 || list.some((c) => c.status !== "plan") || +new Date() > +EAPP_MAIN_END, text: `首輪截止 ${fmtDate(EAPP_MAIN_END)}：院校一般先處理首輪申請，面試安排以院校通知為準` },
    { ok: ad, text: "參考：五科 2 級包括中英；個別課程及資助要求請向院校核實" },
    { ok: true, text: `已選 ${hkcc} 個 HKCC 課程；選擇上限請向院校核實` },
    { ok: deposits <= 1, text: "留位費、付款期限及退款安排因院校而異，付款前請核實" },
  ];
  return out;
}
