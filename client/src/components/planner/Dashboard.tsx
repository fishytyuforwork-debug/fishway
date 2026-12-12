import { useState, type ReactNode } from "react";
import { ChevronRight, Copy, FileDown, Link2, PenLine, Printer } from "lucide-react";
import { planFromText, shareUrl, type SharePlan } from "@/lib/pathway/share";
import { parentUrl } from "@/lib/pathway/parent";
import { IV_MODE, nextInterviews, whenText, type Interview } from "./Interviews";
import { checkProgramme, fmt, naTags, retakeNote, PROGRAMMES, VERDICT_LABEL, type Student } from "@/lib/pathway/engine";
import { FIELD_LABEL } from "@/lib/pathway/subjects";
import type { Profile } from "./Welcome";
import { uniName } from "@/lib/pathway/subjects";
import { deadlineEvents, fmtDate } from "@/lib/pathway/dates";
import CalDownload from "./CalDownload";
import { canvasesToPdf, inClaudeArtifact, saveFile } from "@/lib/pathway/pdf";
import { bandLabel } from "./BandPlanner";
import { STATUS, type EAppChoice } from "@/lib/pathway/eapp";
import { buildModel, SHORT, SRC } from "./model";
import { MASCOT_SRC } from "@/lib/pathway/brand";
import { GradeChips, Mascot, VerdictPill } from "./ui";
import { guideHref } from "@/lib/pathway/privacy";

const DOT: Record<string, string> = { open: "bg-[#5E9A6D]", maybe: "bg-[#E0A93B]", closed: "bg-[#D5DAE0]" };

