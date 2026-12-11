import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { dataTags, type PathStatus, type Programme, type Verdict } from "@/lib/pathway/engine";
import { MASCOT_SRC } from "@/lib/pathway/brand";

/** 清單入面嘅 ✓／○（用線條 icon，唔用 emoji，同其他 icon 一致） */
export function CheckMark({ ok }: { ok: boolean }) {
  return ok
    ? <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#3F8A57] text-white" aria-label="已達到"><Check className="size-3" strokeWidth={3} /></span>
    : <span className="mt-0.5 size-4 shrink-0 rounded-full border-[1.5px] border-[#C5D3DC]" aria-label="未達到" />;
}

export function Mascot({ size = 40, className = "" }: { size?: number; className?: string }) {
  return <img src={MASCOT_SRC} alt="Fish Sir" width={size} height={size} className={`shrink-0 rounded-full border-2 border-white shadow-sm ${className}`} style={{ width: size, height: size }} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-[#E3EAEF] bg-white p-4 sm:p-6 ${className}`}>{children}</section>;
}

/** 頁頂：細字麵包屑 + 大粗標題（參考 Non JUPAS 資訊頻道嘅編輯風格） */
export function PageTitle({ crumb, title, sub, action }: { crumb?: string; title: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-5 sm:mb-7">
      {crumb && <p className="mb-2 text-[13px] text-[#5B6F7C]">{crumb}</p>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[30px] font-black leading-[1.15] tracking-tight text-[#0F2D3B] sm:text-[40px]">{title}</h1>
        {action}
      </div>
      {sub && <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4E6674]">{sub}</p>}
    </header>
  );
}

/** 淺底提示框，頂邊一條主色線 */
export function Notice({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-[#E3EAEF] border-t-[3px] border-t-[#0E6188] bg-[#F5F9FC] p-4 text-[14px] leading-6 text-[#1E4A5F] sm:p-5 ${className}`}>{children}</div>;
}

export function StepTitle({ no, kicker, title, sub }: { no: string; kicker: string; title: string; sub?: ReactNode }) {
  return (
    <div className="mb-5">
      <p className="text-[13px] font-bold text-[#1680B0]">第 {no} 步 · {kicker}</p>
      <h2 className="mt-1 text-[24px] font-black leading-tight tracking-tight text-[#0F2D3B] sm:text-3xl">{title}</h2>
      {sub && <p className="mt-2 text-sm leading-6 text-[#506878]">{sub}</p>}
    </div>
  );
}

export function FishSays({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-[#E3EAEF] border-t-[3px] border-t-[#0E6188] bg-[#F5F9FC] p-4 text-sm leading-6 text-[#1E4A5F]">
      <Mascot size={40} />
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
const TAG_STYLE = { new: "bg-[#E7F1E5] text-[#2F5B3E]", old: "bg-[#FFF4D9] text-[#7A5A12]", warn: "bg-[#FBEBDD] text-[#A4581F]" } as const;
/** 細細粒提示：2027 新課程／2025 年分數／計分有改動（長撳或者 hover 睇解釋） */
export function DataTags({ p, className = "" }: { p: Programme; className?: string }) {
  const tags = dataTags(p);
  if (!tags.length) return null;
  return (
    <span className={`inline-flex flex-wrap gap-1 align-middle ${className}`}>
      {tags.map((t) => <span key={t.label} title={t.hint} className={`inline-block whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-bold ${TAG_STYLE[t.tone]}`}>{t.label}</span>)}
    </span>
  );
}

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
    <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#EEF4F8] p-1">
      {options.map((o) => (
        <button key={o.v} type="button" onClick={() => onChange(o.v)}
          className={`rounded-lg px-3.5 py-2 text-[13px] font-bold transition ${value === o.v ? "bg-white text-[#0E6188] shadow-[0_1px_3px_rgba(15,45,59,0.12)]" : "text-[#5B6F7C] hover:text-[#0F2D3B]"}`}>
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
    <button type="button" onClick={onClick} className="grid w-full grid-cols-4 gap-1.5 text-left sm:flex sm:flex-wrap">
      {keys.map((k) => (
        <span key={k} className="flex w-full min-w-0 flex-col items-center rounded-xl sm:w-auto sm:min-w-[46px] border border-[#E3EAEF] bg-white px-2 py-1.5 leading-tight">
          <span className="text-[10px] font-bold text-[#1680B0]">{k === "CSD" ? "公社" : SHORT_SUBJ[k] ?? k}</span>
          <span className="text-sm font-bold text-[#0A2C3A]">{k === "CSD" ? (csd ? "A" : "U") : grades[k]}</span>
        </span>
      ))}
    </button>
  );
}
