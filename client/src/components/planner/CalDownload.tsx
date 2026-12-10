import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { buildIcs, type CalEvent } from "@/lib/pathway/ics";
import { saveFile } from "@/lib/pathway/pdf";

/** 一粒掣：將一堆日子變 .ics，iPhone／Google Calendar 打開就加入日曆 */
export default function CalDownload({ events, file, calName, label = "加入日曆", outline }: { events: CalEvent[]; file: string; calName: string; label?: string; outline?: boolean }) {
  const [msg, setMsg] = useState("");
  const go = async () => {
    const r = await saveFile(file, new TextEncoder().encode(buildIcs(events, calName)), "text/calendar");
    setMsg(r === "saved" ? "已下載：打開個檔就加入日曆 ✓" : r === "declined" ? "" : "下載唔到，試吓用 Safari／Chrome 開");
    setTimeout(() => setMsg(""), 3500);
  };
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={go} disabled={!events.length}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold disabled:opacity-40 ${outline ? "border border-[#D7E2E9] bg-white text-[#0E6188]" : "bg-[#0E6188] text-white hover:bg-[#0A4E6E]"}`}>
        <CalendarPlus className="size-4" />{label}{events.length > 1 ? `（${events.length} 個）` : ""}
      </button>
      {msg && <span role="status" className="text-[12px] text-[#4E6674]">{msg}</span>}
    </span>
  );
}