function Panel({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-2xl border border-[#E3EAEF] bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="flex min-w-0 items-center gap-2 text-[17px] font-black tracking-tight text-[#0F2D3B]">{title.startsWith("Fish Sir") && <Mascot size={28} />}{title}</h2>
        {action && <button type="button" onClick={onAction} className="inline-flex shrink-0 items-center whitespace-nowrap pt-1 text-xs font-bold text-[#1680B0]">{action}<ChevronRight className="size-3.5" /></button>}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard({ st, name, profile, source, list, happy, eapp, ivs = [], onGo, onEditProfile, onOpenPlan, viewing }: {
  st: Student; name: string; profile: Profile; source: string; list: string[]; happy: string[]; eapp: EAppChoice[]; onGo: (t: string) => void; onEditProfile: () => void;
  onOpenPlan: (p: SharePlan) => void; viewing: boolean; ivs?: Interview[];
}) {
  const [copied, setCopied] = useState(false);
  const [linkMsg, setLinkMsg] = useState("");
  const [paste, setPaste] = useState("");
  const plan: SharePlan = {
    v: 1, n: name, y: profile.year || undefined, s: profile.school || undefined, f: profile.fields, o: profile.goals,
    g: st.grades, c: st.csd, d: st.drops, ...(st.ol ? { ol: st.ol } : {}), ...(st.apl ? { ap: st.apl } : {}), l: list, h: happy, src: source,
    e: eapp.map((e) => ({ i: e.inst, t: e.title, st: e.status, ...(e.sssdp ? { s: 1 as const } : {}) })),
    iv: ivs.map((x) => ({ t: x.title, i: x.inst, d: x.date, tm: x.time, m: x.mode, p: x.place })),
  };
  const shareLink = async () => {
    const url = shareUrl(plan);
    const text = `${name || "我"}嘅升學計劃（魚路 Fishway）`;
    try {
      if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) { await navigator.share({ title: text, text, url }); return; }
      await navigator.clipboard.writeText(`${text}\n${url}`); setLinkMsg("連結已複製 ✓ 貼落 WhatsApp 俾 Fish Sir");
    } catch { setLinkMsg("複製唔到，試吓用「Copy 文字」"); }
    setTimeout(() => setLinkMsg(""), 3000);
  };
  const shareParent = async () => {
    const url = parentUrl(shareUrl(plan));
    const text = `${name || "我"}嘅升學計劃・家長摘要（魚路 Fishway）`;
    try {
      if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) { await navigator.share({ title: text, text, url }); return; }
      await navigator.clipboard.writeText(`${text}\n${url}`); setLinkMsg("家長摘要連結已複製 ✓");
    } catch { setLinkMsg("複製唔到"); }
    setTimeout(() => setLinkMsg(""), 3000);
  };
  const openPasted = () => { const p = planFromText(paste); if (p) { onOpenPlan(p); setPaste(""); } else setLinkMsg("呢條唔似魚路分享連結"); };
  const [pdfMsg, setPdfMsg] = useState("");
  const model = buildModel(st, name, source, list, happy, eapp);
  const { paths, rpaths, checks, sunny, actions, gradesText } = model;
  const dl = model.deadlines.slice(0, 3);
  // 按興趣範疇：夠分／接近嘅課程
  const picks = profile.fields.length ? PROGRAMMES.filter((p) => p.fd?.some((f) => profile.fields.includes(f)) && !list.includes(p.c))
    .map((p) => checkProgramme(p, st)).filter((c) => c.verdict === "sunny" || c.verdict === "edge")
    .sort((a, b) => (a.verdict === b.verdict ? a.gapMedian - b.gapMedian : a.verdict === "sunny" ? -1 : 1)) : [];
  const yearLabel = { F4: "中四", F5: "中五", F6: "中六", repeat: "重讀", "": "" }[profile.year];
  const downloadPdf = async () => {
    setPdfMsg("整緊 PDF…");
    try {
      const { drawReport, loadMascot } = await import("./report"); // 撳先載入，等首頁快啲
      const bytes = canvasesToPdf(drawReport(model, await loadMascot(MASCOT_SRC)));
      const r = await saveFile(`${name || "我"}嘅升學計劃.pdf`, bytes);
      setPdfMsg(r === "saved" ? "已儲存 ✓" : r === "declined" ? "" : "儲存唔到，試吓用電腦開");
    } catch { setPdfMsg("整唔到 PDF，試吓用另一個瀏覽器"); }
    setTimeout(() => setPdfMsg(""), 2500);
  };

  const share = [
    `【${name || "我"}嘅升學儀表板｜魚路 Fishway】`,
    `成績（${SRC[source]}）：${gradesText}｜Best 5 ${model.best5}（Rainy ${model.rainy5}）`,
    `升學路：${paths.map((p) => `${SHORT[p.key]}${p.status === "open" ? "✓" : p.status === "maybe" ? "△" : "✕"}`).join(" ")}`,
    ...checks.map((x, i) => `${bandLabel(i)} ${uniName(x.c.p)} ${x.c.p.t}｜${fmt(x.c.score)} vs M ${fmt(x.c.p.m)}｜${VERDICT_LABEL[x.c.verdict]}`),
    ...(eapp.length ? [`E-APP：${eapp.map((e) => `${e.title}（${STATUS.find((s) => s.v === e.status)!.label}）`).join("；")}`] : []),
    `下一步：${actions.slice(0, 3).map((a) => a.t).join("；")}`,
  ].join("\n");
  const copy = async () => { try { await navigator.clipboard.writeText(share); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ } };

  return (
    <div className="space-y-4">
      {/* Hero：編輯式大標題 */}
      <header className="pb-2">
        <p className="mb-2 text-[13px] text-[#5B6F7C]">{["魚路", yearLabel, profile.school, SRC[source]].filter(Boolean).join(" › ")}</p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-[30px] font-black leading-[1.15] tracking-tight text-[#0F2D3B] sm:text-[40px]">{name ? `${name} 嘅升學儀表板` : "我嘅升學儀表板"}</h1>
          <div className="flex gap-2">
            <button type="button" onClick={onEditProfile} className="rounded-full border border-[#D7E2E9] bg-white px-4 py-2 text-[13px] font-bold text-[#0E6188] hover:border-[#0E6188]">改資料</button>
            <button type="button" onClick={() => onGo("grades")} className="inline-flex items-center gap-1 rounded-full bg-[#0E6188] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#0A4E6E]"><PenLine className="size-3.5" /> 改成績</button>
          </div>
        </div>
        <div className="mt-4"><GradeChips grades={st.grades} csd={st.csd} onClick={() => onGo("grades")} /></div>
      </header>
      {profile.year === "F4" && (
        <div className="rounded-2xl border border-[#E3EAEF] border-t-[3px] border-t-[#0E6188] bg-white p-5">
          <p className="text-[17px] font-black text-[#0F2D3B]">中四：先睇下之後會點</p>
          <p className="mt-1 text-[13px] leading-6 text-[#4E6674]">未有 DSE 成績好正常。而家見到嘅分數係示範數字，你可以去「成績」入返校內試成績試玩，唔準都冇所謂，但唔好當真。</p>
          <ol className="mt-3 space-y-2 text-[14px] leading-6 text-[#3F5566]">
            <li><b className="text-[#0F2D3B]">中四：</b>認識 JUPAS 點運作、揀選修、睇下自己對邊啲範疇有興趣。</li>
            <li><b className="text-[#0F2D3B]">中五：</b>用 Mock／校內成績試算，睇邊啲課程有機會，邊科要追。</li>
            <li><b className="text-[#0F2D3B]">中六：</b>認真砌 20 個 Choice，準備自述（SLP）同面試，放榜後用真成績再計一次。</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={guideHref()} target={inClaudeArtifact() ? "_blank" : undefined} rel="noreferrer" className="rounded-full bg-[#0E6188] px-4 py-2 text-[13px] font-bold text-white">睇 JUPAS 懶人包</a>
            <button type="button" onClick={() => onGo("jupas")} className="rounded-full border border-[#D7E2E9] bg-white px-4 py-2 text-[13px] font-bold text-[#0E6188]">睇下有咩課程</button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {[
          ["預期 Best 5", "", model.best5, "grades"],
          ["Rainy Day", model.rainyText, model.rainy5, "grades"],
          ["JUPAS 夠 Median", "", `${sunny}/${list.length}`, "jupas"],
          ["E-APP 選擇", "", eapp.length, "eapp"],
        ].map(([k, sub, v, go]) => (
          <button key={k as string} type="button" onClick={() => onGo(go as string)} className="flex min-w-0 flex-col items-start justify-between gap-2 rounded-2xl border border-[#E3EAEF] bg-white p-4 text-left transition hover:border-[#0E6188]/40">
            <p className="text-[12px] font-bold leading-4 text-[#5B6F7C]">{k}{sub ? <span className="block truncate font-normal text-[#8A989D]">{sub}</span> : null}</p>
            <p className="text-[32px] font-black leading-none tracking-tight text-[#0E6188]">{v}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <Panel title="Fish Sir 提你：下一步" >
            <ol className="space-y-1.5">
              {actions.slice(0, 4).map((a, i) => (
                <li key={a.t}><button type="button" onClick={() => onGo(a.go)} className="flex w-full items-start gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-[#F3F9FC]">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1680B0] text-[11px] font-bold text-white">{i + 1}</span>
                  <span className="text-sm leading-6 text-[#0F2D3B]">{a.t}</span>
                </button></li>
              ))}
            </ol>
          </Panel>

          {profile.fields.length > 0 && (
            <Panel title={`按你嘅興趣：${profile.fields.map((f) => FIELD_LABEL[f]).join("、")}`} action="搵更多" onAction={() => onGo("jupas")}>
              {picks.length === 0 && <p className="text-sm text-[#6B7C88]">以而家成績，呢啲範疇未有課程夠 LQ。睇吓 E-APP 同 SSSDP，或者揀一科主攻。</p>}
              <p className="mb-2 text-[12px] text-[#6B7C88]">{picks.length} 個課程較有把握或較為進取（未加入你嘅清單）</p>
              <ul className="divide-y divide-[#0E6188]/8">
                {picks.slice(0, 4).map((c) => (
                  <li key={c.p.c} className="flex items-center gap-2 py-2">
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#0F2D3B]">{c.p.z || c.p.t}</p><p className="text-[11px] text-[#6B7C88]">{uniName(c.p)} · {c.p.c} · {fmt(c.score)} vs M {fmt(c.p.m)}</p></div>
                    <VerdictPill v={c.verdict} label={VERDICT_LABEL[c.verdict]} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="我嘅 JUPAS choice" action="管理" onAction={() => onGo("jupas")}>
            {checks.length === 0 && <p className="text-sm text-[#6B7C88]">未揀課程。</p>}
            <ul className="divide-y divide-[#0E6188]/8">
              {checks.slice(0, 6).map((x, i) => (
                <li key={x.c.p.c} className="flex items-center gap-2 py-2">
                  <span className="w-7 font-mono text-[11px] font-bold text-[#1680B0]">{bandLabel(i)}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#0F2D3B]">{x.c.p.z || x.c.p.t}</p><p className="text-[11px] text-[#6B7C88]">{uniName(x.c.p)} · {fmt(x.c.score)} vs M {fmt(x.c.p.m)}</p></div>
                  <VerdictPill v={x.c.verdict} label={VERDICT_LABEL[x.c.verdict].split(" ")[0]} />
                  <VerdictPill v={x.r.verdict} label={"☔" + (x.r.verdict === "sunny" ? "✓" : x.r.verdict === "edge" ? "△" : "✕")} />
                </li>
              ))}
            </ul>
            {checks.length > 6 && <p className="mt-1 text-[11px] text-[#6B7C88]">仲有 {checks.length - 6} 個…</p>}
            {(() => { const iv = checks.filter((x) => naTags(x.c.p).length); const pre = iv.filter((x) => naTags(x.c.p).some((n) => n.pre)); return iv.length ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#EAF6FB] p-3 text-[12px] leading-5 text-[#1E4A5F]"><Mascot size={30} /><p><b>成績以外嘅要求：</b>你有 {iv.length} 個 choice 要面試／作品集{pre.length ? `，其中 ${pre.length} 個喺放榜前（${pre.map((x) => x.c.p.c).join("、")}）` : ""}。放榜前面試表現好可以攞 Conditional Offer，記得留意 email。</p></div>
            ) : null; })()}
            {st.retake && (() => { const rc = checks.filter((x) => retakeNote(x.c.p)); return rc.length ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FFF3E8] p-3 text-[12px] leading-5 text-[#7A3E12]"><Mascot size={30} /><p><b>重考生注意：</b>你揀咗 {rc.length} 個港大／中大課程（{rc.map((x) => x.c.p.c).join("、")}）。用多過一屆成績（夾分），<b>港大會扣重考科目 10%</b>，<b>中大部分課程會調整入學分數</b>。上面嘅分數未計扣分，記得預留位。</p></div>
            ) : null; })()}
          </Panel>

          <Panel title="我嘅 E-APP 選擇" action="管理" onAction={() => onGo("eapp")}>
            {eapp.length === 0 && <p className="text-sm text-[#6B7C88]">未有。E-APP 首輪已經開咗，揀一兩個做 Shield。</p>}
            <ul className="space-y-1.5">
              {eapp.slice(0, 5).map((e) => { const s = STATUS.find((x) => x.v === e.status)!; return (
                <li key={e.id} className="flex items-center gap-2 text-sm"><span className="min-w-0 flex-1 truncate text-[#0F2D3B]">{e.title}</span><span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${s.cls}`}>{s.label}</span></li>
              ); })}
            </ul>
          </Panel>
        </div>

        <div className="min-w-0 space-y-3">
          <Panel title="我嘅面試" action={ivs.length ? "全部" : "加面試"} onAction={() => onGo("interviews")}>
            {(() => { const nx = nextInterviews(ivs).slice(0, 2); return nx.length ? (
              <ul className="space-y-2">
                {nx.map((iv) => { const d = Math.round((new Date(`${iv.date}T00:00:00+08:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 86400000); return (
                  <li key={iv.id} className="flex items-center gap-3">
                    <div className="w-14 shrink-0 rounded-xl bg-[#0E6188] py-1.5 text-center text-white"><p className="text-lg font-black leading-none">{d <= 0 ? "今" : d}</p><p className="text-[10px] text-white/75">{d <= 0 ? "日" : "日後"}</p></div>
                    <div className="min-w-0"><p className="truncate text-sm font-bold leading-snug text-[#0F2D3B]">{iv.title}</p><p className="truncate text-[12px] text-[#6B7C88]">{whenText(iv)} · {IV_MODE[iv.mode]}{iv.place ? ` · ${iv.place}` : ""}</p></div>
                  </li>
                ); })}
              </ul>
            ) : <p className="text-sm leading-6 text-[#6B7C88]">收到面試通知就入日期、時間同地點，魚路會倒數同提你準備。</p>; })()}
          </Panel>

          <Panel title="就快到嘅死線">
            <ul className="space-y-2">
              {dl.map((d) => (
                <li key={d.label} className="flex items-center gap-3">
                  <div className="w-14 shrink-0 rounded-xl bg-[#EEF5F9] py-1.5 text-center"><p className="text-lg font-black leading-none text-[#0E6188]">{d.days}</p><p className="text-[10px] text-[#6B7C88]">日</p></div>
                  <div className="min-w-0"><p className="text-sm font-semibold leading-snug text-[#0F2D3B]">{d.label}</p><p className="text-[11px] text-[#6B7C88]">{d.tag} · {fmtDate(d.date)}</p></div>
                </li>
              ))}
            </ul>
            <div className="mt-3 print:hidden"><CalDownload events={deadlineEvents()} file="Fishway-全部死線.ics" calName="魚路 Fishway 升學死線" label="全部死線加入日曆" outline /></div>
          </Panel>

          <Panel title="可以行嘅路" action="詳細" onAction={() => onGo("guide")}>
            <div className="mb-1 flex justify-end gap-3 text-[10px] text-[#6B7C88]"><span>預期</span><span>Rainy</span></div>
            <ul className="space-y-1.5">
              {paths.map((p, i) => (
                <li key={p.key} className="flex items-center justify-between text-sm">
                  <span className="text-[#0F2D3B]">{SHORT[p.key]}{profile.goals.includes(p.key) && <span className="ml-1.5 rounded-full bg-[#DCEEF6] px-1.5 py-0.5 text-[10px] font-bold text-[#0E6188]">你考慮緊</span>}</span>
                  <span className="flex gap-5 pr-2"><i className={`size-3 rounded-full ${DOT[p.status]}`} /><i className={`size-3 rounded-full ${DOT[rpaths[i].status]}`} /></span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-[#8A989D]">● 綠 開咗　● 黃 有條件　● 灰 未夠</p>
          </Panel>

          <div className="grid grid-cols-2 gap-2 print:hidden">
            {!viewing && <button type="button" onClick={shareLink} className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A2C3A] py-3 text-sm font-bold text-white shadow"><Link2 className="size-4" />{linkMsg || "分享連結俾 Fish Sir／家長"}</button>}
            {!viewing && <button type="button" onClick={shareParent} className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0A2C3A]/20 py-3 text-sm font-bold text-[#0A2C3A]"><Link2 className="size-4" />分享家長摘要（一頁睇晒重點）</button>}
            <button type="button" onClick={downloadPdf} className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1680B0] py-3 text-sm font-bold text-white shadow"><FileDown className="size-4" />{pdfMsg || "下載 PDF 升學計劃"}</button>
            <button type="button" onClick={copy} className={`${inClaudeArtifact() ? "col-span-2 " : ""}inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0E6188]/15 bg-white py-2.5 text-sm font-bold text-[#0E6188]`}><Copy className="size-4" />{copied ? "已複製 ✓" : "Copy 文字俾家長"}</button>
            {!inClaudeArtifact() && <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0E6188]/15 bg-white py-2.5 text-sm font-bold text-[#0E6188]"><Printer className="size-4" />列印</button>}
          </div>
          <details className="rounded-2xl border border-[#0E6188]/10 bg-white p-3 text-[12px] text-[#4E6674] print:hidden">
            <summary className="cursor-pointer font-bold text-[#0E6188]">收到學生／子女嘅分享連結？</summary>
            <div className="mt-2 flex gap-2">
              <input value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="貼上連結" className="min-w-0 flex-1 rounded-lg border border-[#0E6188]/15 px-2.5 py-2 text-[13px] outline-none focus:border-[#1680B0]" />
              <button type="button" onClick={openPasted} disabled={!paste.trim()} className="rounded-lg bg-[#1680B0] px-3 text-[13px] font-bold text-white disabled:opacity-40">打開</button>
            </div>
          </details>
          <p className="rounded-2xl bg-[#EAF6FB] p-3 text-[12px] leading-5 text-[#1E4A5F]"><b>俾家長：</b>分數只作參考，唔係取錄保證。副學位、SSSDP、內地、台灣都係正式嘅升學路——最重要係課程啱唔啱佢、佢自己想唔想讀。</p>
        </div>
      </div>
    </div>
  );
}
