import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";
import { FishwayMark } from "@/components/planner/Logo";
import { PageTitle } from "@/components/planner/ui";
import GUIDES from "@/content/guides.json";
import DS from "@/data/data_status.json";
import { GuideTool } from "@/components/planner/GuideTools";
import NotFound from "./NotFound";

const SITE = "魚路 Fishway";
const REF = "資料參考：JUPASCal、JUPAS 官網同各大學公布嘅計分方法。請以大學官方資料為準。";
const DISCLAIMER = "此乃根據 2025、2026 年收生分數及 2027 年入學要求自動估算，僅供參考，並非保證——實際取錄機會仍視乎學額、面試及其他申請人的情況。";

function useMeta(title: string, desc: string) {
  useEffect(() => {
    const old = document.title;
    document.title = title;
    const m = document.querySelector('meta[name="description"]');
    const oldDesc = m?.getAttribute("content") ?? "";
    m?.setAttribute("content", desc);
    return () => { document.title = old; m?.setAttribute("content", oldDesc); };
  }, [title, desc]);
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F3F9FC] text-[#0F2D3B]">
      <header className="sticky top-0 z-30 border-b border-[#E3EAEF] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[760px] items-center justify-between px-4 py-3">
          <a href="/" className="flex items-center gap-2 text-[17px] font-black text-[#0E6188]"><FishwayMark size={32} id="fw-guide" />魚路 Fishway</a>
          <a href="/" className="inline-flex items-center gap-1 rounded-full border border-[#D7E2E9] px-3 py-1.5 text-[13px] font-bold text-[#0E6188]"><ArrowLeft className="size-4" />返回魚路</a>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-4 pb-20 pt-8">{children}</main>
    </div>
  );
}

function Refs({ sources }: { sources: { t: string; u: string }[] }) {
  return (
    <div className="mt-8 rounded-2xl border border-[#E3EAEF] border-t-[3px] border-t-[#0E6188] bg-white p-5">
      <p className="text-[14px] font-black">資料來源</p>
      <ul className="mt-2 space-y-1 text-[13px] leading-6 text-[#3F5566]">
        {sources.map((s) => <li key={s.u}><a href={s.u} target="_blank" rel="noreferrer" className="font-bold text-[#0E6188] underline-offset-2 hover:underline">{s.t}</a></li>)}
      </ul>
      <p className="mt-3 text-[12px] leading-5 text-[#5B6F7C]">{REF}（資料更新：{DS.updated}）</p>
      <p className="mt-1 text-[12px] leading-5 text-[#5B6F7C]">{DISCLAIMER}</p>
    </div>
  );
}

export function GuideIndex() {
  useMeta(`JUPAS 懶人包｜${SITE}`, "JUPAS 計分換算、Median／LQ、Band A、Best 5、M1／M2、放榜後改選、覆核、重讀、副學位：用廣東話講清楚嘅 JUPAS 懶人包。");
  return (
    <Shell>
      <PageTitle crumb="魚路 › 懶人包" title="JUPAS 懶人包" sub="用廣東話講清楚 JUPAS 常見問題。數據參考 JUPASCal 同 JUPAS 官方計分資料。" />
      <div className="grid gap-3">
        {GUIDES.map((g) => (
          <Link key={g.slug} href={`/guide/${g.slug}`} className="block rounded-2xl border border-[#E3EAEF] bg-white p-5 hover:border-[#0E6188]">
            <h2 className="text-[17px] font-black">{g.title}</h2>
            <p className="mt-1 text-[14px] leading-6 text-[#4E6674]">{g.desc}</p>
          </Link>
        ))}
      </div>
      <p className="mt-6 text-[12px] leading-5 text-[#5B6F7C]">{REF}</p>
      <p className="mt-1 text-[12px] leading-5 text-[#5B6F7C]">{DISCLAIMER}</p>
    </Shell>
  );
}

export default function Guide() {
  const [, p] = useRoute("/guide/:slug");
  const g = GUIDES.find((x) => x.slug === p?.slug);
  useMeta(g ? `${g.title}｜${SITE}` : SITE, g?.desc ?? "");
  if (!g) return <NotFound />;
  return (
    <Shell>
      <PageTitle crumb="魚路 › 懶人包" title={g.title} sub={g.lead} />
      {g.sections.map((s) => (
        <section key={s.h} className="border-t border-[#E3EAEF] py-5">
          <h2 className="text-[19px] font-black">{s.h}</h2>
          <div className="mt-2 space-y-3 text-[15px] leading-7 text-[#3F5566]">{s.p.map((t) => <p key={t}>{t}</p>)}</div>
        </section>
      ))}
      <GuideTool name={"tool" in g ? (g as { tool?: string }).tool : undefined} />
      <Refs sources={g.sources} />
      <div className="mt-6 flex flex-wrap gap-2">
        <a href="/" className="rounded-full bg-[#0E6188] px-4 py-2 text-[14px] font-bold text-white">用魚路計我嘅分</a>
        {g.related.map((r) => { const x = GUIDES.find((y) => y.slug === r); return x ? <Link key={r} href={`/guide/${r}`} className="rounded-full border border-[#D7E2E9] bg-white px-4 py-2 text-[14px] font-bold text-[#0E6188]">{x.title.split("？")[0]}</Link> : null; })}
        <Link href="/guide" className="rounded-full border border-[#D7E2E9] bg-white px-4 py-2 text-[14px] font-bold text-[#0E6188]">全部懶人包</Link>
      </div>
    </Shell>
  );
}
