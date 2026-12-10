import A from "@/data/admissions.json";

export type Deadline = { date: Date; label: string; tag: "JUPAS" | "E-APP" | "DSE" };

const J = A.jupas, E = A.eapp;
const at = (iso: string) => new Date(iso.length === 10 ? `${iso}T23:59:00+08:00` : iso);
const pre = J.programme_choices.pre_results_update_period;
const post = J.programme_choices.post_results_modification_period;
const kd = Object.fromEntries(J.key_dates.map((k) => [k.id, k] as const)) as Record<string, { date?: string; deadline?: string; end?: string }>;
const oea = J.optional_information_deadlines.find((x) => x.item.startsWith("Other Experiences"))!;

export const DEADLINES: Deadline[] = ([
  { date: at(J.application_periods[1].end), label: "JUPAS 逾期報名截止（HK$1,000）", tag: "JUPAS" },
  { date: at(oea.deadline), label: "JUPAS OEA 截止", tag: "JUPAS" },
  { date: at(E.application_rounds[0].end), label: "E-APP 首輪截止", tag: "E-APP" },
  { date: at(pre.end), label: "JUPAS SLP 截止＋放榜前最後改 choice", tag: "JUPAS" },
  { date: at(kd.confirm_hkdse_years.deadline!), label: "JUPAS 確認 DSE 考試年份", tag: "JUPAS" },
  { date: at(E.application_rounds[1].end), label: "E-APP 次輪截止", tag: "E-APP" },
  { date: at(kd.hkdse_results.date!), label: "DSE 放榜", tag: "DSE" },
  { date: at(post.end), label: "JUPAS 免費改選完結（最多換 5 個）", tag: "JUPAS" },
  { date: at(kd.main_round_acceptance.deadline!), label: "JUPAS 交留位費 HK$5,000", tag: "JUPAS" },
] as Deadline[]).sort((a, b) => +a.date - +b.date);

export function upcoming(n = 3, now = new Date()) {
  return DEADLINES.filter((d) => +d.date >= +now).slice(0, n).map((d) => ({ ...d, days: Math.ceil((+d.date - +now) / 86400000) }));
}
export const fmtDate = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;
export const EAPP_MAIN_END = at(E.application_rounds[0].end);
export const EAPP_INSTITUTIONS = E.participating_institutions;

/** 放榜期（放榜日 → 重新遴選）重要時間，全部由 admissions JSON 計出嚟 */
const resub = J.programme_choices.one_time_resubmission;
export const RESULTS_DAY = at(kd.hkdse_results.date!);
export type ResultsEvent = { id: string; start: Date; end?: Date; title: string; note: string; tag: "DSE" | "JUPAS" | "E-APP" };
export const RESULTS_EVENTS: ResultsEvent[] = [
  { id: "dse-results", start: new Date(`${kd.hkdse_results.date}T08:30:00+08:00`), tag: "DSE", title: "DSE 放榜",
    note: "返學校（或者考評局網上）攞成績。深呼吸，先入真成績落魚路，再決定改唔改 choice。" },
  { id: "jupas-modify", start: at(post.start), end: at(post.end), tag: "JUPAS", title: "JUPAS 免費改 choice",
    note: `一次免費修改：最多加入或者取代 ${post.maximum_programmes_added_or_replaced} 個課程，可以刪除同調次序，總數最多 ${post.maximum_total_choices} 個。` },
  { id: "jupas-resubmit", start: at(resub.deadline), tag: "JUPAS", title: `JUPAS 一次性重新遞交截止（HK$${resub.fee_hkd}）`,
    note: "改完之後再想改，只可以付費重新遞交一次，之後唔可以再改。" },
  { id: "eapp-offers", start: at(kd.hkdse_results.date!), tag: "E-APP", title: "E-APP：院校收到你嘅成績",
    note: "E-APP 會自動將成績傳俾院校，唔使自己再交。留意 email／SMS，按院校指示接受 offer 同交留位費。" },
  { id: "jupas-offer", start: at(kd.main_round_offer.date!), tag: "JUPAS", title: "JUPAS 正式遴選結果",
    note: "朝早 9 點公布。有 offer 嘅話，要喺翌日下晝 5 點前交留位費。" },
  { id: "jupas-accept", start: at(kd.main_round_acceptance.deadline!), tag: "JUPAS", title: `JUPAS 交留位費 HK$${A.jupas.fees.acceptance_fee_hkd.toLocaleString()} 截止`,
    note: "過咗時限就當放棄 offer。" },
  { id: "jupas-recon", start: at(kd.reconsideration_offer.date!), end: at(kd.reconsideration_acceptance.deadline!), tag: "JUPAS", title: "JUPAS 覆核後重新遴選結果",
    note: "覆核成績上調先會有。新 offer 會即時取代原本 offer，唔可以還原；當日下晝 5 點前接受。" },
].sort((a, b) => +a.start - +b.start) as ResultsEvent[];
export const fmtDateTime = (d: Date) => `${d.getDate()}/${d.getMonth() + 1} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
function pad2(n: number) { return String(n).padStart(2, "0"); }

/** 全部 JUPAS／E-APP／DSE 死線（未過嘅），俾「加入日曆」用 */
export function deadlineEvents(now = new Date()) {
  return DEADLINES.filter((d) => +d.date >= +now).map((d, i) => ({
    id: `dl-${i}-${+d.date}`, title: `${d.tag}｜${d.label}`, start: new Date(+d.date - 30 * 60000), end: d.date,
    note: "時間以 JUPAS／E-APP 官方公布為準。魚路 Fishway 提你：唔好踩線！", alarms: ["-P3D", "-P1D"],
  }));
}
