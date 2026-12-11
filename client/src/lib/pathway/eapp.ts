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
    { ok: list.length === 0 || list.some((c) => c.status !== "plan") || +new Date() > +EAPP_MAIN_END, text: `首輪截止 ${fmtDate(EAPP_MAIN_END)}：早報早面試，院校通常先處理首輪` },
    { ok: ad, text: "成績達到 22222（五科 2 級包括中英）——SSSDP 資助都要求呢個" },
    { ok: hkcc <= 3, text: `HKCC 最多報 3 個（而家 ${hkcc} 個）` },
    { ok: deposits <= 1, text: "留位費每間 $5,000，建議只交一間" },
  ];
  return out;
}
