import { useMemo } from "react";
import { checkProgramme, fmt, type Programme, type ProgrammeCheck, type Student } from "@/lib/pathway/engine";
import { addChoice, backupsFor, needsBackup, replaceChoice } from "@/lib/pathway/backup";
import { FIELD_LABEL, uniName } from "@/lib/pathway/subjects";

/** 「同方向的穩妥之選」：呢個 choice 未夠穩，推介同範疇、你夠 Median 嘅後備，一撳就替換／加入 */
export default function Backups({ st, c, list, setList }: { st: Student; c: ProgrammeCheck; list: string[]; setList: (l: string[]) => void }) {
  const items = useMemo(() => (needsBackup(c) && c.verdict !== "nodata" ? backupsFor(st, c.p, list) : []), [st, c, list]);
  if (!items.length) return null;
  const full = list.length >= 20;
  return (
    <div className="mt-2 rounded-2xl border border-[#E3EAEF] bg-white p-3.5">
      <p className="text-[13px] font-black text-[#0F2D3B]">同方向的穩妥之選</p>
      <p className="mb-2 text-[11px] leading-5 text-[#6B7C88]">同你呢個課程同範疇（{(c.p.fd ?? []).slice(0, 2).map((f) => FIELD_LABEL[f] ?? f).join("、")}），而你嘅分已經夠 Median。只係參考，唔代表取錄機會。</p>
      <ul className="space-y-2">
        {items.map((b) => (
          <li key={b.c.p.c} className="flex items-center gap-2 rounded-xl bg-[#F5F9FC] px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-[#0F2D3B]">{b.c.p.z || b.c.p.t}</p>
              <p className="text-[11px] text-[#6B7C88]">{uniName(b.c.p)} · {b.c.p.c} · 你 {fmt(b.c.score)} / M {fmt(b.c.p.m)}{b.rainyOk ? " · Rainy Day 仍夠 LQ" : ""}</p>
            </div>
            <button type="button" onClick={() => setList(replaceChoice(list, c.p.c, b.c.p.c))} className="shrink-0 rounded-full bg-[#0E6188] px-3 py-1.5 text-[12px] font-bold text-white">替換</button>
            <button type="button" disabled={full} onClick={() => setList(addChoice(list, b.c.p.c))} className="shrink-0 rounded-full border border-[#D7E2E9] bg-white px-3 py-1.5 text-[12px] font-bold text-[#0E6188] disabled:opacity-40">加入</button>
          </li>
        ))}
      </ul>
      {full && <p className="mt-1.5 text-[11px] text-[#6B7C88]">已經 20 個 choice，要先移除一個先加到入。</p>}
    </div>
  );
}
