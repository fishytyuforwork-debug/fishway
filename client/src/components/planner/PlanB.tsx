import { useState, type ReactNode } from "react";
import { Card, ExtLink, FishSays, PageTitle } from "./ui";
import PathwayMap from "./PathwayMap";
import type { Student } from "@/lib/pathway/engine";
import A from "@/data/admissions.json";
import CalDownload from "./CalDownload";
import { MAINLAND_DATES, MAINLAND_LATER, MAINLAND_SCHOOLS, MAINLAND_YEAR, TAIWAN_DATES, TAIWAN_LATER, type RouteDate } from "@/lib/pathway/routes";

/** 重要日子 + 加入日曆 */
function KeyDates({ title, items, later, file, cal }: { title: string; items: RouteDate[]; later: string; file: string; cal: string }) {
  const now = Date.now();
  const left = items.filter((x) => +(x.end ?? x.start) >= now);
  return (
    <div className="mt-4 rounded-xl border border-[#E3EAEF] bg-[#F5F9FC] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-[15px] font-black text-[#0F2D3B]">{title}</h4>
        <CalDownload events={left} file={file} calName={cal} label="加入日曆" />
      </div>
      <ul className="mt-2 divide-y divide-[#E3EAEF]">
        {items.map((x) => {
          const past = +(x.end ?? x.start) < now;
          return (
            <li key={x.id} className={`py-2 ${past ? "opacity-50" : ""}`}>
              <p className="text-[12px] font-bold text-[#1680B0]">{x.when}{past ? "（已過）" : ""}</p>
              <p className="text-[14px] font-bold text-[#0F2D3B]">{x.title}</p>
              <p className="text-[12px] leading-5 text-[#4E6674]">{x.note}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[12px] leading-5 text-[#4E6674]">之後：{later}</p>
      <p className="mt-1 text-[11px] text-[#8A989D]">來源：{[...new Set(items.map((x) => x.src))].join("、")}。日期以官方最新公布為準。</p>
    </div>
  );
}

const d = (iso: string) => { const [y, m, dd] = iso.slice(0, 10).split("-"); return `${+dd}/${+m}/${y}`; };
const t = (iso: string) => iso.length > 10 ? ` ${iso.slice(11, 16)}` : "";
const J = A.jupas, E = A.eapp, KD = Object.fromEntries(J.key_dates.map((k) => [k.id, k] as const)) as Record<string, any>;
const late = J.application_periods.find((p) => p.id === "late_application")!;
const oea = J.optional_information_deadlines.find((x) => x.item.startsWith("Other Experiences"))!;
const pre = J.programme_choices.pre_results_update_period, post = J.programme_choices.post_results_modification_period;
const [er1, er2] = E.application_rounds;
const TIMELINE: { k: string; v: string }[] = [
  { k: d(J.application_periods[0].start) + " 起", v: `JUPAS 正常報名期（至 ${d(J.application_periods[0].end)}，HK$${J.application_periods[0].fee_hkd}）。` },
  { k: d(er1.start), v: `E-APP 首輪開始（至 ${d(er1.end)}）。院校通常先處理首輪申請，一開就報一兩個課程，早報早面試。` },
  { k: d(late.start), v: `JUPAS 逾期報名開始（至 ${d(late.end)}，HK$${late.fee_hkd}）；同日起改 choice 每次 HK$${pre.fee_hkd_per_submission}。` },
  { k: "1/12 – 31/12", v: "內地「文憑試收生計劃」網上報名（升學指南 › 內地有齊日子）。" },
  { k: d(oea.deadline), v: "JUPAS OEA（其他經驗及成就）截止。" },
  { k: d(er1.end), v: `E-APP 首輪截止；次輪 ${d(er2.start)} 至 ${d(er2.end)}。` },
  { k: "14/6", v: "內地升學：上載 SLP 截止。" },
  { k: d(pre.end), v: "JUPAS SLP 截止，亦係放榜前最後可以改 choice 嘅日子。" },
  { k: d(KD.confirm_hkdse_years.deadline), v: "JUPAS 確認 DSE 考試年份截止。" },
  { k: d(KD.hkdse_results.date), v: `DSE 放榜。免費改選：${d(post.start)}${t(post.start)} 至 ${d(post.end)}${t(post.end)}，一次免費，最多新增／替換 ${post.maximum_programmes_added_or_replaced} 個課程；之後可付 HK$${J.programme_choices.one_time_resubmission.fee_hkd} 再改一次。` },
  { k: d(KD.main_round_offer.date), v: `JUPAS 正式遴選結果；${d(KD.main_round_acceptance.deadline)}${t(KD.main_round_acceptance.deadline)} 前交留位費 HK$${KD.main_round_acceptance.acceptance_fee_hkd}，唔好踩線。` },
  { k: d(KD.reconsideration_offer.date), v: "覆核成績上調後嘅重新遴選結果（新 offer 會即時取代原本 offer，唔可以還原）。" },
];

type Tab = "map" | "fees" | "mainland" | "taiwan" | "overseas" | "retake" | "timeline";
const TABS: { v: Tab; label: string }[] = [
  { v: "map", label: "出路地圖" }, { v: "timeline", label: "時間表" }, { v: "fees", label: "副學位／SSSDP／學費" },
  { v: "mainland", label: "內地" }, { v: "taiwan", label: "台灣" }, { v: "overseas", label: "海外" }, { v: "retake", label: "重讀" },
];

function Row({ k, v }: { k: string; v: ReactNode }) {
  return <div className="grid grid-cols-[110px_1fr] gap-3 border-t border-[#0E6188]/8 py-2.5 text-sm sm:grid-cols-[160px_1fr]"><b className="text-[#0E6188]">{k}</b><span className="leading-6 text-[#506878]">{v}</span></div>;
}
function List({ items }: { items: ReactNode[] }) {
  return <ul className="space-y-1.5">{items.map((x, i) => <li key={i} className="flex gap-2 text-sm leading-6 text-[#506878]"><span className="text-[#1680B0]">▸</span><span>{x}</span></li>)}</ul>;
}

export default function PlanB({ st, onGo }: { st: Student; onGo: (t: string) => void }) {
  const [tab, setTab] = useState<Tab>("map");
  return (
    <div>
      <PageTitle crumb="魚路 › 升學指南" title="升學指南" sub="早啲了解（邊間院校、邊個課程、要幾多 GPA），總好過放榜嗰日先臨急臨忙。" />
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.v} type="button" onClick={() => setTab(t.v)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold ${tab === t.v ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/15 bg-white text-[#0E6188]"}`}>{t.label}</button>
        ))}
      </div>

      {tab === "map" && <PathwayMap st={st} onGo={onGo} embedded />}

      {tab === "timeline" && (
        <Card>
          <h3 className="mb-2 font-bold text-[#0E6188]">{A.dataset.cycle} DSE 考生時間表</h3>
          {TIMELINE.map((t) => <Row key={t.k} k={t.k} v={t.v} />)}
          <p className="mt-3 text-[11px] text-[#8A989D]">官方資料核實日期：{A.dataset.last_verified}（日期或會更改）。提交前請再核對 <ExtLink href={A.jupas.website}>JUPAS</ExtLink>／<ExtLink href={A.eapp.website}>E-APP</ExtLink> 官網。</p>
        </Card>
      )}

      {tab === "fees" && (
        <div className="space-y-3">
          <Card>
            <h3 className="mb-2 font-bold text-[#0E6188]">副學士 vs 高級文憑</h3>
            <Row k="副學士 AD" v="競爭較大，好多人用嚟「衝」GPA 上大學 Senior Year／Year 2。Fish 個人傾向 HKCC 或 HKU SPACE。" />
            <Row k="高級文憑 HD" v="偏向工作實用（Vocational），一樣可以用 GPA 升大學，認可性同 AD 一樣，唔使讀完 HD 再讀 AD。" />
            <Row k="GPA 參考" v="3.3 或以上基本有機會升大學；3.0–3.3 視乎面試／IELTS；3.0 以下可考慮自資 Top-up。想讀一年就走：HKCC 大約 3.5–3.6／4.3，LiFE 大約 3.3–3.4／4.0（大約數）。" />
            <Row k="第一個 Sem" v="最重要！好多同學仲未接受要讀 AD 嘅事實，但 Sem 1 GPA 往往決定你一年後走唔走得。" />
          </Card>
        <Card>
          <h3 className="mb-2 font-bold text-[#0E6188]">學費一眼通（Fish 整理，每年會調整）</h3>
          <Row k="UGC 資助學士" v="每年約 HK$47,000（9 間 UGC 大學劃一）。" />
          <Row k="SSSDP 副學位" v="政府每年資助 $40,730（實驗類）／$23,390（非實驗類），學費直接扣減；Fish 整理嘅實付約 $22,200（醫護實驗類）至 $39,780。直接向院校或經 E-APP 報，唔係經 JUPAS。" />
          <Row k="SSSDP 學士" v="HKMU、HSUHK、東華學院等，政府資助指定專業（護理、建築測量、檢測認證、創科、藝術文化、教育等）。收分通常低過八大同類課程，好啱放 Band B–C。" />
          <Row k="自資 AD／HD" v="兩年總平均約 $133,500（每年約 $66,750），實驗類略貴。經 E-APP 報。" />
          <Row k="DFS 基礎文憑" v="一年制，全港平均約 $42,800；VTC 最平約 $22,820；中大 CUSCS 約 $52,500。" />
          <div className="mt-3"><FishSays>SSSDP 記得一定要考慮你係咪真心有 Interest，唔好單純因為收分低就揀。</FishSays></div>
        </Card>
        </div>
      )}

      {tab === "mainland" && (
        <Card>
          <h3 className="mb-2 font-bold text-[#0E6188]">內地高校招收 DSE 學生計劃</h3>
          <Row k="規模" v={`${MAINLAND_YEAR} 學年有 ${MAINLAND_SCHOOLS} 所內地高校參與，包括清華、北大、復旦、交大、浙大、中山、暨大等。`} />
          <Row k="硬性資格" v="香港身份證 + 回鄉證／港澳居民居住證（缺一不可）；必須係應屆 DSE 考生（大部分唔收兩年成績合併）。" />
          <Row k="最低門檻" v="一般 332A（中3 英3 數2 公民達標）；藝術／體育 221A；校長推薦（每校最多 8 人）三科核心總分 ≥ 8、每科 ≥ 2。" />
          <Row k="梯隊" v="清北復交浙等通常 443A 以上；暨大、華僑、武大、廈大約 333A–432A（暨大、華僑名額最多）；深大、廣大、華南理工等大灣區院校 332A 已有唔錯選擇。" />
          <Row k="志願" v="最多 4 間大學 × 每間 4 個專業，「分數優先、志願順序」，最後會被 1 間大學 1 個專業錄取。" />
          <Row k="流程" v={<>12 月網上報名（廣東省教育考試院 <ExtLink href="https://eea.gd.gov.cn">eea.gd.gov.cn</ExtLink>）→ 1 月確認資格同交費 → 6 月中前上載 SLP → 7 月下旬公布錄取。</>} />
          <KeyDates title={`${MAINLAND_YEAR} 重要日子`} items={MAINLAND_DATES} later={MAINLAND_LATER} file="Fishway-內地升學.ics" cal="魚路 Fishway 內地升學" />
          <p className="mt-3 text-sm leading-6 text-[#506878]">舊生分享：內地同學好 Friendly 但個個學霸；有必修體育堂；宿舍環境同北方乾燥天氣要時間適應。</p>
        </Card>
      )}

      {tab === "taiwan" && (
        <Card>
          <h3 className="mb-2 font-bold text-[#0E6188]">台灣升學（經海外聯招）</h3>
          <Row k="個人申請" v="最早進行，類似校長推薦：睇校內成績、獎項、課外活動；Design／Arts 可能要面試或作品集。" />
          <Row k="聯合分發" v="類似 JUPAS，考完 DSE 用成績填志願派位；個人申請落選或錯過可以用呢條路。" />
          <Row k="趨勢" v="優待政策有調整，整體入學分數要求上升，競爭比以前大。" />
          <Row k="選校" v="優先揀名次較高嘅國立大學，回港就業時學歷認受性會高啲。" />
          <Row k="要留意" v="自由度極高，缺乏自律容易延遲畢業（延畢）；台大等學術要求嚴，成績長期不達標可能退學。僑生在學期間保證有宿舍。" />
          <KeyDates title="2027 年秋季入學重要日子" items={TAIWAN_DATES} later={TAIWAN_LATER} file="Fishway-台灣升學.ics" cal="魚路 Fishway 台灣升學" />
          <p className="mt-3 text-sm"><ExtLink href="https://cmn-hant.overseas.ncnu.edu.tw/further-study-area/national-area/hong-kong-area/">海外聯招會香港專區</ExtLink> · <ExtLink href="https://www.facebook.com/twEdu.HK/">台灣海外聯招會－香港 Facebook</ExtLink></p>
        </Card>
      )}

      {tab === "overseas" && (
        <Card>
          <h3 className="mb-2 font-bold text-[#0E6188]">海外升學（英國／澳洲等）</h3>
          <List items={[
            "中五就要開始睇：要準備 Personal Statement、睇各大學 requirement；醫科要考 UCAT 等額外考試。",
            "英國冇 GPA 制，70 分以上已經係最高等級；大部分學科合格就得，但想爭專科（例如外科）可能要 First Honours。",
            "揀學校睇特色學科，例如 Actuarial Science 喺 Leicester、Kent 都好出名。",
            "英文通常要 IELTS 6.0–6.5 或以上；英文好嘅同學可以考慮。",
          ]} />
          <div className="mt-3"><FishSays>唔好因為「面子」先送仔女出國。要諗清楚課程係咪真係啱佢、佢自己想唔想去。</FishSays></div>
        </Card>
      )}

      {tab === "retake" && (
        <Card>
          <h3 className="mb-2 font-bold text-[#0E6188]">重讀 Retake 好唔好？</h3>
          <Row k="報名" v="自修生一般 9 月中至 10 月上旬經考評局網上服務報名。" />
          <Row k="Combine Cert" v="每科攞兩次考試入面最好嗰次。但 HKU、CUHK 對合併成績有 Penalty，報之前要查清楚。" />
          <Row k="現實" v="2025 年重考生入面，最終重新達到大學門檻嘅比例大約得 2%。由放榜到下年 DSE 實際得半年左右準備。" />
          <Row k="邊科易升" v="數學、理科、BAFS 呢類操熟 Past Paper 較易見進步；中英文想短時間升上 5 級難度高。英文 Level 2／3 重考比 Level 4 更值得。" />
          <div className="mt-3"><FishSays>先諗清楚係「失手」定係「唔啱 DSE 呢種考試模式」。唔好將重讀當成唯一出路！</FishSays></div>
        </Card>
      )}
    </div>
  );
}
