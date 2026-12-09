import type { ReactNode } from "react";
import type { PathStatus, Verdict } from "@/lib/pathway/engine";
import { MASCOT_SRC } from "@/lib/pathway/brand";

export function Mascot({ size = 40, className = "" }: { size?: number; className?: string }) {
  return <img src={MASCOT_SRC} alt="Fish Sir" width={size} height={size} className={`shrink-0 rounded-full border-2 border-white shadow-sm ${className}`} style={{ width: size, height: size }} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[22px] border border-[#0E6188]/10 bg-white/85 p-4 shadow-[0_10px_28px_rgba(23,63,115,0.05)] sm:p-6 ${className}`}>{children}</section>;
}

export function StepTitle({ no, kicker, title, sub }: { no: string; kicker: string; title: string; sub?: ReactNode }) {
  return (
    <div className="mb-5">
      <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#1680B0]">STEP {no} · {kicker}</p>
      <h2 className="mt-1 font-serif text-[26px] font-semibold leading-tight text-[#0E6188] sm:text-3xl">{title}</h2>
      {sub && <p className="mt-2 text-sm leading-6 text-[#506878]">{sub}</p>}
    </div>
  );
}

export function FishSays({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-[#1680B0]/20 bg-[#EAF6FB] p-4 text-sm leading-6 text-[#1E4A5F]">
      <Mascot size={44} />
      <p><b className="mr-1 text-[#0E6188]">Fish Sir 提你：</b>{children}</p>
    </div>
  );
}

const VERDICT_STYLE: Record<Verdict, string> = {
  sunny: "bg-[#E7F1E5] text-[#2F5B3E]",
  edge: "bg-[#FFF4D9] text-[#7A5A12]",
  rainy: "bg-[#FBEBDD] text-[#A4581F]",
  danger: "bg-[#FCE4E4] text-[#B3261E]",
  blocked: "bg-[#ECEFF3] text-[#4E6674]",
  nodata: "bg-[#EAF5FA] text-[#6B7C88]",
};
export function VerdictPill({ v, label }: { v: Verdict; label: string }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${VERDICT_STYLE[v]}`}>{label}</span>;
}

const PATH_STYLE: Record<PathStatus, { dot: string; text: string; label: string }> = {
  open: { dot: "bg-[#5E9A6D]", text: "text-[#2F5B3E]", label: "門口開咗" },
  maybe: { dot: "bg-[#E0A93B]", text: "text-[#7A5A12]", label: "有條件／要再查" },
  closed: { dot: "bg-[#C9CFD6]", text: "text-[#6B7C88]", label: "暫時未夠" },
};
export function PathBadge({ s }: { s: PathStatus }) {
  const st = PATH_STYLE[s];
  return <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${st.text}`}><i className={`size-2 rounded-full ${st.dot}`} />{st.label}</span>;
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[#E0EFF6] p-1">
      {options.map((o) => (
        <button key={o.v} type="button" onClick={() => onChange(o.v)}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${value === o.v ? "bg-[#0E6188] text-white shadow" : "text-[#4E6674] hover:bg-white/70"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="font-bold text-[#0E6188] underline decoration-[#0E6188]/30 underline-offset-4 hover:text-[#1680B0]">{children}</a>;
}

const SHORT_SUBJ: Record<string, string> = { CHI: "中文", ENG: "英文", MATH: "數學", M1M2: "M1/2", PHY: "物理", CHEM: "化學", BIO: "生物", CSCI: "組科", ISCI: "綜科", ECON: "經濟", BAFS: "BAFS", ICT: "ICT", GEOG: "地理", HIST: "歷史", CHIST: "中史", CLIT: "中文學", ELIT: "英文學", VA: "視藝", MUS: "音樂", PE: "體育", DAT: "DAT", THS: "旅款", TL: "科技生活", HMSC: "健社", ERS: "倫宗" };
/** 一行成績小卡：中文 3｜英文 4… */
export function GradeChips({ grades, csd, onClick }: { grades: Record<string, string | undefined>; csd: boolean; onClick?: () => void }) {
  const order = ["CHI", "ENG", "MATH"];
  const keys = [...order.filter((k) => grades[k]), "CSD", ...Object.keys(grades).filter((k) => !order.includes(k) && grades[k])];
  return (
    <button type="button" onClick={onClick} className="flex flex-wrap gap-1.5 text-left">
      {keys.map((k) => (
        <span key={k} className="flex min-w-[44px] flex-col items-center rounded-lg border border-[#1680B0]/20 bg-white px-2 py-1 leading-tight">
          <span className="text-[10px] font-bold text-[#1680B0]">{k === "CSD" ? "公社" : SHORT_SUBJ[k] ?? k}</span>
          <span className="text-sm font-bold text-[#0A2C3A]">{k === "CSD" ? (csd ? "A" : "U") : grades[k]}</span>
        </span>
      ))}
    </button>
  );
}
